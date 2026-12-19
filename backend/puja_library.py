"""Puja Vidhanam library: step-by-step puja procedures in many languages.

Self-contained module: server.py only calls `build_router(...)` and includes the
router. Tables are created on first use (IF OBJECT_ID ... IS NULL), and one
starter puja is seeded only when the tables are first created.

Content model
  puja_categories  (festivals, vratas, nomulu, stotras, ...)
  puja_vidhanams   (one puja; per-language title/subtitle/deity as JSON)
  puja_sections    (ordered parts of a puja)
  puja_steps       (ordered steps: instruction / mantra / items)

Every text field is a JSON object keyed by language code ("te", "en", "hi", ...).
Mantras are stored once in Telugu script; the apps convert them to other
scripts, and an editor may store a manual override per script.
`languages` on a puja maps language -> "published" | "draft"; the public API
returns everything, and the readers only offer published languages for the
instruction text.
"""
from __future__ import annotations

import asyncio
import base64
import json
import logging
import re
import uuid
from datetime import datetime
from typing import Any, Callable, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field

logger = logging.getLogger("puja_library")

LANGS = ["te", "en", "hi", "ta", "kn", "ml", "bn", "mr"]
STEP_KINDS = {"instruction", "mantra", "items"}
IMG_PREFIX = "/api/puja-library/images/"
IMG_TYPES = {"image/jpeg", "image/png", "image/webp"}
IMG_MAX_BYTES = 700 * 1024          # the apps shrink photos before upload; nginx allows 1 MB per request
_SLUG_RE = re.compile(r"[^a-z0-9]+")

_TABLES_SQL = [
    """IF OBJECT_ID('dbo.puja_categories','U') IS NULL BEGIN
         CREATE TABLE dbo.puja_categories (
           id NVARCHAR(64) NOT NULL PRIMARY KEY,
           slug NVARCHAR(120) NOT NULL,
           name_json NVARCHAR(MAX) NOT NULL,
           sort_order INT NOT NULL DEFAULT 0,
           created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
         );
       END""",
    """IF OBJECT_ID('dbo.puja_vidhanams','U') IS NULL BEGIN
         CREATE TABLE dbo.puja_vidhanams (
           id NVARCHAR(64) NOT NULL PRIMARY KEY,
           slug NVARCHAR(160) NOT NULL,
           category_id NVARCHAR(64) NULL,
           title_json NVARCHAR(MAX) NOT NULL,
           subtitle_json NVARCHAR(MAX) NULL,
           deity_json NVARCHAR(MAX) NULL,
           cover_image NVARCHAR(MAX) NULL,
           duration NVARCHAR(60) NULL,
           pooja_id NVARCHAR(64) NULL,
           languages_json NVARCHAR(MAX) NULL,
           is_published BIT NOT NULL DEFAULT 0,
           sort_order INT NOT NULL DEFAULT 0,
           created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
           updated_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
         );
         CREATE UNIQUE INDEX UX_puja_vidhanams_slug ON dbo.puja_vidhanams(slug);
       END""",
    """IF OBJECT_ID('dbo.puja_sections','U') IS NULL BEGIN
         CREATE TABLE dbo.puja_sections (
           id NVARCHAR(64) NOT NULL PRIMARY KEY,
           vidhanam_id NVARCHAR(64) NOT NULL,
           title_json NVARCHAR(MAX) NOT NULL,
           sort_order INT NOT NULL DEFAULT 0
         );
         CREATE INDEX IX_puja_sections_v ON dbo.puja_sections(vidhanam_id);
       END""",
    """IF OBJECT_ID('dbo.puja_steps','U') IS NULL BEGIN
         CREATE TABLE dbo.puja_steps (
           id NVARCHAR(64) NOT NULL PRIMARY KEY,
           section_id NVARCHAR(64) NOT NULL,
           kind NVARCHAR(20) NOT NULL DEFAULT 'instruction',
           text_json NVARCHAR(MAX) NULL,
           mantra_json NVARCHAR(MAX) NULL,
           meaning_json NVARCHAR(MAX) NULL,
           sort_order INT NOT NULL DEFAULT 0
         );
         CREATE INDEX IX_puja_steps_s ON dbo.puja_steps(section_id);
       END""",
    """IF COL_LENGTH('dbo.puja_steps','image_url') IS NULL
         ALTER TABLE dbo.puja_steps ADD image_url NVARCHAR(500) NULL""",
    """IF OBJECT_ID('dbo.puja_images','U') IS NULL BEGIN
         CREATE TABLE dbo.puja_images (
           id NVARCHAR(64) NOT NULL PRIMARY KEY,
           vidhanam_id NVARCHAR(64) NULL,
           mime NVARCHAR(40) NOT NULL,
           data VARBINARY(MAX) NOT NULL,
           created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
         );
         CREATE INDEX IX_puja_images_v ON dbo.puja_images(vidhanam_id);
       END""",
    """IF OBJECT_ID('dbo.puja_seed_log','U') IS NULL
         CREATE TABLE dbo.puja_seed_log (
           slug NVARCHAR(200) NOT NULL PRIMARY KEY,
           added_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
         )""",
]


# ----------------------------- helpers ---------------------------------------
def _id() -> str:
    return str(uuid.uuid4())


def _slugify(text: str) -> str:
    s = _SLUG_RE.sub("-", (text or "").lower()).strip("-")
    return s[:150] or _id()[:8]


def _lang_map(value: Any) -> Dict[str, str]:
    """Keep only known language keys with string values; drop empties."""
    if not isinstance(value, dict):
        return {}
    out = {}
    for k, v in value.items():
        if k in LANGS and isinstance(v, str) and v.strip():
            out[k] = v.strip()
    return out


def _languages(value: Any) -> Dict[str, str]:
    if not isinstance(value, dict):
        return {"te": "published"}
    out = {k: ("published" if v == "published" else "draft") for k, v in value.items() if k in LANGS}
    out.setdefault("te", "published")
    return out


def _loads(v: Any, default):
    if v is None or v == "":
        return default
    if isinstance(v, (dict, list)):
        return v
    try:
        return json.loads(v)
    except Exception:
        return default


def _dumps(v: Any) -> str:
    return json.dumps(v, ensure_ascii=False)


def _image_ref(value: Optional[str], what: str) -> Optional[str]:
    """Only uploaded library images or plain https links are stored (never inline base64)."""
    v = (value or "").strip()
    if not v:
        return None
    if v.startswith(IMG_PREFIX) and len(v) <= 200:
        return v
    if v.startswith("https://") and len(v) <= 500:
        return v
    raise HTTPException(400, f"{what}: please upload the image again")


# ----------------------------- models ----------------------------------------
class CategoryIn(BaseModel):
    name: Dict[str, str]
    slug: Optional[str] = None
    sort_order: int = 0


class StepIn(BaseModel):
    kind: str = "instruction"
    text: Dict[str, str] = Field(default_factory=dict)
    mantra: Dict[str, str] = Field(default_factory=dict)   # "te" = source; other keys = manual script overrides
    meaning: Dict[str, str] = Field(default_factory=dict)
    image: Optional[str] = None


class ImageIn(BaseModel):
    data_url: str


class SectionIn(BaseModel):
    title: Dict[str, str]
    steps: List[StepIn] = Field(default_factory=list)


class VidhanamIn(BaseModel):
    title: Dict[str, str]
    slug: Optional[str] = None
    category_id: Optional[str] = None
    subtitle: Dict[str, str] = Field(default_factory=dict)
    deity: Dict[str, str] = Field(default_factory=dict)
    cover_image: Optional[str] = None
    duration: Optional[str] = None
    pooja_id: Optional[str] = None
    languages: Dict[str, str] = Field(default_factory=lambda: {"te": "published"})
    is_published: bool = False
    sort_order: int = 0
    sections: Optional[List[SectionIn]] = None   # when given, replaces all sections/steps


# ----------------------------- router ----------------------------------------
def build_router(
    sql_fetch_one: Callable, sql_fetch_all: Callable, sql_execute: Callable,
    get_conn: Callable, require_super_admin: Callable,
) -> APIRouter:
    router = APIRouter()
    state = {"ready": False}
    lock = asyncio.Lock()

    async def ensure_tables():
        if state["ready"]:
            return
        async with lock:
            if state["ready"]:
                return
            existed = await sql_fetch_one("SELECT OBJECT_ID('dbo.puja_vidhanams','U') AS oid")
            for stmt in _TABLES_SQL:
                try:
                    await sql_execute(stmt)
                except Exception as e:  # another worker may have created it at the same moment
                    logger.warning("puja_library table init: %s", e)
            if not (existed and existed.get("oid")):
                try:
                    await _seed()
                except Exception as e:
                    logger.error("puja_library seed failed: %s", e)
            try:
                await _add_new_pujas()
            except Exception as e:
                logger.error("puja_library additions failed: %s", e)
            state["ready"] = True

    def _write_tree(cur, vid: str, sections: List[SectionIn]):
        cur.execute(
            "DELETE FROM dbo.puja_steps WHERE section_id IN (SELECT id FROM dbo.puja_sections WHERE vidhanam_id=%s)", (vid,))
        cur.execute("DELETE FROM dbo.puja_sections WHERE vidhanam_id=%s", (vid,))
        for si, sec in enumerate(sections):
            sid = _id()
            title = _lang_map(sec.title)
            if not title:
                raise HTTPException(400, f"Section {si + 1} needs a title")
            cur.execute(
                "INSERT INTO dbo.puja_sections (id, vidhanam_id, title_json, sort_order) VALUES (%s,%s,%s,%s)",
                (sid, vid, _dumps(title), si))
            for ti, st in enumerate(sec.steps):
                kind = st.kind if st.kind in STEP_KINDS else "instruction"
                cur.execute(
                    "INSERT INTO dbo.puja_steps (id, section_id, kind, text_json, mantra_json, meaning_json, image_url, sort_order) "
                    "VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",
                    (_id(), sid, kind, _dumps(_lang_map(st.text)), _dumps(_lang_map(st.mantra)),
                     _dumps(_lang_map(st.meaning)), _image_ref(st.image, f"Section {si + 1}, step {ti + 1} photo"), ti))

    def _save_vidhanam_sync(vid: Optional[str], data: VidhanamIn) -> str:
        title = _lang_map(data.title)
        if not title.get("te") and not title.get("en"):
            raise HTTPException(400, "Title in Telugu or English is required")
        slug = _slugify(data.slug or title.get("en") or title.get("te"))
        conn = get_conn()
        try:
            cur = conn.cursor()
            cur.execute("SELECT id FROM dbo.puja_vidhanams WHERE slug=%s", (slug,))
            row = cur.fetchone()
            if row and (vid is None or row["id"] != vid):
                raise HTTPException(409, f"Another puja already uses the web address '{slug}'")
            params = (
                slug, data.category_id or None, _dumps(title), _dumps(_lang_map(data.subtitle)),
                _dumps(_lang_map(data.deity)), _image_ref(data.cover_image, "Cover image"), (data.duration or None),
                (data.pooja_id or None), _dumps(_languages(data.languages)), 1 if data.is_published else 0,
                int(data.sort_order or 0),
            )
            if vid is None:
                vid = _id()
                cur.execute(
                    "INSERT INTO dbo.puja_vidhanams (slug, category_id, title_json, subtitle_json, deity_json, cover_image, "
                    "duration, pooja_id, languages_json, is_published, sort_order, id) "
                    "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)", params + (vid,))
            else:
                cur.execute(
                    "UPDATE dbo.puja_vidhanams SET slug=%s, category_id=%s, title_json=%s, subtitle_json=%s, deity_json=%s, "
                    "cover_image=%s, duration=%s, pooja_id=%s, languages_json=%s, is_published=%s, sort_order=%s, "
                    "updated_at=SYSUTCDATETIME() WHERE id=%s", params + (vid,))
                if cur.rowcount == 0:
                    raise HTTPException(404, "Puja not found")
            if data.sections is not None:
                _write_tree(cur, vid, data.sections)
            # images: claim the ones this puja uses, drop the ones it no longer uses
            used = ("SELECT cover_image AS u FROM dbo.puja_vidhanams WHERE id=%s UNION ALL "
                    "SELECT t.image_url FROM dbo.puja_steps t JOIN dbo.puja_sections s ON s.id = t.section_id "
                    "WHERE s.vidhanam_id=%s")
            cur.execute(f"UPDATE dbo.puja_images SET vidhanam_id=%s WHERE CONCAT(%s, id) IN ({used})",
                        (vid, IMG_PREFIX, vid, vid))
            cur.execute(f"DELETE FROM dbo.puja_images WHERE vidhanam_id=%s AND CONCAT(%s, id) NOT IN "
                        f"(SELECT ISNULL(u, '') FROM ({used}) x)", (vid, IMG_PREFIX, vid, vid))
            conn.commit()
            return vid
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    async def _seed():
        from puja_library_seed import CATEGORIES, STARTER
        from puja_katha import add_katha
        ids = {}
        for i, (slug, name) in enumerate(CATEGORIES):
            ids[slug] = _id()
            await sql_execute(
                "INSERT INTO dbo.puja_categories (id, slug, name_json, sort_order) VALUES (?,?,?,?)",
                (ids[slug], slug, _dumps(name), i))
        starters = [dict(SEED_VINAYAKA, category="festivals", sort_order=1)] + STARTER
        for item in starters:
            item = add_katha(item)
            data = VidhanamIn(**{k: v for k, v in item.items() if k != "category"})
            data.category_id = ids.get(item.get("category", "festivals"))
            try:
                await asyncio.to_thread(_save_vidhanam_sync, None, data)
            except Exception as e:
                logger.error("puja_library seed %s failed: %s", item.get("slug"), e)
        logger.info("puja_library: seeded %d categories and %d pujas", len(CATEGORIES), len(starters))

    async def _add_new_pujas():
        """Pujas added after the first seed: each is inserted once, then remembered in
        puja_seed_log, so a puja the Super Admin deletes later is not added back."""
        from puja_additions import ADDITIONS
        done = {r["slug"] for r in await sql_fetch_all("SELECT slug FROM dbo.puja_seed_log", ())}
        todo = [it for it in ADDITIONS if it["slug"] not in done]
        if not todo:
            return
        cats = {r["slug"]: r["id"] for r in await sql_fetch_all("SELECT id, slug FROM dbo.puja_categories", ())}
        for item in todo:
            slug = item["slug"]
            try:
                exists = await sql_fetch_one("SELECT id FROM dbo.puja_vidhanams WHERE slug=?", (slug,))
                if not exists:
                    data = VidhanamIn(**{k: v for k, v in item.items() if k != "category"})
                    data.category_id = cats.get(item.get("category"))
                    await asyncio.to_thread(_save_vidhanam_sync, None, data)
                    logger.info("puja_library: added %s", slug)
                await sql_execute("INSERT INTO dbo.puja_seed_log (slug) VALUES (?)", (slug,))
            except Exception as e:  # e.g. the other worker added it at the same moment
                logger.warning("puja_library addition %s: %s", slug, e)

    def _cat_out(r):
        return {"id": r["id"], "slug": r["slug"], "name": _loads(r.get("name_json"), {}), "sort_order": r.get("sort_order", 0)}

    def _v_out(r, counts=None):
        out = {
            "id": r["id"], "slug": r["slug"], "category_id": r.get("category_id"),
            "title": _loads(r.get("title_json"), {}), "subtitle": _loads(r.get("subtitle_json"), {}),
            "deity": _loads(r.get("deity_json"), {}), "cover_image": r.get("cover_image") or "",
            "duration": r.get("duration") or "", "pooja_id": r.get("pooja_id") or "",
            "languages": _languages(_loads(r.get("languages_json"), {})),
            "is_published": bool(r.get("is_published")), "sort_order": r.get("sort_order", 0),
            "updated_at": r.get("updated_at"),
        }
        if counts is not None:
            out.update(counts.get(r["id"], {"sections": 0, "steps": 0}))
        return out

    async def _counts():
        rows = await sql_fetch_all(
            "SELECT s.vidhanam_id AS vid, COUNT(DISTINCT s.id) AS sections, COUNT(t.id) AS steps "
            "FROM dbo.puja_sections s LEFT JOIN dbo.puja_steps t ON t.section_id = s.id GROUP BY s.vidhanam_id")
        return {r["vid"]: {"sections": r["sections"], "steps": r["steps"]} for r in rows}

    async def _full(row):
        secs = await sql_fetch_all(
            "SELECT id, title_json, sort_order FROM dbo.puja_sections WHERE vidhanam_id=? ORDER BY sort_order", (row["id"],))
        steps = await sql_fetch_all(
            "SELECT t.id, t.section_id, t.kind, t.text_json, t.mantra_json, t.meaning_json, t.image_url, t.sort_order "
            "FROM dbo.puja_steps t JOIN dbo.puja_sections s ON s.id = t.section_id WHERE s.vidhanam_id=? "
            "ORDER BY t.sort_order", (row["id"],))
        by_sec: Dict[str, list] = {}
        for t in steps:
            by_sec.setdefault(t["section_id"], []).append({
                "id": t["id"], "kind": t["kind"], "text": _loads(t.get("text_json"), {}),
                "mantra": _loads(t.get("mantra_json"), {}), "meaning": _loads(t.get("meaning_json"), {}),
                "image": t.get("image_url") or "",
            })
        out = _v_out(row)
        out["sections"] = [{"id": s["id"], "title": _loads(s.get("title_json"), {}), "steps": by_sec.get(s["id"], [])} for s in secs]
        out["sections_count"] = len(secs)
        out["steps_count"] = len(steps)
        return out

    # ---------- public ----------
    @router.get("/puja-library")
    async def public_library():
        await ensure_tables()
        cats = await sql_fetch_all("SELECT * FROM dbo.puja_categories ORDER BY sort_order, created_at")
        rows = await sql_fetch_all(
            "SELECT id, slug, category_id, title_json, subtitle_json, deity_json, cover_image, duration, pooja_id, "
            "languages_json, is_published, sort_order, updated_at FROM dbo.puja_vidhanams WHERE is_published=1 "
            "ORDER BY sort_order, created_at")
        counts = await _counts()
        return {"categories": [_cat_out(c) for c in cats], "items": [_v_out(r, counts) for r in rows]}

    @router.get("/puja-library/{slug}")
    async def public_vidhanam(slug: str):
        await ensure_tables()
        row = await sql_fetch_one("SELECT * FROM dbo.puja_vidhanams WHERE slug=? AND is_published=1", (slug,))
        if not row:
            raise HTTPException(404, "Puja not found")
        return await _full(row)

    @router.get("/puja-library/images/{img_id}")
    async def public_image(img_id: str):
        await ensure_tables()
        row = await sql_fetch_one("SELECT mime, data FROM dbo.puja_images WHERE id=?", (img_id[:64],))
        if not row:
            raise HTTPException(404, "Image not found")
        # an id never changes content (a new upload gets a new id), so browsers may keep it for a year
        return Response(content=bytes(row["data"]), media_type=row["mime"],
                        headers={"Cache-Control": "public, max-age=31536000, immutable"})

    # ---------- super admin ----------
    @router.post("/admin/puja-images")
    async def admin_upload_image(data: ImageIn, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        head, _, b64 = (data.data_url or "").partition(",")
        mime = head[5:].split(";")[0].strip().lower() if head.startswith("data:") else ""
        if mime == "image/jpg":
            mime = "image/jpeg"
        if mime not in IMG_TYPES or ";base64" not in head:
            raise HTTPException(400, "Please choose a JPG, PNG or WebP photo")
        try:
            raw = base64.b64decode(b64, validate=False)
        except Exception:
            raise HTTPException(400, "The photo could not be read")
        if not raw or len(raw) > IMG_MAX_BYTES:
            raise HTTPException(400, "The photo is too large; please choose a smaller one")
        sigs = {"image/jpeg": raw[:3] == b"\xff\xd8\xff", "image/png": raw[:8] == b"\x89PNG\r\n\x1a\n",
                "image/webp": raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"}
        if not sigs[mime]:
            raise HTTPException(400, "The file is not a valid photo")
        img_id = _id()
        # photos chosen but never saved into a puja are removed after a day
        await sql_execute("DELETE FROM dbo.puja_images WHERE vidhanam_id IS NULL AND created_at < DATEADD(day, -1, SYSUTCDATETIME())")
        await sql_execute("INSERT INTO dbo.puja_images (id, mime, data) VALUES (?,?,?)", (img_id, mime, raw))
        return {"id": img_id, "url": IMG_PREFIX + img_id}

    @router.get("/admin/puja-library")
    async def admin_library(user: dict = Depends(require_super_admin)):
        await ensure_tables()
        cats = await sql_fetch_all("SELECT * FROM dbo.puja_categories ORDER BY sort_order, created_at")
        rows = await sql_fetch_all("SELECT * FROM dbo.puja_vidhanams ORDER BY sort_order, created_at")
        counts = await _counts()
        return {"categories": [_cat_out(c) for c in cats], "items": [_v_out(r, counts) for r in rows]}

    @router.get("/admin/puja-library/{vid}")
    async def admin_get(vid: str, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        row = await sql_fetch_one("SELECT * FROM dbo.puja_vidhanams WHERE id=?", (vid,))
        if not row:
            raise HTTPException(404, "Puja not found")
        return await _full(row)

    @router.post("/admin/puja-library")
    async def admin_create(data: VidhanamIn, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        vid = await asyncio.to_thread(_save_vidhanam_sync, None, data)
        return await _full(await sql_fetch_one("SELECT * FROM dbo.puja_vidhanams WHERE id=?", (vid,)))

    @router.put("/admin/puja-library/{vid}")
    async def admin_update(vid: str, data: VidhanamIn, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        await asyncio.to_thread(_save_vidhanam_sync, vid, data)
        return await _full(await sql_fetch_one("SELECT * FROM dbo.puja_vidhanams WHERE id=?", (vid,)))

    @router.delete("/admin/puja-library/{vid}")
    async def admin_delete(vid: str, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        await sql_execute(
            "DELETE FROM dbo.puja_steps WHERE section_id IN (SELECT id FROM dbo.puja_sections WHERE vidhanam_id=?)", (vid,))
        await sql_execute("DELETE FROM dbo.puja_sections WHERE vidhanam_id=?", (vid,))
        n = await sql_execute("DELETE FROM dbo.puja_vidhanams WHERE id=?", (vid,))
        await sql_execute("DELETE FROM dbo.puja_images WHERE vidhanam_id=?", (vid,))
        if not n:
            raise HTTPException(404, "Puja not found")
        return {"ok": True}

    @router.post("/admin/puja-categories")
    async def admin_cat_create(data: CategoryIn, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        name = _lang_map(data.name)
        if not name:
            raise HTTPException(400, "Category name is required")
        cid = _id()
        await sql_execute(
            "INSERT INTO dbo.puja_categories (id, slug, name_json, sort_order) VALUES (?,?,?,?)",
            (cid, _slugify(data.slug or name.get("en") or name.get("te")), _dumps(name), int(data.sort_order or 0)))
        return _cat_out(await sql_fetch_one("SELECT * FROM dbo.puja_categories WHERE id=?", (cid,)))

    @router.put("/admin/puja-categories/{cid}")
    async def admin_cat_update(cid: str, data: CategoryIn, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        name = _lang_map(data.name)
        if not name:
            raise HTTPException(400, "Category name is required")
        n = await sql_execute(
            "UPDATE dbo.puja_categories SET name_json=?, sort_order=? WHERE id=?", (_dumps(name), int(data.sort_order or 0), cid))
        if not n:
            raise HTTPException(404, "Category not found")
        return _cat_out(await sql_fetch_one("SELECT * FROM dbo.puja_categories WHERE id=?", (cid,)))

    @router.delete("/admin/puja-categories/{cid}")
    async def admin_cat_delete(cid: str, user: dict = Depends(require_super_admin)):
        await ensure_tables()
        used = await sql_fetch_one("SELECT COUNT(*) AS n FROM dbo.puja_vidhanams WHERE category_id=?", (cid,))
        if used and used.get("n"):
            raise HTTPException(409, "Move or delete the pujas in this category first")
        await sql_execute("DELETE FROM dbo.puja_categories WHERE id=?", (cid,))
        return {"ok": True}

    return router


# ----------------------------- starter content -------------------------------
# Traditional, public-domain mantras. Telugu is the source; English is published;
# Hindi is a draft for review. Mantras are converted to other scripts by the apps.
def _s(kind, te="", en="", hi="", mantra="", m_te="", m_en="", m_hi=""):
    return {
        "kind": kind,
        "text": {k: v for k, v in {"te": te, "en": en, "hi": hi}.items() if v},
        "mantra": {"te": mantra} if mantra else {},
        "meaning": {k: v for k, v in {"te": m_te, "en": m_en, "hi": m_hi}.items() if v},
    }


SEED_VINAYAKA = {
    "slug": "vinayaka-chavithi",
    "title": {"te": "వినాయక చవితి పూజా విధానము", "en": "Vinayaka Chavithi Puja Vidhanam", "hi": "विनायक चतुर्थी पूजा विधि"},
    "subtitle": {
        "te": "భాద్రపద శుద్ధ చవితి నాడు ఇంట్లో చేసుకునే వినాయక పూజ",
        "en": "The Ganesha puja performed at home on Bhadrapada Shukla Chaturthi",
        "hi": "भाद्रपद शुक्ल चतुर्थी को घर पर की जाने वाली गणेश पूजा",
    },
    "deity": {"te": "శ్రీ వరసిద్ధి వినాయకుడు", "en": "Sri Varasiddhi Vinayaka", "hi": "श्री वरसिद्धि विनायक"},
    "duration": "45 min",
    "languages": {"te": "published", "en": "published", "hi": "draft"},
    "is_published": True,
    "sections": [
        {"title": {"te": "పరిచయం", "en": "Introduction", "hi": "परिचय"}, "steps": [
            _s("instruction",
               te="వినాయక చవితి భాద్రపద మాసం శుద్ధ చవితి నాడు జరుపుకునే పండుగ. ఏ పని ప్రారంభించినా ముందుగా విఘ్నాలు తొలగించే వినాయకుడిని పూజిస్తాము.",
               en="Vinayaka Chavithi falls on the fourth day of the bright half of Bhadrapada. Lord Vinayaka, the remover of obstacles, is worshipped first before any new beginning.",
               hi="विनायक चतुर्थी भाद्रपद मास की शुक्ल चतुर्थी को मनाई जाती है। किसी भी कार्य के आरंभ में विघ्नहर्ता विनायक की पूजा सबसे पहले की जाती है।"),
            _s("instruction",
               te="ఈ పూజను శుచిగా, ప్రశాంతమైన మనసుతో చేయండి. ప్రతి దశలోని సూచనలు చదివి, మంత్రాలను స్పష్టంగా పఠించండి.",
               en="Perform the puja with a clean body and a calm mind. Read the instruction in each step and chant the mantras clearly.",
               hi="शुद्ध होकर, शांत मन से यह पूजा करें। हर चरण का निर्देश पढ़ें और मंत्रों का स्पष्ट उच्चारण करें।"),
        ]},
        {"title": {"te": "పూజకు కావాల్సిన సామాగ్రి", "en": "Puja items", "hi": "पूजा सामग्री"}, "steps": [
            _s("items",
               te="మట్టి వినాయక విగ్రహం\nపాలవెల్లి, మామిడి ఆకులు\nపసుపు, కుంకుమ, గంధం, అక్షతలు\nపువ్వులు, 21 రకాల పత్రి\nదీపం, నూనె / నెయ్యి, ఒత్తులు\nఅగరుబత్తి, కర్పూరం\nకొబ్బరికాయ, అరటిపండ్లు, తమలపాకులు, వక్కలు\nఉండ్రాళ్లు, కుడుములు, పాయసం (నైవేద్యం)\nపంచామృతం, శుద్ధ జలం, కలశం",
               en="Clay Ganesha idol\nPalavelli (decorative frame) and mango leaves\nTurmeric, kumkum, sandal paste, akshata (rice with turmeric)\nFlowers and 21 kinds of leaves (patri)\nLamp, oil or ghee, cotton wicks\nIncense sticks, camphor\nCoconut, bananas, betel leaves, betel nuts\nUndrallu, kudumulu, payasam (naivedyam)\nPanchamrutam, clean water, kalasham",
               hi="मिट्टी की गणेश प्रतिमा\nपालवेल्ली और आम के पत्ते\nहल्दी, कुमकुम, चंदन, अक्षत\nफूल और 21 प्रकार के पत्ते (पत्री)\nदीपक, तेल या घी, बत्ती\nअगरबत्ती, कपूर\nनारियल, केले, पान के पत्ते, सुपारी\nमोदक, कुडुमुलु, पायसम (नैवेद्य)\nपंचामृत, शुद्ध जल, कलश"),
        ]},
        {"title": {"te": "పూజకు ముందు సిద్ధం", "en": "Preparation", "hi": "पूजा की तैयारी"}, "steps": [
            _s("instruction",
               te="ఇల్లు శుభ్రం చేసి, పూజా స్థలాన్ని ముగ్గులతో అలంకరించండి. ఒక పీట మీద బియ్యం పోసి, తూర్పు ముఖంగా వినాయక విగ్రహాన్ని ఉంచండి.",
               en="Clean the house and decorate the puja place with a rangoli. Spread rice on a low stool and place the Ganesha idol facing east.",
               hi="घर साफ करें और पूजा स्थान को रंगोली से सजाएँ। एक चौकी पर चावल बिछाकर गणेश प्रतिमा को पूर्व की ओर मुख करके रखें।"),
            _s("instruction",
               te="విగ్రహం పైన పాలవెల్లిని కట్టి, పండ్లు మరియు మామిడి ఆకులతో అలంకరించండి. దీపం వెలిగించి, పూజా సామాగ్రి అంతా దగ్గర ఉంచుకోండి.",
               en="Hang the palavelli above the idol and decorate it with fruits and mango leaves. Light the lamp and keep all puja items within reach.",
               hi="प्रतिमा के ऊपर पालवेल्ली बाँधें और उसे फलों तथा आम के पत्तों से सजाएँ। दीपक जलाएँ और सारी पूजा सामग्री पास रखें।"),
        ]},
        {"title": {"te": "ప్రారంభ శ్లోకం", "en": "Opening shlokas", "hi": "प्रारंभिक श्लोक"}, "steps": [
            _s("mantra",
               te="తూర్పు ముఖంగా కూర్చుని, చేతులు జోడించి ఈ శ్లోకాలు పఠించండి.",
               en="Sit facing east, fold your hands and chant these shlokas.",
               hi="पूर्व दिशा की ओर मुख करके बैठें, हाथ जोड़कर ये श्लोक पढ़ें।",
               mantra="శుక్లాంబరధరం విష్ణుం శశివర్ణం చతుర్భుజమ్ ।\nప్రసన్నవదనం ధ్యాయేత్ సర్వవిఘ్నోపశాంతయే ॥",
               m_te="తెల్లని వస్త్రాలు ధరించి, చంద్రుని వంటి కాంతితో, నాలుగు చేతులతో, ప్రసన్నమైన ముఖంతో ఉన్న దేవుని, అన్ని విఘ్నాలు తొలగిపోవాలని ధ్యానిస్తున్నాను.",
               m_en="I meditate on the Lord clad in white, bright as the moon, with four arms and a gracious face, so that all obstacles are removed.",
               m_hi="श्वेत वस्त्र धारण किए, चंद्रमा के समान कांतिवाले, चार भुजाओं वाले, प्रसन्न मुख वाले भगवान का ध्यान करता हूँ, ताकि सभी विघ्न दूर हों।"),
            _s("mantra",
               mantra="వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ ।\nనిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా ॥",
               m_te="వంకర తొండం, విశాలమైన శరీరం, కోటి సూర్యుల కాంతి గల దేవా! నా పనులన్నిటిలో ఎల్లప్పుడూ విఘ్నాలు లేకుండా చేయి.",
               m_en="O Lord with the curved trunk and mighty body, shining like a crore suns, keep all my work free of obstacles, always.",
               m_hi="हे वक्र सूंड और विशाल शरीर वाले, करोड़ों सूर्यों के समान तेजस्वी देव! मेरे सभी कार्यों को सदा निर्विघ्न करें।"),
            _s("mantra",
               mantra="అగజానన పద్మార్కం గజాననమహర్నిశమ్ ।\nఅనేకదం తం భక్తానాం ఏకదంతముపాస్మహే ॥",
               m_te="పార్వతీదేవి ముఖమనే పద్మానికి సూర్యుని వంటివాడు, భక్తులకు ఎన్నో వరాలు ఇచ్చే ఏకదంతుడైన గజాననుని ఎల్లప్పుడూ ఉపాసిస్తాము.",
               m_en="Day and night we worship the elephant-faced, single-tusked Lord, the sun to the lotus face of Parvati, who grants many boons to his devotees.",
               m_hi="पार्वती के मुखकमल के लिए सूर्य समान, भक्तों को अनेक वर देने वाले एकदंत गजानन की हम दिन-रात उपासना करते हैं।"),
        ]},
        {"title": {"te": "ఆచమనం", "en": "Achamanam", "hi": "आचमन"}, "steps": [
            _s("mantra",
               te="కుడి అరచేతిలో కొద్దిగా నీరు తీసుకుని, ఒక్కో నామం చెప్పి ఆ నీటిని స్వీకరించండి (మూడు సార్లు).",
               en="Take a little water in the right palm and sip it as you say each name (three times).",
               hi="दाहिनी हथेली में थोड़ा जल लेकर हर नाम के साथ उसे ग्रहण करें (तीन बार)।",
               mantra="ఓం కేశవాయ స్వాహా\nఓం నారాయణాయ స్వాహా\nఓం మాధవాయ స్వాహా"),
            _s("mantra",
               te="తరువాత చేతులు కడుక్కొని, ఈ నామాలు చెబుతూ నమస్కరించండి.",
               en="Then wash your hands and bow as you say these names.",
               hi="इसके बाद हाथ धोकर ये नाम लेते हुए प्रणाम करें।",
               mantra="ఓం గోవిందాయ నమః\nఓం విష్ణవే నమః\nఓం మధుసూదనాయ నమః\nఓం త్రివిక్రమాయ నమః\nఓం వామనాయ నమః\nఓం శ్రీధరాయ నమః\nఓం హృషీకేశాయ నమః\nఓం పద్మనాభాయ నమః\nఓం దామోదరాయ నమః"),
        ]},
        {"title": {"te": "షోడశోపచార పూజ", "en": "Shodashopachara puja", "hi": "षोडशोपचार पूजा"}, "steps": [
            _s("mantra",
               te="ప్రతి ఉపచారం చెబుతూ, ఆ సేవను వినాయకునికి సమర్పించండి: పువ్వులు, అక్షతలు, నీరు, వస్త్రం, గంధం, ధూపం, దీపం, నైవేద్యం.",
               en="Say each offering and offer that service to Lord Vinayaka: flowers, akshata, water, cloth, sandal paste, incense, lamp and food.",
               hi="हर उपचार बोलते हुए वह सेवा विनायक को अर्पित करें: फूल, अक्षत, जल, वस्त्र, चंदन, धूप, दीप और नैवेद्य।",
               mantra="ఓం శ్రీ వరసిద్ధి వినాయకాయ నమః\nఆవాహయామి । ఆసనం సమర్పయామి ।\nపాద్యం సమర్పయామి । అర్ఘ్యం సమర్పయామి ।\nఆచమనీయం సమర్పయామి । స్నానం సమర్పయామి ।\nవస్త్రం సమర్పయామి । యజ్ఞోపవీతం సమర్పయామి ।\nగంధం సమర్పయామి । అక్షతాన్ సమర్పయామి ।\nపుష్పైః పూజయామి । ధూపమాఘ్రాపయామి ।\nదీపం దర్శయామి । నైవేద్యం సమర్పయామి ।\nతాంబూలం సమర్పయామి । నీరాజనం సమర్పయామి ।\nమంత్రపుష్పం సమర్పయామి ॥",
               m_te="ఆహ్వానం, ఆసనం, పాదాలకు నీరు, చేతులకు నీరు, ఆచమనం, స్నానం, వస్త్రం, యజ్ఞోపవీతం, గంధం, అక్షతలు, పువ్వులు, ధూపం, దీపం, నైవేద్యం, తాంబూలం, హారతి, మంత్రపుష్పం సమర్పిస్తున్నాను.",
               m_en="I invite you and offer a seat, water for the feet and hands, water to sip, a bath, cloth, the sacred thread, sandal paste, akshata, flowers, incense, the lamp, food, betel, the arati and the mantra-pushpam.",
               m_hi="मैं आवाहन करता हूँ और आसन, पाद्य, अर्घ्य, आचमन, स्नान, वस्त्र, यज्ञोपवीत, चंदन, अक्षत, पुष्प, धूप, दीप, नैवेद्य, तांबूल, आरती और मंत्रपुष्प अर्पित करता हूँ।"),
        ]},
        {"title": {"te": "హారతి మరియు ఉద్వాసన", "en": "Arati and conclusion", "hi": "आरती और विसर्जन"}, "steps": [
            _s("instruction",
               te="కర్పూర హారతి ఇచ్చి, అక్షతలు శిరస్సుపై వేసుకుని నమస్కరించండి. పూజలో తెలిసీ తెలియక జరిగిన లోపాలను క్షమించమని ప్రార్థించండి.",
               en="Offer the camphor arati, place akshata on your head and bow. Pray for forgiveness for any mistakes made knowingly or unknowingly during the puja.",
               hi="कपूर की आरती करें, अक्षत सिर पर रखकर प्रणाम करें। पूजा में जाने-अनजाने हुई भूलों के लिए क्षमा प्रार्थना करें।"),
            _s("mantra",
               mantra="యస్య స్మృత్యా చ నామోక్త్యా తపః పూజా క్రియాదిషు ।\nన్యూనం సంపూర్ణతాం యాతి సద్యో వందే తమచ్యుతమ్ ॥",
               m_te="ఎవరిని స్మరించినా, ఎవరి నామం పలికినా తపస్సు, పూజ మొదలైన కర్మలలోని లోపాలు వెంటనే పూర్తవుతాయో ఆ అచ్యుతునికి నమస్కరిస్తున్నాను.",
               m_en="I bow to Achyuta, by remembering whom and by saying whose name, whatever is lacking in penance, worship and rites becomes complete at once.",
               m_hi="जिनके स्मरण और नाम-उच्चारण से तप, पूजा आदि कर्मों की कमी तुरंत पूर्ण हो जाती है, उन अच्युत को मैं प्रणाम करता हूँ।"),
        ]},
    ],
}
