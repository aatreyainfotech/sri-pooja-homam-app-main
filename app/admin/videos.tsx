import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, Alert, ScrollView, KeyboardAvoidingView, Platform, Image, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, apiError } from '../../src/services/api';
import { theme } from '../../src/constants/theme';
import { useResponsive } from '../../src/hooks/useResponsive';
import ScreenHeader from '../../src/components/ui/ScreenHeader';
import ResponsiveContainer from '../../src/components/ui/ResponsiveContainer';
import Surface from '../../src/components/ui/Surface';
import Input from '../../src/components/ui/Input';
import Chip from '../../src/components/ui/Chip';
import { reelCover } from '../../src/components/web/ds';
import { pickAndUploadPujaImage, pujaImg } from '../../src/utils/pujaImage';

// Reels: Super Admin adds a video link (YouTube / YouTube Shorts / .mp4) and a cover photo.
const EMPTY = { temple_id: null, title: '', caption: '', video_url: '', thumbnail: '' };

const isYouTube = (u: string) => /youtube\.com|youtu\.be/i.test(u || '');
const isPlayable = (u: string) => isYouTube(u) || /\.(mp4|webm|m3u8)(\?|$)/i.test(u || '');

export default function ManageVideos() {
  const safeBack = useSafeBack();
  const { isDesktop } = useResponsive();
  const numColumns = isDesktop ? 4 : 2;
  const [items, setItems] = useState<any[]>([]);
  const [temples, setTemples] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [v, t] = await Promise.all([api.get('/videos'), api.get('/temples')]);
      setItems(v.data);
      setTemples(t.data);
    } catch {}
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY, temple_id: null });
    setModal(true);
  };

  const openEdit = (v: any) => {
    setEditing(v);
    setForm({ temple_id: v.temple_id || null, title: v.title || '', caption: v.caption || '', video_url: v.video_url || '', thumbnail: v.thumbnail || '' });
    setModal(true);
  };

  const pickCover = async () => {
    setUploading(true);
    try {
      const url = await pickAndUploadPujaImage({ maxSide: 1280 });
      if (url) setForm((f: any) => ({ ...f, thumbnail: url }));
    } catch (e: any) {
      Alert.alert('Cover photo', apiError(e) || e?.message || 'Could not upload the photo');
    } finally { setUploading(false); }
  };

  const save = async () => {
    const url = (form.video_url || '').trim();
    if (!form.title.trim() || !url) {
      Alert.alert('Required', 'Please enter a title and the video link');
      return;
    }
    if (!/^https:\/\//i.test(url)) {
      Alert.alert('Video link', 'The link must start with https://');
      return;
    }
    if (!form.thumbnail && !isYouTube(url)) {
      Alert.alert('Cover photo', 'Please upload a cover photo (YouTube links get one automatically)');
      return;
    }
    setSaving(true);
    try {
      const body = { ...form, title: form.title.trim(), caption: (form.caption || '').trim(), video_url: url };
      if (editing) await api.put(`/videos/${editing.id}`, body);
      else await api.post('/videos', body);
      setModal(false);
      load();
    } catch (e) { Alert.alert('Failed', apiError(e)); }
    finally { setSaving(false); }
  };

  const remove = (v: any) => {
    Alert.alert('Delete Reel?', v.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try { await api.delete(`/videos/${v.id}`); load(); }
          catch (e) { Alert.alert('Failed', apiError(e)); }
        },
      },
    ]);
  };

  const cover = form.thumbnail ? pujaImg(form.thumbnail) : reelCover(form);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }} edges={['top']}>
      <ScreenHeader
        title="Manage Reels"
        onBack={() => safeBack('/admin')}
        rightAction={
          <TouchableOpacity testID="vmg-new-btn" onPress={openNew} hitSlop={10}>
            <Ionicons name="add-circle" size={28} color="#fff" />
          </TouchableOpacity>
        }
      />

      <ResponsiveContainer maxWidth={1100} style={{ flex: 1, alignSelf: 'center' }}>
        <FlatList
          key={numColumns}
          data={items}
          keyExtractor={(i) => i.id}
          numColumns={numColumns}
          contentContainerStyle={{ padding: theme.spacing.sm + 4, gap: theme.spacing.sm + 4 }}
          columnWrapperStyle={{ gap: theme.spacing.sm + 4 }}
          ListHeaderComponent={
            <TouchableOpacity testID="vmg-add" onPress={openNew} style={styles.addBar}>
              <Ionicons name="add-circle-outline" size={20} color="#fff" />
              <Text style={styles.addText}>Add a reel</Text>
            </TouchableOpacity>
          }
          ListEmptyComponent={<Text style={styles.empty}>No reels yet. Tap “Add a reel”.</Text>}
          renderItem={({ item }) => {
            const c = reelCover(item);
            return (
              <View style={[styles.cell, { maxWidth: `${100 / numColumns}%` as any }]}>
                <Surface testID={`vmg-item-${item.id}`} elevation="sm" padding="xs" radius="lg" style={styles.card}>
                  {c ? <Image source={{ uri: c }} style={styles.thumb} resizeMode="cover" /> : <View style={[styles.thumb, { backgroundColor: '#2B0A0A' }]} />}
                  <View style={styles.playBadge}>
                    <Ionicons name="play" size={14} color="#fff" />
                  </View>
                  <View style={{ padding: theme.spacing.sm + 2 }}>
                    <Text style={styles.name} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.cap} numberOfLines={2}>{item.caption}</Text>
                    {!isPlayable(item.video_url || '') && (
                      <Text style={styles.warn} numberOfLines={2}>⚠ No playable video link. Tap Edit to add one.</Text>
                    )}
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                      <TouchableOpacity testID={`vmg-edit-${item.id}`} onPress={() => openEdit(item)} style={[styles.smallBtn, { backgroundColor: theme.statusColors.neutral.bg }]}>
                        <Ionicons name="pencil" size={13} color={theme.colors.primary} />
                        <Text style={[styles.smallText, { color: theme.colors.primary }]}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity testID={`vmg-del-${item.id}`} onPress={() => remove(item)} style={[styles.smallBtn, { backgroundColor: theme.statusColors.danger.bg }]}>
                        <Ionicons name="trash" size={13} color={theme.colors.danger} />
                        <Text style={[styles.smallText, { color: theme.colors.danger }]}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Surface>
              </View>
            );
          }}
        />
      </ResponsiveContainer>

      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <View style={styles.mhead}>
              <TouchableOpacity testID="vmg-modal-close" onPress={() => setModal(false)} style={styles.mcloseBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}><Ionicons name="close" size={26} color={theme.colors.text} /></TouchableOpacity>
              <Text style={styles.mtitle}>{editing ? 'Edit Reel' : 'Add Reel'}</Text>
              <TouchableOpacity testID="vmg-save-btn" onPress={save} disabled={saving} style={styles.mcloseBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                {saving ? <ActivityIndicator color={theme.colors.primary} /> : <Text style={styles.msave}>{editing ? 'Save' : 'Publish'}</Text>}
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
              <Text style={styles.flabel}>Temple (optional)</Text>
              <View style={styles.chipRow}>
                <Chip label="General" selected={!form.temple_id} onPress={() => setForm({ ...form, temple_id: null })} />
                {temples.map((t) => (
                  <Chip key={t.id} label={t.name} selected={form.temple_id === t.id} onPress={() => setForm({ ...form, temple_id: t.id })} />
                ))}
              </View>

              <Input testID="vmg-title-input" label="Title" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} />
              <Input testID="vmg-caption-input" label="Caption (optional)" value={form.caption} onChangeText={(v) => setForm({ ...form, caption: v })} multiline />
              <Input
                testID="vmg-video-input"
                label="Video link (YouTube / YouTube Shorts / .mp4)"
                value={form.video_url}
                onChangeText={(v) => setForm({ ...form, video_url: v })}
                autoCapitalize="none"
                placeholder="https://youtube.com/shorts/…"
              />

              <Text style={styles.flabel}>Cover photo</Text>
              <View style={styles.coverRow}>
                {cover ? (
                  <Image source={{ uri: cover }} style={styles.coverImg} resizeMode="cover" />
                ) : (
                  <View style={[styles.coverImg, { alignItems: 'center', justifyContent: 'center' }]}>
                    <Ionicons name="image-outline" size={28} color={theme.colors.textMuted} />
                  </View>
                )}
                <View style={{ flex: 1, gap: 8 }}>
                  <TouchableOpacity testID="vmg-cover-upload" onPress={pickCover} disabled={uploading} style={styles.upBtn}>
                    {uploading ? <ActivityIndicator color="#fff" size="small" /> : <Ionicons name="cloud-upload-outline" size={16} color="#fff" />}
                    <Text style={styles.upText}>{form.thumbnail ? 'Change photo' : 'Upload photo'}</Text>
                  </TouchableOpacity>
                  {!!form.thumbnail && (
                    <TouchableOpacity onPress={() => setForm({ ...form, thumbnail: '' })} style={[styles.upBtn, { backgroundColor: theme.statusColors.danger.bg }]}>
                      <Ionicons name="trash-outline" size={16} color={theme.colors.danger} />
                      <Text style={[styles.upText, { color: theme.colors.danger }]}>Remove photo</Text>
                    </TouchableOpacity>
                  )}
                  <Text style={styles.help}>Tall photos (e.g. 720 × 1280) look best. YouTube links use the video picture when no photo is uploaded.</Text>
                </View>
              </View>

              <View style={styles.tip}>
                <Ionicons name="bulb" size={16} color={theme.colors.secondaryDark} />
                <Text style={styles.tipText}>
                  Upload the reel to your YouTube channel (as a Short), then paste its link here. Devotees can play it on the Live page → Reels.
                </Text>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  card: { flex: 1, overflow: 'hidden' },
  thumb: { width: '100%', aspectRatio: 9 / 12 },
  playBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(122,36,36,0.85)', borderRadius: theme.radius.full, padding: 6 },
  name: { fontSize: 13, fontWeight: '700', color: theme.colors.text },
  cap: { fontSize: 11, color: theme.colors.textMuted, marginTop: 2, minHeight: 28 },
  warn: { fontSize: 11, color: theme.colors.danger, marginTop: 4, fontWeight: '600' },
  smallBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: theme.radius.sm },
  smallText: { fontSize: 11, fontWeight: '700' },
  addBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: theme.colors.primary, paddingVertical: 12, borderRadius: theme.radius.md },
  addText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  empty: { textAlign: 'center', color: theme.colors.textMuted, marginTop: 30 },

  mhead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: theme.spacing.md, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  mcloseBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  mtitle: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
  msave: { color: theme.colors.primary, fontWeight: '700', fontSize: 15 },
  flabel: { fontSize: 11, fontWeight: '800', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginBottom: theme.spacing.md },
  coverRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', marginBottom: theme.spacing.md },
  coverImg: { width: 120, aspectRatio: 9 / 14, borderRadius: theme.radius.md, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.border, overflow: 'hidden' },
  upBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, backgroundColor: theme.colors.primary, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  upText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  help: { fontSize: 11, color: theme.colors.textMuted, lineHeight: 16 },
  tip: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm, padding: theme.spacing.sm + 4, borderRadius: theme.radius.sm + 4, backgroundColor: 'rgba(212,166,74,0.1)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)' },
  tipText: { flex: 1, fontSize: 12, color: theme.colors.textSecondary, lineHeight: 17 },
});
