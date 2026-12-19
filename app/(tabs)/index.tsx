import React, {
  useEffect, useState, useCallback, useRef,
} from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  RefreshControl, FlatList, NativeSyntheticEvent,
  NativeScrollEvent, useWindowDimensions, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReAnimated, { FadeInDown } from 'react-native-reanimated';
import { api } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { palette, theme } from '../../src/constants/theme';
import WebFooter from '../../src/components/WebFooter';
import WelcomePopup from '../../src/components/WelcomePopup';
import PremiumWebHome from '../../src/components/home/PremiumWebHome';

const SAFFRON = palette.saffron;   // warm amber-brown (was blood-red #B22222)
const IS_WEB  = Platform.OS === 'web';

// ── Native app home (the website uses src/components/home/PremiumWebHome) ─────────────────────────────────────────────────
function MobileHome() {
  const router = useRouter();
  const { user } = useAuth();
  const { width: SCREEN_W } = useWindowDimensions();
  const [temples, setTemples] = useState<any[]>([]);
  const [poojas, setPoojas] = useState<any[]>([]);
  const [live, setLive] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [liveIdx, setLiveIdx] = useState(0);
  const liveRef = useRef<FlatList>(null);

  useEffect(() => {
    if (live.length <= 1) return;
    const t = setInterval(() => {
      setLiveIdx((prev) => {
        const next = (prev + 1) % live.length;
        liveRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(t);
  }, [live.length]);

  const onLiveScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / (SCREEN_W - 40));
    if (i !== liveIdx) setLiveIdx(i);
  };

  const load = useCallback(async () => {
    try {
      const [t, p, l] = await Promise.all([
        api.get('/temples'),
        api.get('/poojas'),
        api.get('/live-streams'),
      ]);
      setTemples(t.data);
      setPoojas(p.data);
      setLive(l.data);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const upcoming = [...poojas].sort((a, b) => (a.scheduled_at || '').localeCompare(b.scheduled_at || '')).slice(0, 6);

  return (
    <SafeAreaView style={mob.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <ReAnimated.View entering={FadeInDown.delay(0).duration(400).springify()}>
          <LinearGradient colors={['#240808', '#4A1212', '#7A2424', '#D4A64A']} style={mob.headerBg}>
            <Text style={mob.omSymbol}>ॐ</Text>
            <View style={mob.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={mob.greet}>Namaste,</Text>
                <Text style={mob.name} numberOfLines={1}>{user?.full_name}</Text>
                <View style={mob.rolePill}>
                  <Ionicons name="shield-checkmark" size={10} color={theme.colors.secondary} />
                  <Text style={mob.rolePillText}>{(user?.role || 'devotee').replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>
              <TouchableOpacity testID="home-profile-btn" onPress={() => router.push('/(tabs)/profile')}>
                <View style={mob.avatar}>
                  <Text style={mob.avatarText}>{(user?.full_name || 'D').charAt(0).toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            </View>
            <View style={mob.headerDivider} />
            <Text style={mob.brandSm}>శ్రీ పూజా హోమం</Text>
          </LinearGradient>
        </ReAnimated.View>

        {live.length > 0 && (
          <ReAnimated.View entering={FadeInDown.delay(100).duration(400).springify()} style={mob.liveWrap}>
            <FlatList
              ref={liveRef}
              data={live}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={onLiveScroll}
              scrollEventThrottle={16}
              snapToInterval={SCREEN_W - 40}
              decelerationRate="fast"
              keyExtractor={(i) => i.id}
              getItemLayout={(_, index) => ({ length: SCREEN_W - 40, offset: (SCREEN_W - 40) * index, index })}
              onScrollToIndexFailed={() => {}}
              contentContainerStyle={{ paddingHorizontal: 20 }}
              ItemSeparatorComponent={() => <View style={{ width: 0 }} />}
              renderItem={({ item }) => (
                <TouchableOpacity
                  testID={`home-live-${item.id}`}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/live-stream/${item.id}`)}
                  style={[mob.liveBanner, { width: SCREEN_W - 40, marginHorizontal: 0 }]}
                >
                  <Image
                    source={{ uri: 'https://images.pexels.com/photos/30679068/pexels-photo-30679068.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940' }}
                    style={mob.liveBannerImg}
                  />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={mob.liveOverlay}>
                    <View style={mob.liveBadge}>
                      <View style={mob.liveDot} />
                      <Text style={mob.liveBadgeText}>LIVE NOW</Text>
                    </View>
                    <Text style={mob.liveTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={mob.liveSub}>Tap to watch sacred rituals live →</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            />
            {live.length > 1 && (
              <View style={mob.dots}>
                {live.map((_, i) => (
                  <View key={i} style={[mob.dot, i === liveIdx && mob.dotActive]} />
                ))}
              </View>
            )}
          </ReAnimated.View>
        )}

        <ReAnimated.View entering={FadeInDown.delay(150).duration(400).springify()} style={mob.section}>
          <Text style={mob.sectionTitle}>Browse Services</Text>
          <View style={mob.catRow}>
            <CategoryCard icon="flame" title="Homam" subtitle="Fire rituals" color="#E65100" gradColors={['#E65100', '#BF360C']} onPress={() => router.push('/(tabs)/temples')} />
            <CategoryCard icon="rose"  title="Pooja"  subtitle="Daily sevas" color={palette.saffron} gradColors={['#A34020', '#5A1A0A']} onPress={() => router.push('/(tabs)/temples')} />
            <CategoryCard icon="videocam" title="Live" subtitle="Watch live" color={palette.gold} gradColors={[palette.gold, palette.goldDark]} onPress={() => router.push('/(tabs)/live')} />
          </View>
        </ReAnimated.View>

        <ReAnimated.View entering={FadeInDown.delay(200).duration(400).springify()} style={mob.section}>
          <View style={mob.sectionHeader}>
            <Text style={mob.sectionTitle}>Featured Temples</Text>
            <TouchableOpacity testID="home-view-all-temples" onPress={() => router.push('/(tabs)/temples')}>
              <Text style={mob.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={temples}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                testID={`home-temple-card-${item.id}`}
                activeOpacity={0.9}
                onPress={() => router.push(`/temple/${item.id}`)}
                style={[mob.templeCard, { width: SCREEN_W * 0.75 }]}
              >
                {!!item.banner && <Image source={{ uri: item.banner }} style={mob.templeImg} />}
                <LinearGradient colors={['transparent', 'rgba(45,27,25,0.95)']} style={mob.templeOverlay}>
                  <Text style={mob.templeName} numberOfLines={1}>{item.name}</Text>
                  <View style={mob.templeMeta}>
                    <Ionicons name="location" size={12} color={theme.colors.secondary} />
                    <Text style={mob.templeLoc} numberOfLines={1}>{item.location}</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            )}
          />
        </ReAnimated.View>

        <ReAnimated.View entering={FadeInDown.delay(250).duration(400).springify()} style={mob.section}>
          <View style={mob.sectionHeader}>
            <Text style={mob.sectionTitle}>Upcoming Poojas & Homams</Text>
          </View>
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            {upcoming.map((p) => (
              <TouchableOpacity
                key={p.id}
                testID={`home-pooja-${p.id}`}
                activeOpacity={0.9}
                onPress={() => router.push(`/book-pooja/${p.id}`)}
                style={mob.poojaRow}
              >
                {!!p.image && (
                  <View style={mob.poojaImgWrap}>
                    <Image source={{ uri: p.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  </View>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1, marginLeft: 4 }}>
                  <View style={mob.typeBadge(p.type)}>
                    <Text style={mob.typeBadgeText}>{p.type.toUpperCase()}</Text>
                  </View>
                  <Text style={mob.poojaName} numberOfLines={1}>{p.name}</Text>
                  <Text style={mob.poojaDesc} numberOfLines={1}>{p.description}</Text>
                  <View style={mob.poojaFoot}>
                    <Text style={mob.poojaPrice}>₹{p.price.toFixed(0)}</Text>
                    <Text style={mob.poojaDur}>• {p.duration}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={22} color={theme.colors.textMuted} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ReAnimated.View>

        <View style={{ height: 20 }} />
        {IS_WEB && <WebFooter />}
      </ScrollView>
    </SafeAreaView>
  );
}

function CategoryCard({ icon, title, subtitle, gradColors, onPress }: any) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={mob.catCard} testID={`home-cat-${title.toLowerCase()}`}>
      <LinearGradient colors={gradColors} style={mob.catGrad}>
        <Ionicons name={icon} size={26} color="#fff" style={{ marginBottom: 8 }} />
        <Text style={mob.catTitle}>{title}</Text>
        <Text style={mob.catSub}>{subtitle}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ── Root export ─────────────────────────────────────────────────────────────
export default function Home() {
  // Every browser width gets the responsive website home; the native app keeps its own home.
  return (
    <>
      <WelcomePopup />
      {Platform.OS === 'web' ? <PremiumWebHome /> : <MobileHome />}
    </>
  );
}

const mob: any = {
  container: { flex: 1, backgroundColor: theme.colors.bg },
  headerBg: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 18, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  omSymbol: { color: 'rgba(212,166,74,0.25)', fontSize: 64, position: 'absolute', right: 16, top: -4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  greet: { color: 'rgba(255,255,255,0.7)', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  name: { color: '#fff', fontSize: 20, marginTop: 2, fontWeight: '800' },
  rolePill: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6,
    backgroundColor: 'rgba(212,166,74,0.18)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.4)',
    alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
  },
  rolePillText: { color: theme.colors.secondary, fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
  headerDivider: { height: 1, backgroundColor: 'rgba(212,166,74,0.2)', marginVertical: 10 },
  brandSm: { color: theme.colors.secondary, fontSize: 14, letterSpacing: 2, fontWeight: '800' },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: theme.colors.secondary,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.9)',
  },
  avatarText: { color: theme.colors.primary, fontSize: 20, fontWeight: '800' },
  liveWrap: { marginTop: 18 },
  liveBanner: { height: 180, borderRadius: 20, overflow: 'hidden' },
  liveBannerImg: { width: '100%', height: '100%' },
  liveOverlay: { ...StyleSheet.absoluteFillObject, padding: 16, justifyContent: 'flex-end' },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    backgroundColor: '#E53935', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginBottom: 8,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  liveBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  liveTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  liveSub: { color: theme.colors.secondary, fontSize: 13, marginTop: 2 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(139,21,21,0.2)' },
  dotActive: { width: 20, backgroundColor: SAFFRON },
  section: { marginTop: 26 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 15, color: '#1A0505', paddingHorizontal: 20, marginBottom: 14, borderLeftWidth: 3, borderLeftColor: SAFFRON, paddingLeft: 12, fontWeight: '700' },
  seeAll: { color: SAFFRON, fontWeight: '600', fontSize: 13 },
  catRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10 },
  catCard: { flex: 1, borderRadius: 18, overflow: 'hidden' },
  catGrad: { padding: 16, alignItems: 'flex-start', borderRadius: 18, minHeight: 110 },
  catTitle: { fontSize: 14, color: '#fff', fontWeight: '700' },
  catSub: { fontSize: 11, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  templeCard: { height: 180, borderRadius: 20, overflow: 'hidden', backgroundColor: '#3D1515' },
  templeImg: { ...StyleSheet.absoluteFillObject },
  templeOverlay: { ...StyleSheet.absoluteFillObject, padding: 14, justifyContent: 'flex-end' },
  templeName: { color: '#fff', fontSize: 16, fontWeight: '700' },
  templeMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  templeLoc: { color: theme.colors.secondary, fontSize: 12 },
  poojaRow: {
    backgroundColor: '#fff',
    borderRadius: 18, padding: 10, borderWidth: 1, borderColor: 'rgba(139,21,21,0.1)',
  },
  poojaImgWrap: { width: '100%', aspectRatio: 3, borderRadius: 12, backgroundColor: '#F5E8E0', overflow: 'hidden', marginBottom: 10 },
  typeBadge: (type: string) => ({
    alignSelf: 'flex-start',
    backgroundColor: type === 'homam' ? 'rgba(139,21,21,0.08)' : 'rgba(198,40,40,0.18)',
    borderWidth: 1,
    borderColor: type === 'homam' ? 'rgba(139,21,21,0.35)' : 'rgba(198,40,40,0.4)',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginBottom: 4,
  }),
  typeBadgeText: { fontSize: 9, fontWeight: '800', letterSpacing: 1, color: '#1A0505' },
  poojaName: { fontSize: 14, color: '#1A0505', fontWeight: '700' },
  poojaDesc: { fontSize: 12, color: '#555555', marginTop: 2 },
  poojaFoot: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  poojaPrice: { fontSize: 15, color: SAFFRON, fontWeight: '700' },
  poojaDur: { fontSize: 12, color: '#888888' },
};
