// Super Admin: add and edit Puja Vidhanam (step-by-step puja procedures).
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Platform, ActivityIndicator, Image, Switch,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, apiError } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { theme } from '../../src/constants/theme';
import ScreenHeader from '../../src/components/ui/ScreenHeader';
import { PUJA_LANGS, PujaLang, SCRIPT_FONT, mantraIn, teluguTo } from '../../src/utils/indicScript';
import { pickAndUploadPujaImage, pujaImg } from '../../src/utils/pujaImage';

type LMap = Partial<Record<PujaLang, string>>;
type Step = { kind: 'instruction' | 'mantra' | 'items'; text: LMap; mantra: LMap; meaning: LMap; image?: string };
type Section = { title: LMap; steps: Step[] };
type Puja = {
  id?: string; slug: string; category_id: string | null; title: LMap; subtitle: LMap; deity: LMap;
  cover_image: string; duration: string; pooja_id: string; languages: Partial<Record<PujaLang, 'published' | 'draft'>>;
  is_published: boolean; sort_order: number; sections: Section[];
};

const IS_WEB = Platform.OS === 'web';
const MAROON = '#7A2424';
const GOLD = '#D4A64A';
const blankStep = (kind: Step['kind']): Step => ({ kind, text: {}, mantra: {}, meaning: {}, image: '' });
const blankPuja = (): Puja => ({
  slug: '', category_id: null, title: {}, subtitle: {}, deity: {}, cover_image: '', duration: '', pooja_id: '',
  languages: { te: 'published' }, is_published: false, sort_order: 0,
  sections: [{ title: { te: 'పరిచయం', en: 'Introduction' }, steps: [blankStep('instruction')] }],
});
const KIND_LABEL: Record<Step['kind'], string> = { instruction: 'Instruction', mantra: 'Mantra / shloka', items: 'Items list' };

export default function AdminPujaVidhanam() {
  const { user } = useAuth();
  const router = useRouter();
  const safeBack = useSafeBack();
  const [lib, setLib] = useState<{ categories: any[]; items: any[] } | null>(null);
  const [poojas, setPoojas] = useState<any[]>([]);
  const [edit, setEdit] = useState<Puja | null>(null);
  const [lang, setLang] = useState<PujaLang>('te');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);   // 'cover' or 'si-ti'
  const [dirty, setDirty] = useState(false);
  const [newCat, setNewCat] = useState<LMap>({});
  const isSuper = user?.role === 'super_admin';

  const load = useCallback(async () => {
    try {
      const [l, p] = await Promise.all([api.get('/admin/puja-library'), api.get('/poojas').catch(() => ({ data: [] }))]);
      setLib(l.data);
      setPoojas(Array.isArray(p.data) ? p.data : []);
    } catch (e) {
      Alert.alert('Could not load Puja Vidhanam', apiError(e));
    }
  }, []);
  useFocusEffect(useCallback(() => { if (isSuper) load(); }, [isSuper, load]));

  // Warn before leaving the browser tab with unsaved changes.
  useEffect(() => {
    if (!IS_WEB || !dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const change = (fn: (p: Puja) => void) => {
    setEdit((prev) => { if (!prev) return prev; const next: Puja = JSON.parse(JSON.stringify(prev)); fn(next); return next; });
    setDirty(true);
  };

  const openPuja = async (id?: string) => {
    setLang('te');
    if (!id) { setEdit(blankPuja()); setDirty(false); return; }
    try {
      const { data } = await api.get(`/admin/puja-library/${id}`);
      setEdit({
        id: data.id, slug: data.slug, category_id: data.category_id, title: data.title || {}, subtitle: data.subtitle || {},
        deity: data.deity || {}, cover_image: data.cover_image || '', duration: data.duration || '', pooja_id: data.pooja_id || '',
        languages: data.languages || { te: 'published' }, is_published: !!data.is_published, sort_order: data.sort_order || 0,
        sections: (data.sections || []).map((s: any) => ({
          title: s.title || {}, steps: (s.steps || []).map((t: any) => ({ kind: t.kind, text: t.text || {}, mantra: t.mantra || {}, meaning: t.meaning || {}, image: t.image || '' })),
        })),
      });
      setDirty(false);
    } catch (e) { Alert.alert('Could not open puja', apiError(e)); }
  };

  const closeEditor = () => {
    if (!dirty) { setEdit(null); return; }
    Alert.alert('Discard changes?', 'Your unsaved changes to this puja will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => { setEdit(null); setDirty(false); } },
    ]);
  };

  const save = async () => {
    if (!edit) return;
    if (uploading) { Alert.alert('Photo still uploading', 'Please wait for the photo to finish uploading, then save.'); return; }
    if (!edit.title.te?.trim() && !edit.title.en?.trim()) { setLang('te'); Alert.alert('Title required', 'Enter the puja title in Telugu.'); return; }
    const badSec = edit.sections.findIndex((s) => !Object.values(s.title).some((v) => v?.trim()));
    if (badSec >= 0) { Alert.alert('Section title required', `Section ${badSec + 1} has no title.`); return; }
    setSaving(true);
    try {
      const body = { ...edit, slug: edit.slug.trim() || undefined, pooja_id: edit.pooja_id || null, category_id: edit.category_id || null };
      const { data } = edit.id ? await api.put(`/admin/puja-library/${edit.id}`, body) : await api.post('/admin/puja-library', body);
      setEdit((p) => (p ? { ...p, id: data.id, slug: data.slug } : p));
      setDirty(false);
      Alert.alert('Saved', edit.is_published ? 'The puja is saved and live on the website.' : 'The puja is saved as a draft.');
      load();
    } catch (e) {
      Alert.alert('Save failed', apiError(e));
    } finally { setSaving(false); }
  };

  const removePuja = () => {
    if (!edit?.id) { setEdit(null); return; }
    Alert.alert('Delete this puja?', 'All its sections and steps will be removed. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/admin/puja-library/${edit.id}`); setEdit(null); setDirty(false); load(); }
        catch (e) { Alert.alert('Delete failed', apiError(e)); }
      } },
    ]);
  };

  const addCategory = async () => {
    if (!newCat.te?.trim() && !newCat.en?.trim()) { Alert.alert('Name required', 'Enter the category name in Telugu or English.'); return; }
    try { await api.post('/admin/puja-categories', { name: newCat }); setNewCat({}); load(); }
    catch (e) { Alert.alert('Could not add category', apiError(e)); }
  };
  const deleteCategory = (c: any) => {
    Alert.alert('Delete category?', `Delete "${c.name?.te || c.name?.en}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await api.delete(`/admin/puja-categories/${c.id}`); load(); } catch (e) { Alert.alert('Could not delete', apiError(e)); }
      } },
    ]);
  };

  // Photos are shrunk and uploaded as soon as they are chosen; Save stores only their address.
  const uploadPhoto = async (key: string, apply: (p: Puja, url: string) => void, aspect?: [number, number]) => {
    if (uploading) return;
    setUploading(key);
    try {
      const url = await pickAndUploadPujaImage({ aspect });
      if (url) change((p) => apply(p, url));
    } catch (e: any) {
      Alert.alert('Photo not uploaded', e?.response ? apiError(e) : (e?.message || 'Please try another photo.'));
    } finally { setUploading(null); }
  };
  const pickCover = () => uploadPhoto('cover', (p, url) => { p.cover_image = url; }, [16, 9]);

  // ── guards ──
  if (!isSuper) {
    return (
      <Page title="Puja Vidhanam" onBack={() => safeBack('/admin')}>
        <View style={s.card}><Text style={s.h2}>Super Admin only</Text><Text style={s.help}>Only the Super Admin can add or edit Puja Vidhanam.</Text></View>
      </Page>
    );
  }
  if (!lib) return <View style={s.center}><ActivityIndicator color={MAROON} /></View>;

  // ── list view ──
  if (!edit) {
    return (
      <Page title="Puja Vidhanam" onBack={() => safeBack('/admin')}>
        <View style={s.rowBetween}>
          <View style={{ flex: 1, minWidth: 220 }}>
            <Text style={s.h1}>Puja Vidhanam</Text>
            <Text style={s.help}>Step-by-step pujas shown at sri.aatreya.org/puja-vidhanam and in the app.</Text>
          </View>
          <TouchableOpacity style={s.primary} onPress={() => openPuja()}><Ionicons name="add" size={18} color="#fff" /><Text style={s.primaryText}>New puja</Text></TouchableOpacity>
        </View>

        {lib.items.length === 0 && <View style={s.card}><Text style={s.help}>{'No pujas yet. Tap "New puja" to add the first one.'}</Text></View>}
        {lib.items.map((it) => {
          const cat = lib.categories.find((c) => c.id === it.category_id);
          return (
            <View key={it.id} style={s.listCard}>
              <View style={{ flex: 1, minWidth: 220, gap: 4 }}>
                <Text style={[s.listTitle, { fontFamily: SCRIPT_FONT.te }]}>{it.title?.te || it.title?.en}</Text>
                {!!it.title?.en && <Text style={s.listSub}>{it.title.en}</Text>}
                <View style={s.wrapRow}>
                  <Badge text={it.is_published ? 'Live on website' : 'Draft'} tone={it.is_published ? 'ok' : 'muted'} />
                  {!!cat && <Badge text={cat.name?.en || cat.name?.te} tone="gold" />}
                  <Text style={s.meta}>{it.sections} sections · {it.steps} steps</Text>
                </View>
                <View style={s.wrapRow}>
                  {PUJA_LANGS.map((l) => {
                    const st = it.languages?.[l.code];
                    return <Text key={l.code} style={[s.langPill, st === 'published' ? s.langPub : st === 'draft' ? s.langDraft : s.langNone]}>{l.code.toUpperCase()}</Text>;
                  })}
                </View>
              </View>
              <View style={s.wrapRow}>
                {it.is_published && IS_WEB && (
                  <TouchableOpacity style={s.ghost} onPress={() => router.push(`/puja-vidhanam/${it.slug}` as any)}><Ionicons name="eye-outline" size={16} color={MAROON} /><Text style={s.ghostText}>View</Text></TouchableOpacity>
                )}
                <TouchableOpacity style={s.primary} onPress={() => openPuja(it.id)}><Ionicons name="create-outline" size={16} color="#fff" /><Text style={s.primaryText}>Edit</Text></TouchableOpacity>
              </View>
            </View>
          );
        })}

        <View style={s.card}>
          <Text style={s.h2}>Categories</Text>
          <View style={[s.wrapRow, { marginTop: 10 }]}>
            {lib.categories.map((c) => (
              <View key={c.id} style={s.catPill}>
                <Text style={s.catText}>{c.name?.te}{c.name?.en ? ` · ${c.name.en}` : ''}</Text>
                <TouchableOpacity onPress={() => deleteCategory(c)} accessibilityLabel="Delete category"><Ionicons name="close-circle" size={16} color="#B0A090" /></TouchableOpacity>
              </View>
            ))}
          </View>
          <View style={[s.wrapRow, { marginTop: 12 }]}>
            <TextInput style={[s.input, { flex: 1, minWidth: 160, fontFamily: SCRIPT_FONT.te }]} placeholder="Telugu name" value={newCat.te || ''} onChangeText={(v) => setNewCat((c) => ({ ...c, te: v }))} />
            <TextInput style={[s.input, { flex: 1, minWidth: 160 }]} placeholder="English name" value={newCat.en || ''} onChangeText={(v) => setNewCat((c) => ({ ...c, en: v }))} />
            <TouchableOpacity style={s.ghost} onPress={addCategory}><Ionicons name="add" size={16} color={MAROON} /><Text style={s.ghostText}>Add category</Text></TouchableOpacity>
          </View>
        </View>
      </Page>
    );
  }

  // ── editor ──
  const p = edit;
  const missing = lang === 'te' ? 0 : countMissing(p, lang);
  const langName = PUJA_LANGS.find((l) => l.code === lang)!;
  const font = { fontFamily: SCRIPT_FONT[lang] };

  return (
    <Page title={p.id ? 'Edit puja' : 'New puja'} onBack={closeEditor}>
      {/* sticky action bar */}
      <View style={[s.bar, IS_WEB ? ({ position: 'sticky', top: 0, zIndex: 5 } as any) : null]}>
        <TouchableOpacity onPress={closeEditor} style={s.ghost}><Ionicons name="arrow-back" size={16} color={MAROON} /><Text style={s.ghostText}>All pujas</Text></TouchableOpacity>
        <Text style={[s.barTitle, { fontFamily: SCRIPT_FONT.te }]} numberOfLines={1}>{p.title.te || p.title.en || 'New puja'}{dirty ? '  •  unsaved' : ''}</Text>
        <View style={s.wrapRow}>
          {!!p.id && <TouchableOpacity onPress={removePuja} style={s.ghost}><Ionicons name="trash-outline" size={16} color="#B3261E" /><Text style={[s.ghostText, { color: '#B3261E' }]}>Delete</Text></TouchableOpacity>}
          <TouchableOpacity onPress={save} style={[s.primary, saving && { opacity: 0.6 }]} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="save-outline" size={16} color="#fff" />}
            <Text style={s.primaryText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* language tabs */}
      <View style={s.card}>
        <Text style={s.label}>Editing language</Text>
        <View style={s.wrapRow}>
          {PUJA_LANGS.map((l) => {
            const st = l.code === 'te' ? 'source' : p.languages[l.code];
            return (
              <TouchableOpacity key={l.code} onPress={() => setLang(l.code)} style={[s.tab, lang === l.code && s.tabOn]}>
                <View style={[s.dot, { backgroundColor: st === 'source' ? MAROON : st === 'published' ? '#2E7D32' : st === 'draft' ? '#E6A23C' : '#C8BAB0' }]} />
                <Text style={[s.tabText, { fontFamily: SCRIPT_FONT[l.code] }]}>{l.native}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {lang === 'te' ? (
          <Text style={s.help}>Telugu is the source. Write every step here first; mantras typed in Telugu are shown in all other scripts automatically.</Text>
        ) : (
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={[s.help, { flex: 1 }]}>
              {missing > 0 ? `${missing} field${missing > 1 ? 's' : ''} still need ${langName.label}. ` : `All fields have ${langName.label}. `}
              Readers see {langName.label} only after you publish it; until then they see English or Telugu.
            </Text>
            <View style={s.switchRow}>
              <Text style={s.switchLabel}>{p.languages[lang] === 'published' ? `${langName.label} is live` : `Publish ${langName.label}`}</Text>
              <Switch
                value={p.languages[lang] === 'published'}
                onValueChange={(v) => change((x) => { x.languages[lang] = v ? 'published' : 'draft'; })}
                trackColor={{ true: '#2E7D32', false: '#D8CCC2' }}
              />
            </View>
          </View>
        )}
      </View>

      {/* details */}
      <View style={s.card}>
        <Text style={s.h2}>Details</Text>
        <Field label={`Title (${langName.label})${lang === 'te' ? ' *' : ''}`}>
          <TextInput style={[s.input, font]} value={p.title[lang] || ''} onChangeText={(v) => change((x) => { x.title[lang] = v; })} placeholder={lang === 'te' ? 'ఉదా: వినాయక చవితి పూజా విధానము' : p.title.te || ''} />
        </Field>
        <Field label={`Short description (${langName.label})`}>
          <TextInput style={[s.input, font]} value={p.subtitle[lang] || ''} onChangeText={(v) => change((x) => { x.subtitle[lang] = v; })} placeholder={p.subtitle.te || ''} />
        </Field>
        <Field label={`Deity (${langName.label})`}>
          <TextInput style={[s.input, font]} value={p.deity[lang] || ''} onChangeText={(v) => change((x) => { x.deity[lang] = v; })} placeholder={p.deity.te || ''} />
        </Field>

        <View style={s.grid2}>
          <Field grow label="Web address" help={`sri.aatreya.org/puja-vidhanam/${p.slug || 'made-from-english-title'}`}>
            <TextInput style={s.input} value={p.slug} autoCapitalize="none" onChangeText={(v) => change((x) => { x.slug = v.toLowerCase().replace(/[^a-z0-9-]+/g, '-'); })} placeholder="e.g. vinayaka-chavithi" />
          </Field>
          <Field grow label="Duration">
            <TextInput style={s.input} value={p.duration} onChangeText={(v) => change((x) => { x.duration = v; })} placeholder="e.g. 45 min" />
          </Field>
        </View>

        <Field label="Category">
          <View style={s.wrapRow}>
            {lib.categories.map((c) => (
              <TouchableOpacity key={c.id} onPress={() => change((x) => { x.category_id = x.category_id === c.id ? null : c.id; })} style={[s.chip, p.category_id === c.id && s.chipOn]}>
                <Text style={[s.chipText, p.category_id === c.id && { color: '#fff' }]}>{c.name?.te}{c.name?.en ? ` · ${c.name.en}` : ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Field>

        <Field label="Link to a bookable pooja" help="Shows a “Book this pooja” button on the puja page.">
          <View style={s.wrapRow}>
            <TouchableOpacity onPress={() => change((x) => { x.pooja_id = ''; })} style={[s.chip, !p.pooja_id && s.chipOn]}><Text style={[s.chipText, !p.pooja_id && { color: '#fff' }]}>None</Text></TouchableOpacity>
            {poojas.map((po) => (
              <TouchableOpacity key={po.id} onPress={() => change((x) => { x.pooja_id = po.id; })} style={[s.chip, p.pooja_id === po.id && s.chipOn]}>
                <Text style={[s.chipText, p.pooja_id === po.id && { color: '#fff' }]} numberOfLines={1}>{po.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Field>

        <Field label="Cover photo" help="Any size works: the photo is shown whole, in its own shape, nothing cut off. Wide banners (e.g. 1600 × 533) look best on the cards. Without a photo, the card shows the title on maroon.">
          <View style={[s.wrapRow, { alignItems: 'center' }]}>
            {!!p.cover_image && <Image source={{ uri: pujaImg(p.cover_image) }} style={[s.cover, { backgroundColor: '#2B1414' }]} resizeMode="contain" />}
            <TouchableOpacity style={s.ghost} onPress={pickCover} disabled={!!uploading} testID="pv-cover-upload">
              {uploading === 'cover' ? <ActivityIndicator size="small" color={MAROON} /> : <Ionicons name="cloud-upload-outline" size={16} color={MAROON} />}
              <Text style={s.ghostText}>{uploading === 'cover' ? 'Uploading…' : p.cover_image ? 'Change photo' : 'Upload photo'}</Text>
            </TouchableOpacity>
            {!!p.cover_image && <TouchableOpacity style={s.ghost} onPress={() => change((x) => { x.cover_image = ''; })}><Text style={[s.ghostText, { color: '#B3261E' }]}>Remove</Text></TouchableOpacity>}
          </View>
        </Field>

        <View style={[s.switchRow, s.publishRow]}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Show on website and app</Text>
            <Text style={s.help}>{p.is_published ? 'Devotees can see this puja.' : 'Draft: only you can see it here.'}</Text>
          </View>
          <Switch value={p.is_published} onValueChange={(v) => change((x) => { x.is_published = v; })} trackColor={{ true: '#2E7D32', false: '#D8CCC2' }} />
        </View>
      </View>

      {/* sections */}
      {p.sections.map((sec, si) => (
        <View key={si} style={s.card}>
          <View style={s.rowBetween}>
            <View style={s.secBadge}><Text style={s.secBadgeText}>{si + 1}</Text></View>
            <TextInput
              style={[s.input, s.secInput, font]} value={sec.title[lang] || ''}
              onChangeText={(v) => change((x) => { x.sections[si].title[lang] = v; })}
              placeholder={lang === 'te' ? 'విభాగం పేరు (ఉదా: ఆచమనం)' : `${sec.title.te || 'Section title'} — in ${langName.label}`}
            />
            <IconBtn icon="arrow-up" label="Move section up" disabled={si === 0} onPress={() => change((x) => { swap(x.sections, si, si - 1); })} />
            <IconBtn icon="arrow-down" label="Move section down" disabled={si === p.sections.length - 1} onPress={() => change((x) => { swap(x.sections, si, si + 1); })} />
            <IconBtn icon="trash-outline" label="Delete section" danger onPress={() => Alert.alert('Delete section?', `Delete section ${si + 1} and its ${sec.steps.length} steps?`, [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => change((x) => { x.sections.splice(si, 1); }) },
            ])} />
          </View>

          {sec.steps.map((step, ti) => (
            <View key={ti} style={s.step}>
              <View style={s.rowBetween}>
                <View style={s.wrapRow}>
                  <Text style={s.stepNo}>Step {ti + 1}</Text>
                  {(['instruction', 'mantra', 'items'] as const).map((k) => (
                    <TouchableOpacity key={k} onPress={() => change((x) => { x.sections[si].steps[ti].kind = k; })} style={[s.kind, step.kind === k && s.kindOn]}>
                      <Text style={[s.kindText, step.kind === k && { color: '#fff' }]}>{KIND_LABEL[k]}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={s.wrapRow}>
                  <IconBtn icon="arrow-up" label="Move step up" disabled={ti === 0} onPress={() => change((x) => { swap(x.sections[si].steps, ti, ti - 1); })} />
                  <IconBtn icon="arrow-down" label="Move step down" disabled={ti === sec.steps.length - 1} onPress={() => change((x) => { swap(x.sections[si].steps, ti, ti + 1); })} />
                  <IconBtn icon="trash-outline" label="Delete step" danger onPress={() => change((x) => { x.sections[si].steps.splice(ti, 1); })} />
                </View>
              </View>

              <Field label={step.kind === 'items' ? `Items, one per line (${langName.label})` : `${step.kind === 'mantra' ? 'Instruction before the mantra (optional)' : 'Instruction'} (${langName.label})`}>
                <TextInput
                  style={[s.input, s.area, font]} multiline value={step.text[lang] || ''}
                  onChangeText={(v) => change((x) => { x.sections[si].steps[ti].text[lang] = v; })}
                  placeholder={lang === 'te' ? '' : step.text.te || ''}
                />
              </Field>

              {step.kind === 'mantra' && (
                lang === 'te' ? (
                  <Field label="Mantra in Telugu script *" help="Use । and ॥ for the danda marks. Each new line stays a new line.">
                    <TextInput
                      style={[s.input, s.area, s.mantraInput, font]} multiline value={step.mantra.te || ''}
                      onChangeText={(v) => change((x) => { x.sections[si].steps[ti].mantra.te = v; })}
                    />
                  </Field>
                ) : (
                  <Field label={`Mantra in ${langName.label} script`} help={step.mantra[lang] ? 'Using your own version for this script.' : 'Converted automatically from Telugu. Type below only if you want to correct it.'}>
                    <Text style={[s.preview, { fontFamily: SCRIPT_FONT[lang] }]}>{mantraIn(step.mantra, lang) || '— add the Telugu mantra first —'}</Text>
                    <TextInput
                      style={[s.input, s.area, font]} multiline value={step.mantra[lang] || ''}
                      onChangeText={(v) => change((x) => { x.sections[si].steps[ti].mantra[lang] = v; })}
                      placeholder={`Optional: your own ${langName.label} version (leave empty to use the automatic one)`}
                    />
                    {!!step.mantra[lang] && (
                      <TouchableOpacity onPress={() => change((x) => { delete x.sections[si].steps[ti].mantra[lang]; })}>
                        <Text style={s.link}>Use the automatic version again</Text>
                      </TouchableOpacity>
                    )}
                  </Field>
                )
              )}

              {step.kind !== 'items' && (
                <Field label={`Meaning (${langName.label})`}>
                  <TextInput
                    style={[s.input, s.area, font]} multiline value={step.meaning[lang] || ''}
                    onChangeText={(v) => change((x) => { x.sections[si].steps[ti].meaning[lang] = v; })}
                    placeholder={lang === 'te' ? '' : step.meaning.te || ''}
                  />
                </Field>
              )}

              <View style={s.photoRow}>
                {step.image ? (
                  <>
                    <Image source={{ uri: pujaImg(step.image) }} style={s.stepPhoto} resizeMode="cover" />
                    <TouchableOpacity style={s.ghost} disabled={!!uploading} onPress={() => uploadPhoto(`${si}-${ti}`, (x, url) => { x.sections[si].steps[ti].image = url; })}>
                      {uploading === `${si}-${ti}` ? <ActivityIndicator size="small" color={MAROON} /> : <Ionicons name="swap-horizontal" size={16} color={MAROON} />}
                      <Text style={s.ghostText}>{uploading === `${si}-${ti}` ? 'Uploading…' : 'Change photo'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.ghost} onPress={() => change((x) => { x.sections[si].steps[ti].image = ''; })}>
                      <Text style={[s.ghostText, { color: '#B3261E' }]}>Remove photo</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity style={s.ghostSmall} disabled={!!uploading} onPress={() => uploadPhoto(`${si}-${ti}`, (x, url) => { x.sections[si].steps[ti].image = url; })}>
                    {uploading === `${si}-${ti}` ? <ActivityIndicator size="small" color={MAROON} /> : <Ionicons name="image-outline" size={15} color={MAROON} />}
                    <Text style={s.ghostSmallText}>{uploading === `${si}-${ti}` ? 'Uploading…' : 'Add photo to this step (optional)'}</Text>
                  </TouchableOpacity>
                )}
              </View>

              {lang === 'te' && step.kind === 'mantra' && !!step.mantra.te && (
                <View style={s.scripts}>
                  <Text style={s.label}>How it looks in other scripts</Text>
                  {(['en', 'hi', 'ta', 'kn'] as PujaLang[]).map((l) => (
                    <Text key={l} style={[s.scriptLine, { fontFamily: SCRIPT_FONT[l] }]} numberOfLines={2}>
                      <Text style={s.scriptCode}>{l.toUpperCase()}  </Text>{teluguTo(step.mantra.te!.split('\n')[0], l)}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ))}

          <View style={s.wrapRow}>
            {(['instruction', 'mantra', 'items'] as const).map((k) => (
              <TouchableOpacity key={k} style={s.ghost} onPress={() => change((x) => { x.sections[si].steps.push(blankStep(k)); })}>
                <Ionicons name="add" size={16} color={MAROON} /><Text style={s.ghostText}>{KIND_LABEL[k]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <TouchableOpacity style={[s.ghost, s.addSection]} onPress={() => change((x) => { x.sections.push({ title: {}, steps: [blankStep('instruction')] }); })}>
        <Ionicons name="add-circle-outline" size={18} color={MAROON} /><Text style={s.ghostText}>Add section</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={save} style={[s.primary, { alignSelf: 'flex-end', marginTop: 8, paddingHorizontal: 26 }, saving && { opacity: 0.6 }]} disabled={saving}>
        <Ionicons name="save-outline" size={16} color="#fff" /><Text style={s.primaryText}>Save puja</Text>
      </TouchableOpacity>
    </Page>
  );
}

// ── helpers ──
function swap<T>(arr: T[], a: number, b: number) { if (b < 0 || b >= arr.length) return; const t = arr[a]; arr[a] = arr[b]; arr[b] = t; }

function countMissing(p: Puja, lang: PujaLang) {
  let n = 0;
  const has = (m: LMap) => !!m[lang]?.trim();
  const need = (m: LMap) => !!m.te?.trim();
  for (const m of [p.title, p.subtitle, p.deity]) if (need(m) && !has(m)) n++;
  for (const s of p.sections) {
    if (need(s.title) && !has(s.title)) n++;
    for (const t of s.steps) {
      if (need(t.text) && !has(t.text)) n++;
      if (need(t.meaning) && !has(t.meaning)) n++;
    }
  }
  return n;
}

function Page({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F2EC' }} edges={IS_WEB ? [] : ['top']}>
      {!IS_WEB && <ScreenHeader title={title} onBack={onBack} />}
      <ScrollView contentContainerStyle={{ padding: IS_WEB ? 24 : 14, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <View style={{ width: '100%', maxWidth: 1040, alignSelf: 'center', gap: 14 }}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, help, children, grow }: { label: string; help?: string; children: React.ReactNode; grow?: boolean }) {
  return (
    <View style={[{ gap: 6, marginTop: 12 }, grow && { flex: 1, minWidth: 220 }]}>
      <Text style={s.label}>{label}</Text>
      {children}
      {!!help && <Text style={s.help}>{help}</Text>}
    </View>
  );
}

function IconBtn({ icon, label, onPress, disabled, danger }: { icon: any; label: string; onPress: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} accessibilityLabel={label} style={[s.iconBtn, disabled && { opacity: 0.3 }]}>
      <Ionicons name={icon} size={17} color={danger ? '#B3261E' : MAROON} />
    </TouchableOpacity>
  );
}

function Badge({ text, tone }: { text: string; tone: 'ok' | 'muted' | 'gold' }) {
  const c = { ok: ['#E8F5E9', '#2E7D32'], muted: ['#EFE8E2', '#7A6A5A'], gold: ['rgba(212,166,74,0.18)', '#7A5A1A'] }[tone];
  return <Text style={[s.badge, { backgroundColor: c[0], color: c[1] }]}>{text}</Text>;
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F2EC' },
  h1: { fontSize: 24, fontWeight: '800', color: theme.colors.text },
  h2: { fontSize: 17, fontWeight: '800', color: theme.colors.text },
  help: { fontSize: 12.5, color: '#8A7A6A', lineHeight: 18 },
  label: { fontSize: 12, fontWeight: '800', color: '#5A4740', textTransform: 'uppercase', letterSpacing: 0.6 },
  meta: { fontSize: 12.5, color: '#8A7A6A' },
  link: { color: MAROON, fontWeight: '700', fontSize: 13, marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: 'rgba(122,36,36,0.12)' },
  listCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(122,36,36,0.12)', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 },
  listTitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
  listSub: { fontSize: 13, color: '#5A4740' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  primary: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: MAROON, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  ghost: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(122,36,36,0.25)', backgroundColor: '#fff' },
  ghostText: { color: MAROON, fontWeight: '700', fontSize: 13.5 },
  badge: { fontSize: 11.5, fontWeight: '800', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  langPill: { fontSize: 10.5, fontWeight: '800', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  langPub: { backgroundColor: '#E8F5E9', color: '#2E7D32' },
  langDraft: { backgroundColor: '#FFF3E0', color: '#A15C00' },
  langNone: { backgroundColor: '#F3EFEA', color: '#B8A99C' },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: '#FFF9EF', borderWidth: 1, borderColor: 'rgba(212,166,74,0.5)' },
  catText: { color: theme.colors.text, fontSize: 13, fontWeight: '600' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', backgroundColor: '#fff', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(122,36,36,0.15)', ...(IS_WEB ? { boxShadow: '0 6px 18px rgba(91,23,23,0.08)' } as any : {}) },
  barTitle: { flex: 1, minWidth: 140, fontSize: 15, fontWeight: '700', color: theme.colors.text },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(122,36,36,0.18)', backgroundColor: '#FFFBF5' },
  tabOn: { borderColor: MAROON, backgroundColor: '#fff', ...(IS_WEB ? { boxShadow: `inset 0 0 0 1px ${MAROON}` } as any : {}) },
  tabText: { color: theme.colors.text, fontWeight: '700', fontSize: 14 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchLabel: { fontSize: 13, fontWeight: '700', color: theme.colors.text },
  publishRow: { marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F1E7DA' },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  input: { borderWidth: 1, borderColor: 'rgba(122,36,36,0.2)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: theme.colors.text, backgroundColor: '#FFFDF9' },
  area: { minHeight: 70, textAlignVertical: 'top' },
  mantraInput: { minHeight: 90, fontSize: 17, lineHeight: 28 },
  preview: { backgroundColor: '#FFFBF3', borderWidth: 1, borderColor: 'rgba(212,166,74,0.55)', borderLeftWidth: 4, borderLeftColor: GOLD, borderRadius: 10, padding: 12, fontSize: 17, lineHeight: 28, color: theme.colors.text },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(122,36,36,0.22)', backgroundColor: '#fff', maxWidth: 280 },
  chipOn: { backgroundColor: MAROON, borderColor: MAROON },
  chipText: { color: theme.colors.text, fontSize: 13, fontWeight: '600' },
  cover: { width: 160, height: 90, borderRadius: 8, backgroundColor: '#eee' },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  stepPhoto: { width: 140, height: 96, borderRadius: 8, backgroundColor: '#eee' },
  ghostSmall: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderStyle: 'dashed', borderColor: '#D8CCC2', alignSelf: 'flex-start' },
  ghostSmallText: { color: MAROON, fontSize: 12.5, fontWeight: '600' },
  secBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#5B1717', alignItems: 'center', justifyContent: 'center' },
  secBadgeText: { color: '#F3D38B', fontWeight: '800' },
  secInput: { flex: 1, minWidth: 180, fontSize: 17, fontWeight: '700' },
  iconBtn: { width: 34, height: 34, borderRadius: 9, borderWidth: 1, borderColor: 'rgba(122,36,36,0.18)', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  step: { marginTop: 14, padding: 14, borderRadius: 12, backgroundColor: '#FBF7F1', borderWidth: 1, borderColor: '#EFE4D6' },
  stepNo: { fontSize: 12, fontWeight: '800', color: '#A0601A', letterSpacing: 0.8, marginRight: 4 },
  kind: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(122,36,36,0.2)', backgroundColor: '#fff' },
  kindOn: { backgroundColor: '#5B1717', borderColor: '#5B1717' },
  kindText: { fontSize: 12, fontWeight: '700', color: theme.colors.text },
  scripts: { marginTop: 12, gap: 4 },
  scriptLine: { fontSize: 14, color: '#5A4740' },
  scriptCode: { fontSize: 11, fontWeight: '800', color: '#A0601A' },
  addSection: { alignSelf: 'flex-start', borderStyle: 'dashed', paddingVertical: 12, paddingHorizontal: 18 },
});
