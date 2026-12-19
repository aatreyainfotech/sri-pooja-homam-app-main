// Super Admin → Pujari 70% report: what each pujari earned, what was paid (with UTR) and what is pending.
import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/hooks/useSafeBack';
import { api, apiError } from '../../../src/services/api';
import ScreenHeader from '../../../src/components/ui/ScreenHeader';
import { RangeBar, Stat, Badge, CsvButton, downloadCsv, defaultRange, rs, dt, dOnly, ink, k, Range } from '../../../src/components/admin/ReportKit';

export default function PujariReport() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const wide = useWindowDimensions().width >= 900;
  const [range, setRange] = useState<Range>(defaultRange());
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'pujaris' | 'pending' | 'paid' | 'upcoming'>('pujaris');

  useEffect(() => {
    let live = true;
    setLoading(true); setErr('');
    api.get('/admin/reports/pujari-earnings', { params: { date_from: range.from, date_to: range.to } })
      .then((r) => { if (live) setData(r.data); })
      .catch((e) => { if (live) setErr(apiError(e)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [range.from, range.to]);

  const t = data?.totals || {};
  const rows: any[] = data?.rows || [];
  const pujaris: any[] = (data?.pujaris || []).filter((p: any) => p.earned || p.upcoming || p.pending);
  const pending = rows.filter((r) => r.status !== 'paid');
  const paid = rows.filter((r) => r.status === 'paid');
  const upcoming: any[] = data?.upcoming || [];

  const csv = () => {
    if (tab === 'pujaris') downloadCsv(`pujari-70-summary-${range.from}-to-${range.to}.csv`,
      ['Pujari', 'Mobile', 'UPI ID', 'Sevas', 'Earned 70% (₹)', 'Paid (₹)', 'Pending (₹)', 'Not completed yet (₹)'],
      pujaris.map((p) => [p.full_name, p.mobile, p.upi_id, p.sevas, p.earned, p.paid, p.pending, p.upcoming]));
    else if (tab === 'upcoming') downloadCsv(`pujari-70-not-completed-${range.from}-to-${range.to}.csv`,
      ['Pujari', 'Pooja', 'Devotee', 'Booking amount (₹)', 'Pujari 70% (₹)', 'Pooja date'],
      upcoming.map((u) => [u.pujari, u.pooja_name, u.devotee_name, u.amount, u.pujari_amount, dOnly(u.scheduled_at)]));
    else downloadCsv(`pujari-70-${tab}-${range.from}-to-${range.to}.csv`,
      ['Date (IST)', 'Pujari', 'Pooja', 'Devotee', 'Booking amount (₹)', 'Pujari 70% (₹)', 'Status', 'UTR / reference', 'Paid on'],
      (tab === 'paid' ? paid : pending).map((r) => [dt(r.created_at), r.pujari, r.pooja_name, r.devotee_name, r.booking_amount, r.amount, r.status, r.payment_ref, dt(r.paid_at)]));
  };

  const TABS = [
    { key: 'pujaris', label: `By pujari (${pujaris.length})` },
    { key: 'pending', label: `Pending (${pending.length})` },
    { key: 'paid', label: `Sent / paid (${paid.length})` },
    { key: 'upcoming', label: `Not completed yet (${upcoming.length})` },
  ] as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF9EF' }} edges={['top']}>
      <ScreenHeader title="Pujari 70% Report" subtitle="Pujari share of every paid seva: sent and pending" onBack={() => safeBack('/admin/reports')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, width: '100%', maxWidth: 1240, alignSelf: 'center' }}>
        <RangeBar range={range} onChange={setRange} right={<CsvButton onPress={csv} />} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <Stat icon="wallet" tone="gold" label="Pujari 70% earned" value={rs(t.earned)} sub="Sevas completed in this period" />
          <Stat icon="checkmark-circle" tone="good" label="Sent / paid" value={rs(t.paid)} />
          <Stat icon="hourglass" tone="warning" label="Pending to send" value={rs(t.pending)} sub="Completed, not yet paid" />
          <Stat icon="time" tone="neutral" label="Not completed yet" value={rs(t.upcoming)} sub="Paid sevas still to be performed" />
          <Stat icon="person-add" tone="critical" label="No pujari assigned" value={String(t.unassigned_count || 0)} sub={rs(t.unassigned_amount) + ' paid bookings'} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, alignItems: 'center' }}>
          {TABS.map((x) => (
            <TouchableOpacity key={x.key} onPress={() => setTab(x.key)} style={[k.preset, tab === x.key && k.presetOn]} testID={`pj-tab-${x.key}`}>
              <Text style={[k.presetText, tab === x.key && { color: '#fff' }]}>{x.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity onPress={() => router.push('/admin/payouts' as any)} style={[k.csv, { borderColor: '#1B5E20' }]}>
            <Ionicons name="send-outline" size={16} color="#1B5E20" /><Text style={[k.csvText, { color: '#1B5E20' }]}>Send payouts</Text>
          </TouchableOpacity>
        </View>

        {loading ? <ActivityIndicator color={ink.maroon} style={{ marginTop: 30 }} /> : err ? (
          <View style={[k.note, { backgroundColor: '#FDECEA' }]}><Ionicons name="alert-circle" size={17} color="#B3261E" /><Text style={[k.noteText, { color: '#B3261E' }]}>{err}</Text></View>
        ) : tab === 'pujaris' ? (
          pujaris.length === 0 ? <Empty /> : (
            <View style={[k.card, { padding: 0, overflow: 'hidden' }]}>
              {wide && (
                <View style={[r.r, r.head]}>
                  {['Pujari', 'UPI ID', 'Sevas', 'Earned 70%', 'Sent', 'Pending', 'Not completed yet'].map((h, i) => <Text key={h} style={[r.h, { flex: PC[i] }]}>{h}</Text>)}
                </View>
              )}
              {pujaris.map((p, i) => wide ? (
                <View key={p.pujari_id} style={[r.r, i % 2 === 1 && { backgroundColor: '#FFFCF7' }]}>
                  <View style={{ flex: PC[0] }}><Text style={[r.c, { fontWeight: '700' }]}>{p.full_name}</Text><Text style={r.sub}>{p.mobile}</Text></View>
                  <Text style={[k.mono, { flex: PC[1] }]} selectable>{p.upi_id || '—'}</Text>
                  <Text style={[r.c, { flex: PC[2] }]}>{p.sevas}</Text>
                  <Text style={[r.c, { flex: PC[3], fontWeight: '800' }]}>{rs(p.earned)}</Text>
                  <Text style={[r.c, { flex: PC[4], color: '#1B5E20' }]}>{rs(p.paid)}</Text>
                  <Text style={[r.c, { flex: PC[5], color: p.pending ? '#7A4B00' : ink.primary, fontWeight: p.pending ? '800' : '400' }]}>{rs(p.pending)}</Text>
                  <Text style={[r.c, { flex: PC[6] }]}>{rs(p.upcoming)}</Text>
                </View>
              ) : (
                <View key={p.pujari_id} style={[r.r, { flexDirection: 'column', alignItems: 'stretch' }]}>
                  <Text style={[r.c, { fontWeight: '800' }]}>{p.full_name} · {p.mobile}</Text>
                  <Text style={r.sub}>UPI: {p.upi_id || '—'} · {p.sevas} sevas</Text>
                  <Text style={[r.c, { marginTop: 4 }]}>Earned {rs(p.earned)} · Sent {rs(p.paid)} · <Text style={{ color: '#7A4B00', fontWeight: '800' }}>Pending {rs(p.pending)}</Text></Text>
                  {!!p.upcoming && <Text style={r.sub}>Not completed yet: {rs(p.upcoming)}</Text>}
                </View>
              ))}
            </View>
          )
        ) : tab === 'upcoming' ? (
          upcoming.length === 0 ? <Empty /> : (
            <View style={{ gap: 8 }}>
              {upcoming.map((u) => (
                <View key={u.booking_id} style={[k.card, { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }]}>
                  <Badge status="pending" />
                  <Text style={[r.c, { fontWeight: '700', flexGrow: 1 }]}>{u.pujari} · {u.pooja_name} · {u.devotee_name}</Text>
                  <Text style={r.sub}>{dOnly(u.scheduled_at)}</Text>
                  <Text style={[r.c, { fontWeight: '800' }]}>{rs(u.pujari_amount)} <Text style={r.sub}>of {rs(u.amount)}</Text></Text>
                </View>
              ))}
            </View>
          )
        ) : (
          (tab === 'paid' ? paid : pending).length === 0 ? <Empty /> : (
            <View style={{ gap: 8 }}>
              {(tab === 'paid' ? paid : pending).map((x) => (
                <View key={x.id} style={[k.card, { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }]}>
                  <Badge status={x.status === 'paid' ? 'paid' : 'pending'} />
                  <View style={{ flexGrow: 1, flexBasis: 260 }}>
                    <Text style={[r.c, { fontWeight: '700' }]}>{x.pujari} · {x.pooja_name || 'Seva'}{x.devotee_name ? ' · ' + x.devotee_name : ''}</Text>
                    <Text style={r.sub}>Completed {dt(x.created_at)}{x.paid_at ? ' · Sent ' + dt(x.paid_at) : ''}</Text>
                    {!!x.payment_ref && <Text style={k.mono} selectable>UTR / ref: {x.payment_ref}</Text>}
                  </View>
                  <Text style={[r.c, { fontWeight: '800' }]}>{rs(x.amount)} <Text style={r.sub}>of {rs(x.booking_amount)}</Text></Text>
                </View>
              ))}
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Empty = () => <Text style={{ textAlign: 'center', color: ink.muted, marginTop: 30 }}>Nothing in this period.</Text>;
const PC = [1.6, 1.4, 0.6, 1, 1, 1, 1.2];
const r = {
  r: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: ink.line },
  head: { backgroundColor: '#FBF3E4' },
  h: { fontSize: 11.5, fontWeight: '800' as const, color: ink.secondary, textTransform: 'uppercase' as const, letterSpacing: 0.4 },
  c: { fontSize: 13, color: ink.primary },
  sub: { fontSize: 11.5, color: ink.muted },
};
