// Puja Vidhanam library: every published puja, grouped by category, with search.
import { useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../../src/services/api';
import { FD, FT } from '../../src/constants/theme';
import WebFooter from '../../src/components/WebFooter';
import {
  C, IS_WEB, PageHero, Container, EmptyState, Skeleton, Tag, shadow, useBp, webClass, colWidth,
} from '../../src/components/web/ds';
import { PUJA_LANGS, PujaLang, SCRIPT_FONT } from '../../src/utils/indicScript';
import { pickText } from '../../src/utils/pujaText';
import { pujaImg } from '../../src/utils/pujaImage';
import FitPhoto from '../../src/components/FitPhoto';
import ScreenHeader from '../../src/components/ui/ScreenHeader';

const LANG_KEY = 'sph_puja_lang';

export default function PujaLibrary() {
  const router = useRouter();
  const { W, isMobile, isDesktop, gutter } = useBp();
  const [data, setData] = useState<{ categories: any[]; items: any[] } | null>(null);
  const [error, setError] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [q, setQ] = useState('');
  const [lang, setLang] = useState<PujaLang>('te');

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((v) => { if (v && PUJA_LANGS.some((l) => l.code === v)) setLang(v as PujaLang); }).catch(() => {});
    api.get('/puja-library')
      .then(({ data }) => setData({ categories: data?.categories || [], items: data?.items || [] }))
      .catch(() => setError('Could not load the library. Please check your connection and try again.'));
  }, []);

  const chooseLang = (l: PujaLang) => { setLang(l); AsyncStorage.setItem(LANG_KEY, l).catch(() => {}); };

  const usedCats = useMemo(() => {
    if (!data) return [];
    const used = new Set(data.items.map((i) => i.category_id));
    return data.categories.filter((c) => used.has(c.id));
  }, [data]);

  const items = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return data.items.filter((i) => {
      if (cat !== 'all' && i.category_id !== cat) return false;
      if (!needle) return true;
      const hay = [...Object.values(i.title || {}), ...Object.values(i.deity || {}), ...Object.values(i.subtitle || {})].join(' ').toLowerCase();
      return hay.includes(needle);
    });
  }, [data, cat, q]);

  const innerW = Math.min(W, 1240 + gutter * 2) - gutter * 2;
  const cols = isDesktop ? 3 : isMobile ? 1 : 2;
  const cardW = colWidth(innerW, cols, 20);

  const body = (
    <>
      {/* Language + category + search */}
      <Container style={{ paddingTop: 28 }}>
        <View style={st.toolbar}>
          <Text style={st.toolLabel}>Read in</Text>
          <View style={st.chips}>
            {PUJA_LANGS.map((l) => (
              <TouchableOpacity
                key={l.code}
                onPress={() => chooseLang(l.code)}
                style={[st.chip, lang === l.code && st.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: lang === l.code }}
              >
                <Text style={[st.chipText, { fontFamily: SCRIPT_FONT[l.code] }, lang === l.code && st.chipTextOn]}>{l.native}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={[st.filterRow, isMobile && { flexDirection: 'column', alignItems: 'stretch' }]}>
          <View style={st.chips}>
            {[{ id: 'all', name: { te: 'అన్నీ', en: 'All' } }, ...usedCats].map((c) => {
              const on = cat === c.id;
              const label = c.id === 'all' ? (lang === 'te' ? 'అన్నీ' : 'All') : pickText(c.name, lang, { [lang]: 'published' } as any).text;
              return (
                <TouchableOpacity key={c.id} onPress={() => setCat(c.id)} style={[st.catChip, on && st.catChipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                  <Text style={[st.catText, on && { color: '#fff' }, { fontFamily: SCRIPT_FONT[lang] }]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={[st.search, isMobile && { width: '100%' }]}>
            <Ionicons name="search" size={17} color={C.royal} />
            <TextInput
              value={q} onChangeText={setQ} placeholder="Search a puja, vratam or deity" placeholderTextColor="#9A8A80"
              style={st.searchInput} accessibilityLabel="Search pujas"
            />
          </View>
        </View>
      </Container>

      <Container style={{ paddingVertical: 28 }}>
        {error ? (
          <EmptyState icon="cloud-offline-outline" title="Library not available" sub={error} />
        ) : !data ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
            {[0, 1, 2].map((i) => <Skeleton key={i} style={{ width: cardW, height: 300 }} />)}
          </View>
        ) : items.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title={data.items.length === 0 ? 'Pujas are being added' : 'No puja matches your search'}
            sub={data.items.length === 0 ? 'The first step-by-step pujas will appear here shortly.' : 'Try another word or choose All.'}
            action={data.items.length === 0 ? undefined : { label: 'Show all', onPress: () => { setQ(''); setCat('all'); } }}
          />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
            {items.map((it) => {
              const title = pickText(it.title, lang, it.languages);
              const sub = pickText(it.subtitle, lang, it.languages);
              const deity = pickText(it.deity, lang, it.languages);
              const catName = data.categories.find((c) => c.id === it.category_id);
              return (
                <TouchableOpacity
                  key={it.id}
                  onPress={() => router.push(`/puja-vidhanam/${it.slug}` as any)}
                  activeOpacity={0.92}
                  style={[st.card, shadow(1), { width: cardW }]}
                  {...webClass('sph-lift')}
                  accessibilityRole="link"
                >
                  {it.cover_image ? (
                    // the frame takes the photo's own shape, so the photo fills it fully
                    <FitPhoto uri={pujaImg(it.cover_image)} label={title.text} autoRatio />
                  ) : (
                    <View style={st.cover}>
                      <LinearGradient colors={['#5B1717', '#7A2424', '#A0601A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, st.coverArt]}>
                        <Text style={st.coverOm}>ॐ</Text>
                        <Text style={[st.coverTe, FT]} numberOfLines={2}>{it.title?.te || ''}</Text>
                      </LinearGradient>
                      {catName && <View style={{ position: 'absolute', top: 12, left: 12 }}><Tag text={pickText(catName.name, lang, { [lang]: 'published' } as any).text} /></View>}
                    </View>
                  )}
                  <View style={{ padding: 18, gap: 6, flex: 1 }}>
                    <Text style={[st.cardTitle, FD, { fontFamily: title.lang === 'en' ? (FD.fontFamily as any) : SCRIPT_FONT[title.lang] }]} numberOfLines={2}>{title.text}</Text>
                    {!!sub.text && <Text style={[st.cardSub, { fontFamily: SCRIPT_FONT[sub.lang] }]} numberOfLines={2}>{sub.text}</Text>}
                    <View style={st.meta}>
                      {!!deity.text && <View style={st.metaItem}><Ionicons name="flower-outline" size={13} color={C.royal} /><Text style={[st.metaText, { fontFamily: SCRIPT_FONT[deity.lang] }]} numberOfLines={1}>{deity.text}</Text></View>}
                      <View style={st.metaItem}><Ionicons name="list-outline" size={13} color={C.royal} /><Text style={st.metaText}>{it.sections} parts · {it.steps} steps</Text></View>
                      {!!it.duration && <View style={st.metaItem}><Ionicons name="time-outline" size={13} color={C.royal} /><Text style={st.metaText}>{it.duration}</Text></View>}
                    </View>
                    <View style={st.cardFoot}>
                      <Text style={st.read}>Read step by step</Text>
                      <Ionicons name="arrow-forward" size={15} color={C.royal} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Container>
    </>
  );

  if (IS_WEB) {
    return (
      <View style={{ flex: 1, backgroundColor: C.ivory, ...(Platform.OS === 'web' ? { overflowY: 'auto' } as any : {}) }}>
        <PageHero
          eyebrow="Step-by-step pujas · 8 languages"
          title="Puja Vidhanam"
          sub="Step-by-step puja procedures for festivals, vratas and nomulu, with mantras in your own script."
          onBack={() => router.back()}
          backLabel="Home"
        />
        {body}
        <WebFooter />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.ivory }} edges={['top']}>
      <ScreenHeader title="Puja Vidhanam" onBack={() => router.back()} />
      <ScrollView>{body}</ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 16 },
  toolLabel: { color: C.body, fontSize: 13, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase', marginRight: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, flexShrink: 1 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1.5, borderColor: 'rgba(122,36,36,0.2)', backgroundColor: '#fff' },
  chipOn: { backgroundColor: C.royal, borderColor: C.royal },
  chipText: { color: C.ink, fontSize: 14, fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' },
  catChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: 'rgba(212,166,74,0.5)' },
  catChipOn: { backgroundColor: C.deep, borderColor: C.deep },
  catText: { color: C.ink, fontSize: 14, fontWeight: '700' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,166,74,0.5)', paddingHorizontal: 16, paddingVertical: 10, width: 320, maxWidth: '100%' },
  searchInput: { flex: 1, fontSize: 14.5, color: C.ink, ...(IS_WEB ? { outlineStyle: 'none' } as any : {}) },
  card: { backgroundColor: '#fff', borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)' },
  cover: { width: '100%', aspectRatio: 3, backgroundColor: C.deep, overflow: 'hidden' },
  coverArt: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  coverOm: { position: 'absolute', right: 10, top: -24, fontSize: 150, color: 'rgba(212,166,74,0.14)' },
  coverTe: { color: '#F3D38B', fontSize: 22, lineHeight: 36, fontWeight: '700', textAlign: 'center' },
  cardTitle: { color: C.ink, fontSize: 19, lineHeight: 26, fontWeight: '700' },
  cardSub: { color: C.body, fontSize: 14, lineHeight: 21 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%' },
  metaText: { color: C.muted, fontSize: 12.5, fontWeight: '600' },
  cardFoot: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 'auto' as any, paddingTop: 12 },
  read: { color: C.royal, fontSize: 14, fontWeight: '800' },
});
