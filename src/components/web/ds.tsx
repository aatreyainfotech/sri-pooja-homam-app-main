// Sri Pooja Homam — shared web design-system pieces (container, section headings,
// buttons, helpers). Used by the home page and inner pages so spacing, type and
// button styles stay consistent everywhere.
import { api } from '../../services/api';
import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Platform, useWindowDimensions, ViewStyle, TextStyle, StyleProp,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette, fonts, FD } from '../../constants/theme';

export const IS_WEB = Platform.OS === 'web';
export const MAX_W = 1240;

export const C = {
  deep: palette.deepMaroon,     // #5B1717
  royal: palette.royalMaroon,   // #7A2424
  gold: palette.gold,           // #D4A64A
  saffron: palette.saffronBright, // #E6A23C
  ivory: palette.ivory,         // #FFF9EF
  white: '#FFFFFF',
  ink: palette.ink,             // headings on light
  body: '#5A4740',              // body text on light
  muted: '#8A776C',
  line: 'rgba(122,36,36,0.12)',
  goldLine: 'rgba(212,166,74,0.45)',
  night: '#2B0A0A',             // darkest band
  sand: '#F6ECDD',              // alternate light band
};

export function useBp() {
  const { width } = useWindowDimensions();
  return {
    W: width,
    isMobile: width < 640,
    isTablet: width >= 640 && width < 1024,
    isDesktop: width >= 1024,
    gutter: width < 640 ? 16 : width < 1024 ? 24 : 32,
  };
}

/** Width of one card in a wrapping grid. */
export function colWidth(containerW: number, cols: number, gap: number) {
  return Math.floor((containerW - gap * (cols - 1)) / cols);
}

/** "None"/"null"/"" from the API mean "no value". */
export function clean(v: any): string {
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  return s === 'None' || s === 'null' || s === 'undefined' ? '' : s;
}

/** Thumbnail for a live stream: its own thumbnail, else the YouTube video frame, else a fallback. */
export function streamThumbnail(item: any, fallback = ''): string {
  const t = clean(item?.thumbnail);
  // banner uploaded in Super Admin → Live Streams (stored as /api/puja-library/images/<id>)
  if (t) return t.startsWith('/api/') ? String(api.defaults.baseURL || '').replace(/\/api\/?$/, '') + t : t;
  const u = clean(item?.stream_url);
  const m = u.match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : fallback;
}

/** Cover for a reel (dbo.videos): uploaded photo, else the YouTube picture. */
export function reelCover(v: any, fallback = ''): string {
  return streamThumbnail({ thumbnail: v?.thumbnail, stream_url: v?.video_url }, fallback);
}

/** YouTube video id from any YouTube / Shorts / youtu.be link. */
export function youTubeId(u: string): string {
  const m = clean(u).match(/(?:youtube\.com\/(?:watch\?v=|live\/|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : '';
}

export function rupees(v: any): string {
  const n = parseFloat(clean(v));
  if (!isFinite(n)) return '';
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export function Container({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { gutter } = useBp();
  return (
    <View style={[{ width: '100%', maxWidth: MAX_W + gutter * 2, alignSelf: 'center', paddingHorizontal: gutter }, style]}>
      {children}
    </View>
  );
}

/** Full-width band with vertical rhythm. */
export function Band({
  children, bg = C.ivory, style, id,
}: { children: React.ReactNode; bg?: string; style?: StyleProp<ViewStyle>; id?: string }) {
  const { isMobile } = useBp();
  return (
    <View
      style={[{ backgroundColor: bg, paddingVertical: isMobile ? 48 : 80 }, style]}
      {...(IS_WEB && id ? ({ nativeID: id } as any) : {})}
    >
      {children}
    </View>
  );
}

export function Eyebrow({ text, dark, center }: { text: string; dark?: boolean; center?: boolean }) {
  return (
    <View style={[s.eyebrowRow, center && { justifyContent: 'center' }]}>
      <View style={[s.eyebrowLine, dark && { backgroundColor: C.gold }]} />
      <Text style={[s.eyebrow, dark && { color: C.gold }]}>{text.toUpperCase()}</Text>
      {center && <View style={[s.eyebrowLine, dark && { backgroundColor: C.gold }]} />}
    </View>
  );
}

export function SectionTitle({
  eyebrow, title, sub, dark, center, action,
}: {
  eyebrow?: string; title: string; sub?: string; dark?: boolean; center?: boolean;
  action?: { label: string; onPress: () => void };
}) {
  const { isMobile } = useBp();
  return (
    <View style={[s.secHead, (center || isMobile) && { flexDirection: 'column', alignItems: center ? 'center' : 'flex-start' }]}>
      <View style={[{ flexShrink: 1 }, center && { alignItems: 'center' }]}>
        {!!eyebrow && <Eyebrow text={eyebrow} dark={dark} center={center} />}
        <Text
          style={[s.secTitle, FD, isMobile && { fontSize: 27, lineHeight: 34 }, dark && { color: '#FFF6E8' }, center && { textAlign: 'center' }]}
          {...(IS_WEB ? ({ role: 'heading', 'aria-level': 2 } as any) : {})}
        >
          {title}
        </Text>
        {!!sub && (
          <Text style={[s.secSub, dark && { color: 'rgba(255,246,232,0.72)' }, center && { textAlign: 'center', alignSelf: 'center' }]}>{sub}</Text>
        )}
      </View>
      {action && (
        <TouchableOpacity onPress={action.onPress} style={[s.viewAll, dark && { borderColor: C.goldLine }, isMobile && !center && { marginTop: 14 }]} accessibilityRole="link">
          <Text style={[s.viewAllText, dark && { color: C.gold }]}>{action.label}</Text>
          <Ionicons name="arrow-forward" size={14} color={dark ? C.gold : C.royal} />
        </TouchableOpacity>
      )}
    </View>
  );
}

type BtnVariant = 'gold' | 'maroon' | 'outline' | 'glass' | 'white';
export function Btn({
  label, onPress, icon, iconRight, variant = 'maroon', size = 'md', style, full, testID, leading,
}: {
  label: string; onPress: () => void; icon?: string; iconRight?: string; variant?: BtnVariant;
  size?: 'sm' | 'md' | 'lg'; style?: StyleProp<ViewStyle>; full?: boolean; testID?: string; leading?: React.ReactNode;
}) {
  const v = BTN[variant];
  const pad = size === 'lg' ? { paddingHorizontal: 28, paddingVertical: 15 } : size === 'sm' ? { paddingHorizontal: 14, paddingVertical: 9 } : { paddingHorizontal: 20, paddingVertical: 12 };
  const fs = size === 'lg' ? 16 : size === 'sm' ? 13 : 14.5;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      testID={testID}
      style={[s.btn, pad, v.box, full && { alignSelf: 'stretch' }, style]}
    >
      {leading}
      {!!icon && <Ionicons name={icon as any} size={fs + 2} color={v.text.color as string} />}
      <Text style={[s.btnText, { fontSize: fs }, v.text]}>{label}</Text>
      {!!iconRight && <Ionicons name={iconRight as any} size={fs + 1} color={v.text.color as string} />}
    </TouchableOpacity>
  );
}

const BTN: Record<BtnVariant, { box: ViewStyle; text: TextStyle }> = {
  gold: {
    box: {
      backgroundColor: C.gold,
      ...(IS_WEB ? { backgroundImage: 'linear-gradient(135deg, #E9C677 0%, #D4A64A 55%, #C08F35 100%)', boxShadow: '0 10px 26px rgba(212,166,74,0.35)' } as any : {}),
    },
    text: { color: '#3A0E0E' },
  },
  maroon: {
    box: {
      backgroundColor: C.royal,
      ...(IS_WEB ? { boxShadow: '0 8px 22px rgba(122,36,36,0.28)' } as any : {}),
    },
    text: { color: '#FFFFFF' },
  },
  outline: { box: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: 'rgba(122,36,36,0.35)' }, text: { color: C.royal } },
  glass: {
    box: {
      backgroundColor: 'rgba(255,255,255,0.10)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.32)',
      ...(IS_WEB ? { backdropFilter: 'blur(8px)' } as any : {}),
    },
    text: { color: '#FFFFFF' },
  },
  white: { box: { backgroundColor: '#FFFFFF', ...(IS_WEB ? { boxShadow: '0 8px 22px rgba(0,0,0,0.18)' } as any : {}) }, text: { color: C.royal } },
};

/** Small pill label (type, status). */
export function Tag({ text, tone = 'gold' }: { text: string; tone?: 'gold' | 'maroon' | 'live' | 'green' }) {
  const t = {
    gold: { bg: 'rgba(212,166,74,0.16)', fg: '#7A5A1A', bd: 'rgba(212,166,74,0.45)' },
    maroon: { bg: 'rgba(122,36,36,0.08)', fg: C.royal, bd: 'rgba(122,36,36,0.22)' },
    live: { bg: '#E53935', fg: '#FFFFFF', bd: '#E53935' },
    green: { bg: 'rgba(46,125,50,0.12)', fg: '#2E7D32', bd: 'rgba(46,125,50,0.3)' },
  }[tone];
  return (
    <View style={[s.tag, { backgroundColor: t.bg, borderColor: t.bd }]}>
      {tone === 'live' && <View style={s.tagDot} />}
      {/* Spaced capitals only suit Latin text; Indian scripts keep normal spacing */}
      <Text style={[s.tagText, { color: t.fg }, !/^[ -]*$/.test(text) && { letterSpacing: 0, fontSize: 12 }]}>
        {/^[ -]*$/.test(text) ? text.toUpperCase() : text}
      </Text>
    </View>
  );
}

/** Friendly empty state used by lists. */
export function EmptyState({
  icon, title, sub, action, dark,
}: { icon: string; title: string; sub?: string; action?: { label: string; onPress: () => void }; dark?: boolean }) {
  return (
    <View style={[s.empty, dark && { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(212,166,74,0.25)' }]}>
      <View style={[s.emptyIcon, dark && { backgroundColor: 'rgba(212,166,74,0.12)' }]}>
        <Ionicons name={icon as any} size={28} color={dark ? C.gold : C.royal} />
      </View>
      <Text style={[s.emptyTitle, dark && { color: '#FFF6E8' }]}>{title}</Text>
      {!!sub && <Text style={[s.emptySub, dark && { color: 'rgba(255,246,232,0.65)' }]}>{sub}</Text>}
      {action && <Btn label={action.label} onPress={action.onPress} variant={dark ? 'gold' : 'outline'} size="sm" style={{ marginTop: 14 }} />}
    </View>
  );
}

/** Shimmer placeholder block for loading states. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[s.skel, style]} {...(IS_WEB ? ({ className: 'sph-skel' } as any) : {})} />;
}

/** Spread className onto a View on web (for hover CSS in +html.tsx). */
export const webClass = (cls: string) => (IS_WEB ? ({ className: cls } as any) : {});

export const shadow = (level: 1 | 2 | 3 = 1): ViewStyle =>
  (IS_WEB
    ? { boxShadow: ['0 2px 10px rgba(91,23,23,0.06)', '0 10px 30px rgba(91,23,23,0.10)', '0 24px 60px rgba(36,8,8,0.22)'][level - 1] } as any
    : { shadowColor: '#5B1717', shadowOpacity: 0.08 * level, shadowRadius: 8 * level, shadowOffset: { width: 0, height: 3 * level }, elevation: 2 * level });

const s = StyleSheet.create({
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  eyebrowLine: { width: 28, height: 2, borderRadius: 1, backgroundColor: C.saffron },
  eyebrow: { color: '#A0601A', fontSize: 12, fontWeight: '800', letterSpacing: 2.4 },
  secHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 32 },
  secTitle: { color: C.ink, fontSize: 36, lineHeight: 44, fontWeight: '700', fontFamily: fonts.display },
  secSub: { color: C.body, fontSize: 16, lineHeight: 25, marginTop: 8, maxWidth: 620 },
  viewAll: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 9,
    borderRadius: 999, borderWidth: 1, borderColor: 'rgba(122,36,36,0.25)', flexShrink: 0,
  },
  viewAllText: { color: C.royal, fontSize: 13.5, fontWeight: '700' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, ...(IS_WEB ? { cursor: 'pointer' } as any : {}) },
  btnText: { fontWeight: '800', letterSpacing: 0.2 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  tagText: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  empty: {
    alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, borderRadius: 20,
    borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(122,36,36,0.2)', backgroundColor: 'rgba(255,255,255,0.6)',
  },
  emptyIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(122,36,36,0.07)', marginBottom: 12 },
  emptyTitle: { color: C.ink, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptySub: { color: C.body, fontSize: 14, marginTop: 6, textAlign: 'center', maxWidth: 420, lineHeight: 21 },
  skel: { backgroundColor: '#F1E5D4', borderRadius: 16 },
});

/** Maroon page header for inner pages (title, optional eyebrow/subtitle/back link). */
export function PageHero({
  eyebrow, title, sub, onBack, backLabel = 'Back', children, compact,
}: {
  eyebrow?: string; title: string; sub?: string; onBack?: () => void; backLabel?: string;
  children?: React.ReactNode; compact?: boolean;
}) {
  const { isMobile } = useBp();
  return (
    <View style={[hs.hero, { paddingVertical: compact ? (isMobile ? 22 : 32) : (isMobile ? 32 : 52) }]}>
      {IS_WEB && (
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(120deg, #2B0A0A 0%, #5B1717 45%, #7A2424 100%)',
        } as any} />
      )}
      {IS_WEB && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(ellipse 45% 120% at 90% 0%, rgba(230,162,60,0.22), transparent 60%)' } as any} />
      )}
      <Text style={hs.om}>ॐ</Text>
      <Container>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={hs.back} accessibilityRole="link">
            <Ionicons name="chevron-back" size={15} color="#F3D38B" />
            <Text style={hs.backText}>{backLabel}</Text>
          </TouchableOpacity>
        )}
        {!!eyebrow && <Eyebrow text={eyebrow} dark />}
        <Text
          style={[hs.title, FD, isMobile && { fontSize: 28, lineHeight: 36 }]}
          {...(IS_WEB ? ({ role: 'heading', 'aria-level': 1 } as any) : {})}
        >
          {title}
        </Text>
        {!!sub && <Text style={hs.sub}>{sub}</Text>}
        {children}
      </Container>
      <View style={hs.edge} />
    </View>
  );
}

const hs = StyleSheet.create({
  hero: { position: 'relative', overflow: 'hidden', backgroundColor: '#5B1717' },
  om: { position: 'absolute', right: 24, top: -40, fontSize: 220, color: 'rgba(212,166,74,0.07)' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginBottom: 14, ...(IS_WEB ? { cursor: 'pointer' } as any : {}) },
  backText: { color: '#F3D38B', fontSize: 13.5, fontWeight: '700' },
  title: { color: '#FFF6E8', fontSize: 40, lineHeight: 48, fontWeight: '700' },
  sub: { color: 'rgba(255,246,232,0.78)', fontSize: 16, lineHeight: 25, marginTop: 8, maxWidth: 680 },
  edge: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 3,
    ...(IS_WEB ? { backgroundImage: 'linear-gradient(90deg, transparent, #D4A64A 20%, #E6A23C 50%, #D4A64A 80%, transparent)' } as any : { backgroundColor: '#D4A64A' }),
  },
});
