import { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { theme } from '../../src/constants/theme';
import ScreenHeader from '../../src/components/ui/ScreenHeader';
import ResponsiveContainer from '../../src/components/ui/ResponsiveContainer';
import Surface from '../../src/components/ui/Surface';
import StatTile from '../../src/components/ui/StatTile';
import { RangeBar, Stat, DailyBars, DayTable, defaultRange, rs, dOnly, Range } from '../../src/components/admin/ReportKit';

const GROUPS = [
  { key: 'money', label: 'Bookings & Money', icon: 'cash-outline' },
  { key: 'pujari', label: 'Pujaris', icon: 'people-outline' },
  { key: 'content', label: 'Content', icon: 'albums-outline' },
  { key: 'settings', label: 'Users, Notifications & Settings', icon: 'settings-outline' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useAuth();
  const [stats, setStats] = useState<any>({});
  const isSuper = user?.role === 'super_admin';
  const [range, setRange] = useState<Range>(defaultRange());   // dashboard period (from date – to date)
  const [sum, setSum] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadSum = useCallback(async () => {
    if (!isSuper) return;
    try { const { data } = await api.get('/admin/reports/summary', { params: { date_from: range.from, date_to: range.to } }); setSum(data); } catch {}
  }, [isSuper, range.from, range.to]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch {}
    await loadSum();
  }, [loadSum]);

  useEffect(() => { loadSum(); }, [loadSum]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const tiles = [
    { title: 'Temples', icon: 'business', color: '#7A2424', route: '/admin/temples', testID: 'admin-temples-tile', group: 'content' },
    { title: 'Poojas', icon: 'flower', color: '#E65100', route: '/admin/poojas', testID: 'admin-poojas-tile', group: 'content' },
    { title: 'Live Streams', icon: 'radio', color: '#E53935', route: '/admin/live-streams', testID: 'admin-streams-tile', group: 'content' },
    { title: 'Reels', icon: 'videocam', color: '#D4AF37', route: '/admin/videos', testID: 'admin-videos-tile', group: 'content' },
    { title: 'Bookings', icon: 'receipt', color: '#2E7D32', route: '/admin/bookings', testID: 'admin-bookings-tile', group: 'money' },
    { title: 'Send Notification', icon: 'megaphone', color: '#AD1457', route: '/admin/notifications', testID: 'admin-notifications-tile', group: 'settings' },
    { title: 'Automations', icon: 'flash', color: '#6A1B9A', route: '/admin/notification-automations', testID: 'admin-automations-tile', group: 'settings' },
    { title: 'Pujari Stats', icon: 'chart-donut', iconLib: 'mci', color: '#1565C0', route: '/admin/pujari-stats', testID: 'admin-pujari-stats-tile', group: 'pujari' },
    { title: 'Pujari Payouts', icon: 'send', color: '#00897B', route: '/admin/payouts', testID: 'admin-payouts-tile', group: 'money' },
    { title: 'Accommodation', icon: 'bed', color: '#0288D1', route: '/admin/properties', testID: 'admin-properties-tile', group: 'money' },
    ...(user?.role === 'super_admin' ? [
      { title: 'All Reports',        icon: 'stats-chart',    color: '#5B1717', route: '/admin/reports',          testID: 'admin-reports-tile', group: 'money' },
      { title: 'Payments Report',    icon: 'card',           color: '#2E7D32', route: '/admin/reports/payments', testID: 'admin-payments-report-tile', group: 'money' },
      { title: 'Pujari 70% Report',  icon: 'wallet',         color: '#B8862F', route: '/admin/reports/pujari',   testID: 'admin-pujari-report-tile', group: 'money' },
      { title: 'Puja Vidhanam',      icon: 'book',           color: '#7A2424', route: '/admin/puja-vidhanam',    testID: 'admin-puja-vidhanam-tile', group: 'content' },
      { title: 'Pujari Applications', icon: 'document-text', color: '#B8862F', route: '/admin/pujari-applications', testID: 'admin-pujari-apps-tile', group: 'pujari' },
      { title: 'Add Pujari', icon: 'account-tie-hat', iconLib: 'mci', color: '#FF6F00', route: '/admin/create-pujari', testID: 'admin-create-pujari-tile', group: 'pujari' },
      { title: 'Manage Users',       icon: 'people',         color: '#5E35B1', route: '/admin/users',            testID: 'admin-users-tile', group: 'settings' },
      { title: 'Create Admin',       icon: 'person-add',     color: '#7B1FA2', route: '/admin/create-admin',     testID: 'admin-create-admin-tile', group: 'settings' },
      { title: 'WhatsApp Test',      icon: 'logo-whatsapp',  color: '#25D366', route: '/admin/whatsapp-test',    testID: 'admin-whatsapp-tile', group: 'settings' },
      { title: 'Platform Settings',  icon: 'settings',       color: '#D4AF37', route: '/admin/settings',         testID: 'admin-settings-tile', group: 'settings' },
    ] : []),
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Admin Panel"
        subtitle="Manage your devotional platform"
        onBack={() => safeBack('/(tabs)/profile')}
      />

      <ScrollView
        contentContainerStyle={{ padding: theme.spacing.lg, paddingBottom: 40, alignItems: 'center' }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <ResponsiveContainer maxWidth={1240}>
          {isSuper ? (
            <>
              {/* Period: from date – to date */}
              <View style={styles.periodCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  <Text style={styles.periodTitle}>Overview</Text>
                  <Text style={styles.periodSub}>{dOnly(range.from)} – {dOnly(range.to)}</Text>
                </View>
                <RangeBar range={range} onChange={setRange} />
                {sum ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                    <Stat icon="cash" tone="gold" label="Pooja revenue (paid)" value={rs(sum.pooja.revenue)} sub={`${sum.pooja.paid} paid of ${sum.pooja.bookings} bookings`} />
                    <Stat icon="business" tone="neutral" label="Aatreya 30%" value={rs(sum.pooja.company_30)} />
                    <Stat icon="wallet" tone="good" label="Pujari 70%" value={rs(sum.pooja.pujari_70)} />
                    <Stat icon="alert-circle" tone="warning" label="Bookings not paid" value={String(sum.pooja.unpaid)} />
                    <Stat icon="bed" tone="neutral" label="Stays revenue" value={rs(sum.stays.revenue)} sub={`${sum.stays.paid} paid stays`} />
                    <Stat icon="hourglass" tone="warning" label="Payouts to send" value={rs(sum.payouts_pending.amount)} sub={`${sum.payouts_pending.count} pending (all time)`} />
                  </View>
                ) : null}
              </View>
              {sum && (
                <View style={{ gap: 14, marginTop: 14 }}>
                  <DailyBars days={sum.daily_revenue} />
                  <DayTable days={sum.daily_revenue} />
                </View>
              )}
              {!!sum?.pujari_applications_pending && (
                <TouchableOpacity onPress={() => router.push('/admin/pujari-applications' as any)} style={styles.alert}>
                  <Ionicons name="document-text" size={18} color="#B3261E" />
                  <Text style={styles.alertText}>{sum.pujari_applications_pending} pujari application(s) waiting for approval</Text>
                  <Ionicons name="chevron-forward" size={16} color="#B3261E" />
                </TouchableOpacity>
              )}
              <View style={styles.allTime}>
                {[
                  { l: 'Devotees', v: stats.total_devotees || 0, i: 'people' },
                  { l: 'Temples', v: stats.total_temples || 0, i: 'business' },
                  { l: 'Paid bookings (all time)', v: stats.paid_bookings || 0, i: 'checkmark-circle' },
                  { l: 'Live now', v: stats.live_count || 0, i: 'radio' },
                ].map((x) => (
                  <View key={x.l} style={styles.allTimeItem}>
                    <Ionicons name={x.i as any} size={16} color={theme.colors.primary} />
                    <Text style={styles.allTimeVal}>{x.v}</Text>
                    <Text style={styles.allTimeLbl}>{x.l}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <>
              <View style={styles.statsRow}>
                <StatTile label="Revenue" value={`₹${(stats.revenue || 0).toFixed(0)}`} icon="cash" color={theme.colors.secondary} />
                <StatTile label="Bookings" value={stats.paid_bookings || 0} icon="checkmark-circle" color={theme.statusColors.success.text} />
              </View>
              <View style={styles.statsRow}>
                <StatTile label="Devotees" value={stats.total_devotees || 0} icon="people" color={theme.statusColors.info.text} />
                <StatTile label="Temples" value={stats.total_temples || 0} icon="business" color={theme.colors.primary} />
              </View>
            </>
          )}

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          {GROUPS.map((g) => {
            const list = tiles.filter((t: any) => t.group === g.key);
            if (!list.length) return null;
            return (
          <View key={g.key} style={styles.group}>
          <View style={styles.groupHead}>
            <Ionicons name={g.icon as any} size={15} color={theme.colors.primary} />
            <Text style={styles.groupTitle}>{g.label}</Text>
          </View>
          <View style={styles.grid}>
            {list.map((t: any) => (
              <TouchableOpacity
                key={t.title}
                testID={t.testID}
                activeOpacity={0.85}
                onPress={() => router.push(t.route as any)}
                style={styles.tileWrap}
              >
                <Surface elevation="sm" padding="sm" radius="lg" style={styles.tile}>
                  <View style={[styles.tileIcon, { backgroundColor: t.color + '1F' }]}>
                    {(t as any).iconLib === 'mci' ? (
                      <MaterialCommunityIcons name={t.icon as any} size={21} color={t.color} />
                    ) : (
                      <Ionicons name={t.icon as any} size={20} color={t.color} />
                    )}
                  </View>
                  <Text style={styles.tileTitle} numberOfLines={2}>{t.title}</Text>
                  <Ionicons name="chevron-forward" size={15} color={theme.colors.textMuted} />
                </Surface>
              </TouchableOpacity>
            ))}
          </View>
          </View>
            );
          })}

          {!isSuper && (
            <View style={styles.liveInfo}>
              <View style={styles.liveDot} />
              <Text style={styles.liveInfoText}>{stats.live_count || 0} stream(s) currently live</Text>
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },

  statsRow: { flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing.md },

  sectionTitle: { fontSize: 18, fontWeight: '800', color: theme.colors.text, marginTop: 26, marginBottom: 6 },
  group: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(122,36,36,0.10)', marginTop: 10 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  groupTitle: { fontSize: 12, fontWeight: '800', color: theme.colors.primary, letterSpacing: 1, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tileWrap: { flexGrow: 1, flexBasis: 200, maxWidth: '100%' },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, backgroundColor: '#FFFBF4', borderWidth: 1, borderColor: 'rgba(122,36,36,0.08)', shadowOpacity: 0, elevation: 0 },
  tileIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: theme.colors.text },

  periodCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(122,36,36,0.12)' },
  periodTitle: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  periodSub: { fontSize: 13.5, fontWeight: '700', color: theme.colors.primary },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 12, borderRadius: 12, backgroundColor: '#FDECEA' },
  alertText: { flex: 1, color: '#B3261E', fontWeight: '700', fontSize: 13.5 },
  allTime: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  allTimeItem: { flexGrow: 1, flexBasis: 150, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(122,36,36,0.10)' },
  allTimeVal: { fontSize: 16, fontWeight: '800', color: theme.colors.text },
  allTimeLbl: { fontSize: 12, color: theme.colors.textMuted, flexShrink: 1 },

  liveInfo: {
    flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm, marginTop: theme.spacing.lg,
    backgroundColor: 'rgba(229,57,53,0.1)', padding: theme.spacing.sm + 4, borderRadius: theme.radius.md,
    borderWidth: 1, borderColor: 'rgba(229,57,53,0.3)',
  },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E53935' },
  liveInfoText: { color: theme.colors.text, fontWeight: '600', fontSize: 13 },
});
