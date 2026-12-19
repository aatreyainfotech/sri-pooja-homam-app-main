// Super Admin: Pujari (Archaka) applications. Approve = create the pujari account.
import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, ScrollView, Image,
  TextInput, ActivityIndicator, Alert, Platform, Linking,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { api, apiError } from '../../src/services/api';
import { theme } from '../../src/constants/theme';
import ScreenHeader from '../../src/components/ui/ScreenHeader';
import ResponsiveContainer from '../../src/components/ui/ResponsiveContainer';
import { printAgreement } from '../../src/utils/pujariAgreement';

type Tab = 'pending' | 'approved' | 'rejected';
const TABS: { key: Tab; label: string }[] = [
  { key: 'pending', label: 'Waiting' }, { key: 'approved', label: 'Approved' }, { key: 'rejected', label: 'Rejected' },
];
const fmt = (v?: string) => {
  if (!v) return '';
  const d = new Date(String(v).length <= 10 ? `${v}T00:00:00` : String(v).endsWith('Z') || String(v).includes('+') ? String(v) : `${v}Z`);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function PujariApplications() {
  const safeBack = useSafeBack();
  const [tab, setTab] = useState<Tab>('pending');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<any>(null);       // full application
  const [opening, setOpening] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<any>(null);

  const load = useCallback(async (t: Tab = tab) => {
    setLoading(true);
    try { const { data } = await api.get('/admin/pujari-applications', { params: { status: t } }); setItems(Array.isArray(data) ? data : []); }
    catch (e) { Alert.alert('Could not load', apiError(e)); }
    finally { setLoading(false); }
  }, [tab]);

  useFocusEffect(useCallback(() => { load(tab); }, [tab]));

  const view = async (a: any) => {
    setOpening(a.id);
    try {
      const { data } = await api.get(`/admin/pujari-applications/${a.id}`);
      setOpen(data); setNote(''); setCreated(null);
    } catch (e) { Alert.alert('Could not open', apiError(e)); }
    finally { setOpening(''); }
  };

  const approve = async () => {
    setBusy(true);
    try {
      // 5 Dec 2026: the server makes a 6-digit temporary password and sends it on WhatsApp;
      // the pujari must set their own password at first sign-in.
      const { data } = await api.post(`/admin/pujari-applications/${open.id}/approve`, { note: note.trim() || undefined });
      setCreated({ mobile: data.mobile, name: data.full_name, sent: !!data.whatsapp_sent, password: data.temp_password || '' });
      setOpen({ ...open, status: 'approved', reviewed_at: new Date().toISOString() });
      load(tab);
    } catch (e) { Alert.alert('Could not approve', apiError(e)); }
    finally { setBusy(false); }
  };

  const reject = () => {
    Alert.alert('Reject application?', `${open.full_name} will not get a pujari account.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reject', style: 'destructive', onPress: async () => {
          setBusy(true);
          try {
            await api.post(`/admin/pujari-applications/${open.id}/reject`, { note: note.trim() || undefined });
            setOpen(null); load(tab);
          } catch (e) { Alert.alert('Could not reject', apiError(e)); }
          finally { setBusy(false); }
        },
      },
    ]);
  };

  const shareLogin = () => {
    if (!created) return;
    const msg = `Namaste ${created.name}, your Sri Pooja Homam pujari account is ready.\nSign in at https://sri.aatreya.org/login\nMobile: ${created.mobile}\nTemporary password: ${created.password}\nYou will be asked to set your own password after signing in.`;
    Linking.openURL(`https://wa.me/91${created.mobile}?text=${encodeURIComponent(msg)}`).catch(() => {});
  };

  const Row = ({ k, v }: { k: string; v?: string }) => (
    <View style={st.kv}><Text style={st.k}>{k}</Text><Text style={st.v} selectable>{v || '—'}</Text></View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }} edges={['top']}>
      <ScreenHeader title="Pujari Applications" onBack={() => safeBack('/admin')} />
      <ResponsiveContainer maxWidth={900} style={{ flex: 1, alignSelf: 'center' }}>
        <View style={st.tabs}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[st.tab, tab === t.key && st.tabOn]} testID={`pap-tab-${t.key}`}>
              <Text style={[st.tabText, tab === t.key && { color: '#fff' }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={st.hint}>Pujaris apply at sri.aatreya.org/pujari-apply. Approving an application creates the pujari account.</Text>
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 14, gap: 10 }}
          refreshing={loading}
          onRefresh={() => load(tab)}
          ListEmptyComponent={!loading ? <Text style={st.empty}>No {TABS.find((t) => t.key === tab)?.label.toLowerCase()} applications.</Text> : null}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => view(item)} style={st.card} testID={`pap-item-${item.id}`}>
              <View style={st.avatar}><Ionicons name="person" size={22} color={theme.colors.primary} /></View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={st.name} numberOfLines={1}>{item.full_name}</Text>
                <Text style={st.sub} numberOfLines={1}>{item.mobile} · {item.email}</Text>
                <Text style={st.sub} numberOfLines={1}>{fmt(item.from_date)} – {fmt(item.to_date)} · applied {fmt(item.created_at)}</Text>
              </View>
              {opening === item.id ? <ActivityIndicator color={theme.colors.primary} /> : <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />}
            </TouchableOpacity>
          )}
        />
      </ResponsiveContainer>

      <Modal visible={!!open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }}>
          <View style={st.mhead}>
            <TouchableOpacity onPress={() => setOpen(null)} style={st.mbtn} testID="pap-close"><Ionicons name="close" size={26} color={theme.colors.text} /></TouchableOpacity>
            <Text style={st.mtitle}>Application</Text>
            <View style={st.mbtn} />
          </View>
          {!!open && (
            <ScrollView contentContainerStyle={{ padding: 18, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
              <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start', marginBottom: 14 }}>
                {open.photo ? <Image source={{ uri: open.photo }} style={st.photo} /> : <View style={st.photo} />}
                <View style={{ flex: 1 }}>
                  <Text style={st.bigName}>{open.full_name}</Text>
                  <View style={[st.badge, open.status === 'approved' ? st.bOk : open.status === 'rejected' ? st.bNo : st.bWait]}>
                    <Text style={st.badgeText}>{open.status === 'approved' ? 'Approved' : open.status === 'rejected' ? 'Rejected' : 'Waiting for approval'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => printAgreement(open)} style={st.pdfBtn} testID="pap-pdf">
                    <Ionicons name="document-text-outline" size={16} color={theme.colors.primary} />
                    <Text style={st.pdfText}>Agreement PDF</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Row k="Agreement period" v={`${fmt(open.from_date)} to ${fmt(open.to_date)}`} />
              <Row k="Full address" v={open.address} />
              <Row k="Aadhaar number" v={open.aadhaar ? String(open.aadhaar).replace(/(\d{4})(?=\d)/g, '$1 ') : open.aadhaar_masked} />
              <Row k="Mobile" v={open.mobile} />
              <Row k="Email" v={open.email} />
              <Row k="UPI ID" v={open.upi_id} />
              <Row k="Agreed to terms" v={`${fmt(open.accepted_at)} · version ${open.agreement_version || ''}`} />
              {!!open.admin_note && <Row k="Note" v={open.admin_note} />}

              {created && (
                <View style={st.created}>
                  <Text style={st.createdTitle}>✅ Pujari account created</Text>
                  {created.sent ? (
                    <Text style={st.createdText}>Temporary password sent on WhatsApp to {created.mobile}.</Text>
                  ) : (
                    <>
                      <Text style={st.createdText} selectable>Mobile: {created.mobile}{'\n'}Temporary password: {created.password}</Text>
                      <Text style={[st.createdHelp, { color: theme.colors.danger }]}>The WhatsApp message could not be sent automatically. Send these details yourself:</Text>
                      <TouchableOpacity onPress={shareLogin} style={[st.action, { backgroundColor: '#25D366', marginTop: 10 }]}>
                        <Ionicons name="logo-whatsapp" size={18} color="#fff" /><Text style={st.actionText}>Send on WhatsApp</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  <Text style={st.createdHelp}>The pujari signs in with mobile + temporary password and must then set their own password.</Text>
                </View>
              )}

              {open.status === 'pending' && (
                <View style={st.decide}>
                  <View style={st.waInfo}>
                    <Ionicons name="logo-whatsapp" size={18} color="#1B7F3B" />
                    <Text style={st.waInfoText}>On approval a 6-digit temporary password is sent to {open.mobile} on WhatsApp. The pujari must set their own password at first sign-in.</Text>
                  </View>
                  <Text style={[st.k, { marginTop: 12 }]}>Note (optional)</Text>
                  <TextInput value={note} onChangeText={setNote} style={[st.pw, { minHeight: 60, textAlignVertical: 'top' }]} multiline placeholder="e.g. Verified Aadhaar on call" placeholderTextColor={theme.colors.textMuted} />
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                    <TouchableOpacity onPress={approve} disabled={busy} style={[st.action, { flex: 1, backgroundColor: '#2E7D32' }]} testID="pap-approve">
                      {busy ? <ActivityIndicator color="#fff" /> : <Ionicons name="checkmark-circle" size={18} color="#fff" />}
                      <Text style={st.actionText}>Approve & create account</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={reject} disabled={busy} style={[st.action, { backgroundColor: theme.statusColors.danger.bg }]} testID="pap-reject">
                      <Ionicons name="close-circle" size={18} color={theme.colors.danger} />
                      <Text style={[st.actionText, { color: theme.colors.danger }]}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingTop: 14 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: '#fff' },
  tabOn: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  tabText: { fontWeight: '700', color: theme.colors.text, fontSize: 13 },
  hint: { fontSize: 12, color: theme.colors.textMuted, paddingHorizontal: 14, marginTop: 10 },
  empty: { textAlign: 'center', color: theme.colors.textMuted, marginTop: 40 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: theme.colors.border },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(122,36,36,0.08)', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15, fontWeight: '800', color: theme.colors.text },
  sub: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2 },
  mhead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  mbtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  mtitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
  photo: { width: 110, height: 138, borderRadius: 12, backgroundColor: '#F3E6D3' },
  bigName: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, marginTop: 6 },
  bOk: { backgroundColor: '#E6F4EA' }, bNo: { backgroundColor: '#FDECEA' }, bWait: { backgroundColor: '#FFF4D6' },
  badgeText: { fontSize: 12, fontWeight: '800', color: theme.colors.text },
  pdfBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: theme.colors.primary },
  pdfText: { color: theme.colors.primary, fontWeight: '700', fontSize: 13 },
  kv: { paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  k: { fontSize: 11.5, fontWeight: '800', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  v: { fontSize: 15, color: theme.colors.text, marginTop: 3 },
  decide: { marginTop: 18, padding: 14, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border },
  pwRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  waInfo: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#E8F5E9', borderRadius: 10, padding: 10 },
  waInfoText: { flex: 1, fontSize: 13, color: '#1B4D2B', lineHeight: 19 },
  pw: { flex: 1, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: theme.colors.text, backgroundColor: '#FFFDF8', marginTop: 6 },
  regen: { width: 46, marginTop: 6, borderRadius: 10, borderWidth: 1, borderColor: theme.colors.border, alignItems: 'center', justifyContent: 'center' },
  action: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 12 },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  created: { marginTop: 18, padding: 14, backgroundColor: '#E6F4EA', borderRadius: 14 },
  createdTitle: { fontSize: 15, fontWeight: '800', color: '#1B5E20' },
  createdText: { fontSize: 15, color: theme.colors.text, marginTop: 6, fontWeight: '700' },
  createdHelp: { fontSize: 12.5, color: theme.colors.textSecondary, marginTop: 6 },
});
