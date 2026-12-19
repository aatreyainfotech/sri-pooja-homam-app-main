"""Super Admin reports: payments (success / failed / not completed, with Razorpay
transaction IDs), pujari 70% earnings (paid / pending) and a summary for the dashboard.

Self-contained: server.py calls build_router(...) and includes the router.
Read-only: nothing here changes data.

Dates: the `date_from` / `date_to` filters are India dates (IST); the database
stores UTC, Razorpay uses unix time.
"""
from __future__ import annotations

import asyncio
import logging
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Callable, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException

logger = logging.getLogger("reports")
IST = timezone(timedelta(hours=5, minutes=30))
MAX_DAYS = 370
RZP_MAX = 1000          # at most this many Razorpay payments per report


def _range(date_from: Optional[str], date_to: Optional[str]):
    today = datetime.now(IST).date()
    try:
        d2 = date.fromisoformat(date_to[:10]) if date_to else today
        d1 = date.fromisoformat(date_from[:10]) if date_from else d2 - timedelta(days=29)
    except Exception:
        raise HTTPException(400, "Dates must be YYYY-MM-DD")
    if d1 > d2:
        d1, d2 = d2, d1
    if (d2 - d1).days > MAX_DAYS:
        raise HTTPException(400, "Please choose at most one year")
    start = datetime(d1.year, d1.month, d1.day, tzinfo=IST)
    end = datetime(d2.year, d2.month, d2.day, tzinfo=IST) + timedelta(days=1)
    return d1, d2, start, end


def _utc_naive(dt: datetime) -> datetime:
    return dt.astimezone(timezone.utc).replace(tzinfo=None)


def _num(v) -> float:
    if v is None:
        return 0.0
    if isinstance(v, Decimal):
        return float(v)
    try:
        return float(v)
    except Exception:
        return 0.0


def _iso_utc(v) -> Optional[str]:
    """DB datetime (UTC, naive) -> ISO with Z."""
    if v is None:
        return None
    if isinstance(v, datetime):
        return v.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")
    s = str(v)
    return s if s.endswith("Z") or "+" in s[10:] else s.replace(" ", "T") + "Z"


def _ist_day(v) -> str:
    if isinstance(v, datetime):
        dt = v.replace(tzinfo=timezone.utc) if v.tzinfo is None else v
    else:
        try:
            dt = datetime.fromisoformat(str(v).replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
        except Exception:
            return ""
    return dt.astimezone(IST).date().isoformat()


RZP_STATUS = {"captured": "success", "authorized": "authorized", "failed": "failed", "refunded": "refunded", "created": "not_completed"}


def build_router(sql_fetch_one: Callable, sql_fetch_all: Callable, require_super_admin: Callable,
                 get_rzp: Callable[[], object], pujari_share: float = 0.70) -> APIRouter:
    router = APIRouter()

    async def _rzp_payments(start: datetime, end: datetime):
        client = get_rzp()
        if not client:
            return [], "Razorpay is not connected, so failed payments cannot be listed."

        def run():
            out, skip = [], 0
            while skip < RZP_MAX:
                res = client.payment.all({"from": int(start.timestamp()), "to": int(end.timestamp()) - 1, "count": 100, "skip": skip})
                items = (res or {}).get("items") or []
                out.extend(items)
                if len(items) < 100:
                    break
                skip += 100
            return out
        try:
            return await asyncio.to_thread(run), None
        except Exception as e:
            logger.warning("razorpay payments list failed: %s", e)
            return [], "Could not read payments from Razorpay right now; showing bookings only."

    # ---------- payments ----------
    @router.get("/admin/reports/payments")
    async def payments_report(date_from: Optional[str] = None, date_to: Optional[str] = None,
                              include_other: bool = False, user: dict = Depends(require_super_admin)):
        d1, d2, start, end = _range(date_from, date_to)
        s_utc, e_utc = _utc_naive(start), _utc_naive(end)
        rzp, note = await _rzp_payments(start, end)

        # bookings around the period (orders can be paid a little after they are created)
        pb = await sql_fetch_all(
            "SELECT TOP 3000 id, user_name, user_mobile, devotee_name, pooja_name, amount, status, payment_status, "
            "razorpay_order_id, razorpay_payment_id, paid_at, created_at FROM dbo.bookings "
            "WHERE created_at >= ? AND created_at < ? ORDER BY created_at DESC",
            (s_utc - timedelta(days=3), e_utc))
        try:
            ab = await sql_fetch_all(
                "SELECT TOP 3000 id, guest_name, guest_mobile, property_name, amount, status, payment_status, "
                "razorpay_order_id, razorpay_payment_id, created_at FROM dbo.accommodation_bookings "
                "WHERE created_at >= ? AND created_at < ? ORDER BY created_at DESC",
                (s_utc - timedelta(days=3), e_utc))
        except Exception:
            ab = []
        by_order: Dict[str, dict] = {}
        for b in pb:
            if b.get("razorpay_order_id"):
                by_order[b["razorpay_order_id"]] = {"kind": "pooja", **b}
        for b in ab:
            if b.get("razorpay_order_id"):
                by_order[b["razorpay_order_id"]] = {"kind": "stay", **b}
        # orders paid in the period but booked earlier
        missing = list({p.get("order_id") for p in rzp if p.get("order_id") and p.get("order_id") not in by_order})[:200]
        for oid in missing:
            b = await sql_fetch_one(
                "SELECT id, user_name, user_mobile, devotee_name, pooja_name, amount, status, payment_status, "
                "razorpay_order_id, razorpay_payment_id, paid_at, created_at FROM dbo.bookings WHERE razorpay_order_id = ?", (oid,))
            if b:
                by_order[oid] = {"kind": "pooja", **b}
                continue
            try:
                a = await sql_fetch_one(
                    "SELECT id, guest_name, guest_mobile, property_name, amount, status, payment_status, "
                    "razorpay_order_id, razorpay_payment_id, created_at FROM dbo.accommodation_bookings WHERE razorpay_order_id = ?", (oid,))
            except Exception:
                a = None
            if a:
                by_order[oid] = {"kind": "stay", **a}

        def who(b: Optional[dict]):
            if not b:
                return {}
            if b["kind"] == "pooja":
                return {"booking_id": b["id"], "kind": "pooja", "item": b.get("pooja_name"), "name": b.get("devotee_name") or b.get("user_name"),
                        "mobile": b.get("user_mobile"), "booking_status": b.get("status"), "booking_payment_status": b.get("payment_status")}
            return {"booking_id": b["id"], "kind": "stay", "item": b.get("property_name"), "name": b.get("guest_name"),
                    "mobile": b.get("guest_mobile"), "booking_status": b.get("status"), "booking_payment_status": b.get("payment_status")}

        rows: List[dict] = []
        seen_orders, seen_pay = set(), set()
        for p in rzp:
            oid = p.get("order_id")
            b = by_order.get(oid) if oid else None
            if not b and not include_other:
                continue
            acq = p.get("acquirer_data") or {}
            status = RZP_STATUS.get(p.get("status"), p.get("status") or "unknown")
            if status == "success" and _num(p.get("amount_refunded")) > 0:
                status = "refunded"
            rows.append({
                "source": "razorpay",
                "payment_id": p.get("id"),
                "order_id": oid,
                "bank_ref": acq.get("rrn") or acq.get("upi_transaction_id") or acq.get("bank_transaction_id") or acq.get("auth_code"),
                "amount": _num(p.get("amount")) / 100.0,
                "status": status,
                "method": p.get("method"),
                "vpa": p.get("vpa"),
                "bank": p.get("bank") or p.get("wallet"),
                "error_code": p.get("error_code"),
                "error": p.get("error_description"),
                "error_reason": p.get("error_reason"),
                "error_step": p.get("error_step"),
                "created_at": datetime.fromtimestamp(int(p.get("created_at") or 0), tz=timezone.utc).isoformat().replace("+00:00", "Z"),
                **(who(b) if b else {"kind": "other", "item": "Other website (not Sri Pooja Homam)"}),
            })
            seen_pay.add(p.get("id"))
            if oid:
                seen_orders.add(oid)
        # bookings in the period with no Razorpay payment for their order
        for b in [{"kind": "pooja", **x} for x in pb] + [{"kind": "stay", **x} for x in ab]:
            created = b.get("created_at")
            if isinstance(created, datetime) and not (s_utc <= created < e_utc):
                continue
            if _num(b.get("amount")) <= 0:
                continue
            oid = b.get("razorpay_order_id")
            if oid and oid in seen_orders:
                continue
            if b.get("razorpay_payment_id") and b.get("razorpay_payment_id") in seen_pay:
                continue
            paid = (b.get("payment_status") or "") == "paid"
            if not paid and not oid:
                st = "not_started"
            else:
                st = "success" if paid else "not_completed"
            rows.append({
                "source": "booking",
                "payment_id": b.get("razorpay_payment_id"),
                "order_id": oid,
                "bank_ref": None,
                "amount": _num(b.get("amount")),
                "status": st,
                "method": None,
                "error": None if paid else ("Devotee did not finish the payment" if oid else "Payment was not started"),
                "created_at": _iso_utc(b.get("paid_at") or created),
                **who(b),
            })
        rows.sort(key=lambda r: r.get("created_at") or "", reverse=True)

        summary: Dict[str, dict] = {}
        for r in rows:
            s = summary.setdefault(r["status"], {"count": 0, "amount": 0.0})
            s["count"] += 1
            s["amount"] = round(s["amount"] + r["amount"], 2)
        return {"from": d1.isoformat(), "to": d2.isoformat(), "note": note, "summary": summary, "rows": rows}

    # ---------- pujari 70% ----------
    @router.get("/admin/reports/pujari-earnings")
    async def pujari_report(date_from: Optional[str] = None, date_to: Optional[str] = None,
                            user: dict = Depends(require_super_admin)):
        d1, d2, start, end = _range(date_from, date_to)
        s_utc, e_utc = _utc_naive(start), _utc_naive(end)
        pujaris = await sql_fetch_all(
            "SELECT id, full_name, mobile, upi_id, ISNULL(wallet_balance,0) AS wallet_balance FROM dbo.users WHERE role = 'poojari' ORDER BY full_name", ())
        items = await sql_fetch_all(
            "SELECT TOP 3000 wp.id, wp.pujari_id, wp.booking_id, wp.amount, wp.status, wp.payment_ref, wp.description, "
            "wp.created_at, wp.paid_at, b.pooja_name, b.devotee_name, b.amount AS booking_amount, b.scheduled_at "
            "FROM dbo.wallet_payouts wp LEFT JOIN dbo.bookings b ON b.id = wp.booking_id "
            "WHERE wp.created_at >= ? AND wp.created_at < ? ORDER BY wp.created_at DESC", (s_utc, e_utc))
        # paid bookings assigned to a pujari but not completed yet (70% not credited yet)
        upcoming = await sql_fetch_all(
            "SELECT TOP 3000 id, pujari_id, pooja_name, devotee_name, amount, pujari_amount, scheduled_at, paid_at FROM dbo.bookings "
            "WHERE payment_status = 'paid' AND pujari_id IS NOT NULL AND ISNULL(pujari_paid,0) = 0 "
            "AND paid_at >= ? AND paid_at < ? ORDER BY paid_at DESC", (s_utc, e_utc))
        # paid bookings with no pujari assigned
        unassigned = await sql_fetch_one(
            "SELECT COUNT(*) AS n, ISNULL(SUM(amount),0) AS amt FROM dbo.bookings "
            "WHERE payment_status = 'paid' AND pujari_id IS NULL AND paid_at >= ? AND paid_at < ?", (s_utc, e_utc))
        names = {p["id"]: p for p in pujaris}
        per: Dict[str, dict] = {p["id"]: {"pujari_id": p["id"], "full_name": p["full_name"], "mobile": p["mobile"], "upi_id": p.get("upi_id"),
                                          "earned": 0.0, "paid": 0.0, "pending": 0.0, "upcoming": 0.0, "sevas": 0} for p in pujaris}
        rows = []
        for w in items:
            a = _num(w.get("amount"))
            d = per.setdefault(w["pujari_id"], {"pujari_id": w["pujari_id"], "full_name": "(removed pujari)", "mobile": "", "upi_id": "",
                                                 "earned": 0.0, "paid": 0.0, "pending": 0.0, "upcoming": 0.0, "sevas": 0})
            d["earned"] += a
            d["sevas"] += 1
            if (w.get("status") or "") == "paid":
                d["paid"] += a
            else:
                d["pending"] += a
            rows.append({"id": w["id"], "pujari_id": w["pujari_id"], "pujari": d["full_name"], "booking_id": w.get("booking_id"),
                         "pooja_name": w.get("pooja_name"), "devotee_name": w.get("devotee_name"),
                         "booking_amount": _num(w.get("booking_amount")), "amount": a, "status": w.get("status") or "pending",
                         "payment_ref": w.get("payment_ref"), "created_at": _iso_utc(w.get("created_at")), "paid_at": _iso_utc(w.get("paid_at"))})
        for u in upcoming:
            d = per.get(u["pujari_id"])
            if d is not None:
                d["upcoming"] += _num(u.get("pujari_amount")) or round(_num(u.get("amount")) * pujari_share, 2)
        pujari_rows = sorted(per.values(), key=lambda x: (-x["pending"], -x["earned"]))
        for d in pujari_rows:
            for k in ("earned", "paid", "pending", "upcoming"):
                d[k] = round(d[k], 2)
        totals = {k: round(sum(d[k] for d in pujari_rows), 2) for k in ("earned", "paid", "pending", "upcoming")}
        totals["unassigned_count"] = int((unassigned or {}).get("n") or 0)
        totals["unassigned_amount"] = round(_num((unassigned or {}).get("amt")), 2)
        return {"from": d1.isoformat(), "to": d2.isoformat(), "share": pujari_share, "totals": totals,
                "pujaris": pujari_rows, "rows": rows,
                "upcoming": [{"booking_id": u["id"], "pujari": names.get(u["pujari_id"], {}).get("full_name", ""), "pooja_name": u.get("pooja_name"),
                              "devotee_name": u.get("devotee_name"), "amount": _num(u.get("amount")),
                              "pujari_amount": _num(u.get("pujari_amount")) or round(_num(u.get("amount")) * pujari_share, 2),
                              "scheduled_at": _iso_utc(u.get("scheduled_at"))} for u in upcoming]}

    # ---------- summary (dashboard / all reports) ----------
    @router.get("/admin/reports/summary")
    async def summary(date_from: Optional[str] = None, date_to: Optional[str] = None,
                      user: dict = Depends(require_super_admin)):
        d1, d2, start, end = _range(date_from, date_to)
        s_utc, e_utc = _utc_naive(start), _utc_naive(end)
        b = await sql_fetch_one(
            "SELECT COUNT(*) AS bookings, "
            "SUM(CASE WHEN payment_status='paid' THEN 1 ELSE 0 END) AS paid, "
            "ISNULL(SUM(CASE WHEN payment_status='paid' THEN amount ELSE 0 END),0) AS revenue, "
            "ISNULL(SUM(CASE WHEN payment_status='paid' THEN company_amount ELSE 0 END),0) AS company, "
            "ISNULL(SUM(CASE WHEN payment_status='paid' THEN pujari_amount ELSE 0 END),0) AS pujari, "
            "SUM(CASE WHEN payment_status<>'paid' AND amount>0 THEN 1 ELSE 0 END) AS unpaid "
            "FROM dbo.bookings WHERE created_at >= ? AND created_at < ?", (s_utc, e_utc)) or {}
        try:
            st = await sql_fetch_one(
                "SELECT SUM(CASE WHEN payment_status='paid' THEN 1 ELSE 0 END) AS paid, "
                "ISNULL(SUM(CASE WHEN payment_status='paid' THEN amount ELSE 0 END),0) AS revenue "
                "FROM dbo.accommodation_bookings WHERE created_at >= ? AND created_at < ?", (s_utc, e_utc)) or {}
        except Exception:
            st = {}
        pend = await sql_fetch_one("SELECT COUNT(*) AS n, ISNULL(SUM(amount),0) AS amt FROM dbo.wallet_payouts WHERE status = 'pending'", ()) or {}
        try:
            apps = await sql_fetch_one("SELECT COUNT(*) AS n FROM dbo.pujari_applications WHERE status = 'pending'", ()) or {}
        except Exception:
            apps = {}
        daily_rows = await sql_fetch_all(
            "SELECT paid_at, amount, company_amount, pujari_amount FROM dbo.bookings WHERE payment_status='paid' AND paid_at >= ? AND paid_at < ?", (s_utc, e_utc))
        made_rows = await sql_fetch_all(
            "SELECT created_at FROM dbo.bookings WHERE created_at >= ? AND created_at < ?", (s_utc, e_utc))
        days: Dict[str, dict] = {}
        d = d1
        while d <= d2 and len(days) <= MAX_DAYS:
            days[d.isoformat()] = {"amount": 0.0, "paid": 0, "bookings": 0, "company": 0.0, "pujari": 0.0}
            d += timedelta(days=1)
        for r in daily_rows:
            k = _ist_day(r.get("paid_at"))
            if k in days:
                x = days[k]
                x["amount"] = round(x["amount"] + _num(r.get("amount")), 2)
                x["company"] = round(x["company"] + _num(r.get("company_amount")), 2)
                x["pujari"] = round(x["pujari"] + _num(r.get("pujari_amount")), 2)
                x["paid"] += 1
        for r in made_rows:
            k = _ist_day(r.get("created_at"))
            if k in days:
                days[k]["bookings"] += 1
        revenue = round(_num(b.get("revenue")), 2)
        company = round(_num(b.get("company")), 2)
        pujari = round(_num(b.get("pujari")), 2)
        return {
            "from": d1.isoformat(), "to": d2.isoformat(),
            "pooja": {"bookings": int(b.get("bookings") or 0), "paid": int(b.get("paid") or 0), "unpaid": int(b.get("unpaid") or 0),
                      "revenue": revenue, "company_30": company, "pujari_70": pujari},
            "stays": {"paid": int(st.get("paid") or 0), "revenue": round(_num(st.get("revenue")), 2)},
            "payouts_pending": {"count": int(pend.get("n") or 0), "amount": round(_num(pend.get("amt")), 2)},
            "pujari_applications_pending": int(apps.get("n") or 0),
            "daily_revenue": [{"date": k, **v} for k, v in days.items()],
        }

    return router
