import { useEffect, useState, useCallback, createElement } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
  RefreshControl, Platform, ActivityIndicator, useWindowDimensions, Modal, Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/services/api';
import { streamThumbnail, reelCover, youTubeId } from '../../src/components/web/ds';
import { theme, FD } from '../../src/constants/theme';
import WebFooter from '../../src/components/WebFooter';

const IS_WEB = Platform.OS === 'web';

export default function Live() {
  const router = useRouter();
  // Phones get a slim side margin (the 48px desktop margin squeezed the cards and footer)
  const pad = useWindowDimensions().width < 768 ? 16 : 48;
  // Live cards are wide 3:1 banners: 1 per row on phones, 2 on computers; last row never stretches
  const liveCols = pad < 48 ? 1 : 2;
  const liveGap = pad < 48 ? 18 : 24;
  // Reels are tall: 2 per row on phones, 4 on computers
  const reelCols = IS_WEB ? (pad < 48 ? 2 : 4) : 2;
  const reelGap = pad < 48 ? 12 : 22;
  const cellW = (cols: number, gap: number) => ({ flex: 1, maxWidth: `calc(${100 / cols}% - ${gap * (cols - 1) / cols}px)` } as any);
  const [playing, setPlaying] = useState<any>(null);
  const openReel = (v: any) => {
    const url = String(v?.video_url || '');
    if (!url) return;
    if (IS_WEB) setPlaying(v);
    else Linking.openURL(url).catch(() => {});
  };
  const padStyle = { paddingHorizontal: pad, paddingTop: pad < 48 ? 24 : 48 };
  const [live, setLive] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [tab, setTab] = useState<'live' | 'reels'>('live');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [l, v] = await Promise.all([api.get('/live-streams'), api.get('/videos')]);
      setLive(Array.isArray(l.data) ? l.data : []);
      setVideos(Array.isArray(v.data) ? v.data : []);
    } catch (e: any) {
      setError(e?.response?.data?.detail || e?.message || 'Failed to load. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  // Page banner: on the website it scrolls away with the list (more room on phones)
  const hero = (
<LinearGradient
        colors={['#2B0A0A', '#5B1717', '#7A2424']}
        locations={[0, 0.5, 1]}
        start={[0, 0]} end={[1, 1]}
        style={styles.header}
      >
        {IS_WEB && (
          <View style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'radial-gradient(ellipse at 70% 50%, rgba(255,255,255,0.12) 0%, transparent 60%)',
          } as any} />
        )}
        <View style={styles.headerInner}>
          <View style={styles.headerBadge}>
            <View style={styles.redDot} />
            <Text style={styles.headerBadgeText}>LIVE DARSHAN</Text>
          </View>
          <Text style={[styles.title, FD]}>Sacred Moments</Text>
          <Text style={styles.sub}>Live streams & devotional reels</Text>
          <View style={styles.tabs}>
            <TouchableOpacity
              testID="live-tab-live"
              style={[styles.tab, tab === 'live' && styles.tabActive]}
              onPress={() => setTab('live')}
            >
              <View style={styles.redDot} />
              <Text style={[styles.tabText, tab === 'live' && styles.tabTextActive]}>Live Now</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="live-tab-reels"
              style={[styles.tab, tab === 'reels' && styles.tabActive]}
              onPress={() => setTab('reels')}
            >
              <Ionicons name="play-circle" size={16} color={tab === 'reels' ? '#FFF8F0' : 'rgba(255,255,255,0.65)'} />
              <Text style={[styles.tabText, tab === 'reels' && styles.tabTextActive]}>Reels</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
  );
  const webHeader = IS_WEB ? <View style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)', marginTop: -padStyle.paddingTop } as any}>{hero}</View> : null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {!IS_WEB && hero}

      {tab === 'live' ? (
        <View style={IS_WEB ? styles.listWrapWeb : styles.listWrapMobile}>
          <FlatList
            data={live}
            keyExtractor={(i) => i.id}
            numColumns={IS_WEB ? liveCols : 1}
            key={IS_WEB ? 'web-' + liveCols : 'mob-1'}
            columnWrapperStyle={IS_WEB && liveCols > 1 ? { gap: liveGap } as any : undefined}
            contentContainerStyle={IS_WEB ? [styles.contentLiveWeb, padStyle] : styles.contentLiveMobile}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            renderItem={({ item }) => (
              <TouchableOpacity
                testID={`live-card-${item.id}`}
                activeOpacity={0.88}
                onPress={() => router.push(`/live-stream/${item.id}`)}
                style={IS_WEB ? [styles.liveItemWeb, cellW(liveCols, liveGap)] : {}}
              >
                {/* Image card */}
                <View style={styles.liveCard}>
                  <Image
                    source={{ uri: streamThumbnail(item, 'https://images.pexels.com/photos/30679068/pexels-photo-30679068.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940') }}
                    style={styles.liveImg}
                    resizeMode="cover"
                  />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.55)']} style={styles.liveOverlay} />
                  {/* LIVE NOW badge bottom-left */}
                  <View style={styles.liveBadge}>
                    <View style={styles.ld} />
                    <Text style={styles.lbText}>LIVE NOW</Text>
                  </View>
                  {/* Mobile: title overlaid on image */}
                  {!IS_WEB && (
                    <View style={styles.liveTextMob}>
                      <Text style={styles.liveTitleMob} numberOfLines={2}>{item.title}</Text>
                      {!!item.pujari_name && (
                        <Text testID={`live-pujari-${item.id}`} style={styles.livePujariMob} numberOfLines={1}>
                          Pujari: {item.pujari_name}{item.pooja_name ? ` · ${item.pooja_name}` : ''}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
                {/* Web: title + tap below card */}
                {IS_WEB && (
                  <>
                    <Text style={styles.liveTitleWeb} numberOfLines={2}>{item.title}</Text>
                    {!!item.pujari_name && (
                      <View style={styles.liveSubRow}>
                        <Ionicons name="person-circle" size={14} color="#D4A64A" />
                        <Text testID={`live-pujari-${item.id}`} style={styles.livePujariWeb} numberOfLines={1}>
                          Pujari: {item.pujari_name}{item.pooja_name ? ` · ${item.pooja_name}` : ''}
                        </Text>
                      </View>
                    )}
                    <View style={styles.liveSubRow}>
                      <Ionicons name="play-circle" size={14} color="#D4A64A" />
                      <Text style={styles.liveSubWeb}>Tap to watch</Text>
                      {item.is_paid_only && (
                        <View style={styles.paidBadge}>
                          <Ionicons name="lock-closed" size={10} color="#D4A64A" />
                          <Text style={styles.paidText}>Members only</Text>
                        </View>
                      )}
                    </View>
                  </>
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              loading ? (
                <View style={styles.empty}>
                  <ActivityIndicator size="large" color="#D4A64A" />
                  <Text style={styles.emptySub}>Loading live streams…</Text>
                </View>
              ) : error ? (
                <View style={styles.empty}>
                  <Ionicons name="cloud-offline-outline" size={48} color="#E53935" />
                  <Text style={[styles.emptyText, { color: '#C62828' }]}>Could Not Load</Text>
                  <Text style={styles.emptySub}>{error}</Text>
                  <TouchableOpacity style={styles.retryBtn} onPress={load}>
                    <Ionicons name="refresh" size={15} color="#fff" />
                    <Text style={styles.retryText}>Try Again</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.empty}>
                  <Ionicons name="radio-outline" size={52} color={IS_WEB ? 'rgba(212,166,74,0.3)' : theme.colors.border} />
                  <Text style={styles.emptyText}>No live streams right now</Text>
                  <Text style={styles.emptySub}>Check back soon for live pooja & homam</Text>
                </View>
              )
            }
            ListFooterComponent={IS_WEB ? <WebFooter /> : null}
            ListFooterComponentStyle={IS_WEB ? ({ width: '100vw', marginLeft: 'calc(50% - 50vw)' } as any) : undefined}
            ListHeaderComponent={webHeader}
          />
        </View>
      ) : (
        <View style={IS_WEB ? styles.listWrapWeb : styles.listWrapMobile}>
          <FlatList
            data={videos}
            keyExtractor={(i) => i.id}
            numColumns={reelCols}
            key={'reels-' + reelCols}
            contentContainerStyle={IS_WEB ? [styles.contentReelsWeb, padStyle] : styles.contentReelsMobile}
            columnWrapperStyle={{ gap: reelGap }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            renderItem={({ item }) => (
              <TouchableOpacity
                testID={`reel-card-${item.id}`}
                activeOpacity={0.9}
                onPress={() => openReel(item)}
                style={[styles.reelCard, IS_WEB ? cellW(reelCols, reelGap) : null]}
              >
                <Image source={{ uri: reelCover(item, 'https://images.pexels.com/photos/30679068/pexels-photo-30679068.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940') }} style={styles.reelImg} resizeMode="cover" />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.9)']} style={styles.reelOverlay}>
                  <Text style={styles.reelTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.reelCaption} numberOfLines={2}>{item.caption}</Text>
                </LinearGradient>
                <View style={styles.playBadge}>
                  <Ionicons name="play" size={18} color="#fff" />
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              loading ? (
                <View style={styles.empty}>
                  <ActivityIndicator size="large" color="#D4A64A" />
                  <Text style={styles.emptySub}>Loading videos…</Text>
                </View>
              ) : error ? (
                <View style={styles.empty}>
                  <Ionicons name="cloud-offline-outline" size={48} color="#E53935" />
                  <Text style={[styles.emptyText, { color: '#C62828' }]}>Could Not Load</Text>
                  <Text style={styles.emptySub}>{error}</Text>
                  <TouchableOpacity style={styles.retryBtn} onPress={load}>
                    <Ionicons name="refresh" size={15} color="#fff" />
                    <Text style={styles.retryText}>Try Again</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.empty}>
                  <Ionicons name="videocam-outline" size={52} color={IS_WEB ? 'rgba(212,166,74,0.3)' : theme.colors.border} />
                  <Text style={styles.emptyText}>No videos yet</Text>
                  <Text style={styles.emptySub}>Devotional reels coming soon</Text>
                </View>
              )
            }
            ListFooterComponent={IS_WEB ? <WebFooter /> : null}
            ListFooterComponentStyle={IS_WEB ? ({ width: '100vw', marginLeft: 'calc(50% - 50vw)' } as any) : undefined}
            ListHeaderComponent={webHeader}
          />
        </View>
      )}
      {IS_WEB && !!playing && (
        <Modal visible transparent animationType="fade" onRequestClose={() => setPlaying(null)}>
          <View style={styles.playerBg}>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setPlaying(null)} />
            <View style={styles.playerBox}>
              {youTubeId(playing.video_url)
                ? createElement('iframe', {
                    src: `https://www.youtube.com/embed/${youTubeId(playing.video_url)}?autoplay=1&playsinline=1&rel=0`,
                    allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
                    allowFullScreen: true, title: playing.title,
                    style: { width: '100%', height: '100%', border: 0, background: '#000' },
                  })
                : createElement('video', {
                    src: playing.video_url, controls: true, autoPlay: true, playsInline: true,
                    poster: reelCover(playing) || undefined,
                    style: { width: '100%', height: '100%', background: '#000', objectFit: 'contain' },
                  })}
            </View>
            <Text style={styles.playerTitle} numberOfLines={2}>{playing.title}</Text>
            <TouchableOpacity onPress={() => setPlaying(null)} style={styles.playerClose} accessibilityLabel="Close video">
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },

  // Header
  header: {
    paddingBottom: IS_WEB ? 36 : 18,
    paddingTop: 0,
    borderBottomLeftRadius: IS_WEB ? 0 : 24,
    borderBottomRightRadius: IS_WEB ? 0 : 24,
    position: 'relative', overflow: 'hidden',
  },
  headerInner: {
    paddingHorizontal: IS_WEB ? 48 : 20,
    paddingTop: IS_WEB ? 40 : 8,
    ...(IS_WEB ? { maxWidth: 1280, alignSelf: 'center', width: '100%' } as any : {}),
  },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5,
    marginBottom: IS_WEB ? 16 : 10,
  },
  headerBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: {
    color: '#fff', fontWeight: '900',
    fontSize: IS_WEB ? 44 : 26,
    ...(IS_WEB ? { textShadow: '0 2px 20px rgba(0,0,0,0.5)' } as any : {}),
  },
  sub: { color: 'rgba(255,255,255,0.65)', fontSize: IS_WEB ? 16 : 13, marginTop: IS_WEB ? 6 : 2 },
  tabs: { flexDirection: 'row', gap: 10, marginTop: IS_WEB ? 22 : 16 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: IS_WEB ? 11 : 10, paddingHorizontal: IS_WEB ? 20 : 16, borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  tabActive: IS_WEB
    ? { backgroundColor: 'rgba(139,21,21,0.9)', borderColor: 'rgba(255,255,255,0.35)' }
    : { backgroundColor: '#fff' },
  tabText: { color: 'rgba(255,255,255,0.7)', fontWeight: '600', fontSize: IS_WEB ? 14 : 13 },
  tabTextActive: { color: '#FFF8F0', fontWeight: '800' },
  redDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E53935' },

  // List wrappers — constrain to 1280px on web
  listWrapWeb: { flex: 1, width: '100%', ...(IS_WEB ? { overflowY: 'auto' } as any : {}) } as any,
  listWrapMobile: { flex: 1 },
  contentLiveWeb: { padding: 48, gap: 28, paddingBottom: 0, maxWidth: 1280, alignSelf: 'center', width: '100%' } as any,
  contentLiveMobile: { padding: 20, gap: 20, paddingBottom: 20 },
  contentReelsWeb: { padding: 48, gap: 24, paddingBottom: 60, maxWidth: 1280, alignSelf: 'center', width: '100%' } as any,
  contentReelsMobile: { padding: 14, gap: 14, paddingBottom: 20 },

  // Live — web item wrapper (flex:1 for 3-col)
  liveItemWeb: { flex: 1 },

  // Live card (image container)
  liveCard: {
    // stream banners are 1600 × 533 (3:1): the card has the same shape so nothing is cut
    ...(IS_WEB ? { width: '100%', aspectRatio: 3 } : { height: 220 }),
    borderRadius: IS_WEB ? 18 : 22,
    overflow: 'hidden', backgroundColor: '#0D0202', position: 'relative',
    ...(IS_WEB ? { boxShadow: '0 6px 24px rgba(0,0,0,0.6)' } as any : {}),
  },
  liveImg: { width: '100%', height: '100%' },
  liveOverlay: { ...StyleSheet.absoluteFillObject },
  liveBadge: {
    position: 'absolute', bottom: 14, left: 14,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E53935', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999,
  },
  ld: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#fff' },
  lbText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },

  // Mobile title (overlaid on image)
  liveTextMob: { position: 'absolute', bottom: 46, left: 14, right: 14 },
  liveTitleMob: { color: '#fff', fontSize: 17, fontWeight: '700', lineHeight: 22 },
  livePujariMob: { color: '#F5D58A', fontSize: 13, fontWeight: '700', marginTop: 2 },

  // Web: title + sub below card
  liveTitleWeb: {
    color: '#4A2C2A', fontSize: 16, fontWeight: '800',
    marginTop: 14, lineHeight: 23,
  },
  liveSubRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  liveSubWeb: { color: '#7A2424', fontSize: 13, fontWeight: '600' },
  livePujariWeb: { color: '#4A2C2A', fontSize: 13, fontWeight: '700', flexShrink: 1 },
  paidBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8,
    backgroundColor: 'rgba(230,126,34,0.08)', borderWidth: 1, borderColor: 'rgba(230,126,34,0.3)',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999,
  },
  paidText: { color: '#7A2424', fontSize: 10, fontWeight: '700' },

  // Reel card
  playerBg: { flex: 1, backgroundColor: 'rgba(10,2,2,0.92)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  playerBox: { width: '100%', maxWidth: 420, aspectRatio: 9 / 16, maxHeight: '80%' as any, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' },
  playerTitle: { color: '#fff', fontSize: 15, fontWeight: '700', marginTop: 12, textAlign: 'center', maxWidth: 420 },
  playerClose: { position: 'absolute', top: 16, right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  reelCard: { flex: 1, aspectRatio: 9 / 14, borderRadius: 18, overflow: 'hidden', backgroundColor: '#000' },
  reelImg: { width: '100%', height: '100%' },
  reelOverlay: { ...StyleSheet.absoluteFillObject, padding: 12, justifyContent: 'flex-end' },
  reelTitle: { color: '#fff', fontWeight: '700', fontSize: 14 },
  reelCaption: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 3 },
  playBadge: {
    position: 'absolute', top: '45%', left: '45%',
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(139,21,21,0.85)', alignItems: 'center', justifyContent: 'center',
  },

  // Empty / Error / Loading state
  empty: { alignItems: 'center', marginTop: 80, padding: 20 },
  emptyText: {
    color: theme.colors.textSecondary,
    fontWeight: '700', fontSize: 16, marginTop: 14,
  },
  emptySub: {
    color: theme.colors.textMuted,
    fontSize: 13, marginTop: 6, textAlign: 'center', maxWidth: 280,
  },
  retryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#7A2424', paddingHorizontal: 22, paddingVertical: 11,
    borderRadius: 999, marginTop: 18,
  },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
