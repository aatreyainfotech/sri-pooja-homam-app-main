// Puja Vidhanam reader: one puja, section by section, in the devotee's language.
// Mantras are shown in the chosen script (converted from Telugu), with the meaning below.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../src/services/api';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { FD } from '../../src/constants/theme';
import WebFooter from '../../src/components/WebFooter';
import { C, IS_WEB, PageHero, Container, EmptyState, Btn, shadow, useBp } from '../../src/components/web/ds';
import { PUJA_LANGS, PujaLang, SCRIPT_FONT, mantraIn } from '../../src/utils/indicScript';
import { pickText, isPublished } from '../../src/utils/pujaText';
import { pujaImg } from '../../src/utils/pujaImage';
import FitPhoto from '../../src/components/FitPhoto';
import ScreenHeader from '../../src/components/ui/ScreenHeader';

const LANG_KEY = 'sph_puja_lang';
const SIZE_KEY = 'sph_puja_size';
const canSpeak = IS_WEB && typeof window !== 'undefined' && 'speechSynthesis' in window;

// Male voices that phones and browsers ship with (Windows/Edge, Apple, Google), per language.
const MALE_VOICE = /\b(male|man|mohan|madhur|hemant|ravi|prabhat|rishi|valluvar|gagan|midhun|manohar|bashkar|niranjan|aarav|kunal|arjun|vikram)\b/i;
function pickMaleVoice(langTag: string): SpeechSynthesisVoice | null {
  const all = window.speechSynthesis.getVoices();
  const base = langTag.split('-')[0].toLowerCase();
  const same = all.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  return same.find((v) => MALE_VOICE.test(v.name) && v.lang.toLowerCase().includes('in'))
    || same.find((v) => MALE_VOICE.test(v.name))
    || null;
}

export default function PujaReader() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { isDesktop, isMobile } = useBp();
  const [p, setP] = useState<any>(null);
  const [error, setError] = useState('');
  const [lang, setLang] = useState<PujaLang>('te');
  const [scale, setScale] = useState(1);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const scroller = useRef<ScrollView>(null);
  const offsets = useRef<number[]>([]);
  const rowY = useRef(0);

  useEffect(() => {
    AsyncStorage.multiGet([LANG_KEY, SIZE_KEY]).then((kv) => {
      const l = kv[0][1]; const z = Number(kv[1][1]);
      if (l && PUJA_LANGS.some((x) => x.code === l)) setLang(l as PujaLang);
      if (z >= 0.85 && z <= 1.5) setScale(z);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    setP(null); setError('');
    api.get(`/puja-library/${encodeURIComponent(String(slug))}`)
      .then(({ data }) => setP(data))
      .catch((e) => setError(e?.response?.status === 404 ? 'notfound' : 'network'));
  }, [slug]);

  useEffect(() => {
    if (!canSpeak) return;
    // voices load in the background on some browsers; ask early so the male voice is ready
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const chooseLang = (l: PujaLang) => { setLang(l); AsyncStorage.setItem(LANG_KEY, l).catch(() => {}); stopSpeech(); };
  const zoom = (d: number) => {
    const z = Math.min(1.5, Math.max(0.85, Math.round((scale + d) * 100) / 100));
    setScale(z); AsyncStorage.setItem(SIZE_KEY, String(z)).catch(() => {});
  };
  const stopSpeech = () => { if (canSpeak) window.speechSynthesis.cancel(); setSpeaking(null); };
  const speak = (id: string, text: string, l: PujaLang) => {
    if (!canSpeak) return;
    if (speaking === id) { stopSpeech(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = PUJA_LANGS.find((x) => x.code === l)?.speech || 'te-IN';
    const male = pickMaleVoice(u.lang);
    if (male) {
      u.voice = male; u.pitch = 0.9;          // a real male voice: slightly deeper, steady
    } else {
      u.pitch = 0.55;                          // only a female voice on this device: speak much deeper
    }
    u.rate = 0.8;                              // slow, chanting pace
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    setSpeaking(id);
    window.speechSynthesis.speak(u);
  };

  const goTo = (i: number) => {
    setActive(i);
    if (IS_WEB && typeof document !== 'undefined') {
      document.getElementById(`pv-sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const y = offsets.current[i];
    if (y !== undefined) scroller.current?.scrollTo({ y: Math.max(0, 20 + rowY.current + y - 12), animated: true });
  };

  const fallbackNote = useMemo(() => {
    if (!p || lang === 'te' || isPublished(p.languages, lang)) return '';
    const name = PUJA_LANGS.find((x) => x.code === lang)?.label;
    const used = isPublished(p.languages, 'en') ? 'English' : 'Telugu';
    return `Mantras are shown in ${name} script. The ${name} translation of the instructions is being reviewed, so they are shown in ${used} for now.`;
  }, [p, lang]);

  const fs = (n: number) => Math.round(n * scale);

  if (error) {
    return (
      <Shell title="Puja Vidhanam" onBack={() => safeBack('/puja-vidhanam')}>
        <Container style={{ paddingVertical: 48 }}>
          <EmptyState
            icon={error === 'notfound' ? 'book-outline' : 'cloud-offline-outline'}
            title={error === 'notfound' ? 'This puja is not available' : 'Could not load this puja'}
            sub={error === 'notfound' ? 'It may have been moved or unpublished.' : 'Please check your connection and try again.'}
            action={{ label: 'Open the library', onPress: () => router.replace('/puja-vidhanam' as any) }}
          />
        </Container>
      </Shell>
    );
  }
  if (!p) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.ivory }}><ActivityIndicator color={C.royal} /></View>;
  }

  const title = pickText(p.title, lang, p.languages);
  const sub = pickText(p.subtitle, lang, p.languages);
  const deity = pickText(p.deity, lang, p.languages);
  let stepNo = 0;

  const toc = (
    <View style={[st.toc, isDesktop ? st.tocSide : st.tocTop]}>
      {isDesktop && <Text style={st.tocHead}>Contents</Text>}
      <ScrollView horizontal={!isDesktop} showsHorizontalScrollIndicator={false} contentContainerStyle={!isDesktop ? { gap: 8, paddingVertical: 2 } : undefined}>
        {p.sections.map((s: any, i: number) => {
          const t = pickText(s.title, lang, p.languages);
          const on = active === i;
          return (
            <TouchableOpacity key={s.id} onPress={() => goTo(i)} style={[isDesktop ? st.tocItem : st.tocChip, on && (isDesktop ? st.tocItemOn : st.tocChipOn)]} accessibilityRole="link">
              <Text style={[st.tocNum, on && { color: isDesktop ? C.royal : '#F3D38B' }]}>{String(i + 1).padStart(2, '0')}</Text>
              <Text style={[st.tocText, { fontFamily: SCRIPT_FONT[t.lang] }, on && { color: isDesktop ? C.ink : '#fff', fontWeight: '700' }]} numberOfLines={isDesktop ? 2 : 1}>{t.text}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const controls = (
    <View style={st.controls}>
      <View style={st.langRow}>
        {PUJA_LANGS.map((l) => (
          <TouchableOpacity key={l.code} onPress={() => chooseLang(l.code)} style={[st.lang, lang === l.code && st.langOn]} accessibilityRole="button" accessibilityState={{ selected: lang === l.code }}>
            <Text style={[st.langText, { fontFamily: SCRIPT_FONT[l.code] }, lang === l.code && { color: '#fff' }]}>{l.native}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={st.sizeRow}>
        <TouchableOpacity onPress={() => zoom(-0.1)} style={st.sizeBtn} accessibilityLabel="Smaller text"><Text style={st.sizeText}>A−</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => zoom(0.1)} style={st.sizeBtn} accessibilityLabel="Larger text"><Text style={[st.sizeText, { fontSize: 17 }]}>A+</Text></TouchableOpacity>
      </View>
    </View>
  );

  const content = (
    <View style={{ flex: 1, minWidth: 0, gap: 22 }}>
      {!!p.cover_image && (
        <View style={[st.coverWrap, shadow(1)]}>
          <FitPhoto uri={pujaImg(p.cover_image)} label={title.text} autoRatio />
        </View>
      )}
      {!!fallbackNote && (
        <View style={st.note}><Ionicons name="information-circle-outline" size={18} color="#8A6420" /><Text style={st.noteText}>{fallbackNote}</Text></View>
      )}
      {p.sections.map((s: any, si: number) => {
        const t = pickText(s.title, lang, p.languages);
        return (
          <View key={s.id} nativeID={`pv-sec-${si}`} onLayout={(e) => { offsets.current[si] = e.nativeEvent.layout.y; }} style={[st.section, shadow(1), IS_WEB ? ({ scrollMarginTop: 16 } as any) : null]}>
            <View style={st.secHead}>
              <View style={st.secNum}><Text style={st.secNumText}>{si + 1}</Text></View>
              <Text style={[st.secTitle, { fontFamily: t.lang === 'en' ? (FD.fontFamily as any) : SCRIPT_FONT[t.lang], fontSize: fs(22), lineHeight: fs(32) }]}>{t.text}</Text>
            </View>
            <View style={{ gap: 18 }}>
              {s.steps.map((step: any) => {
                stepNo += 1;
                const id = step.id;
                const txt = pickText(step.text, lang, p.languages);
                const meaning = pickText(step.meaning, lang, p.languages);
                const mantra = step.kind === 'mantra' ? mantraIn(step.mantra, lang) : '';
                const sayText = [mantra || '', step.kind !== 'mantra' ? txt.text : ''].filter(Boolean).join('. ');
                const sayLang: PujaLang = mantra ? (lang === 'en' ? 'hi' : lang) : txt.lang;
                return (
                  <View key={id} style={st.step}>
                    <View style={st.stepTop}>
                      <Text style={st.stepNo}>STEP {stepNo}</Text>
                      {canSpeak && !!sayText && (
                        <TouchableOpacity onPress={() => speak(id, mantra ? teOrScript(step, lang) : sayText, sayLang)} style={[st.speak, speaking === id && st.speakOn]} accessibilityLabel={speaking === id ? 'Stop reading' : 'Read aloud'}>
                          <Ionicons name={speaking === id ? 'stop' : 'volume-high-outline'} size={14} color={speaking === id ? '#fff' : C.royal} />
                          <Text style={[st.speakText, speaking === id && { color: '#fff' }]}>{speaking === id ? 'Stop' : 'Listen'}</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    {!!txt.text && step.kind !== 'items' && (
                      <Text style={[st.instr, { fontFamily: SCRIPT_FONT[txt.lang], fontSize: fs(16.5), lineHeight: fs(28) }]}>{txt.text}</Text>
                    )}
                    {step.kind === 'items' && !!txt.text && (
                      <View style={st.items}>
                        {txt.text.split(/\n+/).filter(Boolean).map((line: string, li: number) => (
                          <View key={li} style={[st.itemRow, isMobile ? { width: '100%' } : { width: '48%' }]}>
                            <View style={st.itemDot} />
                            <Text style={[st.itemText, { fontFamily: SCRIPT_FONT[txt.lang], fontSize: fs(15.5), lineHeight: fs(24) }]}>{line.trim()}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {!!step.image && (
                      <FitPhoto uri={pujaImg(step.image)} label={txt.text || title.text} style={st.stepPhoto} autoRatio minRatio={0.75} fallbackRatio={4 / 3} />
                    )}
                    {!!mantra && (
                      <View style={st.mantra}>
                        <Text style={[st.mantraText, { fontFamily: SCRIPT_FONT[lang], fontSize: fs(lang === 'en' ? 17 : 19), lineHeight: fs(lang === 'en' ? 30 : 34) }]}>{mantra}</Text>
                      </View>
                    )}
                    {!!meaning.text && (
                      <View style={st.meaning}>
                        <Text style={st.meaningLabel}>{lang === 'te' ? 'అర్థం' : 'Meaning'}</Text>
                        <Text style={[st.meaningText, { fontFamily: SCRIPT_FONT[meaning.lang], fontSize: fs(15), lineHeight: fs(25) }]}>{meaning.text}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}

      {!!p.pooja_id && (
        <View style={[st.book, shadow(2)]}>
          <View style={{ flex: 1, minWidth: 220 }}>
            <Text style={[st.bookTitle, FD]}>Have this pooja performed for you</Text>
            <Text style={st.bookSub}>A verified pujari performs it with your name and gotra in the sankalpam.</Text>
          </View>
          <Btn label="Book this pooja" iconRight="arrow-forward" variant="gold" onPress={() => router.push(`/book-pooja/${p.pooja_id}` as any)} />
        </View>
      )}
      <TouchableOpacity onPress={() => router.push('/puja-vidhanam' as any)} style={st.backLib} accessibilityRole="link">
        <Ionicons name="library-outline" size={16} color={C.royal} />
        <Text style={st.backLibText}>All pujas in the library</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.ivory }}>
      {!IS_WEB && <SafeAreaView edges={['top']} style={{ backgroundColor: C.ivory }}><ScreenHeader title={title.text} onBack={() => safeBack('/puja-vidhanam')} /></SafeAreaView>}
      <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        {IS_WEB && (
          <PageHero
            eyebrow="Puja Vidhanam"
            title={title.text}
            sub={sub.text}
            onBack={() => safeBack('/puja-vidhanam')}
            backLabel="Puja Vidhanam"
          >
            <View style={st.heroMeta}>
              {!!deity.text && <Text style={[st.heroMetaText, { fontFamily: SCRIPT_FONT[deity.lang] }]}>{deity.text}</Text>}
              <Text style={st.heroMetaText}>{p.sections_count} parts · {p.steps_count} steps{p.duration ? ` · ${p.duration}` : ''}</Text>
            </View>
          </PageHero>
        )}
        <Container style={{ paddingVertical: isMobile ? 20 : 32 }}>
          {controls}
          {!isDesktop && toc}
          <View onLayout={(e) => { rowY.current = e.nativeEvent.layout.y; }} style={{ flexDirection: isDesktop ? 'row' : 'column', gap: 28, alignItems: isDesktop ? 'flex-start' : 'stretch', marginTop: 18 }}>
            {isDesktop && <View style={IS_WEB ? ({ position: 'sticky', top: 16 } as any) : undefined}>{toc}</View>}
            {content}
          </View>
        </Container>
        {IS_WEB && <WebFooter />}
      </ScrollView>
    </View>
  );
}

// Read-aloud for mantras: speak the script the voice understands best.
function teOrScript(step: any, lang: PujaLang) {
  return mantraIn(step.mantra, lang === 'en' ? 'hi' : lang);
}

function Shell({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  if (IS_WEB) {
    return (
      <View style={{ flex: 1, backgroundColor: C.ivory, ...(Platform.OS === 'web' ? { overflowY: 'auto' } as any : {}) }}>
        <PageHero compact title={title} onBack={onBack} backLabel="Puja Vidhanam" />
        {children}
        <WebFooter />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.ivory }} edges={['top']}>
      <ScreenHeader title={title} onBack={onBack} />
      {children}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  heroMetaText: { color: '#F3D38B', fontSize: 13.5, fontWeight: '700', backgroundColor: 'rgba(212,166,74,0.12)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.4)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, flexShrink: 1 },
  lang: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1.5, borderColor: 'rgba(122,36,36,0.2)', backgroundColor: '#fff' },
  langOn: { backgroundColor: C.royal, borderColor: C.royal },
  langText: { color: C.ink, fontSize: 14, fontWeight: '600' },
  sizeRow: { flexDirection: 'row', gap: 8 },
  sizeBtn: { width: 44, height: 38, borderRadius: 10, borderWidth: 1.5, borderColor: 'rgba(122,36,36,0.2)', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  sizeText: { color: C.royal, fontWeight: '800', fontSize: 14 },
  toc: {},
  tocSide: { width: 270, backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)' },
  tocTop: { marginTop: 14 },
  tocHead: { color: C.muted, fontSize: 12, fontWeight: '800', letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 8, paddingHorizontal: 8 },
  tocItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 10 },
  tocItemOn: { backgroundColor: 'rgba(212,166,74,0.14)' },
  tocChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: 'rgba(212,166,74,0.45)' },
  tocChipOn: { backgroundColor: C.deep, borderColor: C.deep },
  tocNum: { color: C.muted, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'], marginTop: 2 },
  tocText: { color: C.body, fontSize: 14.5, flexShrink: 1 },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: 'rgba(230,162,60,0.12)', borderWidth: 1, borderColor: 'rgba(230,162,60,0.45)', borderRadius: 14, padding: 14 },
  noteText: { color: '#6B4A12', fontSize: 14, lineHeight: 21, flex: 1 },
  section: { backgroundColor: '#fff', borderRadius: 22, padding: 22, borderWidth: 1, borderColor: 'rgba(212,166,74,0.28)' },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#F3E8D8' },
  secNum: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' },
  secNumText: { color: '#F3D38B', fontWeight: '800', fontSize: 14 },
  secTitle: { color: C.ink, fontWeight: '700', flex: 1 },
  step: { gap: 10 },
  stepTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepNo: { color: '#A0601A', fontSize: 11.5, fontWeight: '800', letterSpacing: 1.6 },
  speak: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(122,36,36,0.25)' },
  speakOn: { backgroundColor: C.royal, borderColor: C.royal },
  speakText: { color: C.royal, fontSize: 12.5, fontWeight: '700' },
  instr: { color: '#4A2C2A' },
  items: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#FFF9EF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: '#F1E3CE' },
  itemDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.gold, marginTop: 8 },
  itemText: { color: C.ink, flex: 1 },
  mantra: { backgroundColor: '#FFFBF3', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,166,74,0.55)', borderLeftWidth: 4, borderLeftColor: C.gold, paddingHorizontal: 18, paddingVertical: 14 },
  mantraText: { color: '#2B1414', fontWeight: '600' },
  meaning: { gap: 2 },
  coverWrap: { width: '100%', borderRadius: 18, overflow: 'hidden', backgroundColor: '#EFE3D3' },
  stepPhoto: { maxWidth: 560, borderRadius: 14, overflow: 'hidden', backgroundColor: '#F6EEE3', borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)' },
  meaningLabel: { color: C.royal, fontSize: 11.5, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  meaningText: { color: C.body },
  book: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, backgroundColor: '#5B1717', borderRadius: 20, padding: 22 },
  bookTitle: { color: '#FFF6E8', fontSize: 20, fontWeight: '700' },
  bookSub: { color: 'rgba(255,246,232,0.78)', fontSize: 14, lineHeight: 21, marginTop: 4 },
  backLib: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', paddingVertical: 8 },
  backLibText: { color: C.royal, fontWeight: '800', fontSize: 14 },
});
