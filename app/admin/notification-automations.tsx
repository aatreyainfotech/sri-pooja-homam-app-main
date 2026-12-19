import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { api, apiError } from '../../src/services/api';
import { theme } from '../../src/constants/theme';
import ScreenHeader from '../../src/components/ui/ScreenHeader';
import ResponsiveContainer from '../../src/components/ui/ResponsiveContainer';
import Surface from '../../src/components/ui/Surface';
import Input from '../../src/components/ui/Input';
import Button from '../../src/components/ui/Button';

type AutomationKey = 'welcome' | 'abandoned_booking' | 'inactive_user';

interface AutomationConfig {
  enabled: boolean;
  title: string;
  message: string;
  trigger_minutes?: number;
  trigger_days?: number;
}

const AUTOMATIONS: {
  key: AutomationKey;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  desc: string;
  triggerLabel?: string;
  triggerField?: 'trigger_minutes' | 'trigger_days';
  triggerSuffix?: string;
}[] = [
  {
    key: 'welcome',
    title: 'Welcome Notification',
    icon: 'hand-left-outline',
    desc: 'Sent the first time a user logs in and registers for push notifications.',
  },
  {
    key: 'abandoned_booking',
    title: 'Abandoned Booking',
    icon: 'cart-outline',
    desc: 'Reminds a devotee with an unpaid booking to complete payment.',
    triggerLabel: 'Minutes unpaid before reminder',
    triggerField: 'trigger_minutes',
    triggerSuffix: 'min',
  },
  {
    key: 'inactive_user',
    title: 'Inactive User',
    icon: 'moon-outline',
    desc: "Re-engages a devotee who hasn't opened the app in a while.",
    triggerLabel: 'Days inactive before reminder',
    triggerField: 'trigger_days',
    triggerSuffix: 'days',
  },
];

export default function NotificationAutomations() {
  const router = useRouter();
  const [configs, setConfigs] = useState<Partial<Record<AutomationKey, AutomationConfig>>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<AutomationKey | null>(null);
  const [editingKey, setEditingKey] = useState<AutomationKey | null>(null);
  const [draft, setDraft] = useState<{ title: string; message: string; trigger: string }>({ title: '', message: '', trigger: '' });

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/notification-automations');
      setConfigs(data || {});
    } catch (e) {
      Alert.alert('Failed to load', apiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const save = async (key: AutomationKey, next: AutomationConfig) => {
    setSavingKey(key);
    const prev = configs[key];
    setConfigs((c) => ({ ...c, [key]: next }));
    try {
      await api.put(`/admin/notification-automations/${key}`, next);
    } catch (e) {
      setConfigs((c) => ({ ...c, [key]: prev }));
      Alert.alert('Failed to save', apiError(e));
    } finally {
      setSavingKey(null);
    }
  };

  const toggle = (key: AutomationKey, value: boolean) => {
    const cfg = configs[key];
    if (!cfg) return;
    save(key, { ...cfg, enabled: value });
  };

  const startEdit = (key: AutomationKey) => {
    const cfg = configs[key];
    if (!cfg) return;
    const meta = AUTOMATIONS.find((a) => a.key === key);
    const triggerValue = meta?.triggerField ? cfg[meta.triggerField] : undefined;
    setDraft({ title: cfg.title, message: cfg.message, trigger: triggerValue != null ? String(triggerValue) : '' });
    setEditingKey(key);
  };

  const saveEdit = async () => {
    if (!editingKey) return;
    const cfg = configs[editingKey];
    if (!cfg) return;
    if (!draft.title.trim() || !draft.message.trim()) {
      Alert.alert('Required', 'Enter both a title and a message.');
      return;
    }
    const meta = AUTOMATIONS.find((a) => a.key === editingKey);
    const next: AutomationConfig = { ...cfg, title: draft.title.trim(), message: draft.message.trim() };
    if (meta?.triggerField) {
      const n = parseInt(draft.trigger, 10);
      if (!Number.isFinite(n) || n <= 0) {
        Alert.alert('Invalid value', `Enter a positive number of ${meta.triggerSuffix}.`);
        return;
      }
      (next as any)[meta.triggerField] = n;
    }
    await save(editingKey, next);
    setEditingKey(null);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bg }} edges={['top']}>
      <ScreenHeader
        title="Automations"
        subtitle="Automatic push notifications triggered by devotee activity"
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, alignItems: 'center', paddingBottom: 40 }}>
        <ResponsiveContainer maxWidth={560}>
          {loading ? (
            <Text style={styles.loadingText}>Loading…</Text>
          ) : (
            AUTOMATIONS.map((meta) => {
              const cfg = configs[meta.key];
              if (!cfg) return null;
              const isEditing = editingKey === meta.key;
              return (
                <Surface key={meta.key} elevation="sm" padding="lg" radius="lg" style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.iconWrap, { backgroundColor: theme.colors.secondary + '20' }]}>
                      <Ionicons name={meta.icon} size={22} color={theme.colors.secondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{meta.title}</Text>
                      <Text style={styles.cardDesc}>
                        {meta.triggerField
                          ? `Trigger after ${(cfg as any)[meta.triggerField]} ${meta.triggerSuffix} — ${meta.desc}`
                          : meta.desc}
                      </Text>
                    </View>
                    <Switch
                      value={cfg.enabled}
                      onValueChange={(v) => toggle(meta.key, v)}
                      disabled={savingKey === meta.key}
                      trackColor={{ false: '#ccc', true: theme.colors.secondary + '88' }}
                      thumbColor={cfg.enabled ? theme.colors.secondary : '#888'}
                    />
                  </View>

                  {isEditing ? (
                    <View style={{ marginTop: theme.spacing.md }}>
                      <Input label="Title" value={draft.title} onChangeText={(v) => setDraft((d) => ({ ...d, title: v }))} maxLength={65} />
                      <Input label="Message" value={draft.message} onChangeText={(v) => setDraft((d) => ({ ...d, message: v }))} multiline containerStyle={{ marginBottom: theme.spacing.md }} />
                      {meta.triggerField && (
                        <Input
                          label={meta.triggerLabel}
                          value={draft.trigger}
                          onChangeText={(v) => setDraft((d) => ({ ...d, trigger: v.replace(/[^0-9]/g, '') }))}
                          keyboardType="number-pad"
                        />
                      )}
                      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                        <Button title="Cancel" variant="outline" onPress={() => setEditingKey(null)} style={{ flex: 1 }} />
                        <Button title="Save" variant="primary" loading={savingKey === meta.key} onPress={saveEdit} style={{ flex: 1 }} />
                      </View>
                    </View>
                  ) : (
                    <Button
                      title="Edit"
                      variant="ghost"
                      size="md"
                      icon="pencil-outline"
                      onPress={() => startEdit(meta.key)}
                      style={styles.editBtn}
                    />
                  )}
                </Surface>
              );
            })
          )}
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingText: { color: theme.colors.textMuted, fontSize: 14, marginTop: theme.spacing.xl },
  card: { width: '100%', marginBottom: theme.spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.sm + 2 },
  iconWrap: { width: 40, height: 40, borderRadius: theme.radius.md, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: theme.font.body, fontSize: 15, fontWeight: '700', color: theme.colors.text },
  cardDesc: { fontSize: 12, color: theme.colors.textMuted, marginTop: 2, lineHeight: 17 },
  editBtn: { alignSelf: 'flex-start', marginTop: theme.spacing.sm, paddingHorizontal: 0 },
});
