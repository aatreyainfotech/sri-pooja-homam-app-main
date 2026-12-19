import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Modal, Platform, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';

const PKG = 'com.aatreyainfotech.sripoojahomam';

/** This app's own Android versionCode (from app.json, built into the app). */
export const currentVersionCode = (): number =>
  Number((Constants.expoConfig as any)?.android?.versionCode || 0);

type Info = { latest_version_code: number; min_version_code: number; message: string; store_url: string };

/**
 * On Android: when Play Store has a newer version (set in Admin -> Platform Settings -> App Update),
 * show an "Update available" screen whose button opens the app's Play Store page.
 * If this version is below the minimum, the screen cannot be closed.
 */
export default function UpdateGate() {
  const [info, setInfo] = useState<Info | null>(null);
  const [later, setLater] = useState(false);
  const busy = useRef(false);

  const check = useCallback(async () => {
    if (Platform.OS !== 'android' || busy.current) return;
    busy.current = true;
    try {
      const { data } = await api.get('/app-version');
      const cur = currentVersionCode();
      if (cur > 0 && data?.latest_version_code > cur) setInfo(data);
      else setInfo(null);
    } catch {
      /* offline: try again next time */
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') check(); });
    return () => sub.remove();
  }, [check]);

  if (!info) return null;
  const forced = info.min_version_code > currentVersionCode();
  if (later && !forced) return null;

  const openStore = () => {
    Linking.openURL(`market://details?id=${PKG}`).catch(() => Linking.openURL(info.store_url).catch(() => {}));
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => { if (!forced) setLater(true); }}>
      <View style={st.backdrop}>
        <View style={st.card}>
          <View style={st.iconWrap}>
            <Image source={require('../../assets/images/icon.png')} style={st.icon} />
          </View>
          <Text style={st.title}>{forced ? 'Update required' : 'Update available'}</Text>
          <Text style={st.msg}>{info.message}</Text>
          {forced ? <Text style={st.note}>Please update to keep using Sri Pooja Homam.</Text> : null}
          <TouchableOpacity testID="update-now" style={st.btn} onPress={openStore} activeOpacity={0.85}>
            <Ionicons name="logo-google-playstore" size={18} color="#2B0C0C" />
            <Text style={st.btnText}>Update now</Text>
          </TouchableOpacity>
          {!forced ? (
            <TouchableOpacity testID="update-later" onPress={() => setLater(true)} style={st.later}>
              <Text style={st.laterText}>Later</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(20,6,6,0.72)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#FFF9EF', borderRadius: 22, padding: 24, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(212,166,74,0.5)' },
  iconWrap: { width: 76, height: 76, borderRadius: 20, overflow: 'hidden', marginBottom: 14, borderWidth: 2, borderColor: '#D4A64A' },
  icon: { width: '100%', height: '100%' },
  title: { fontSize: 21, fontWeight: '800', color: '#5B1717', marginBottom: 8, textAlign: 'center' },
  msg: { fontSize: 14.5, lineHeight: 21, color: '#4A3A34', textAlign: 'center' },
  note: { fontSize: 13, color: '#9A3412', textAlign: 'center', marginTop: 10, fontWeight: '600' },
  btn: { marginTop: 20, alignSelf: 'stretch', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#D4A64A', borderRadius: 14, paddingVertical: 14 },
  btnText: { color: '#2B0C0C', fontWeight: '800', fontSize: 16 },
  later: { marginTop: 12, paddingVertical: 8, paddingHorizontal: 16 },
  laterText: { color: '#7A6A60', fontWeight: '600', fontSize: 14 },
});
