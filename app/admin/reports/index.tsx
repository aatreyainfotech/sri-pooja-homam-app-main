// Super Admin → All Reports: money summary for a period, daily revenue, and links to each report.
import { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/hooks/useSafeBack';
import { api, apiError } from '../../../src/services/api';
import ScreenHeader from '../../../src/components/ui/ScreenHeader';
import { RangeBar, Stat, CsvButton, downloadCsv, defaultRange, rs, ink, k, Range, DailyBars, DayTable } from '../../../src/components/admin/ReportKit';

const LINKS = [
  { title: 'Payments Report', sub: 'Success, failed and not completed payments with transaction (TN) IDs and UTR', icon: 'card', route: '/admin/reports/payments' },
  { title: 'Pujari 70% Report', sub: 'Pujari share: earned, sent with UTR, pending and not completed', icon: 'wallet', route: '/admin/reports/pujari' },
  { title: 'All Bookings', sub: 'Every pooja booking with status and assigned pujari', icon: 'receipt', route: '/admin/bookings' },
  { title: 'Send Payouts', sub: 'Pay pending pujari amounts and record the UTR', icon: 'send', route: '/admin/payouts' },
  { title: 'Pujari Applications', sub: 'Service agreements waiting for approval', icon: 'document-text', route: '/admin/pujari-applications' },
  { title: 'Pujari Stats', sub: 'Bookings and completions per pujari', icon: 'bar-chart', route: '/admin/pujari-stats' },
];

export default function AllReports() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const [range, setRange] = useState<Range>(defaultRange());
  const [s, setS] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let live = true;
    setLoading(true); setErr('');
    api.get('/admin/reports/summary', { params: { date_from: range.from, date_to: range.to } })
      .then((r) => { if (live) setS(r.data); })
      .catch((e) => { if (live) setErr(apiError(e)); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [range.from, range.to]);

  const csv = () => s && downloadCsv(`revenue-per-day-${range.from}-to-${range.to}.csv`, ['Date', 'Bookings made', 'Paid bookings', 'Revenue paid (₹)', 'Aatreya 30% (₹)', 'Pujari 70% (₹)'], s.daily_revenue.map((d: any) => [d.date, d.bookings, d.paid, d.amount, d.company, d.pujari]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF9EF' }} edges={['top']}>
      <ScreenHeader title="All Reports" subtitle="Payments, revenue and pujari share at a glance" onBack={() => safeBack('/admin')} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, width: '100%', maxWidth: 1240, alignSelf: 'center', gap: 14 }}>
        <RangeBar range={range} onChange={setRange} right={<CsvButton onPress={csv} />} />
        {loading && !s ? <ActivityIndicator color={ink.maroon} style={{ marginTop: 30 }} /> : err ? (
          <View style={[k.note, { backgroundColor: '#FDECEA' }]}><Ionicons name="alert-circle" size={17} color="#B3261E" /><Text style={[k.noteText, { color: '#B3261E' }]}>{err}</Text></View>
        ) : s ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, opacity: loading ? 0.6 : 1 }}>
              <Stat icon="cash" tone="gold" label="Pooja revenue (paid)" value={rs(s.pooja.revenue)} sub={`${s.pooja.paid} paid of ${s.pooja.bookings} bookings`} />
              <Stat icon="business" tone="neutral" label="Aatreya 30%" value={rs(s.pooja.company_30)} />
              <Stat icon="wallet" tone="good" label="Pujari 70%" value={rs(s.pooja.pujari_70)} />
              <Stat icon="alert-circle" tone="warning" label="Bookings not paid" value={String(s.pooja.unpaid)} sub="Payment not completed" />
              <Stat icon="bed" tone="neutral" label="Stays revenue (paid)" value={rs(s.stays.revenue)} sub={`${s.stays.paid} paid stays`} />
              <Stat icon="hourglass" tone="warning" label="Pujari payouts pending" value={rs(s.payouts_pending.amount)} sub={`${s.payouts_pending.count} payments to send (all time)`} />
              <Stat icon="document-text" tone={s.pujari_applications_pending ? 'critical' : 'neutral'} label="Pujari applications waiting" value={String(s.pujari_applications_pending)} />
            </View>
            <DailyBars days={s.daily_revenue} />
            <DayTable days={s.daily_revenue} />
          </>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {LINKS.map((l) => (
            <TouchableOpacity key={l.route} onPress={() => router.push(l.route as any)} style={[k.card, { flexGrow: 1, flexBasis: 280, flexDirection: 'row', gap: 12, alignItems: 'center' }]} testID={`rep-link-${l.route}`}>
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(122,36,36,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={l.icon as any} size={20} color={ink.maroon} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: ink.primary }}>{l.title}</Text>
                <Text style={{ fontSize: 12.5, color: ink.secondary, marginTop: 2 }}>{l.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={ink.muted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
