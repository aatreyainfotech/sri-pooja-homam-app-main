import { useState, useEffect, useCallback } from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Platform, Image, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { setAfterLogin } from '../utils/afterLogin';
import { useAuth } from '../context/AuthContext';
import { matchesAudience } from '../constants/audiences';
import { palette, fonts, FD, FT } from '../constants/theme';

const IS_WEB = Platform.OS === 'web';

// Show the welcome card once per visit: every new browser session on the website,
// every app launch in the app (never twice in the same visit).
const SEEN_KEY = 'sph_welcome_seen_at';
const SESSION_KEY = 'sph_welcome_session';
let shownThisLaunch = false;

const BENEFITS = [
  { icon: 'flower-outline', text: 'Book poojas & homams with verified Vedic pujaris' },
  { icon: 'videocam-outline', text: 'Watch live darshan from temples across India' },
  { icon: 'bed-outline', text: 'Stay near temples — hotels & dharamshalas' },
  { icon: 'shield-checkmark-outline', text: 'Secure Razorpay payments & 24/7 support' },
];

type PopupConfig = {
  popupEnabled: boolean;
  popupAudience: string;
  popupTitle: string;
  popupSubtitle: string;
  popupImage: string;
  popupCtaLabel: string;
  popupCtaRoute: string;
};

const DEFAULTS: PopupConfig = {
  popupEnabled: true,
  popupAudience: 'all',
  popupTitle: 'Sri Pooja Homam',
  popupSubtitle: "India's most trusted platform for sacred rituals",
  popupImage: '',
  popupCtaLabel: 'Register Free',
  popupCtaRoute: '/(auth)/register',
};

function sessionSeen(): boolean {
  if (!IS_WEB) return shownThisLaunch;
  try { return window.sessionStorage.getItem(SESSION_KEY) === '1'; } catch { return false; }
}
function markSession() {
  shownThisLaunch = true;
  if (!IS_WEB) return;
  try { window.sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
}

export default function WelcomePopup() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { width } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<PopupConfig | null>(null);
  const [due, setDue] = useState(false);
  const [imgRatio, setImgRatio] = useState(16 / 9);
  const [imgFailed, setImgFailed] = useState(false);

  // Decide whether this device is due to see the card.
  useEffect(() => {
    (async () => {
      if (sessionSeen()) return;
      setDue(true);
    })();
  }, []);

  useEffect(() => {
    if (!due) return;
    (async () => {
      let next = DEFAULTS;
      try {
        const { data } = await api.get('/platform-settings');
        if (data && typeof data === 'object') {
          next = {
            popupEnabled: data.popupEnabled ?? DEFAULTS.popupEnabled,
            popupAudience: data.popupAudience || DEFAULTS.popupAudience,
            popupTitle: data.popupTitle || DEFAULTS.popupTitle,
            popupSubtitle: data.popupSubtitle || DEFAULTS.popupSubtitle,
            popupImage: data.popupImage || DEFAULTS.popupImage,
            popupCtaLabel: data.popupCtaLabel || DEFAULTS.popupCtaLabel,
            popupCtaRoute: data.popupCtaRoute || DEFAULTS.popupCtaRoute,
          };
        }
      } catch {
        // Keep defaults: the card still works without the CMS.
      }
      setConfig(next);
    })();
  }, [due]);

  useEffect(() => {
    if (!due || !config || authLoading) return;
    if (!config.popupEnabled) return;
    if (!matchesAudience(config.popupAudience, user?.role ?? null)) return;
    const t = setTimeout(() => setVisible(true), 2200);
    return () => clearTimeout(t);
  }, [due, config, authLoading, user?.role]);

  const close = useCallback(() => {
    setVisible(false);
    setDue(false);
    markSession();
    AsyncStorage.setItem(SEEN_KEY, String(Date.now())).catch(() => {});
  }, []);

  // Esc closes the card on web.
  useEffect(() => {
    if (!IS_WEB || !visible) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, close]);

  // Photo from Super Admin → Settings: shown whole at the top, in its own shape
  useEffect(() => {
    const u = config?.popupImage;
    if (!u) return;
    Image.getSize(u, (w, h) => { if (w > 0 && h > 0) setImgRatio(Math.min(3, Math.max(0.8, w / h))); }, () => setImgFailed(true));
  }, [config?.popupImage]);

  if (!visible || !config) return null;
  const hasPhoto = !!config.popupImage && !imgFailed;

  // A signed-in devotee does not need "Register Free".
  const isRegisterCta = /register/i.test(config.popupCtaRoute);
  const ctaLabel = user && isRegisterCta ? 'Book a Pooja' : config.popupCtaLabel;
  const ctaRoute = user && isRegisterCta ? '/(tabs)/temples' : config.popupCtaRoute;
  const narrow = width < 420;

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <View style={s.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={close} activeOpacity={1} accessibilityLabel="Close welcome message" />
        <View
          style={[s.card, narrow && { borderRadius: 20 }]}
          {...(IS_WEB ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Welcome to Sri Pooja Homam' } as any : {})}
        >
          {hasPhoto ? (
            <View style={[s.photoHead, { aspectRatio: imgRatio }]}>
              <Image source={{ uri: config.popupImage }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setImgFailed(true)} accessibilityLabel={config.popupTitle} />
              <View style={s.goldRule} />
            <TouchableOpacity
              style={[s.closeBtn, s.closeOnPhoto]}
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Close"
              testID="welcome-close"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
            </View>
          ) : (
          <LinearGradient
            colors={[palette.deepMaroon, palette.royalMaroon, '#8E2B2B']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.header}
          >
            <View style={s.goldRule} />
            <TouchableOpacity
              style={s.closeBtn}
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Close"
              testID="welcome-close"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={s.emblem}>
              <Text style={s.emblemOm}>ॐ</Text>
            </View>
            <Text style={[s.title, FD]} numberOfLines={2}>{config.popupTitle}</Text>
            <Text style={[s.telugu, FT]}>శ్రీ పూజా హోమం</Text>
            <Text style={s.sub} numberOfLines={2}>{config.popupSubtitle}</Text>
          </LinearGradient>
          )}

          <View style={s.body}>
            {BENEFITS.map((b) => (
              <View key={b.text} style={s.benefit}>
                <View style={s.benefitIcon}>
                  <Ionicons name={b.icon as any} size={16} color={palette.royalMaroon} />
                </View>
                <Text style={s.benefitText}>{b.text}</Text>
              </View>
            ))}

            <View style={[s.btns, narrow && { flexDirection: 'column' }]}>
              <TouchableOpacity
                style={[s.btnPrimary, !narrow && { flex: 1.4 }]}
                onPress={() => { close(); if (/register|login/i.test(ctaRoute)) setAfterLogin('/temples'); router.push(ctaRoute as any); }}
                accessibilityRole="button"
              >
                <Ionicons name={user && isRegisterCta ? 'flower-outline' : 'person-add-outline'} size={16} color="#fff" />
                <Text style={s.btnPrimaryText}>{ctaLabel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btnGhost, !narrow && { flex: 1 }]}
                onPress={() => { close(); router.push('/(tabs)/live' as any); }}
                accessibilityRole="button"
              >
                <View style={s.liveDot} />
                <Text style={s.btnGhostText}>Watch Live</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16,
    backgroundColor: 'rgba(36,8,8,0.62)',
    ...(IS_WEB ? { backdropFilter: 'blur(3px)' } as any : {}),
  },
  card: {
    width: '100%', maxWidth: 420, borderRadius: 22, overflow: 'hidden', backgroundColor: palette.ivory,
    borderWidth: 1, borderColor: 'rgba(212,166,74,0.45)',
    ...(IS_WEB ? { boxShadow: '0 30px 80px rgba(36,8,8,0.45)' } as any : {
      shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 24, elevation: 20,
    }),
  },
  header: { paddingTop: 22, paddingBottom: 18, paddingHorizontal: 24, alignItems: 'center' },
  goldRule: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 3,
    ...(IS_WEB ? { backgroundImage: 'linear-gradient(90deg, transparent, #D4A64A, #E6A23C, #D4A64A, transparent)' } as any : { backgroundColor: '#D4A64A' }),
  },
  closeBtn: {
    position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17, zIndex: 2,
    backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center', justifyContent: 'center',
    ...(IS_WEB ? { cursor: 'pointer' } as any : {}),
  },
  emblem: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,166,74,0.16)', borderWidth: 1.5, borderColor: 'rgba(212,166,74,0.7)', marginBottom: 10,
  },
  emblemOm: { color: '#F3D38B', fontSize: 26, lineHeight: 32 },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center', fontFamily: fonts.display },
  telugu: { color: '#F3D38B', fontSize: 14, marginTop: 2, fontFamily: fonts.telugu, fontWeight: '700' },
  sub: { color: 'rgba(255,255,255,0.78)', fontSize: 12.5, marginTop: 6, textAlign: 'center', lineHeight: 18 },

  body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18 },
  photoHead: { width: '100%', backgroundColor: palette.deepMaroon, overflow: 'hidden' },
  closeOnPhoto: { backgroundColor: 'rgba(0,0,0,0.45)', borderColor: 'rgba(255,255,255,0.6)' },
  promo: { width: '100%', height: 130, borderRadius: 14, marginBottom: 12, backgroundColor: '#F3E6D3' },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  benefitIcon: {
    width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,166,74,0.16)', flexShrink: 0,
  },
  benefitText: { flex: 1, color: '#4A2C2A', fontSize: 13.5, lineHeight: 19 },

  btns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  btnPrimary: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 13, borderRadius: 12, backgroundColor: palette.royalMaroon,
    ...(IS_WEB ? { boxShadow: '0 6px 18px rgba(122,36,36,0.35)', cursor: 'pointer' } as any : {}),
  },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 14.5 },
  btnGhost: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 13, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: 'rgba(212,166,74,0.6)',
    ...(IS_WEB ? { cursor: 'pointer' } as any : {}),
  },
  btnGhostText: { color: palette.royalMaroon, fontWeight: '700', fontSize: 14 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E53935' },
});
