import { View, Text, TouchableOpacity, Image, Linking, Platform, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FD, FT } from '../constants/theme';

const GOLD = '#D4A64A';
const GOLD_LIGHT = '#F3D38B';
const IS_WEB = Platform.OS === 'web';

const QUICK = [
  { label: 'Home', route: '/(tabs)' },
  { label: 'Destinations', route: '/destinations' },
  { label: 'Puja Booking', route: '/(tabs)/temples' },
  { label: 'Puja Vidhanam', route: '/puja-vidhanam' },
  { label: 'Live Darshan', route: '/(tabs)/live' },
  { label: 'Accommodation', route: '/accommodation' },
  { label: 'Pujari Registration', route: '/pujari-apply' },
  { label: 'Contact Us', route: '/contact' },
];

const SERVICES = [
  { icon: 'flower-outline', label: 'Book Poojas Online', route: '/(tabs)/temples' },
  { icon: 'flame-outline', label: 'Homam Booking', route: '/(tabs)/temples' },
  { icon: 'book-outline', label: 'Puja Vidhanam (8 languages)', route: '/puja-vidhanam' },
  { icon: 'videocam-outline', label: 'Live Temple Darshan', route: '/(tabs)/live' },
  { icon: 'bed-outline', label: 'Temple Accommodation', route: '/accommodation' },
  { icon: 'calendar-outline', label: 'Panchangam Calendar', route: '/(tabs)/calendar' },
  { icon: 'map-outline', label: 'Travel Packages', route: '/travel-packages' },
];

const TRUST = [
  { icon: 'shield-checkmark', title: '256-bit SSL', sub: 'Encrypted' },
  { icon: 'ribbon', title: 'ISO 27001', sub: 'Certified Security' },
  { icon: 'card', title: 'Razorpay', sub: 'Secure Payments' },
  { icon: 'globe', title: 'Digital India', sub: 'Compliant' },
  { icon: 'phone-portrait', title: 'UPI / IMPS', sub: 'Payments Accepted' },
  { icon: 'people', title: '10,000+ Devotees', sub: 'Served' },
];

export default function WebFooter() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const mobile = width < 700;
  const go = (r: string) => router.push(r as any);

  return (
    <LinearGradient colors={['#3A0E0E', '#2B0A0A', '#1E0707']} style={s.footer}>
      <View style={s.goldTop} />
      <View style={[s.inner, { paddingHorizontal: mobile ? 16 : 32 }]}>
        <View style={[s.row, mobile && { gap: 28 }]}>
          {/* Brand */}
          <View style={[s.brandCol, mobile && { minWidth: '100%' as any }]}>
            <TouchableOpacity onPress={() => go('/(tabs)')} style={s.brandRow} accessibilityRole="link">
              <Image source={require('../../assets/images/icon.png')} style={s.logo} />
              <View>
                <Text style={[s.brandTe, FT]}>శ్రీ పూజా హోమం</Text>
                <Text style={[s.brandEn, FD]}>Sri Pooja Homam</Text>
              </View>
            </TouchableOpacity>
            <Text style={s.about}>
              Book sacred poojas and homams with verified pujaris, watch live darshan and stay near temples across India — all in one place.
            </Text>
            <View style={s.socialRow}>
              {[
                { icon: 'logo-whatsapp', url: 'https://wa.me/918309067121', label: 'WhatsApp' },
                { icon: 'logo-facebook', url: 'https://facebook.com/sripoojahomam', label: 'Facebook' },
                { icon: 'logo-instagram', url: 'https://instagram.com/sripoojahomam', label: 'Instagram' },
                { icon: 'logo-youtube', url: 'https://youtube.com/@sripoojahomam', label: 'YouTube' },
              ].map((x) => (
                <TouchableOpacity key={x.icon} style={s.socialBtn} onPress={() => Linking.openURL(x.url)} accessibilityLabel={x.label}>
                  <Ionicons name={x.icon as any} size={17} color={GOLD_LIGHT} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quick links */}
          <View style={[s.col, mobile && { minWidth: '42%' as any }]}>
            <Text style={s.colHead}>EXPLORE</Text>
            {QUICK.map((q) => (
              <TouchableOpacity key={q.label} onPress={() => go(q.route)} accessibilityRole="link">
                <Text style={s.link}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Services */}
          <View style={[s.col, mobile && { minWidth: '42%' as any }]}>
            <Text style={s.colHead}>OUR SERVICES</Text>
            {SERVICES.map((x) => (
              <TouchableOpacity key={x.label} style={s.iconRow} onPress={() => go(x.route)} accessibilityRole="link">
                <Ionicons name={x.icon as any} size={15} color={GOLD} />
                <Text style={s.link}>{x.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Contact */}
          <View style={[s.col, mobile && { minWidth: '100%' as any }]}>
            <Text style={s.colHead}>CONTACT</Text>
            <TouchableOpacity style={s.iconRow} onPress={() => Linking.openURL('tel:+918644297366')}>
              <Ionicons name="call-outline" size={15} color={GOLD} />
              <Text style={s.link}>+91 86442 97366</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.iconRow} onPress={() => Linking.openURL('https://wa.me/918309067121')}>
              <Ionicons name="logo-whatsapp" size={15} color={GOLD} />
              <Text style={s.link}>WhatsApp us</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.iconRow} onPress={() => Linking.openURL('mailto:support@aatreya.org')}>
              <Ionicons name="mail-outline" size={15} color={GOLD} />
              <Text style={s.link}>support@aatreya.org</Text>
            </TouchableOpacity>
            <Text style={[s.colHead, { marginTop: 16 }]}>GET THE APP</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <TouchableOpacity style={s.storeBtn} onPress={() => Linking.openURL('https://play.google.com/store/search?q=sri+pooja+homam')}>
                <Ionicons name="logo-google-playstore" size={15} color={GOLD_LIGHT} />
                <Text style={s.storeTxt}>Google Play</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.storeBtn} onPress={() => Linking.openURL('https://apps.apple.com/search?term=sri+pooja+homam')}>
                <Ionicons name="logo-apple" size={15} color={GOLD_LIGHT} />
                <Text style={s.storeTxt}>App Store</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Trust strip */}
        <View style={s.trust}>
          {TRUST.map((b) => (
            <View key={b.title} style={[s.trustBadge, mobile && { minWidth: '46%' as any }]}>
              <Ionicons name={b.icon as any} size={20} color={GOLD} />
              <View>
                <Text style={s.trustTitle}>{b.title}</Text>
                <Text style={s.trustSub}>{b.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[s.bottom, mobile && { flexDirection: 'column', alignItems: 'flex-start' }]}>
          <Text style={s.copyright}>© {new Date().getFullYear()} Aatreya Infotech Systems LLP · All rights reserved</Text>
          <View style={s.bottomLinks}>
            {[
              { l: 'Privacy', r: '/legal/privacy-policy' },
              { l: 'Terms', r: '/legal/terms' },
              { l: 'Refund', r: '/legal/refund' },
            ].map((x) => (
              <TouchableOpacity key={x.l} onPress={() => go(x.r)} accessibilityRole="link">
                <Text style={s.bottomLink}>{x.l}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => Linking.openURL('https://aatreya.org')} accessibilityRole="link">
              <Text style={s.bottomLink}>Powered by <Text style={{ color: GOLD_LIGHT, fontWeight: '700' }}>Aatreya Infotech</Text></Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  footer: { flexShrink: 0, position: 'relative' },
  goldTop: {
    height: 3,
    ...(IS_WEB ? { backgroundImage: 'linear-gradient(90deg, transparent, #D4A64A 20%, #E6A23C 50%, #D4A64A 80%, transparent)' } as any : { backgroundColor: GOLD }),
  },
  inner: { width: '100%', maxWidth: 1304, alignSelf: 'center', paddingTop: 48 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 40, justifyContent: 'space-between' },
  brandCol: { flex: 1.6, minWidth: 260, maxWidth: 380, gap: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 48, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: 'rgba(212,166,74,0.6)' },
  brandTe: { color: GOLD_LIGHT, fontSize: 17, fontWeight: '700' },
  brandEn: { color: '#FFF6E8', fontSize: 18, fontWeight: '700', marginTop: 1 },
  about: { color: 'rgba(255,246,232,0.7)', fontSize: 14, lineHeight: 22 },
  socialRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  socialBtn: {
    width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,166,74,0.10)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)',
  },
  col: { gap: 10, minWidth: 170 },
  colHead: { color: GOLD, fontSize: 12, fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  link: { color: 'rgba(255,246,232,0.82)', fontSize: 14, paddingVertical: 1 },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  storeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)', backgroundColor: 'rgba(255,255,255,0.04)',
  },
  storeTxt: { color: 'rgba(255,246,232,0.85)', fontSize: 13, fontWeight: '600' },
  trust: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center',
    marginTop: 40, paddingTop: 24, borderTopWidth: 1, borderTopColor: 'rgba(212,166,74,0.18)',
  },
  trustBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 9,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(212,166,74,0.22)', backgroundColor: 'rgba(255,255,255,0.03)',
  },
  trustTitle: { color: '#FFF6E8', fontSize: 12.5, fontWeight: '700' },
  trustSub: { color: 'rgba(255,246,232,0.55)', fontSize: 11, marginTop: 1 },
  bottom: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10,
    marginTop: 24, paddingVertical: 18, borderTopWidth: 1, borderTopColor: 'rgba(212,166,74,0.18)',
  },
  copyright: { color: 'rgba(255,246,232,0.55)', fontSize: 12.5 },
  bottomLinks: { flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap' },
  bottomLink: { color: 'rgba(255,246,232,0.65)', fontSize: 12.5, fontWeight: '600' },
});
