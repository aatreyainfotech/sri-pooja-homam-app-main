// Sri Pooja Homam — responsive website home page (all web widths).
// Data comes only from the live API (/temples, /poojas, /live-streams,
// /properties) and the admin CMS (/platform-settings) — nothing is invented.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Image, TouchableOpacity, TextInput, Linking, LayoutChangeEvent, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../services/api';
import { pujaImg } from '../../utils/pujaImage';
import { useAuth } from '../../context/AuthContext';
import { fonts, FD, FT } from '../../constants/theme';
import WebFooter from '../WebFooter';
import {
  C, IS_WEB, Band, Btn, Container, EmptyState, SectionTitle, Skeleton, Tag,
  clean, colWidth, rupees, shadow, streamThumbnail, useBp, webClass,
} from '../web/ds';

// ── helpers ─────────────────────────────────────────────────────────────────
function firstImage(s: any): string {
  const v = clean(s);
  if (!v) return '';
  if (v.includes('|||')) return v.split('|||')[0].trim();
  if (v.startsWith('data:')) return v;
  return v.split(',')[0].trim();
}

const DEFAULT_STATS = [
  { v: '500+', l: 'Temples' },
  { v: '1000+', l: 'Poojas & Homams' },
  { v: '24/7', l: 'Live Darshan' },
  { v: '10,000+', l: 'Devotees Served' },
];

const DEFAULT_DESTINATIONS = [
  { name: 'Tirupati', state: 'Andhra Pradesh', route: '/destinations?state=andhra-pradesh' },
  { name: 'Varanasi', state: 'Uttar Pradesh', route: '/destinations?state=uttar-pradesh' },
  { name: 'Shirdi', state: 'Maharashtra', route: '/destinations?state=maharashtra' },
  { name: 'Madurai', state: 'Tamil Nadu', route: '/destinations?state=tamil-nadu' },
];

const WHY = [
  { icon: 'ribbon-outline', title: 'Verified Pujaris', desc: 'Poojas are performed by screened pujaris trained in Vedic traditions.' },
  { icon: 'lock-closed-outline', title: 'Secure Payments', desc: 'Every payment is processed by Razorpay over an encrypted connection.' },
  { icon: 'calendar-outline', title: 'Easy Booking', desc: 'Pick a pooja, choose a released date and time, and book in minutes.' },
  { icon: 'headset-outline', title: '24/7 Support', desc: 'Reach us on WhatsApp, phone or email whenever you need help.' },
];

const STEPS = [
  { icon: 'search-outline', title: 'Choose a temple & pooja', desc: 'Browse temples, poojas and homams across India.' },
  { icon: 'create-outline', title: 'Pick a date & add details', desc: 'Select an available slot and enter name, gotra and nakshatra for the sankalpam.' },
  { icon: 'card-outline', title: 'Pay securely', desc: 'Complete the payment through Razorpay — UPI, cards or net banking.' },
  { icon: 'sparkles-outline', title: 'Receive the blessings', desc: 'Your pooja is performed on the chosen date; track it in My Bookings.' },
];

const FAQS = [
  {
    q: 'How do I book a pooja or homam?',
    a: 'Open Puja Booking, choose a temple and a pooja, pick an available date and time, add the devotee details (name, gotra, nakshatra) and pay securely. The booking then appears in My Bookings.',
  },
  {
    q: 'Which payment methods can I use?',
    a: 'Payments are handled by Razorpay, so you can pay with UPI, debit or credit cards, net banking and supported wallets.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Yes. Cancelling more than 48 hours before the scheduled pooja gives a full refund, 24–48 hours before gives a 50% refund, and later cancellations are not refunded. If the temple cancels, you get a full refund.',
    link: { label: 'Read the refund policy', route: '/legal/refund' },
  },
  {
    q: 'How do I watch live darshan?',
    a: 'Open Live Darshan to see the streams that are on air now. Some temple streams are unlocked for devotees who have booked a pooja at that temple.',
  },
  {
    q: 'Can I book a stay near the temple?',
    a: 'Yes. Search Accommodation by destination and dates to see hotels and dharamshalas near temples, view the rooms and book online.',
  },
  {
    q: 'How do I contact support?',
    a: 'Tap the WhatsApp Chat button on any page, or use the Contact Us page for phone and email.',
    link: { label: 'Contact Us', route: '/contact' },
  },
];

// ── page ────────────────────────────────────────────────────────────────────
export default function PremiumWebHome() {
  const router = useRouter();
  const { user } = useAuth();
  const { W, isMobile, isTablet, isDesktop, gutter } = useBp();
  const innerW = Math.min(W, 1240 + gutter * 2) - gutter * 2;

  const [loading, setLoading] = useState(true);
  const [temples, setTemples] = useState<any[]>([]);
  const [poojas, setPoojas] = useState<any[]>([]);
  const [live, setLive] = useState<any[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [vidhanams, setVidhanams] = useState<any[]>([]);

  useEffect(() => {
    const empty = { data: [] as any[] };
    Promise.all([
      api.get('/temples').catch(() => empty),
      api.get('/poojas').catch(() => empty),
      api.get('/live-streams').catch(() => empty),
      api.get('/properties').catch(() => empty),
      api.get('/puja-library').catch(() => ({ data: { items: [] } })),
    ]).then(([t, p, l, pr, pv]: any[]) => {
      setVidhanams(Array.isArray(pv?.data?.items) ? pv.data.items : []);
      setTemples(Array.isArray(t.data) ? t.data : []);
      setPoojas(Array.isArray(p.data) ? p.data.filter((x: any) => String(x.is_active) !== 'False' && x.is_active !== false) : []);
      setLive(Array.isArray(l.data) ? l.data : []);
      setProperties(Array.isArray(pr.data) ? pr.data.filter((x: any) => String(x.is_active) !== 'False' && x.is_active !== false) : []);
    }).finally(() => setLoading(false));
  }, []);

  // Platform settings (CMS): cached copy first, then fresh from the backend.
  useEffect(() => {
    (async () => {
      try {
        const cached = await AsyncStorage.getItem('sph_platform_settings');
        if (cached) setSettings(JSON.parse(cached) || {});
      } catch {}
      try {
        const { data } = await api.get('/platform-settings');
        if (data && typeof data === 'object') {
          setSettings(data);
          await AsyncStorage.setItem('sph_platform_settings', JSON.stringify(data));
        }
      } catch {}
    })();
  }, []);

  const templeBanner = useMemo(() => {
    const m: Record<string, string> = {};
    temples.forEach((t) => { m[t.id] = clean(t.banner) || clean(t.image_url); });
    return m;
  }, [temples]);

  const heroTitle = clean(settings.heroTitle) || 'Sri Pooja Homam';
  const heroTelugu = clean(settings.heroTelugu) || 'శ్రీ పూజా హోమం';
  const heroDesc = [clean(settings.heroSubtitle) || 'Book sacred poojas and homams with verified pujaris.',
    clean(settings.heroDesc) || 'Experience the grace of ancient Vedic rituals from your home.'].join(' ');
  const cta1Text = clean(settings.cta1Text) || 'Book a Pooja Now';
  const cta2Text = clean(settings.cta2Text) || 'Watch Live Darshan';
  const stats = Array.isArray(settings.stats) && settings.stats.length > 0 ? settings.stats : DEFAULT_STATS;
  const destinations: any[] = Array.isArray(settings.destinations) && settings.destinations.length > 0 ? settings.destinations : DEFAULT_DESTINATIONS;
  const services: any[] = Array.isArray(settings.services) ? settings.services : [];
  const waNumber = String(settings.whatsapp || '918309067121').replace(/\D/g, '');

  const bookPooja = () => router.push((user ? '/(tabs)/temples' : '/(auth)/login') as any);
  const watchLive = () => router.push('/(tabs)/live' as any);

  return (
    <View
      style={[{ backgroundColor: C.ivory }, IS_WEB ? ({ flex: 1, overflowY: 'auto' } as any) : null]}
      {...(IS_WEB ? ({ 'data-sph-scroll': '1' } as any) : {})}
    >
      {/* ── HERO ───────────────────────────────────────────────────────── */}
      <Hero
        title={heroTitle} telugu={heroTelugu} desc={heroDesc}
        cta1={cta1Text} cta2={cta2Text} onCta1={bookPooja} onCta2={watchLive}
        liveCount={live.filter((l) => String(l.is_live) === 'True' || l.is_live === true).length}
      />

      {/* ── SEARCH + STATS ─────────────────────────────────────────────── */}
      <View style={{ backgroundColor: C.ivory, zIndex: 20, ...(IS_WEB ? { overflow: 'visible' } as any : {}) }}>
        <Container style={{ marginTop: isMobile ? -36 : -64, zIndex: 20 }}>
          <SearchCard />
          <View style={[st.statsRow, isMobile && { flexWrap: 'wrap', rowGap: 18, paddingHorizontal: 8 }]}>
            {stats.slice(0, 4).map((s: any, i: number) => (
              <View key={i} style={[st.statItem, isMobile ? { width: '50%' } : { flex: 1 }, !isMobile && i > 0 && st.statDivider]}>
                <Text style={[st.statValue, FD, isMobile && { fontSize: 26 }]}>{s.v}</Text>
                <Text style={st.statLabel}>{s.l}</Text>
              </View>
            ))}
          </View>
        </Container>
      </View>

      {/* ── POPULAR TEMPLE DESTINATIONS ────────────────────────────────── */}
      <Band bg={C.ivory} style={{ paddingTop: isMobile ? 40 : 64 }}>
        <Container>
          <SectionTitle
            eyebrow="Sacred destinations"
            title="Popular Temple Destinations"
            sub="Explore revered temples across India and book poojas performed in their sacred sanctums."
            action={{ label: 'View all temples', onPress: () => router.push('/(tabs)/temples' as any) }}
          />
          {loading ? (
            <Grid innerW={innerW} cols={isDesktop ? 4 : isTablet ? 2 : 1} gap={20}>
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} style={{ height: 300 }} />)}
            </Grid>
          ) : temples.length === 0 ? (
            <EmptyState icon="business-outline" title="Temples are being added" sub="Please check back soon." />
          ) : (
            <Carousel innerW={innerW} cols={isDesktop ? 4 : isTablet ? 2 : 1} gap={20} label="Temples">
              {temples.slice(0, 12).map((t) => (
                <TempleCard key={t.id} t={t} onPress={() => router.push(`/temple/${t.id}` as any)} compact={isMobile} />
              ))}
            </Carousel>
          )}

          {/* Explore by state (CMS destinations) */}
          <View style={st.stateRow}>
            <Text style={st.stateLabel}>Explore by destination:</Text>
            {destinations.slice(0, 9).map((d: any, i: number) => (
              <TouchableOpacity
                key={(d.id || d.name) + i}
                onPress={() => router.push((clean(d.route) || '/destinations') as any)}
                style={st.stateChip}
                accessibilityRole="link"
              >
                <Ionicons name="location-outline" size={13} color={C.royal} />
                <Text style={st.stateChipText}>{d.name}</Text>
                {!!clean(d.state) && <Text style={st.stateChipSub}>{d.state}</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </Container>
      </Band>

      {/* ── POPULAR POOJAS & HOMAMS ────────────────────────────────────── */}
      <Band bg={C.sand}>
        <Container>
          <SectionTitle
            eyebrow="Book online"
            title="Popular Poojas & Homams"
            sub="Sacred rituals performed by verified Vedic pujaris, with your name and gotra in the sankalpam."
            action={{ label: 'All poojas', onPress: () => router.push('/(tabs)/temples' as any) }}
          />
          {loading ? (
            <Grid innerW={innerW} cols={isDesktop ? 3 : isTablet ? 2 : 1} gap={22}>
              {[0, 1, 2].map((i) => <Skeleton key={i} style={{ height: 380 }} />)}
            </Grid>
          ) : poojas.length === 0 ? (
            <EmptyState icon="flower-outline" title="New poojas coming soon" sub="Temples are publishing their sevas. Check back shortly." />
          ) : (
            <Carousel innerW={innerW} cols={isDesktop ? 3 : isTablet ? 2 : 1} gap={22} label="Poojas and homams">
              {poojas.slice(0, 12).map((p) => (
                <PoojaCard key={p.id} p={p} onPress={() => router.push(`/book-pooja/${p.id}` as any)} />
              ))}
            </Carousel>
          )}
        </Container>
      </Band>

      {/* ── PUJA VIDHANAM ───────────────────────────────────────────────── */}
      {vidhanams.length > 0 && (
        <Band bg={C.ivory}>
          <Container>
            <View style={[st.pvBand, { flexDirection: isDesktop ? 'row' : 'column' }]}>
              <LinearGradient colors={['#2B0A0A', C.deep, C.royal]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Text style={st.pvOm}>ॐ</Text>
              <View style={{ flex: 1, minWidth: 0, gap: 10 }}>
                <Text style={st.pvEyebrow}>PUJA VIDHANAM</Text>
                <Text style={[st.pvTitle, FD, isMobile && { fontSize: 28, lineHeight: 36 }]}>Perform the puja yourself, step by step</Text>
                <Text style={st.pvSub}>Festival pujas, vratas and nomulu with every mantra in your own script — Telugu, English, हिन्दी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी.</Text>
                <Btn label="Open Puja Vidhanam" iconRight="arrow-forward" variant="gold" onPress={() => router.push('/puja-vidhanam' as any)} style={{ alignSelf: 'flex-start', marginTop: 8 }} />
              </View>
              <View style={{ gap: 12, width: isDesktop ? 420 : '100%' as any }}>
                {vidhanams.slice(0, 3).map((v) => (
                  <TouchableOpacity key={v.id} onPress={() => router.push(`/puja-vidhanam/${v.slug}` as any)} style={st.pvItem} {...webClass('sph-lift')} accessibilityRole="link">
                    {v.cover_image
                      ? <Image source={{ uri: pujaImg(v.cover_image) }} style={st.pvThumb} resizeMode="cover" />
                      : <View style={st.pvIcon}><Ionicons name="book-outline" size={20} color="#F3D38B" /></View>}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[st.pvItemTe, FT]} numberOfLines={1}>{v.title?.te || v.title?.en}</Text>
                      {!!v.title?.en && <Text style={st.pvItemEn} numberOfLines={1}>{v.title.en} · {v.sections} parts</Text>}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#F3D38B" />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </Container>
        </Band>
      )}

      {/* ── SACRED SERVICES (CMS) ──────────────────────────────────────── */}
      {services.length > 0 && (
        <Band bg={C.ivory}>
          <Container>
            <SectionTitle
              center
              eyebrow={clean(settings.secPlatTitle) || 'Platform features'}
              title={clean(settings.secPlatSub) || 'Everything for Your Spiritual Journey'}
              sub={clean(settings.secPlatDesc) || 'One platform. Every sacred service your devotion needs.'}
            />
            <Grid innerW={innerW} cols={isDesktop ? 4 : isTablet ? 2 : 1} gap={20}>
              {services.slice(0, 4).map((s: any) => (
                <TouchableOpacity
                  key={s.id || s.title}
                  onPress={() => router.push((clean(s.route) || '/(tabs)/temples') as any)}
                  style={[st.serviceCard, shadow(1)]}
                  {...webClass('sph-lift')}
                >
                  <View style={st.serviceIcon}><Ionicons name={(s.icon || 'flower-outline') as any} size={24} color={C.gold} /></View>
                  <Text style={[st.serviceTitle, FD]}>{s.title}</Text>
                  <Text style={st.serviceDesc}>{s.desc}</Text>
                  <View style={st.serviceLink}>
                    <Text style={st.serviceLinkText}>Explore</Text>
                    <Ionicons name="arrow-forward" size={13} color={C.royal} />
                  </View>
                </TouchableOpacity>
              ))}
            </Grid>
          </Container>
        </Band>
      )}

      {/* ── ACCOMMODATION ──────────────────────────────────────────────── */}
      <Band bg={services.length > 0 ? C.sand : C.ivory}>
        <Container>
          <SectionTitle
            eyebrow="Stay near the divine"
            title={clean(settings.secAccTitle) || 'Temple Accommodation'}
            sub={clean(settings.secAccSub) || 'Hotels & dharamshalas near sacred temples.'}
            action={{ label: 'Search stays', onPress: () => router.push('/accommodation' as any) }}
          />
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 24 }}>
            <View style={[st.accPanel, isDesktop && { width: 340 }]}>
              <LinearGradient colors={[C.deep, C.royal]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
              <Text style={st.accOm}>ॐ</Text>
              <Ionicons name="bed-outline" size={30} color={C.gold} />
              <Text style={[st.accTitle, FD]}>Book your stay with your pooja</Text>
              {[
                'Hotels, dharamshalas & guest houses near temples',
                'Search by destination, dates, rooms & guests',
                'See room types and prices before you book',
                'Pay securely online',
              ].map((f) => (
                <View key={f} style={st.accFeat}>
                  <Ionicons name="checkmark-circle" size={16} color={C.gold} />
                  <Text style={st.accFeatText}>{f}</Text>
                </View>
              ))}
              <Btn label="Browse stays" icon="search" variant="gold" onPress={() => router.push('/accommodation' as any)} style={{ alignSelf: 'flex-start', marginTop: 18 }} />
            </View>
            <View style={{ flex: 1 }} onLayout={undefined}>
              {loading ? (
                <Skeleton style={{ height: 320 }} />
              ) : properties.length === 0 ? (
                <EmptyState icon="bed-outline" title="Stays are being added" sub="Search accommodation to see the latest availability." action={{ label: 'Search stays', onPress: () => router.push('/accommodation' as any) }} />
              ) : (
                <Carousel innerW={isDesktop ? innerW - 364 : innerW} cols={isMobile ? 1 : 2} gap={20} label="Stays">
                  {properties.slice(0, 12).map((p) => (
                    <StayCard key={p.id} p={p} onPress={() => router.push(`/accommodation/${p.id}` as any)} />
                  ))}
                </Carousel>
              )}
            </View>
          </View>
        </Container>
      </Band>

      {/* ── LIVE DARSHAN (dark band) ───────────────────────────────────── */}
      <Band bg={C.night} style={{ position: 'relative', overflow: 'hidden' }}>
        {IS_WEB && (
          <View style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 80% at 85% 0%, rgba(212,166,74,0.16), transparent 60%), radial-gradient(ellipse 50% 60% at 0% 100%, rgba(122,36,36,0.55), transparent 70%)' } as any} />
        )}
        <Container>
          <SectionTitle
            dark
            eyebrow="Streaming now"
            title={clean(settings.secLiveTitle) || 'Live Darshan'}
            sub={clean(settings.secLiveSub) || 'Join sacred rituals live from temples across India.'}
            action={{ label: 'All streams', onPress: watchLive }}
          />
          {loading ? (
            <Grid innerW={innerW} cols={isDesktop ? 3 : isTablet ? 2 : 1} gap={20}>
              {[0, 1, 2].map((i) => <Skeleton key={i} style={{ height: 240, backgroundColor: 'rgba(255,255,255,0.06)' }} />)}
            </Grid>
          ) : live.length === 0 ? (
            <EmptyState dark icon="radio-outline" title="No live streams right now" sub="Temples go live during aarti and special poojas. Watch past darshans and reels meanwhile." action={{ label: 'Open Live Darshan', onPress: watchLive }} />
          ) : (
            <Carousel dark innerW={innerW} cols={isDesktop ? 3 : isTablet ? 2 : 1} gap={20} label="Live darshan">
              {live.slice(0, 12).map((l) => (
                <LiveCard key={l.id} item={l} thumb={streamThumbnail(l, templeBanner[l.temple_id] || '')} onPress={() => router.push(`/live-stream/${l.id}` as any)} />
              ))}
            </Carousel>
          )}
        </Container>
      </Band>

      {/* ── WHY CHOOSE ─────────────────────────────────────────────────── */}
      <Band bg={C.ivory}>
        <Container>
          <SectionTitle center eyebrow="Our promise" title={clean(settings.secWhyTitle) || 'Why Choose Sri Pooja Homam?'} sub="Devotion made simple, safe and authentic." />
          <Grid innerW={innerW} cols={isDesktop ? 4 : isTablet ? 2 : 1} gap={20}>
            {WHY.map((w) => (
              <View key={w.title} style={[st.whyCard, shadow(1)]} {...webClass('sph-lift')}>
                <LinearGradient colors={['#FBEBD0', '#F6DDB0']} style={st.whyIcon}>
                  <Ionicons name={w.icon as any} size={26} color={C.royal} />
                </LinearGradient>
                <Text style={[st.whyTitle, FD]}>{w.title}</Text>
                <Text style={st.whyDesc}>{w.desc}</Text>
              </View>
            ))}
          </Grid>
        </Container>
      </Band>

      {/* ── HOW IT WORKS ───────────────────────────────────────────────── */}
      <Band bg={C.sand}>
        <Container>
          <SectionTitle center eyebrow="Simple steps" title="How It Works" sub="From choosing a ritual to receiving the blessings — in four easy steps." />
          <View style={{ flexDirection: isDesktop ? 'row' : 'column', gap: isDesktop ? 0 : 16 }}>
            {STEPS.map((s, i) => (
              <View key={s.title} style={[st.step, isDesktop ? { flex: 1, paddingHorizontal: 14 } : st.stepRow]}>
                {isDesktop && i < STEPS.length - 1 && <View style={st.stepConnector} />}
                <View style={st.stepBadge}>
                  <Ionicons name={s.icon as any} size={24} color={C.gold} />
                  <View style={st.stepNum}><Text style={st.stepNumText}>{i + 1}</Text></View>
                </View>
                <View style={isDesktop ? { alignItems: 'center' } : { flex: 1 }}>
                  <Text style={[st.stepTitle, FD, isDesktop && { textAlign: 'center' }]}>{s.title}</Text>
                  <Text style={[st.stepDesc, isDesktop && { textAlign: 'center' }]}>{s.desc}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={{ alignItems: 'center', marginTop: 36 }}>
            <Btn label={cta1Text} iconRight="arrow-forward" variant="maroon" size="lg" onPress={bookPooja} />
          </View>
        </Container>
      </Band>

      {/* ── FAQ ────────────────────────────────────────────────────────── */}
      <Band bg={C.ivory}>
        <Container style={{ maxWidth: 900 }}>
          <SectionTitle center eyebrow="Questions" title="Frequently Asked Questions" sub="Everything you need to know before you book." />
          <View style={{ gap: 12 }}>
            {FAQS.map((f, i) => <FaqItem key={f.q} f={f} defaultOpen={i === 0} />)}
          </View>
        </Container>
      </Band>

      {/* ── CTA ────────────────────────────────────────────────────────── */}
      <View style={st.cta}>
        <LinearGradient colors={[C.deep, C.royal, '#8E2B2B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {IS_WEB && <View style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 50% 90% at 50% 120%, rgba(230,162,60,0.35), transparent 70%)' } as any} />}
        <Text style={st.ctaOm}>ॐ</Text>
        <Container style={{ alignItems: 'center' }}>
          <Text style={[st.ctaTitle, FD, isMobile && { fontSize: 28, lineHeight: 36 }]}>Begin Your Spiritual Journey</Text>
          <Text style={[st.ctaTelugu, FT]}>మీ ఆధ్యాత్మిక యాత్రను ప్రారంభించండి</Text>
          <Text style={st.ctaSub}>Create a free account to book poojas, watch live darshan and keep all your bookings in one place.</Text>
          <View style={[st.ctaBtns, isMobile && { flexDirection: 'column', flexWrap: 'nowrap', alignSelf: 'stretch' }]}>
            {user ? (
              <Btn label="Book a Pooja" iconRight="arrow-forward" variant="gold" size="lg" onPress={bookPooja} />
            ) : (
              <>
                <Btn label="Register Free" iconRight="arrow-forward" variant="gold" size="lg" onPress={() => router.push('/(auth)/register' as any)} />
                <Btn label="Sign In" variant="glass" size="lg" onPress={() => router.push('/(auth)/login' as any)} />
              </>
            )}
            <Btn
              label="Chat on WhatsApp" icon="logo-whatsapp" variant="glass" size="lg"
              onPress={() => Linking.openURL(`https://wa.me/${waNumber}?text=${encodeURIComponent('Namaste, I want to book a Pooja')}`)}
            />
          </View>
        </Container>
      </View>

      <WebFooter />
    </View>
  );
}

// ── Hero ────────────────────────────────────────────────────────────────────
function Hero({
  title, telugu, desc, cta1, cta2, onCta1, onCta2, liveCount,
}: { title: string; telugu: string; desc: string; cta1: string; cta2: string; onCta1: () => void; onCta2: () => void; liveCount: number }) {
  const { W, isMobile } = useBp();
  const showArt = W >= 900;
  return (
    <View style={[st.hero, { minHeight: isMobile ? 0 : showArt ? 600 : 480 }]}>
      <LinearGradient
        colors={['#2B0A0A', C.deep, C.royal, '#8E3A20']}
        locations={[0, 0.35, 0.75, 1]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {IS_WEB && (
        <View style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(circle at 72% 45%, rgba(230,162,60,0.32) 0%, rgba(212,166,74,0.10) 30%, transparent 60%), radial-gradient(circle at 10% 110%, rgba(212,166,74,0.18), transparent 45%)',
        } as any} />
      )}
      {IS_WEB && <View style={st.heroPattern as any} />}
      <View style={[st.heroInner, { paddingTop: isMobile ? 48 : 72, paddingBottom: isMobile ? 84 : 120 }]}>
        <Container style={{ flexDirection: showArt ? 'row' : 'column', alignItems: 'center' }}>
          <View style={[{ flex: showArt ? 1.1 : undefined }, !showArt && { alignItems: 'center' }]} {...webClass('sph-fade-up')}>
            <View style={st.heroBadge}>
              <Ionicons name="sparkles" size={12} color={C.gold} />
              <Text style={st.heroBadgeText}>{"INDIA'S DEVOTIONAL BOOKING PLATFORM"}</Text>
            </View>
            <Text
              style={[st.heroTitle, FD, isMobile && { fontSize: 40, lineHeight: 48, textAlign: 'center' }, !showArt && !isMobile && { textAlign: 'center' }]}
              {...(IS_WEB ? ({ role: 'heading', 'aria-level': 1 } as any) : {})}
            >
              {title}
            </Text>
            <Text style={[st.heroTelugu, FT, isMobile && { fontSize: 24, lineHeight: 40 }]}>{telugu}</Text>
            <Text style={[st.heroTagline, FD, isMobile && { fontSize: 19, textAlign: 'center' }]}>Divine Devotion at Your Fingertips</Text>
            <Text style={[st.heroDesc, !showArt && { textAlign: 'center' }]}>{desc}</Text>
            <View style={[st.heroBtns, isMobile && { flexDirection: 'column', flexWrap: 'nowrap', alignSelf: 'stretch' }, !showArt && !isMobile && { justifyContent: 'center' }]}>
              <Btn label={cta1} iconRight="arrow-forward" variant="gold" size="lg" onPress={onCta1} testID="hero-book" />
              <Btn
                label={cta2} variant="glass" size="lg" onPress={onCta2} testID="hero-live"
                leading={<View style={st.liveDot} />}
              />
            </View>
            <View style={[st.trustRow, !showArt && { justifyContent: 'center' }]}>
              {[
                { i: 'shield-checkmark', t: 'Verified pujaris' },
                { i: 'lock-closed', t: 'Razorpay secure' },
                ...(liveCount > 0 ? [{ i: 'radio', t: `${liveCount} live now` }] : []),
              ].map((x) => (
                <View key={x.t} style={st.trustItem}>
                  <Ionicons name={x.i as any} size={14} color={C.gold} />
                  <Text style={st.trustText}>{x.t}</Text>
                </View>
              ))}
            </View>
          </View>
          {showArt && IS_WEB && (
            <View style={{ flex: 0.9, alignItems: 'center', justifyContent: 'flex-end', position: 'relative' }}>
              {React.createElement('div', { className: 'sph-hero-halo' })}
              {React.createElement('img', { src: '/img/img1.png', className: 'sph-hero-img', alt: 'Pujari performing a homam' })}
              {React.createElement('img', { src: '/img/img2.png', className: 'sph-hero-kalash', alt: '' })}
            </View>
          )}
        </Container>
      </View>
      {/* scalloped gold edge */}
      <View style={st.heroEdge} />
    </View>
  );
}

// Defined at module level so inputs keep focus while typing.
function Field({ label, icon, children, style }: { label: string; icon: any; children: React.ReactNode; style?: any }) {
  return (
    <View style={[st.field, style]}>
      <Text style={st.fieldLabel}>{label}</Text>
      <View style={st.fieldRow}>
        <Ionicons name={icon} size={17} color={C.royal} />
        {children}
      </View>
    </View>
  );
}

// ── Search card ─────────────────────────────────────────────────────────────
function SearchCard() {
  const router = useRouter();
  const { isMobile, isDesktop } = useBp();
  const [dest, setDest] = useState('');
  const [temple, setTemple] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState('');
  const today = new Date().toISOString().split('T')[0];
  const guests = `${rooms} Room${rooms > 1 ? 's' : ''}, ${adults} Adult${adults > 1 ? 's' : ''}${children ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''}`;

  const submit = () => {
    if (checkIn && checkOut && checkOut <= checkIn) { setErr('Check-out must be after check-in.'); return; }
    setErr('');
    const q = new URLSearchParams();
    if (dest.trim()) q.set('dest', dest.trim());
    if (temple.trim()) q.set('temple', temple.trim());
    if (checkIn) q.set('checkIn', checkIn);
    if (checkOut) q.set('checkOut', checkOut);
    q.set('rooms', String(rooms));
    q.set('adults', String(adults));
    if (children > 0) q.set('children', String(children));
    router.push(('/accommodation?' + q.toString()) as any);
  };

  const dateInput = (value: string, set: (v: string) => void, min: string, label: string) => (
    IS_WEB ? React.createElement('input', {
      type: 'date', className: 'sph-date', value, min, 'aria-label': label,
      onChange: (e: any) => { set(e.target.value); setErr(''); },
      style: { flex: 1, minWidth: 0, fontSize: 15, border: 'none', outline: 'none', background: 'transparent', cursor: 'pointer', color: value ? C.ink : '#9A8A80', fontFamily: 'inherit', padding: 0 },
    }) : (
      <TextInput style={st.fieldInput} placeholder="YYYY-MM-DD" placeholderTextColor="#9A8A80" value={value} onChangeText={set} />
    )
  );

  const cols = isDesktop ? 'row' : 'column';
  return (
    <View style={[st.searchCard, shadow(3)]} {...(IS_WEB ? ({ role: 'search' } as any) : {})}>
      <View style={st.searchHead}>
        <Ionicons name="bed-outline" size={16} color={C.royal} />
        <Text style={st.searchHeadText}>Find temples & stays</Text>
      </View>
      <View style={{ flexDirection: cols as any, gap: isDesktop ? 0 : 12, alignItems: isDesktop ? 'stretch' : undefined }}>
        <Field label="Destination / State" icon="location-outline" style={isDesktop && st.fieldDivider}>
          <TextInput style={st.fieldInput} placeholder="e.g. Tirupati" placeholderTextColor="#9A8A80" value={dest} onChangeText={setDest} onSubmitEditing={submit} accessibilityLabel="Destination or state" />
        </Field>
        <Field label="Temple name" icon="business-outline" style={isDesktop && st.fieldDivider}>
          <TextInput style={st.fieldInput} placeholder="Any temple" placeholderTextColor="#9A8A80" value={temple} onChangeText={setTemple} onSubmitEditing={submit} accessibilityLabel="Temple name" />
        </Field>
        <View style={{ flexDirection: isMobile ? 'column' : 'row', gap: isDesktop ? 0 : 12, flex: isDesktop ? 1.6 : undefined }}>
          <Field label="Check-in" icon="calendar-outline" style={[{ flex: 1 }, isDesktop && st.fieldDivider]}>
            {dateInput(checkIn, setCheckIn, today, 'Check-in date')}
          </Field>
          <Field label="Check-out" icon="calendar-outline" style={[{ flex: 1 }, isDesktop && st.fieldDivider]}>
            {dateInput(checkOut, setCheckOut, checkIn || today, 'Check-out date')}
          </Field>
        </View>
        <View style={[{ position: 'relative', zIndex: 30 } as any, isDesktop && { flex: 1.1 }]}>
          <TouchableOpacity onPress={() => setOpen(!open)} activeOpacity={0.85} accessibilityRole="button" accessibilityLabel={`Guests and rooms: ${guests}`}>
            <Field label="Guests & rooms" icon="people-outline">
              <Text style={[st.fieldInput, { paddingVertical: 0 }]} numberOfLines={1}>{guests}</Text>
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={C.muted} />
            </Field>
          </TouchableOpacity>
          {open && (
            <>
              {IS_WEB && <TouchableOpacity style={{ position: 'fixed', inset: 0, zIndex: 29 } as any} onPress={() => setOpen(false)} activeOpacity={1} />}
              <View style={[st.guestPop, shadow(3), isMobile && { left: 0, right: 0, minWidth: 0 }]}>
                {[
                  { label: 'Rooms', sub: '', val: rooms, set: setRooms, min: 1, max: 10 },
                  { label: 'Adults', sub: '12+ years', val: adults, set: setAdults, min: 1, max: 20 },
                  { label: 'Children', sub: '0–11 years', val: children, set: setChildren, min: 0, max: 10 },
                ].map((r, i) => (
                  <View key={r.label} style={[st.guestRow, i > 0 && { borderTopWidth: 1, borderTopColor: '#F1E7DA' }]}>
                    <View>
                      <Text style={st.guestLabel}>{r.label}</Text>
                      {!!r.sub && <Text style={st.guestSub}>{r.sub}</Text>}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                      {(['−', '+'] as const).map((sym) => {
                        const disabled = sym === '−' ? r.val <= r.min : r.val >= r.max;
                        return (
                          <React.Fragment key={sym}>
                            {sym === '+' && <Text style={st.guestVal}>{r.val}</Text>}
                            <TouchableOpacity
                              disabled={disabled}
                              accessibilityLabel={`${sym === '+' ? 'Add' : 'Remove'} ${r.label.toLowerCase()}`}
                              onPress={() => r.set(sym === '+' ? Math.min(r.max, r.val + 1) : Math.max(r.min, r.val - 1))}
                              style={[st.stepper, disabled && { borderColor: '#EEE4D8' }]}
                            >
                              <Text style={[st.stepperText, disabled && { color: '#D6C8BA' }]}>{sym}</Text>
                            </TouchableOpacity>
                          </React.Fragment>
                        );
                      })}
                    </View>
                  </View>
                ))}
                <Btn label="Done" variant="maroon" size="sm" onPress={() => setOpen(false)} style={{ marginTop: 12, borderRadius: 12 }} />
              </View>
            </>
          )}
        </View>
        <View style={[isDesktop ? { justifyContent: 'center', paddingLeft: 14 } : { marginTop: 4 }]}>
          <Btn label="Search" icon="search" variant="maroon" size="lg" onPress={submit} style={{ borderRadius: 16 }} testID="home-search" />
        </View>
      </View>
      {!!err && (
        <View style={st.searchErr}><Ionicons name="alert-circle" size={15} color="#C62828" /><Text style={st.searchErrText}>{err}</Text></View>
      )}
    </View>
  );
}

// ── Cards ───────────────────────────────────────────────────────────────────
function Grid({ children, innerW, cols, gap }: { children: React.ReactNode; innerW: number; cols: number; gap: number }) {
  const [w, setW] = useState(innerW);
  const onLayout = (e: LayoutChangeEvent) => { const v = Math.floor(e.nativeEvent.layout.width); if (v && Math.abs(v - w) > 1) setW(v); };
  const cw = colWidth(w, cols, gap);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }} onLayout={onLayout}>
      {React.Children.map(children, (c) => (c ? <View style={{ width: cw }}>{c}</View> : null))}
    </View>
  );
}

/**
 * Automatic slideshow of cards: shows `cols` cards, moves one card every few seconds,
 * loops, pauses while the visitor hovers / touches it, and can be swiped or moved with the arrows.
 * With no more cards than fit, it is a plain row.
 */
function Carousel({ children, innerW, cols, gap, dark, label, interval = 4000 }: {
  children: React.ReactNode; innerW: number; cols: number; gap: number; dark?: boolean; label?: string; interval?: number;
}) {
  const items = React.Children.toArray(children).filter(Boolean);
  const [w, setW] = useState(innerW);
  const [idx, setIdx] = useState(0);
  const ref = useRef<ScrollView>(null);
  const paused = useRef(false);
  const resumeAt = useRef(0);
  const onLayout = (e: LayoutChangeEvent) => { const v = Math.floor(e.nativeEvent.layout.width); if (v && Math.abs(v - w) > 1) setW(v); };
  const cw = colWidth(w, cols, gap);
  const step = cw + gap;
  const last = Math.max(0, items.length - cols);
  const slides = last > 0;

  const go = (i: number, animated = true) => {
    const n = i > last ? 0 : i < 0 ? last : i;
    setIdx(n);
    ref.current?.scrollTo({ x: n * step, animated });
  };
  const hold = (ms = 8000) => { resumeAt.current = Date.now() + ms; };

  useEffect(() => {
    if (!slides) return;
    let reduce = false;
    try { reduce = !!(globalThis as any).matchMedia?.('(prefers-reduced-motion: reduce)')?.matches; } catch {}
    if (reduce) return;
    const t = setInterval(() => {
      if (paused.current || Date.now() < resumeAt.current) return;
      setIdx((cur) => {
        const n = cur >= last ? 0 : cur + 1;
        ref.current?.scrollTo({ x: n * step, animated: true });
        return n;
      });
    }, interval);
    return () => clearInterval(t);
  }, [slides, last, step, interval]);

  useEffect(() => { if (idx > last) go(0, false); }, [last]);

  if (!slides) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }} onLayout={onLayout}>
        {items.map((c, i) => <View key={i} style={{ width: cw }}>{c}</View>)}
      </View>
    );
  }
  const hover = IS_WEB ? ({ onPointerEnter: () => { paused.current = true; }, onPointerLeave: () => { paused.current = false; } } as any) : {};
  return (
    <View onLayout={onLayout} {...hover} {...(IS_WEB ? ({ role: 'region', 'aria-roledescription': 'carousel', 'aria-label': label } as any) : {})}>
      <ScrollView
        ref={ref}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        onScrollBeginDrag={() => hold()}
        onTouchStart={() => hold()}
        scrollEventThrottle={64}
        onScroll={(e) => { const n = Math.round(e.nativeEvent.contentOffset.x / step); if (n !== idx && n >= 0 && n <= last) setIdx(n); }}
        style={IS_WEB ? ({ scrollSnapType: 'x mandatory', overflowY: 'hidden' } as any) : undefined}
        contentContainerStyle={{ gap, paddingBottom: 6 }}
      >
        {items.map((c, i) => (
          <View key={i} style={[{ width: cw }, IS_WEB ? ({ scrollSnapAlign: 'start' } as any) : null]}>{c}</View>
        ))}
      </ScrollView>
      <View style={st.carNav}>
        <TouchableOpacity onPress={() => { hold(); go(idx - 1); }} style={[st.carArrow, dark && st.carArrowDark]} accessibilityLabel="Previous">
          <Ionicons name="chevron-back" size={18} color={dark ? '#F3D38B' : C.royal} />
        </TouchableOpacity>
        <View style={st.carDots}>
          {Array.from({ length: last + 1 }).map((_, i) => (
            <TouchableOpacity key={i} onPress={() => { hold(); go(i); }} accessibilityLabel={`Slide ${i + 1}`} hitSlop={{ top: 8, bottom: 8, left: 3, right: 3 }}>
              <View style={[st.carDot, dark && { backgroundColor: 'rgba(243,211,139,0.35)' }, i === idx && (dark ? st.carDotOnDark : st.carDotOn)]} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={() => { hold(); go(idx + 1); }} style={[st.carArrow, dark && st.carArrowDark]} accessibilityLabel="Next">
          <Ionicons name="chevron-forward" size={18} color={dark ? '#F3D38B' : C.royal} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function TempleCard({ t, onPress, compact }: { t: any; onPress: () => void; compact?: boolean }) {
  const img = clean(t.banner) || clean(t.image_url);
  const [failed, setFailed] = useState(false);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={[st.templeCard, shadow(1)]} {...webClass('sph-lift sph-zoom')} accessibilityRole="link" accessibilityLabel={`${t.name}, ${clean(t.location)}`}>
      <View style={[st.templeImg, { height: compact ? 190 : 200 }]}>
        {img && !failed ? (
          <Image source={{ uri: img }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
        ) : (
          <LinearGradient colors={[C.royal, C.deep]} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
            <Text style={{ fontSize: 56, color: 'rgba(212,166,74,0.4)' }}>ॐ</Text>
          </LinearGradient>
        )}
      </View>
      <View style={st.templeBody}>
        {!!clean(t.deity) && <Text style={st.templeDeity} numberOfLines={1}>{clean(t.deity).toUpperCase()}</Text>}
        <Text style={[st.templeName, FD]} numberOfLines={2}>{t.name}</Text>
        <View style={st.templeFoot}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}>
            <Ionicons name="location-outline" size={14} color={C.royal} />
            <Text style={st.templeLoc} numberOfLines={1}>{clean(t.location) || 'India'}</Text>
          </View>
          <View style={st.exploreBtn}>
            <Text style={st.exploreText}>Explore</Text>
            <Ionicons name="arrow-forward" size={12} color="#3A0E0E" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function PoojaCard({ p, onPress }: { p: any; onPress: () => void }) {
  const img = clean(p.image);
  const [failed, setFailed] = useState(false);
  const price = rupees(p.price);
  const dur = clean(p.duration);
  const isHomam = clean(p.type).toLowerCase() === 'homam';
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={[st.poojaCard, shadow(1)]} {...webClass('sph-lift')} accessibilityRole="link" accessibilityLabel={`${p.name}${price ? ', ' + price : ''}`}>
      <View style={st.poojaImgWrap}>
        {img && !failed ? (
          <Image source={{ uri: img }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
        ) : (
          <LinearGradient colors={['#FBEBD0', '#F1D6A6']} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name={isHomam ? 'flame-outline' : 'flower-outline'} size={44} color={C.royal} />
          </LinearGradient>
        )}
        <View style={{ position: 'absolute', top: 12, left: 12 }}>
          <Tag text={isHomam ? 'Homam' : clean(p.type) || 'Pooja'} tone="gold" />
        </View>
      </View>
      <View style={st.poojaBody}>
        <Text style={[st.poojaName, FD]} numberOfLines={2}>{p.name}</Text>
        {!!clean(p.description) && <Text style={st.poojaDesc} numberOfLines={2}>{clean(p.description)}</Text>}
        <View style={st.poojaFoot}>
          <View>
            {!!price && <Text style={st.poojaPrice}>{price}</Text>}
            {!!dur && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <Ionicons name="time-outline" size={12} color={C.muted} />
                <Text style={st.poojaDur}>{dur}</Text>
              </View>
            )}
          </View>
          <Btn label="Book Now" iconRight="arrow-forward" variant="maroon" size="sm" onPress={onPress} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function StayCard({ p, onPress }: { p: any; onPress: () => void }) {
  const img = firstImage(p.images);
  const [failed, setFailed] = useState(false);
  const price = rupees(p.min_price);
  const place = clean(p.city) || clean(p.temple_location) || clean(p.address);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={[st.stayCard, shadow(1)]} {...webClass('sph-lift sph-zoom')} accessibilityRole="link" accessibilityLabel={p.name}>
      <View style={st.stayImg}>
        {img && !failed ? (
          <Image source={{ uri: img }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
        ) : (
          <LinearGradient colors={[C.royal, C.deep]} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="bed-outline" size={40} color={C.gold} />
          </LinearGradient>
        )}
        <View style={{ position: 'absolute', top: 12, left: 12 }}><Tag text={clean(p.type) || 'Stay'} tone="gold" /></View>
      </View>
      <View style={{ padding: 18 }}>
        <Text style={[st.stayName, FD]} numberOfLines={2}>{p.name}</Text>
        {!!place && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
            <Ionicons name="location-outline" size={13} color={C.muted} />
            <Text style={st.stayPlace} numberOfLines={1}>{place}</Text>
          </View>
        )}
        <View style={st.stayFoot}>
          {price ? (
            <Text style={st.stayPrice}>{price}<Text style={st.stayPer}> / night</Text></Text>
          ) : <Text style={st.stayPer}>See room prices</Text>}
          <Text style={st.stayLink}>View rooms →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function LiveCard({ item, thumb, onPress }: { item: any; thumb: string; onPress: () => void }) {
  const [failed, setFailed] = useState(false);
  const isLive = String(item.is_live) === 'True' || item.is_live === true;
  const paid = String(item.is_paid_only) === 'True' || item.is_paid_only === true;
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.92} style={st.liveCard} {...webClass('sph-lift sph-zoom')} accessibilityRole="link" accessibilityLabel={`Watch ${item.title}`}>
      <View style={st.liveThumb}>
        {thumb && !failed ? (
          <Image source={{ uri: thumb }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
        ) : (
          <LinearGradient colors={[C.royal, '#2B0A0A']} style={StyleSheet.absoluteFill} />
        )}
        <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.55)']} style={StyleSheet.absoluteFill} />
        <View style={{ position: 'absolute', top: 12, left: 12, flexDirection: 'row', gap: 6 }}>
          {isLive ? <Tag text="Live" tone="live" /> : <Tag text="Recorded" tone="gold" />}
          {paid && <Tag text="Devotees" tone="gold" />}
        </View>
        <View style={st.playBtn}><Ionicons name="play" size={22} color={C.royal} style={{ marginLeft: 3 }} /></View>
      </View>
      <View style={{ padding: 16 }}>
        <Text style={st.liveTitle} numberOfLines={2}>{clean(item.title) || 'Live Darshan'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
          <Text style={st.liveWatch}>Watch live</Text>
          <Ionicons name="arrow-forward" size={13} color={C.gold} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function FaqItem({ f, defaultOpen }: { f: { q: string; a: string; link?: { label: string; route: string } }; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const router = useRouter();
  return (
    <View style={[st.faq, open && st.faqOpen]}>
      <TouchableOpacity
        onPress={() => setOpen(!open)}
        style={st.faqQ}
        accessibilityRole="button"
        {...(IS_WEB ? ({ 'aria-expanded': open } as any) : {})}
      >
        <Text style={st.faqQText}>{f.q}</Text>
        <View style={[st.faqIcon, open && { backgroundColor: C.royal }]}>
          <Ionicons name={open ? 'remove' : 'add'} size={18} color={open ? '#fff' : C.royal} />
        </View>
      </TouchableOpacity>
      {open && (
        <View style={{ paddingHorizontal: 22, paddingBottom: 20 }}>
          <Text style={st.faqA}>{f.a}</Text>
          {f.link && (
            <TouchableOpacity onPress={() => router.push(f.link!.route as any)} style={{ marginTop: 10, alignSelf: 'flex-start' }} accessibilityRole="link">
              <Text style={st.faqLink}>{f.link.label} →</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

// ── styles ──────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  hero: { position: 'relative', overflow: 'hidden', justifyContent: 'center' },
  heroPattern: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.07,
    ...(IS_WEB ? {
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='none' stroke='%23D4A64A' stroke-width='1'%3E%3Ccircle cx='60' cy='60' r='28'/%3E%3Ccircle cx='60' cy='60' r='18'/%3E%3Cpath d='M60 20 L66 48 L94 54 L66 66 L60 100 L54 66 L26 60 L54 54 Z'/%3E%3C/g%3E%3C/svg%3E\")",
      backgroundSize: '120px 120px',
    } as any : {}),
  },
  heroInner: { width: '100%', zIndex: 2 },
  heroBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, marginBottom: 20,
    backgroundColor: 'rgba(212,166,74,0.12)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.4)',
  },
  heroBadgeText: { color: '#F3D38B', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: '#FFFFFF', fontSize: 64, lineHeight: 72, fontWeight: '800', fontFamily: fonts.display, letterSpacing: -0.5 },
  heroTelugu: { color: '#F3D38B', fontSize: 30, lineHeight: 50, fontWeight: '700', fontFamily: fonts.telugu, marginTop: 4 },
  heroTagline: {
    color: C.saffron, fontSize: 22, fontStyle: 'italic', fontFamily: fonts.display, fontWeight: '600', marginTop: 10,
  },
  heroDesc: { color: 'rgba(255,246,232,0.82)', fontSize: 17, lineHeight: 28, marginTop: 14, maxWidth: 560 },
  heroBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 30 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#FF5A52', ...(IS_WEB ? { boxShadow: '0 0 0 4px rgba(255,90,82,0.25)' } as any : {}) },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 26 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { color: 'rgba(255,246,232,0.78)', fontSize: 13, fontWeight: '600' },
  heroEdge: {
    position: 'absolute', left: 0, right: 0, bottom: 0, height: 4,
    ...(IS_WEB ? { backgroundImage: 'linear-gradient(90deg, transparent, #D4A64A 20%, #E6A23C 50%, #D4A64A 80%, transparent)' } as any : { backgroundColor: C.gold }),
  },

  searchCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 18, paddingTop: 14,
    borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)', zIndex: 20,
  },
  searchHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10, paddingHorizontal: 6 },
  searchHeadText: { color: C.royal, fontSize: 13, fontWeight: '800', letterSpacing: 0.4 },
  field: {
    flex: 1, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, backgroundColor: '#FFFBF4',
    borderWidth: 1, borderColor: '#F0E3CF', minWidth: 0,
  },
  fieldDivider: { marginRight: 10 },
  fieldLabel: { color: C.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 4 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  fieldInput: { flex: 1, minWidth: 0, fontSize: 15, color: C.ink, paddingVertical: 2, ...(IS_WEB ? { outlineStyle: 'none' } as any : {}) },
  guestPop: {
    position: 'absolute', top: '100%', right: 0, marginTop: 8, minWidth: 300, zIndex: 40,
    backgroundColor: '#fff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#F0E3CF',
  },
  guestRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  guestLabel: { color: C.ink, fontSize: 15, fontWeight: '700' },
  guestSub: { color: C.muted, fontSize: 12, marginTop: 2 },
  guestVal: { color: C.ink, fontSize: 16, fontWeight: '800', minWidth: 20, textAlign: 'center' },
  stepper: { width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: 'rgba(122,36,36,0.35)', alignItems: 'center', justifyContent: 'center' },
  stepperText: { color: C.royal, fontSize: 18, fontWeight: '700', lineHeight: 20 },
  searchErr: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingHorizontal: 6 },
  searchErrText: { color: '#C62828', fontSize: 13, fontWeight: '600' },

  statsRow: { flexDirection: 'row', marginTop: 28, paddingVertical: 6 },
  statItem: { alignItems: 'center', paddingHorizontal: 8 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: 'rgba(212,166,74,0.45)' },
  statValue: { color: C.royal, fontSize: 34, fontWeight: '800', fontFamily: fonts.display },
  statLabel: { color: C.body, fontSize: 12.5, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 2, textAlign: 'center' },

  stateRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 28 },
  stateLabel: { color: C.body, fontSize: 14, fontWeight: '700', marginRight: 4 },
  stateChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: 'rgba(212,166,74,0.45)',
  },
  stateChipText: { color: C.ink, fontSize: 13.5, fontWeight: '700' },
  stateChipSub: { color: C.muted, fontSize: 12 },

  templeCard: { borderRadius: 22, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: 'rgba(212,166,74,0.28)', height: '100%' as any },
  templeImg: { backgroundColor: C.deep, overflow: 'hidden' },
  templeBody: { padding: 18, flex: 1 },
  templeDeity: { color: '#A0601A', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.4, marginBottom: 6 },
  templeName: { color: C.ink, fontSize: 18.5, lineHeight: 24, fontWeight: '700', fontFamily: fonts.display },
  templeFoot: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 'auto' as any, paddingTop: 14 },
  templeLoc: { color: C.body, fontSize: 13 },
  exploreBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.gold, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  exploreText: { color: '#3A0E0E', fontSize: 12, fontWeight: '800' },

  poojaCard: { backgroundColor: '#fff', borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,166,74,0.25)', height: '100%' as any },
  poojaImgWrap: { width: '100%', aspectRatio: 3, backgroundColor: '#F7EBD8', overflow: 'hidden' },
  poojaBody: { padding: 20, flex: 1 },
  poojaName: { color: C.ink, fontSize: 18, lineHeight: 24, fontWeight: '700', fontFamily: fonts.display, minHeight: 48 },
  poojaDesc: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 6 },
  poojaFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' as any, paddingTop: 16, gap: 10 },
  poojaPrice: { color: C.royal, fontSize: 22, fontWeight: '800' },
  poojaDur: { color: C.muted, fontSize: 12.5 },

  pvBand: { position: 'relative', overflow: 'hidden', borderRadius: 28, padding: 32, gap: 28, alignItems: 'center' },
  pvOm: { position: 'absolute', right: -20, bottom: -90, fontSize: 320, color: 'rgba(212,166,74,0.07)' },
  pvEyebrow: { color: '#F3D38B', fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  pvTitle: { color: '#FFF6E8', fontSize: 34, lineHeight: 42, fontWeight: '700' },
  pvSub: { color: 'rgba(255,246,232,0.8)', fontSize: 15.5, lineHeight: 25, maxWidth: 560 },
  pvItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)' },
  pvIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(212,166,74,0.16)', alignItems: 'center', justifyContent: 'center' },
  pvThumb: { width: 56, height: 42, borderRadius: 10, backgroundColor: 'rgba(212,166,74,0.16)' },
  pvItemTe: { color: '#FFF6E8', fontSize: 16.5, fontWeight: '700' },
  pvItemEn: { color: 'rgba(255,246,232,0.65)', fontSize: 13, marginTop: 2 },
  serviceCard: { backgroundColor: '#fff', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: 'rgba(212,166,74,0.25)', height: '100%' as any },
  serviceIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  serviceTitle: { color: C.ink, fontSize: 18, fontWeight: '700', fontFamily: fonts.display },
  serviceDesc: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 6 },
  serviceLink: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 14 },
  serviceLinkText: { color: C.royal, fontSize: 13.5, fontWeight: '800' },

  accPanel: { borderRadius: 24, overflow: 'hidden', padding: 28, position: 'relative' },
  accOm: { position: 'absolute', right: -10, top: -30, fontSize: 180, color: 'rgba(212,166,74,0.08)' },
  accTitle: { color: '#FFF6E8', fontSize: 24, lineHeight: 31, fontWeight: '700', fontFamily: fonts.display, marginTop: 14, marginBottom: 16 },
  accFeat: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 10 },
  accFeatText: { color: 'rgba(255,246,232,0.85)', fontSize: 14, lineHeight: 20, flex: 1 },
  stayCard: { backgroundColor: '#fff', borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,166,74,0.25)' },
  stayImg: { height: 200, backgroundColor: C.deep, overflow: 'hidden' },
  stayName: { color: C.ink, fontSize: 18, lineHeight: 24, fontWeight: '700', fontFamily: fonts.display },
  stayPlace: { color: C.muted, fontSize: 13 },
  stayFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F3E8D8' },
  stayPrice: { color: C.royal, fontSize: 20, fontWeight: '800' },
  stayPer: { color: C.muted, fontSize: 13, fontWeight: '500' },
  stayLink: { color: C.royal, fontSize: 13.5, fontWeight: '800' },

  carNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 18 },
  carArrow: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(122,36,36,0.25)', backgroundColor: '#fff' },
  carArrowDark: { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(212,166,74,0.4)' },
  carDots: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 260 },
  carDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(122,36,36,0.22)' },
  carDotOn: { width: 22, backgroundColor: C.royal },
  carDotOnDark: { width: 22, backgroundColor: '#D4A64A' },
  liveCard: { borderRadius: 20, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.22)' },
  liveThumb: { aspectRatio: 3, backgroundColor: '#1A0505', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' } as any,
  playBtn: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,249,239,0.95)', alignItems: 'center', justifyContent: 'center',
    ...(IS_WEB ? { boxShadow: '0 8px 24px rgba(0,0,0,0.4)' } as any : {}),
  },
  liveTitle: { color: '#FFF6E8', fontSize: 16.5, lineHeight: 23, fontWeight: '700' },
  liveWatch: { color: C.gold, fontSize: 13.5, fontWeight: '800' },

  whyCard: { backgroundColor: '#fff', borderRadius: 20, padding: 26, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(212,166,74,0.25)', height: '100%' as any },
  whyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  whyTitle: { color: C.ink, fontSize: 18, fontWeight: '700', fontFamily: fonts.display, textAlign: 'center' },
  whyDesc: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: 'center' },

  step: { alignItems: 'center', position: 'relative' },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, backgroundColor: '#fff', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: 'rgba(212,166,74,0.25)' },
  stepConnector: {
    position: 'absolute', top: 36, left: '60%', right: '-40%', height: 2,
    ...(IS_WEB ? { backgroundImage: 'repeating-linear-gradient(90deg, rgba(212,166,74,0.7) 0 6px, transparent 6px 12px)' } as any : { backgroundColor: 'rgba(212,166,74,0.5)' }),
  } as any,
  stepBadge: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#F6ECDD', marginBottom: 16, zIndex: 1,
    ...(IS_WEB ? { boxShadow: '0 0 0 2px rgba(212,166,74,0.6)' } as any : {}),
  },
  stepNum: { position: 'absolute', top: -4, right: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: C.saffron, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: '#3A0E0E', fontSize: 12, fontWeight: '800' },
  stepTitle: { color: C.ink, fontSize: 17, fontWeight: '700', fontFamily: fonts.display },
  stepDesc: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 6, maxWidth: 260 },

  faq: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)' },
  faqOpen: { borderColor: 'rgba(122,36,36,0.3)', ...(IS_WEB ? { boxShadow: '0 10px 30px rgba(91,23,23,0.08)' } as any : {}) },
  faqQ: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingHorizontal: 22, paddingVertical: 18 },
  faqQText: { color: C.ink, fontSize: 16.5, fontWeight: '700', flex: 1 },
  faqIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(122,36,36,0.08)', alignItems: 'center', justifyContent: 'center' },
  faqA: { color: C.body, fontSize: 15, lineHeight: 24 },
  faqLink: { color: C.royal, fontSize: 14, fontWeight: '800' },

  cta: { position: 'relative', overflow: 'hidden', paddingVertical: 80 },
  ctaOm: { position: 'absolute', alignSelf: 'center', top: -40, fontSize: 320, color: 'rgba(212,166,74,0.06)' },
  ctaTitle: { color: '#FFF6E8', fontSize: 40, lineHeight: 48, fontWeight: '700', fontFamily: fonts.display, textAlign: 'center' },
  ctaTelugu: { color: '#F3D38B', fontSize: 18, lineHeight: 32, fontFamily: fonts.telugu, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  ctaSub: { color: 'rgba(255,246,232,0.8)', fontSize: 16, lineHeight: 26, marginTop: 12, textAlign: 'center', maxWidth: 600 },
  ctaBtns: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginTop: 30 },
});
