"""Razorpay keys managed by Super Admin (Platform Settings -> Razorpay).

- Only Super Admin can read or change them.
- The Key Secret is write-only: it is never sent back, only its last 4 characters.
- The secret is stored encrypted (HMAC-SHA256 keystream + HMAC tag, key derived
  from the server's JWT secret), so a database copy alone does not reveal it.
- New keys are checked against Razorpay (a read-only "list orders" call) before saving.
- Test keys (rzp_test_) need an explicit confirmation, because test payments are not real money.
- With no saved keys, the keys from the server file (/etc/sripooja/backend.env) are used.
- Every worker re-reads the saved keys at most every REFRESH_SECONDS.

Self-contained: server.py calls build(...) and includes the router.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import logging
import os
import re
import time
from typing import Callable, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

logger = logging.getLogger("razorpay_settings")

REFRESH_SECONDS = 15
KEY_ID_RE = re.compile(r"rzp_(live|test)_[A-Za-z0-9]{8,32}")
SECRET_RE = re.compile(r"[A-Za-z0-9]{16,64}")


# ---------------------------------------------------------------- encryption
def _keys(master: str) -> tuple[bytes, bytes]:
    root = hmac.new(master.encode(), b"sph-razorpay-settings-v1", hashlib.sha256).digest()
    return (hmac.new(root, b"enc", hashlib.sha256).digest(),
            hmac.new(root, b"mac", hashlib.sha256).digest())


def _stream(k: bytes, nonce: bytes, n: int) -> bytes:
    out, i = b"", 0
    while len(out) < n:
        out += hmac.new(k, nonce + i.to_bytes(4, "big"), hashlib.sha256).digest()
        i += 1
    return out[:n]


def encrypt(plain: str, master: str) -> str:
    k_enc, k_mac = _keys(master)
    nonce = os.urandom(16)
    data = plain.encode()
    ct = bytes(a ^ b for a, b in zip(data, _stream(k_enc, nonce, len(data))))
    tag = hmac.new(k_mac, nonce + ct, hashlib.sha256).digest()
    return "v1:" + base64.b64encode(nonce + ct + tag).decode()


def decrypt(token: str, master: str) -> Optional[str]:
    try:
        if not token.startswith("v1:"):
            return None
        raw = base64.b64decode(token[3:])
        nonce, ct, tag = raw[:16], raw[16:-32], raw[-32:]
        k_enc, k_mac = _keys(master)
        if not hmac.compare_digest(tag, hmac.new(k_mac, nonce + ct, hashlib.sha256).digest()):
            return None
        return bytes(a ^ b for a, b in zip(ct, _stream(k_enc, nonce, len(ct)))).decode()
    except Exception:
        return None


# ---------------------------------------------------------------- models
class RazorpayKeysIn(BaseModel):
    key_id: str
    key_secret: str
    confirm_test: bool = False


def _mode(key_id: str) -> Optional[str]:
    m = KEY_ID_RE.fullmatch(key_id or "")
    return m.group(1) if m else None


def build(sql_fetch_one: Callable, sql_execute: Callable, require_super_admin: Callable,
          apply_keys: Callable[[str, str], None], master_secret: str):
    """Returns (router, maybe_refresh). apply_keys(key_id, secret) switches the live client."""
    router = APIRouter()
    env_keys = (os.getenv("RAZORPAY_KEY_ID", ""), os.getenv("RAZORPAY_KEY_SECRET", ""))
    st = {"table": False, "checked": 0.0, "version": "env", "problem": ""}

    async def ensure_table():
        if st["table"]:
            return
        await sql_execute("""
        IF OBJECT_ID('dbo.razorpay_settings','U') IS NULL
        CREATE TABLE dbo.razorpay_settings (
          id INT NOT NULL PRIMARY KEY,
          key_id NVARCHAR(64) NOT NULL,
          secret_enc NVARCHAR(400) NOT NULL,
          secret_last4 NVARCHAR(4) NOT NULL,
          updated_at DATETIME2 NOT NULL,
          updated_by NVARCHAR(150) NULL
        )""")
        st["table"] = True

    async def load_row():
        await ensure_table()
        return await sql_fetch_one(
            "SELECT key_id, secret_enc, secret_last4, updated_at, updated_by FROM dbo.razorpay_settings WHERE id = 1")

    async def maybe_refresh(force: bool = False):
        now = time.monotonic()
        if not force and now - st["checked"] < REFRESH_SECONDS:
            return
        st["checked"] = now
        row = await load_row()
        version = str(row["updated_at"]) if row else "env"
        if version == st["version"]:
            return
        if row:
            secret = decrypt(row["secret_enc"], master_secret)
            if secret:
                apply_keys(row["key_id"], secret)
                st["version"], st["problem"] = version, ""
                logger.info("Razorpay keys switched to saved %s key", _mode(row["key_id"]))
                return
            st["problem"] = "The saved Key Secret cannot be read on this server. Please enter the keys again."
            logger.error("Saved Razorpay secret could not be decrypted; using server-file keys")
        apply_keys(*env_keys)
        st["version"] = version if row else "env"
        logger.info("Razorpay keys: using server-file keys")

    def _verify_with_razorpay(key_id: str, secret: str) -> None:
        import razorpay
        from razorpay.errors import BadRequestError
        try:
            razorpay.Client(auth=(key_id, secret)).order.all({"count": 1})
        except BadRequestError as e:
            msg = str(e).lower()
            if "auth" in msg or "key" in msg:
                raise HTTPException(400, "Razorpay did not accept these keys. Please check the Key ID and Key Secret.")
            raise HTTPException(400, f"Razorpay error: {e}")
        except HTTPException:
            raise
        except Exception as e:
            logger.warning("Razorpay key check failed: %s", type(e).__name__)
            raise HTTPException(502, "Could not reach Razorpay to check the keys. Please try again.")

    def _status(row) -> dict:
        if row and not st["problem"]:
            return {"source": "saved", "key_id": row["key_id"], "mode": _mode(row["key_id"]),
                    "secret_last4": row["secret_last4"],
                    "updated_at": str(row["updated_at"]), "updated_by": row["updated_by"],
                    "problem": ""}
        kid = env_keys[0]
        return {"source": "server_file", "key_id": kid or None, "mode": _mode(kid),
                "secret_last4": env_keys[1][-4:] if env_keys[1] else None,
                "updated_at": None, "updated_by": None, "problem": st["problem"]}

    @router.get("/admin/razorpay-settings")
    async def get_settings(user: dict = Depends(require_super_admin)):
        await maybe_refresh(force=True)
        return _status(await load_row())

    @router.put("/admin/razorpay-settings")
    async def save_settings(data: RazorpayKeysIn, user: dict = Depends(require_super_admin)):
        key_id, secret = data.key_id.strip(), data.key_secret.strip()
        mode = _mode(key_id)
        if not mode:
            raise HTTPException(400, "Key ID must look like rzp_live_XXXXXXXX (or rzp_test_ for testing).")
        if not SECRET_RE.fullmatch(secret):
            raise HTTPException(400, "Key Secret looks wrong. Copy it again from Razorpay (letters and numbers only).")
        if mode == "test" and not data.confirm_test:
            raise HTTPException(400, "These are TEST keys. Devotees' payments would not be real money. Tick the box to confirm.")
        await run_in_threadpool(_verify_with_razorpay, key_id, secret)
        await ensure_table()
        enc = encrypt(secret, master_secret)
        who = (user.get("full_name") or user.get("mobile") or user.get("id") or "")[:150]
        await sql_execute("DELETE FROM dbo.razorpay_settings WHERE id = 1")
        await sql_execute(
            "INSERT INTO dbo.razorpay_settings (id, key_id, secret_enc, secret_last4, updated_at, updated_by) "
            "VALUES (1, ?, ?, ?, SYSUTCDATETIME(), ?)", (key_id, enc, secret[-4:], who))
        logger.warning("Razorpay keys changed by %s to a %s key (%s...)", who, mode, key_id[:12])
        await maybe_refresh(force=True)
        return _status(await load_row())

    @router.delete("/admin/razorpay-settings")
    async def clear_settings(user: dict = Depends(require_super_admin)):
        await ensure_table()
        await sql_execute("DELETE FROM dbo.razorpay_settings WHERE id = 1")
        logger.warning("Saved Razorpay keys removed by %s; using server-file keys", user.get("full_name") or user.get("id"))
        st["problem"] = ""
        await maybe_refresh(force=True)
        return _status(None)

    return router, maybe_refresh
