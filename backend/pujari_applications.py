"""Pujari (Archaka) applications with a service agreement.

Pujaris cannot create their own accounts. A pujari fills the public
"Pujari (Archaka) Service Agreement" form; Super Admin reviews it and, on
approval, the pujari account is created (role "poojari"). Only Super Admin
can approve, reject or create pujari accounts.

Self-contained: server.py calls build_router(...) and includes the router.
The table is created on first use.

Privacy: the Aadhaar number and photo are only returned to Super Admin
(the list shows the Aadhaar number masked).
"""
from __future__ import annotations

import base64
import logging
import re
import secrets
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

logger = logging.getLogger("pujari_applications")

AGREEMENT_VERSION = "2026-11b"
RENEWAL_FEE_RUPEES = 2999   # from the 2nd year; the 1st year is free
PHOTO_TYPES = {"image/jpeg", "image/png", "image/webp"}
PHOTO_MAX_BYTES = 600 * 1024     # the apps shrink the photo first; nginx allows 1 MB per request

# Verhoeff check digit (used by Aadhaar numbers)
_D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],
      [4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],
      [8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]]
_P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],
      [9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]]


def _aadhaar_ok(n: str) -> bool:
    if not re.fullmatch(r"[2-9]\d{11}", n):
        return False
    c = 0
    for i, ch in enumerate(reversed(n)):
        c = _D[c][_P[i % 8][int(ch)]]
    return c == 0


def _mask_aadhaar(n: str) -> str:
    n = n or ""
    return ("XXXX XXXX " + n[-4:]) if len(n) == 12 else ""


def _one_year(d: date) -> date:
    """Last day of a 1-year period starting on d (e.g. 23 Nov 2026 -> 22 Nov 2027)."""
    try:
        end = d.replace(year=d.year + 1)
    except ValueError:            # 29 Feb
        end = d.replace(year=d.year + 1, day=28)
    return end - timedelta(days=1)


def _now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _iso(v):
    if isinstance(v, (datetime, date)):
        return v.isoformat()
    return v


class ApplicationIn(BaseModel):
    from_date: str
    to_date: Optional[str] = None   # ignored: always 1 year from from_date
    full_name: str
    address: str
    aadhaar: str
    mobile: str
    upi_id: str
    email: str
    photo: str                  # data:image/...;base64,...
    accept_terms: bool
    agreement_version: Optional[str] = None


class ApproveIn(BaseModel):
    password: Optional[str] = None   # empty -> a 6-digit temporary password is made and sent on WhatsApp
    note: Optional[str] = None


class RejectIn(BaseModel):
    note: Optional[str] = None


LIST_COLS = ("id, full_name, mobile, email, upi_id, address, aadhaar, from_date, to_date, status, "
             "admin_note, pujari_user_id, agreement_version, accepted_at, created_at, reviewed_at, reviewed_by")


def build_router(sql_fetch_one: Callable, sql_fetch_all: Callable, sql_execute: Callable,
                 require_super_admin: Callable, hash_password: Callable) -> APIRouter:
    router = APIRouter()
    ready = {"done": False}

    async def ensure_table():
        if ready["done"]:
            return
        await sql_execute("""
        IF OBJECT_ID('dbo.pujari_applications','U') IS NULL
        CREATE TABLE dbo.pujari_applications (
          id NVARCHAR(64) NOT NULL PRIMARY KEY,
          full_name NVARCHAR(150) NOT NULL,
          address NVARCHAR(600) NOT NULL,
          aadhaar NVARCHAR(12) NOT NULL,
          mobile NVARCHAR(10) NOT NULL,
          upi_id NVARCHAR(100) NOT NULL,
          email NVARCHAR(200) NOT NULL,
          photo_mime NVARCHAR(40) NULL,
          photo VARBINARY(MAX) NULL,
          from_date DATE NOT NULL,
          to_date DATE NOT NULL,
          agreement_version NVARCHAR(20) NULL,
          accepted_at DATETIME2 NULL,
          accepted_ip NVARCHAR(64) NULL,
          status NVARCHAR(20) NOT NULL DEFAULT 'pending',
          admin_note NVARCHAR(500) NULL,
          pujari_user_id NVARCHAR(64) NULL,
          reviewed_by NVARCHAR(64) NULL,
          reviewed_at DATETIME2 NULL,
          created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
        )""")
        ready["done"] = True

    def _out(r: dict, full: bool = False) -> dict:
        d = {k: _iso(v) for k, v in r.items() if k not in ("photo", "photo_mime", "aadhaar")}
        d["aadhaar_masked"] = _mask_aadhaar(r.get("aadhaar") or "")
        if full:
            d["aadhaar"] = r.get("aadhaar")
            if r.get("photo"):
                d["photo"] = f"data:{r.get('photo_mime') or 'image/jpeg'};base64," + base64.b64encode(bytes(r["photo"])).decode()
        return d

    # ---------- public: a pujari applies ----------
    @router.post("/pujari-applications")
    async def apply(data: ApplicationIn, request: Request):
        await ensure_table()
        name = (data.full_name or "").strip()
        address = (data.address or "").strip()
        aadhaar = re.sub(r"\D", "", data.aadhaar or "")
        mobile = re.sub(r"\D", "", data.mobile or "")
        if mobile.startswith("91") and len(mobile) == 12:
            mobile = mobile[2:]
        upi = (data.upi_id or "").strip()
        email = (data.email or "").strip().lower()
        if not data.accept_terms:
            raise HTTPException(400, "Please read and accept the service agreement")
        if len(name) < 3 or len(name) > 150:
            raise HTTPException(400, "Please enter your full name")
        if len(address) < 10 or len(address) > 600:
            raise HTTPException(400, "Please enter your full address")
        if not _aadhaar_ok(aadhaar):
            raise HTTPException(400, "Please enter a valid 12-digit Aadhaar number")
        if not re.fullmatch(r"[6-9]\d{9}", mobile):
            raise HTTPException(400, "Please enter a valid 10-digit mobile number")
        if not re.fullmatch(r"[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.-]{1,63}", upi):
            raise HTTPException(400, "Please enter a valid UPI ID (for example name@okaxis)")
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[A-Za-z]{2,}", email) or len(email) > 200:
            raise HTTPException(400, "Please enter a valid email address")
        try:
            d_from = date.fromisoformat(data.from_date[:10])
        except Exception:
            raise HTTPException(400, "Please choose the agreement start date")
        today = datetime.now(timezone.utc).date()
        if d_from < today - timedelta(days=1) or d_from > today + timedelta(days=90):
            raise HTTPException(400, "The start date must be between today and the next 90 days")
        d_to = _one_year(d_from)   # the agreement is always for 1 year (free); renewal after that
        head, _, b64 = (data.photo or "").partition(",")
        mime = head[5:].split(";")[0].strip().lower() if head.startswith("data:") else ""
        if mime == "image/jpg":
            mime = "image/jpeg"
        if mime not in PHOTO_TYPES or ";base64" not in head:
            raise HTTPException(400, "Please add your photo (JPG or PNG)")
        try:
            raw = base64.b64decode(b64, validate=False)
        except Exception:
            raise HTTPException(400, "The photo could not be read")
        if not raw or len(raw) > PHOTO_MAX_BYTES:
            raise HTTPException(400, "The photo is too large; please choose a smaller one")
        sig_ok = {"image/jpeg": raw[:3] == b"\xff\xd8\xff", "image/png": raw[:8] == b"\x89PNG\r\n\x1a\n",
                  "image/webp": raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"}[mime]
        if not sig_ok:
            raise HTTPException(400, "The photo is not a valid image")

        if await sql_fetch_one("SELECT id FROM dbo.users WHERE mobile = ? AND role = 'poojari'", (mobile,)):
            raise HTTPException(400, "A pujari account already exists for this mobile number. Please sign in.")
        if await sql_fetch_one("SELECT id FROM dbo.pujari_applications WHERE mobile = ? AND status = 'pending'", (mobile,)):
            raise HTTPException(400, "An application for this mobile number is already waiting for approval")
        ip = (request.headers.get("x-real-ip") or request.headers.get("x-forwarded-for", "").split(",")[0]
              or (request.client.host if request.client else ""))[:64]
        recent = await sql_fetch_one(
            "SELECT COUNT(*) AS n FROM dbo.pujari_applications WHERE accepted_ip = ? AND created_at > DATEADD(hour, -1, SYSUTCDATETIME())",
            (ip,))
        if recent and int(recent.get("n") or 0) >= 5:
            raise HTTPException(429, "Too many applications. Please try again later.")

        app_id = str(uuid.uuid4())
        await sql_execute(
            "INSERT INTO dbo.pujari_applications (id, full_name, address, aadhaar, mobile, upi_id, email, photo_mime, photo, "
            "from_date, to_date, agreement_version, accepted_at, accepted_ip, status) "
            "VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending')",
            (app_id, name, address, aadhaar, mobile, upi, email, mime, raw, d_from, d_to,
             (data.agreement_version or AGREEMENT_VERSION)[:20], _now(), ip))
        logger.info("pujari application %s from %s", app_id, mobile[-4:])
        return {"id": app_id, "status": "pending", "created_at": _now().isoformat(),
                "from_date": d_from.isoformat(), "to_date": d_to.isoformat()}

    # ---------- Super Admin ----------
    @router.get("/admin/pujari-applications")
    async def list_apps(status: Optional[str] = None, user: dict = Depends(require_super_admin)):
        await ensure_table()
        if status in ("pending", "approved", "rejected"):
            rows = await sql_fetch_all(
                f"SELECT TOP 500 {LIST_COLS} FROM dbo.pujari_applications WHERE status = ? ORDER BY created_at DESC", (status,))
        else:
            rows = await sql_fetch_all(f"SELECT TOP 500 {LIST_COLS} FROM dbo.pujari_applications ORDER BY created_at DESC")
        return [_out(r) for r in rows]

    @router.get("/admin/pujari-applications/{app_id}")
    async def get_app(app_id: str, user: dict = Depends(require_super_admin)):
        await ensure_table()
        r = await sql_fetch_one("SELECT * FROM dbo.pujari_applications WHERE id = ?", (app_id[:64],))
        if not r:
            raise HTTPException(404, "Application not found")
        return _out(r, full=True)

    @router.post("/admin/pujari-applications/{app_id}/approve")
    async def approve(app_id: str, data: ApproveIn, user: dict = Depends(require_super_admin)):
        await ensure_table()
        r = await sql_fetch_one("SELECT * FROM dbo.pujari_applications WHERE id = ?", (app_id[:64],))
        if not r:
            raise HTTPException(404, "Application not found")
        if r["status"] != "pending":
            raise HTTPException(400, f"This application is already {r['status']}")
        # 5 Dec 2026: temporary password, sent to the pujari on WhatsApp (sri_otp template, code <= 15 chars);
        # the pujari must set a new password at first sign-in (users.must_change_password).
        password = (data.password or "").strip()
        if not password:
            password = f"{secrets.randbelow(1_000_000):06d}"
        if len(password) < 6:
            raise HTTPException(400, "Password must be at least 6 characters")
        if await sql_fetch_one("SELECT id FROM dbo.users WHERE mobile = ?", (r["mobile"],)):
            raise HTTPException(400, "A user with this mobile number already exists. Change that user's role in Users instead.")
        email = r.get("email") or ""
        if email and await sql_fetch_one("SELECT id FROM dbo.users WHERE email = ?", (email,)):
            email = ""  # email already used by another account: keep the account without it
        u_id = str(uuid.uuid4())
        await sql_execute(
            "INSERT INTO dbo.users (id, full_name, mobile, email, address, city, pincode, password_hash, role, "
            "is_active, verified, upi_id, created_at, must_change_password) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1)",
            (u_id, r["full_name"], r["mobile"], email, (r.get("address") or "")[:500], "", "",
             hash_password(password), "poojari", 1, 1, r.get("upi_id"), _now()))
        await sql_execute(
            "UPDATE dbo.pujari_applications SET status='approved', pujari_user_id=?, reviewed_by=?, reviewed_at=?, admin_note=? WHERE id=?",
            (u_id, user["id"], _now(), (data.note or "")[:500] or None, r["id"]))
        sent = False
        approved_msg = False
        try:
            import whatsapp_service
            if whatsapp_service.is_configured():
                # 1) "Application Approved" (name + agreement period), 2) the temporary password as a code.
                def _d(v):
                    try:
                        return (v if isinstance(v, date) else date.fromisoformat(str(v)[:10])).strftime("%d %b %Y")
                    except Exception:
                        return str(v or "")[:20]
                try:
                    approved_msg = bool(await whatsapp_service.send_pujari_approved(
                        r["mobile"], r.get("full_name") or "", _d(r.get("from_date")), _d(r.get("to_date"))))
                except Exception:
                    logger.exception("pujari approve: approved message failed for %s", r["id"])
                if len(password) <= 15:
                    sent = bool(await whatsapp_service.send_otp(r["mobile"], password))
        except Exception:
            logger.exception("pujari approve: WhatsApp send failed for %s", r["id"])
        out = {"ok": True, "pujari_user_id": u_id, "mobile": r["mobile"], "full_name": r["full_name"],
               "whatsapp_sent": sent, "approved_message_sent": approved_msg}
        if not sent:
            out["temp_password"] = password   # Super Admin shares it by hand when WhatsApp did not go
        return out

    @router.post("/admin/pujari-applications/{app_id}/reject")
    async def reject(app_id: str, data: RejectIn, user: dict = Depends(require_super_admin)):
        await ensure_table()
        r = await sql_fetch_one("SELECT id, status FROM dbo.pujari_applications WHERE id = ?", (app_id[:64],))
        if not r:
            raise HTTPException(404, "Application not found")
        if r["status"] != "pending":
            raise HTTPException(400, f"This application is already {r['status']}")
        await sql_execute(
            "UPDATE dbo.pujari_applications SET status='rejected', reviewed_by=?, reviewed_at=?, admin_note=? WHERE id=?",
            (user["id"], _now(), (data.note or "")[:500] or None, r["id"]))
        return {"ok": True}

    return router
