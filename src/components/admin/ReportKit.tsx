// Shared pieces for the Super Admin report pages: date range, stat tiles, status badges, CSV download.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../constants/theme';

const IS_WEB = Platform.OS === 'web';

export const ink = { primary: '#2B1414', secondary: '#5A4740', muted: '#8A776C', line: 'rgba(122,36,36,0.12)', maroon: '#7A2424', gold: '#B8862F' };

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const rs = (n: any) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const dt = (v?: string | null) => {
  if (!v) return '';
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
};
export const dOnly = (v?: string | null) => {
  if (!v) return '';
  const d = new Date(v.length <= 10 ? `${v}T00:00:00` : v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export type Range = { from: string; to: string; key: string };
export const PRESETS: { key: string; label: string; make: () => { from: string; to: string } }[] = [
  { key: 'today', label: 'Today', make: () => { const t = ymd(new Date()); return { from: t, to: t }; } },
  { key: '7', label: 'Last 7 days', make: () => { const d = new Date(); const f = new Date(); f.setDate(d.getDate() - 6); return { from: ymd(f), to: ymd(d) }; } },
  { key: '30', label: 'Last 30 days', make: () => { const d = new Date(); const f = new Date(); f.setDate(d.getDate() - 29); return { from: ymd(f), to: ymd(d) }; } },
  { key: 'month', label: 'This month', make: () => { const d = new Date(); return { from: ymd(new Date(d.getFullYear(), d.getMonth(), 1)), to: ymd(d) }; } },
  { key: 'lastmonth', label: 'Last month', make: () => { const d = new Date(); const f = new Date(d.getFullYear(), d.getMonth() - 1, 1); const t = new Date(d.getFullYear(), d.getMonth(), 0); return { from: ymd(f), to: ymd(t) }; } },
];
export const defaultRange = (): Range => ({ ...PRESETS[2].make(), key: '30' });

function DateBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <View style={k.dateBox}>
      <Ionicons name="calendar-outline" size={15} color={ink.maroon} />
      {IS_WEB ? React.createElement('input', {
        type: 'date', value, max: ymd(new Date()), 'aria-label': label, className: 'sph-date',
        onChange: (e: any) => e.target.value && onChange(e.target.value),
        style: { border: 'none', outline: 'none', background: 'transparent', fontSize: 14, color: ink.primary, fontFamily: 'inherit', cursor: 'pointer', minWidth: 0 },
      }) : (
        <TextInput value={value} onChangeText={onChange} placeholder="YYYY-MM-DD" style={{ fontSize: 14, color: ink.primary, minWidth: 96 }} />
      )}
    </View>
  );
}

/** Filters in one row: presets + custom from / to. */
export function RangeBar({ range, onChange, right }: { range: Range; onChange: (r: Range) => void; right?: React.ReactNode }) {
  return (
    <View style={k.rangeBar}>
      <View style={k.presetRow}>
        {PRESETS.map((p) => (
          <TouchableOpacity key={p.key} onPress={() => onChange({ ...p.make(), key: p.key })} style={[k.preset, range.key === p.key && k.presetOn]} testID={`range-${p.key}`}>
            <Text style={[k.presetText, range.key === p.key && { color: '#fff' }]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={k.customRow}>
        <DateBox label="From date" value={range.from} onChange={(v) => onChange({ from: v, to: range.to < v ? v : range.to, key: 'custom' })} />
        <Text style={{ color: ink.muted }}>to</Text>
        <DateBox label="To date" value={range.to} onChange={(v) => onChange({ from: range.from > v ? v : range.from, to: v, key: 'custom' })} />
        {right}
      </View>
    </View>
  );
}

// Splits "₹1,23,456.5" into prefix "₹", number 123456.5 (1 decimal) and suffix "".
function splitNum(v: string) {
  const m = String(v).match(/^([^0-9-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!m) return null;
  const n = Number(m[2].replace(/,/g, ''));
  if (!isFinite(n)) return null;
  return { pre: m[1], n, dec: (m[2].split('.')[1] || '').length, post: m[3] };
}

const reduceMotion = () => {
  try { return IS_WEB && typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

/** Counts a number up (or down) to its new value over ~0.9 s; text such as "—" is shown as is. */
function useRollingValue(value: string) {
  const target = splitNum(value);
  const from = useRef(0);
  const [shown, setShown] = useState<number>(target ? 0 : 0);
  useEffect(() => {
    if (!target) return;
    const start = from.current, end = target.n;
    if (start === end || reduceMotion()) { setShown(end); from.current = end; return; }
    let raf = 0; const t0 = Date.now(), dur = 900;
    const tick = () => {
      const t = Math.min(1, (Date.now() - t0) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const cur = start + (end - start) * e;
      setShown(cur); from.current = cur;
      if (t < 1) raf = requestAnimationFrame(tick); else from.current = end;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  if (!target) return { pre: '', text: value };
  const fmt = Number(shown.toFixed(target.dec)).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: target.dec });
  return { pre: target.pre, text: fmt + target.post };
}

export function Stat({ label, value, sub, icon, tone = 'neutral' }: { label: string; value: string; sub?: string; icon: string; tone?: 'neutral' | 'good' | 'warning' | 'critical' | 'gold' }) {
  const c = TONE[tone];
  const roll = useRollingValue(value);
  return (
    <View style={k.stat}>
      <View style={[k.statIcon, { backgroundColor: c.bg }]}><Ionicons name={icon as any} size={18} color={c.fg} /></View>
      <Text style={k.statLabel} numberOfLines={2}>{label}</Text>
      <Text style={k.statValue} numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={value}>
        {roll.pre ? <Text style={roll.pre.includes('₹') ? k.rupee : null}>{roll.pre}</Text> : null}
        {roll.text}
      </Text>
      {!!sub && <Text style={k.statSub} numberOfLines={2}>{sub}</Text>}
    </View>
  );
}

const TONE = {
  neutral: { bg: 'rgba(122,36,36,0.08)', fg: ink.maroon },
  gold: { bg: 'rgba(184,134,47,0.14)', fg: ink.gold },
  good: { bg: '#E6F4EA', fg: '#1B5E20' },
  warning: { bg: '#FFF4D6', fg: '#7A4B00' },
  critical: { bg: '#FDECEA', fg: '#B3261E' },
};

/** Status always shows icon + words (never colour alone). */
export const STATUS: Record<string, { label: string; icon: string; tone: keyof typeof TONE }> = {
  success: { label: 'Success', icon: 'checkmark-circle', tone: 'good' },
  paid: { label: 'Paid', icon: 'checkmark-circle', tone: 'good' },
  authorized: { label: 'Authorised', icon: 'time', tone: 'warning' },
  failed: { label: 'Failed', icon: 'close-circle', tone: 'critical' },
  refunded: { label: 'Refunded', icon: 'return-down-back', tone: 'warning' },
  not_completed: { label: 'Not completed', icon: 'alert-circle', tone: 'warning' },
  not_started: { label: 'Not started', icon: 'ellipse-outline', tone: 'neutral' },
  pending: { label: 'Pending', icon: 'hourglass', tone: 'warning' },
};

export function Badge({ status }: { status: string }) {
  const s = STATUS[status] || { label: status, icon: 'help-circle', tone: 'neutral' as const };
  const c = TONE[s.tone];
  return (
    <View style={[k.badge, { backgroundColor: c.bg }]}>
      <Ionicons name={s.icon as any} size={13} color={c.fg} />
      <Text style={[k.badgeText, { color: c.fg }]}>{s.label}</Text>
    </View>
  );
}

/** Web: download rows as a CSV file (opens in Excel). */
export function downloadCsv(name: string, header: string[], rows: (string | number | null | undefined)[][]) {
  if (!IS_WEB || typeof document === 'undefined') return;
  const esc = (v: any) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = '﻿' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

export function CsvButton({ onPress }: { onPress: () => void }) {
  if (!IS_WEB) return null;
  return (
    <TouchableOpacity onPress={onPress} style={k.csv} testID="report-csv">
      <Ionicons name="download-outline" size={16} color={ink.maroon} />
      <Text style={k.csvText}>Download Excel (CSV)</Text>
    </TouchableOpacity>
  );
}

export type DayRow = { date: string; amount: number; paid?: number; bookings?: number; company?: number; pujari?: number };

/** Daily revenue: one series, thin bars on a recessive axis; hover / tap a bar to read its value. */
export function DailyBars({ days }: { days: DayRow[] }) {
  const [w, setW] = useState(600);
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.amount));
  const H = 150;
  const gap = days.length > 60 ? 1 : 2;
  const bw = Math.max(2, Math.floor((w - gap * (days.length - 1)) / Math.max(1, days.length)));
  const total = days.reduce((a, d) => a + d.amount, 0);
  const h = hover != null ? days[hover] : null;
  return (
    <View style={k.card}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
        <Text style={k.h2}>Pooja revenue per day (paid)</Text>
        <Text style={{ fontSize: 13, color: ink.secondary }}>{h ? `${dOnly(h.date)}: ${rs(h.amount)}` : `Total ${rs(total)}`}</Text>
      </View>
      <View onLayout={(e: LayoutChangeEvent) => setW(Math.max(200, Math.floor(e.nativeEvent.layout.width)))} style={{ height: H, flexDirection: 'row', alignItems: 'flex-end', gap, borderBottomWidth: 1, borderBottomColor: ink.line }}>
        {days.map((d, i) => (
          <TouchableOpacity
            key={d.date}
            activeOpacity={0.8}
            onPress={() => setHover(i)}
            {...(Platform.OS === 'web' ? ({ onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(null) } as any) : {})}
            accessibilityLabel={`${dOnly(d.date)}: ${rs(d.amount)}`}
            style={{ width: bw, height: H, justifyContent: 'flex-end' }}
          >
            <View style={{ height: d.amount ? Math.max(3, Math.round((d.amount / max) * (H - 8))) : 0, backgroundColor: hover === i ? '#5B1717' : '#7A2424', borderTopLeftRadius: Math.min(4, bw / 2), borderTopRightRadius: Math.min(4, bw / 2) }} />
          </TouchableOpacity>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={{ fontSize: 11, color: ink.muted }}>{dOnly(days[0]?.date)}</Text>
        <Text style={{ fontSize: 11, color: ink.muted }}>{dOnly(days[days.length - 1]?.date)}</Text>
      </View>
    </View>
  );
}

/** Day-wise table (newest first): bookings made, paid, revenue and the 30% / 70% split. */
export function DayTable({ days, onlyActive = true }: { days: DayRow[]; onlyActive?: boolean }) {
  const [all, setAll] = useState(!onlyActive);
  const list = [...days].reverse().filter((d) => all || d.amount || d.bookings);
  const tot = days.reduce((a, d) => ({ b: a.b + (d.bookings || 0), p: a.p + (d.paid || 0), r: a.r + d.amount, c: a.c + (d.company || 0), j: a.j + (d.pujari || 0) }), { b: 0, p: 0, r: 0, c: 0, j: 0 });
  const H = ['Date', 'Bookings', 'Paid', 'Revenue', 'Aatreya 30%', 'Pujari 70%'];
  const F = [1.4, 0.8, 0.7, 1, 1, 1];
  return (
    <View style={[k.card, { padding: 0, overflow: 'hidden' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, paddingBottom: 8 }}>
        <Text style={[k.h2, { marginBottom: 0 }]}>Day-wise</Text>
        <TouchableOpacity onPress={() => setAll(!all)}><Text style={{ fontSize: 12.5, fontWeight: '700', color: ink.maroon }}>{all ? 'Only days with bookings' : 'Show every day'}</Text></TouchableOpacity>
      </View>
      <View style={[dt2.r, { backgroundColor: '#FBF3E4' }]}>
        {H.map((h, i) => <Text key={h} style={[dt2.h, { flex: F[i], textAlign: i ? 'right' : 'left' }]}>{h}</Text>)}
      </View>
      {list.length === 0 ? <Text style={{ padding: 16, color: ink.muted, textAlign: 'center' }}>No bookings in this period.</Text> : list.map((d, i) => (
        <View key={d.date} style={[dt2.r, i % 2 === 1 && { backgroundColor: '#FFFCF7' }]}>
          <Text style={[dt2.c, { flex: F[0] }]}>{dOnly(d.date)}</Text>
          <Text style={[dt2.c, { flex: F[1], textAlign: 'right' }]}>{d.bookings || 0}</Text>
          <Text style={[dt2.c, { flex: F[2], textAlign: 'right' }]}>{d.paid || 0}</Text>
          <Text style={[dt2.c, { flex: F[3], textAlign: 'right', fontWeight: '800' }]}>{rs(d.amount)}</Text>
          <Text style={[dt2.c, { flex: F[4], textAlign: 'right' }]}>{rs(d.company)}</Text>
          <Text style={[dt2.c, { flex: F[5], textAlign: 'right' }]}>{rs(d.pujari)}</Text>
        </View>
      ))}
      <View style={[dt2.r, { backgroundColor: '#FBF3E4', borderBottomWidth: 0 }]}>
        <Text style={[dt2.c, { flex: F[0], fontWeight: '800' }]}>Total</Text>
        <Text style={[dt2.c, { flex: F[1], textAlign: 'right', fontWeight: '800' }]}>{tot.b}</Text>
        <Text style={[dt2.c, { flex: F[2], textAlign: 'right', fontWeight: '800' }]}>{tot.p}</Text>
        <Text style={[dt2.c, { flex: F[3], textAlign: 'right', fontWeight: '800' }]}>{rs(tot.r)}</Text>
        <Text style={[dt2.c, { flex: F[4], textAlign: 'right', fontWeight: '800' }]}>{rs(tot.c)}</Text>
        <Text style={[dt2.c, { flex: F[5], textAlign: 'right', fontWeight: '800' }]}>{rs(tot.j)}</Text>
      </View>
    </View>
  );
}

const dt2 = StyleSheet.create({
  r: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: 'rgba(122,36,36,0.12)' },
  h: { fontSize: 11, fontWeight: '800', color: '#5A4740', textTransform: 'uppercase', letterSpacing: 0.3 },
  c: { fontSize: 13, color: '#2B1414' },
});

export const k = StyleSheet.create({
  rangeBar: { gap: 10, marginBottom: 16 },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  preset: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: ink.line, backgroundColor: '#fff' },
  presetOn: { backgroundColor: ink.maroon, borderColor: ink.maroon },
  presetText: { fontSize: 13, fontWeight: '700', color: ink.primary },
  customRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  dateBox: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: ink.line, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#fff' },
  stat: { flexGrow: 1, flexBasis: 140, minWidth: 128, backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: ink.line, gap: 4 },
  statIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: '700', color: ink.secondary },
  statValue: { fontSize: 22, fontWeight: '800', color: ink.primary, ...(IS_WEB ? ({ fontVariantNumeric: 'tabular-nums' } as any) : null) },
  // The site font draws ₹ oddly; use the system font for the sign only.
  rupee: IS_WEB ? ({ fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', fontWeight: '700' } as any) : {},
  statSub: { fontSize: 11.5, color: ink.muted },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 11.5, fontWeight: '800' },
  csv: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: ink.maroon, backgroundColor: '#fff', marginLeft: 'auto' as any },
  csvText: { fontSize: 13, fontWeight: '700', color: ink.maroon },
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: ink.line, padding: 14 },
  h2: { fontSize: 16, fontWeight: '800', color: ink.primary, marginBottom: 10 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#FFF4D6', borderRadius: 10, padding: 10, marginBottom: 12 },
  noteText: { flex: 1, fontSize: 12.5, color: '#7A4B00' },
  mono: { fontFamily: IS_WEB ? 'ui-monospace, Consolas, monospace' : undefined, fontSize: 12.5, color: ink.primary },
});

export { theme };
