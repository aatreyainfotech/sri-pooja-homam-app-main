import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform,
  useWindowDimensions, TextInput,
} from 'react-native';
import { FD } from '../src/constants/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../src/services/api';
import WebFooter from '../src/components/WebFooter';
import { PageHero, Container, SectionTitle, Eyebrow, Btn, EmptyState, shadow, webClass, C } from '../src/components/web/ds';

const GOLD = '#D4A64A';
const SAFFRON = '#7A2424';
const IS_WEB = Platform.OS === 'web';

const STATES = [
  {
    id: 'andhra-pradesh', name: 'Andhra Pradesh', color: '#7A2424',
    temples: ['Tirupati Balaji', 'Srisailam Mallikarjuna', 'Kanaka Durga – Vijayawada', 'Simhachalam Temple', 'Annavaram Satyanarayana'],
    highlights: 'Home to the richest temple in the world – Tirumala Tirupati Devasthanams.',
  },
  {
    id: 'telangana', name: 'Telangana', color: '#D4A64A',
    temples: ['Yadagirigutta Narasimha', 'Bhadrachalam Sita Ramachandra', 'Dharmapuri Narasimha', 'Keesaragutta Ramalingeswara', 'Vemulawada Rajarajeshwara'],
    highlights: 'Rich in Shaivite and Vaishnavite traditions with ancient rock-cut temples.',
  },
  {
    id: 'tamil-nadu', name: 'Tamil Nadu', color: '#B88A35',
    temples: ['Meenakshi Amman – Madurai', 'Ramanathaswamy – Rameswaram', 'Brihadeeswarar – Thanjavur', 'Nataraja – Chidambaram', 'Murugan – Palani'],
    highlights: 'Land of Dravidian architecture with towering gopurams and ancient Divya Desams.',
  },
  {
    id: 'karnataka', name: 'Karnataka', color: '#7A2424',
    temples: ['Udupi Sri Krishna', 'Kukke Subramanya', 'Chamundeshwari – Mysore', 'Murdeshwar Shiva', 'Dharmasthala Manjunatha'],
    highlights: 'Karnataka blends coastal temples with Deccan plateau shrines.',
  },
  {
    id: 'kerala', name: 'Kerala', color: '#8E2B2B',
    temples: ['Guruvayur Krishna', 'Sabarimala Ayyappa', 'Padmanabhaswamy – Thiruvananthapuram', 'Ettumanoor Mahadeva', 'Kodungallur Bhagavathy'],
    highlights: 'God\'s Own Country — serene temples set amid lush green backwaters.',
  },
  {
    id: 'maharashtra', name: 'Maharashtra', color: '#D4A64A',
    temples: ['Shirdi Sai Baba', 'Trimbakeshwar Jyotirlinga', 'Pandharpur Vitthal', 'Kolhapur Mahalaxmi', 'Ashtavinayak Circuit'],
    highlights: 'Maharashtra holds 3 of the 12 Jyotirlingas and the beloved Shirdi Sai Baba.',
  },
  {
    id: 'gujarat', name: 'Gujarat', color: '#7A2424',
    temples: ['Somnath Jyotirlinga', 'Dwarkadhish – Dwarka', 'Ambaji Devi', 'Akshardham – Gandhinagar', 'Bahucharaji Mata'],
    highlights: 'Gujarat has 2 of the 12 Jyotirlingas and the sacred Char Dham city of Dwarka.',
  },
  {
    id: 'uttarakhand', name: 'Uttarakhand', color: '#B88A35',
    temples: ['Badrinath', 'Kedarnath', 'Gangotri', 'Yamunotri', 'Haridwar & Rishikesh'],
    highlights: 'Dev Bhoomi — the sacred land of gods, home to Char Dham yatra.',
  },
  {
    id: 'uttar-pradesh', name: 'Uttar Pradesh', color: '#7A2424',
    temples: ['Kashi Vishwanath – Varanasi', 'Krishna Janmabhoomi – Mathura', 'Ram Janmabhoomi – Ayodhya', 'Vindhyavasini Devi', 'Chitrakoot Dham'],
    highlights: 'UP is the spiritual heartland — Varanasi, Mathura, Ayodhya: all are here.',
  },
];

/** CMS may store a state's temples as a list or as text; always return a clean list. */
function templeList(st: any): string[] {
  const t = st?.temples;
  if (Array.isArray(t)) return t.map(String).filter(Boolean);
  if (typeof t === 'string' && t.trim()) {
    const m = t.match(/'([^']+)'|"([^"]+)"/g);
    if (m) return m.map((x) => x.slice(1, -1)).filter(Boolean);
    return t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
  }
  return [];
}

export default function DestinationsPage() {
  const router = useRouter();
  const { state } = useLocalSearchParams<{ state?: string }>();
  const { width: W } = useWindowDimensions();
  const [search, setSearch] = useState('');
  const [states, setStates] = useState(STATES);
  const innerW = Math.min(W, 1280);

  // Load states from platform settings (cache → backend)
  useEffect(() => {
    (async () => {
      try {
        const cached = await AsyncStorage.getItem('sph_platform_settings');
        if (cached) {
          const p = JSON.parse(cached);
          if (Array.isArray(p.states) && p.states.length > 0) setStates(p.states);
        }
      } catch {}
      try {
        const { data } = await api.get('/platform-settings');
        if (Array.isArray(data?.states) && data.states.length > 0) {
          setStates(data.states);
          const cached = await AsyncStorage.getItem('sph_platform_settings').catch(() => null);
          const prev = cached ? JSON.parse(cached) : {};
          await AsyncStorage.setItem('sph_platform_settings', JSON.stringify({ ...prev, states: data.states }));
        }
      } catch {}
    })();
  }, []);

  const filtered = states.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase())
  );

  const selected = state ? states.find(s => s.id === state) : null;

  if (IS_WEB) {
    const isMobile = W < 640;
    const cols = W >= 1100 ? 3 : W >= 700 ? 2 : 1;
    const gutter = isMobile ? 16 : 32;
    const cardW = Math.floor((Math.min(W, 1240 + gutter * 2) - gutter * 2 - 20 * (cols - 1)) / cols);
    return (
      <View style={{ flex: 1, backgroundColor: C.ivory, ...(Platform.OS === 'web' ? { overflowY: 'auto' } as any : {}) }}>
        <PageHero
          eyebrow="Sacred destinations"
          title={selected ? selected.name : 'Sacred Destinations'}
          sub={selected ? selected.highlights : `Explore holy temples across ${states.length} Indian states and plan your pilgrimage.`}
          onBack={() => (selected ? router.push('/destinations' as any) : router.back())}
          backLabel={selected ? 'All destinations' : 'Home'}
        >
          <View style={s.searchBar}>
            <Ionicons name="search" size={18} color={SAFFRON} />
            <TextInput
              style={s.searchInput}
              placeholder="Search a state…"
              placeholderTextColor="#9A8A80"
              value={search}
              onChangeText={setSearch}
              accessibilityLabel="Search states"
            />
            {!!search && (
              <TouchableOpacity onPress={() => setSearch('')} accessibilityLabel="Clear search">
                <Ionicons name="close-circle" size={18} color="#9A8A80" />
              </TouchableOpacity>
            )}
          </View>
        </PageHero>

        {/* Selected state: famous temples + actions */}
        {selected && (
          <Container style={{ paddingTop: 32 }}>
            <View style={[s.selCard, shadow(2), { flexDirection: isMobile ? 'column' : 'row' }]}>
              <View style={{ flex: 1 }}>
                <Eyebrow text="Famous temples" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  {templeList(selected).map((t) => (
                    <TouchableOpacity key={t} onPress={() => router.push('/(tabs)/temples' as any)} style={s.templeChip}>
                      <Ionicons name="business-outline" size={14} color={SAFFRON} />
                      <Text style={s.templeChipText}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={{ gap: 12, minWidth: 240, justifyContent: 'center' }}>
                <Btn label="Book a pooja" icon="flower-outline" variant="maroon" onPress={() => router.push('/(tabs)/temples' as any)} />
                <Btn label="Find stays here" icon="bed-outline" variant="outline" onPress={() => router.push(`/accommodation?dest=${encodeURIComponent(selected.name)}` as any)} />
              </View>
            </View>
          </Container>
        )}

        <Container style={{ paddingVertical: isMobile ? 32 : 56 }}>
          <SectionTitle
            eyebrow={selected ? 'Keep exploring' : 'Choose a state'}
            title={selected ? 'Other Destinations' : 'Explore All States'}
            sub="Tap a state to see its famous temples, poojas and stays."
          />
          {filtered.length === 0 ? (
            <EmptyState icon="search-outline" title="No state matches your search" sub="Try another name, or clear the search." action={{ label: 'Clear search', onPress: () => setSearch('') }} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
              {filtered.map((dest, i) => {
                const list = templeList(dest);
                const active = dest.id === state;
                return (
                  <TouchableOpacity
                    key={dest.id}
                    onPress={() => router.push(`/destinations?state=${dest.id}` as any)}
                    activeOpacity={0.9}
                    style={[s.stateCard, shadow(1), { width: cardW }, active && s.stateCardActive]}
                    {...webClass('sph-lift')}
                    accessibilityRole="link"
                  >
                    <View style={s.stateTop}>
                      <View style={s.stateNum}><Text style={s.stateNumText}>{String(i + 1).padStart(2, '0')}</Text></View>
                      <Text style={[s.stateName, FD]} numberOfLines={1}>{dest.name}</Text>
                    </View>
                    {!!dest.highlights && <Text style={s.stateDesc} numberOfLines={2}>{dest.highlights}</Text>}
                    {list.length > 0 && (
                      <View style={s.stateTemples}>
                        {list.slice(0, 3).map((t) => (
                          <View key={t} style={s.miniChip}><Text style={s.miniChipText} numberOfLines={1}>{t}</Text></View>
                        ))}
                      </View>
                    )}
                    <View style={s.stateFoot}>
                      <Text style={s.stateCount}>{list.length > 0 ? `${list.length} famous temple${list.length > 1 ? 's' : ''}` : 'Explore temples'}</Text>
                      <View style={s.stateArrow}><Ionicons name="arrow-forward" size={14} color="#fff" /></View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </Container>
        <WebFooter />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
      <LinearGradient colors={['#240808', '#5B1717', '#7A2424']} style={{ paddingBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </TouchableOpacity>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', flex: 1 }}>Destinations</Text>
        </View>
      </LinearGradient>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {states.map((dest) => (
          <TouchableOpacity
            key={dest.id}
            onPress={() => router.push('/(tabs)/temples' as any)}
            style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderLeftWidth: 4, borderLeftColor: dest.color, borderWidth: 1, borderColor: 'rgba(139,21,21,0.1)' }}
          >
            <Text style={{ color: '#1A0505', fontSize: 16, fontWeight: '800', marginBottom: 4 }}>{dest.name}</Text>
            <Text style={{ color: '#666666', fontSize: 12 }} numberOfLines={1}>{dest.highlights}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  hero: { paddingVertical: 56, paddingHorizontal: 24, overflow: 'hidden' },
  heroOm: { position: 'absolute', right: -10, top: -10, fontSize: 220, color: 'rgba(0,0,0,0.1)', fontWeight: '400' } as any,
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20, alignSelf: 'flex-start' },
  backText: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  heroTitle: { color: '#fff', fontSize: 44, fontWeight: '700', lineHeight: 52 },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 16, marginTop: 8, marginBottom: 28 },
  selCard: { backgroundColor: '#fff', borderRadius: 22, padding: 26, gap: 24, borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)' },
  templeChip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: '#FFF9EF', borderWidth: 1, borderColor: 'rgba(212,166,74,0.45)' },
  templeChipText: { color: '#2B1414', fontSize: 14, fontWeight: '600' },
  stateCard: { backgroundColor: '#fff', borderRadius: 20, padding: 22, borderWidth: 1, borderColor: 'rgba(212,166,74,0.28)' },
  stateCardActive: { borderColor: '#7A2424', borderWidth: 2 },
  stateTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  stateNum: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#5B1717', alignItems: 'center', justifyContent: 'center' },
  stateNumText: { color: '#F3D38B', fontSize: 13, fontWeight: '800', letterSpacing: 0.5 },
  stateName: { color: '#2B1414', fontSize: 21, fontWeight: '700', flex: 1 },
  stateDesc: { color: '#5A4740', fontSize: 14, lineHeight: 21, minHeight: 42 },
  stateTemples: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 },
  miniChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(212,166,74,0.14)', maxWidth: '100%' },
  miniChipText: { color: '#7A5A1A', fontSize: 11.5, fontWeight: '700' },
  stateFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F3E8D8' },
  stateCount: { color: '#7A2424', fontSize: 13, fontWeight: '800' },
  stateArrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#7A2424', alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22,
    backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 13,
    maxWidth: 520,
    ...(Platform.OS === 'web' ? { boxShadow: '0 4px 24px rgba(0,0,0,0.2)' } as any : {}),
  },
  searchInput: { flex: 1, fontSize: 15, color: '#1A0505', ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) } as any,
});
