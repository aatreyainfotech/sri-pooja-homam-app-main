// Super Admin → Payments report: every Razorpay payment (success / failed / refunded)
// with its transaction ID, plus bookings whose payment was not completed.
import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Switch, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/hooks/useSafeBack';
import { api, apiError } from '../../../src/services/api';
import ScreenHeader from '../../../src/components/ui/ScreenHeader';
import { RangeBar, Stat, Badge, CsvButton, downloadCsv, defaultRange, rs, dt, ink, k, Range } from '../../../src/components/admin/ReportKit';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'success', label: 'Success' },
  { key: 'failed', label: 'Failed' },
  { key: 'not_completed', label: 'Not completed' },
  { key: 'refunded', label: 'Refunded' },
];

export default function PaymentsReport() {
  const safeBack = useSafeBack();
  const wide = useWindowDimensions().width >= 900;
  const [range, setRange] = useState<Range>(defaultRange());
  const [other, setOther] = useState(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true); setErr('');
    api.get('/admin/reports/payments', { params: { date_from: range.from, date_to: range.to, include_other: other } })
      .then((r) => { if (live) setData(r.data); })
      .catch((e) => { if (live) setErr(apiError(e)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [range.from, range.to, other]);

  const rows: any[] = data?.rows || [];
  const sum = data?.summary || {};
  const count = (key: string) => key === 'all' ? rows.length : rows.filter((r) => r.status === key || (key === 'not_completed' && r.status === 'not_started')).length;
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r) => (tab === 'all' || r.status === tab || (tab === 'not_completed' && r.status === 'not_started'))
      && (!t || [r.payment_id, r.order_id, r.bank_ref, r.name, r.mobile, r.item, r.vpa].some((v) => String(v || '').toLowerCase().includes(t))));
  }, [rows, tab, q]);

  const csv = () => downloadCsv(`payments-${range.from}-to-${range.to}.csv`,
    ['Date & time (IST)', 'Status', 'Amount (₹)', 'Payment ID (TN ID)', 'Bank ref / UTR', 'Order ID', 'Method', 'UPI / bank', 'Name', 'Mobile', 'For', 'Type', 'Error / reason'],
    shown.map((r) => [dt(r.created_at), r.status, r.amount, r.payment_id, r.bank_ref, r.order_id, r.method, r.vpa || r.bank, r.name, r.mobile, r.item, r.kind, [r.error, r.error_reason].filter(Boolean).join(' · ')]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF9EF' }} edges={['top']}>
      <ScreenHeader title="Payments Report" subtitle="Success, failed and not completed payments with transaction IDs" onBack={() => safeBack('/admin/reports')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, width: '100%', maxWidth: 1240, alignSelf: 'center' }}>
        <RangeBar range={range} onChange={setRange} right={<CsvButton onPress={csv} />} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <Stat icon="checkmark-circle" tone="good" label="Successful payments" value={rs(sum.success?.amount)} sub={`${sum.success?.count || 0} payments`} />
          <Stat icon="close-circle" tone="critical" label="Failed payments" value={String(sum.failed?.count || 0)} sub={rs(sum.failed?.amount) + ' tried'} />
          <Stat icon="alert-circle" tone="warning" label="Not completed" value={String((sum.not_completed?.count || 0) + (sum.not_started?.count || 0))} sub="Booked but payment not finished" />
          <Stat icon="return-down-back" tone="warning" label="Refunded" value={String(sum.refunded?.count || 0)} sub={rs(sum.refunded?.amount)} />
        </View>
        {!!data?.note && (
          <View style={k.note}><Ionicons name="information-circle" size={17} color="#7A4B00" /><Text style={k.noteText}>{data.note}</Text></View>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[k.preset, tab === t.key && k.presetOn]} testID={`pay-tab-${t.key}`}>
              <Text style={[k.presetText, tab === t.key && { color: '#fff' }]}>{t.label} ({count(t.key)})</Text>
            </TouchableOpacity>
          ))}
          <View style={[k.dateBox, { flex: 1, minWidth: 220 }]}>
            <Ionicons name="search" size={15} color={ink.muted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search TN ID, UTR, name, mobile…" placeholderTextColor={ink.muted} style={{ flex: 1, fontSize: 14, color: ink.primary }} testID="pay-search" />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Switch value={other} onValueChange={setOther} />
            <Text style={{ fontSize: 12.5, color: ink.secondary }}>Show other website payments</Text>
          </View>
        </View>

        {loading ? <ActivityIndicator color={ink.maroon} style={{ marginTop: 30 }} /> : err ? (
          <View style={[k.note, { backgroundColor: '#FDECEA' }]}><Ionicons name="alert-circle" size={17} color="#B3261E" /><Text style={[k.noteText, { color: '#B3261E' }]}>{err}</Text></View>
        ) : shown.length === 0 ? (
          <Text style={{ textAlign: 'center', color: ink.muted, marginTop: 30 }}>No payments in this period.</Text>
        ) : wide ? (
          <View style={[k.card, { padding: 0, overflow: 'hidden' }]}>
            <View style={[row.r, row.head]}>
              {['Date & time', 'Status', 'Amount', 'Payment ID (TN ID)', 'Bank ref / UTR', 'Devotee / guest', 'For', 'Reason'].map((h, i) => (
                <Text key={h} style={[row.h, { flex: COLS[i] }]}>{h}</Text>
              ))}
            </View>
            {shown.map((r, i) => (
              <View key={(r.payment_id || r.booking_id) + i} style={[row.r, i % 2 === 1 && { backgroundColor: '#FFFCF7' }]}>
                <Text style={[row.c, { flex: COLS[0] }]}>{dt(r.created_at)}</Text>
                <View style={{ flex: COLS[1] }}><Badge status={r.status} /></View>
                <Text style={[row.c, { flex: COLS[2], fontWeight: '800' }]}>{rs(r.amount)}</Text>
                <Text style={[k.mono, { flex: COLS[3] }]} selectable>{r.payment_id || '—'}</Text>
                <Text style={[k.mono, { flex: COLS[4] }]} selectable>{r.bank_ref || '—'}</Text>
                <View style={{ flex: COLS[5] }}><Text style={row.c}>{r.name || '—'}</Text>{!!r.mobile && <Text style={row.sub}>{r.mobile}</Text>}</View>
                <View style={{ flex: COLS[6] }}><Text style={row.c} numberOfLines={2}>{r.item || '—'}</Text><Text style={row.sub}>{r.kind === 'stay' ? 'Stay' : r.kind === 'pooja' ? 'Pooja' : 'Other'}{r.method ? ' · ' + String(r.method).toUpperCase() : ''}</Text></View>
                <Text style={[row.sub, { flex: COLS[7], color: r.status === 'failed' ? '#B3261E' : ink.muted }]} numberOfLines={3}>{[r.error, r.error_reason].filter(Boolean).join(' · ') || '—'}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {shown.map((r, i) => (
              <View key={(r.payment_id || r.booking_id) + i} style={k.card}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge status={r.status} />
                  <Text style={{ fontSize: 17, fontWeight: '800', color: ink.primary }}>{rs(r.amount)}</Text>
                </View>
                <Text style={[row.c, { marginTop: 8, fontWeight: '700' }]}>{r.name || '—'} {r.mobile ? '· ' + r.mobile : ''}</Text>
                <Text style={row.sub}>{r.item || '—'} · {dt(r.created_at)}</Text>
                <Text style={[k.mono, { marginTop: 6 }]} selectable>TN ID: {r.payment_id || '—'}</Text>
                {!!r.bank_ref && <Text style={k.mono} selectable>UTR / ref: {r.bank_ref}</Text>}
                {!!(r.error || r.error_reason) && <Text style={[row.sub, { color: '#B3261E', marginTop: 4 }]}>{[r.error, r.error_reason].filter(Boolean).join(' · ')}</Text>}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const COLS = [1.3, 1.1, 0.8, 1.6, 1.3, 1.3, 1.4, 1.7];
const row = {
  r: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: ink.line },
  head: { backgroundColor: '#FBF3E4' },
  h: { fontSize: 11.5, fontWeight: '800' as const, color: ink.secondary, textTransform: 'uppercase' as const, letterSpacing: 0.4 },
  c: { fontSize: 13, color: ink.primary },
  sub: { fontSize: 11.5, color: ink.muted, marginTop: 1 },
};
