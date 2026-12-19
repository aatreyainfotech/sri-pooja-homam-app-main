// 5 Dec 2026: change own password. Pujaris approved with a temporary WhatsApp password are sent
// here (force=1) until they set their own password.
import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../src/hooks/useSafeBack';
import { useAuth } from '../src/context/AuthContext';
import { api, apiError } from '../src/services/api';
import { theme } from '../src/constants/theme';
import { notify } from '../src/utils/notify';
import ScreenHeader from '../src/components/ui/ScreenHeader';

export default function ChangePassword() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, setUser, logout } = useAuth();
  const forced = !!user?.must_change_password;
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (!user) {
    return (
      <SafeAreaView style={s.page} edges={['top']}>
        <ScreenHeader title="Change Password" onBack={() => safeBack('/(tabs)/profile')} />
        <View style={s.center}>
          <Text style={s.help}>Please sign in first.</Text>
          <TouchableOpacity style={s.btn} onPress={() => router.replace('/(auth)/login' as any)}>
            <Text style={s.btnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const save = async () => {
    setErr('');
    if (!cur) return setErr(forced ? 'Enter the temporary password from WhatsApp.' : 'Enter your current password.');
    if (pw.length < 6) return setErr('New password must be at least 6 characters.');
    if (pw !== pw2) return setErr('The two new passwords do not match.');
    if (pw === cur) return setErr('New password must be different from the current one.');
    setBusy(true);
    try {
      await api.post('/auth/change-password', { current_password: cur, new_password: pw });
      setUser({ ...user, must_change_password: false });
      notify('Password changed', 'Use your new password the next time you sign in.');
      if (forced) router.replace((user.role === 'poojari' ? '/(tabs)/pujari' : '/(tabs)') as any);
      else safeBack('/(tabs)/profile');
    } catch (e) {
      setErr(apiError(e));
    } finally {
      setBusy(false);
    }
  };

  const Field = ({ label, value, onChange, id }: { label: string; value: string; onChange: (t: string) => void; id: string }) => (
    <View style={{ marginTop: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.inputRow}>
        <TextInput
          value={value} onChangeText={onChange} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
          style={s.input} testID={id} placeholderTextColor={theme.colors.textMuted}
        />
        <TouchableOpacity onPress={() => setShow((v) => !v)} style={s.eye} hitSlop={8}>
          <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={s.page} edges={['top']}>
      <ScreenHeader title="Change Password" onBack={forced ? undefined : () => safeBack('/(tabs)/profile')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <View style={s.card}>
            {forced ? (
              <View style={s.notice}>
                <Ionicons name="logo-whatsapp" size={20} color="#1B7F3B" />
                <Text style={s.noticeText}>
                  Namaste {user.full_name}. You signed in with the temporary password sent on WhatsApp.
                  Please set your own password to continue.
                </Text>
              </View>
            ) : (
              <Text style={s.help}>Signed in as {user.mobile}</Text>
            )}
            {/* Fields are rendered via a function call (not <Field/>) so typing keeps focus. */}
            {Field({ label: forced ? 'Temporary password (from WhatsApp)' : 'Current password', value: cur, onChange: setCur, id: 'cp-current' })}
            {Field({ label: 'New password (at least 6 characters)', value: pw, onChange: setPw, id: 'cp-new' })}
            {Field({ label: 'Confirm new password', value: pw2, onChange: setPw2, id: 'cp-confirm' })}
            {!!err && <Text style={s.err} testID="cp-error">{err}</Text>}
            <TouchableOpacity style={[s.btn, busy && { opacity: 0.7 }]} onPress={save} disabled={busy} testID="cp-save">
              {busy ? <ActivityIndicator color="#fff" /> : <Ionicons name="lock-closed" size={18} color="#fff" />}
              <Text style={s.btnText}>Save new password</Text>
            </TouchableOpacity>
            {forced && (
              <TouchableOpacity onPress={() => logout().then(() => router.replace('/(auth)/login' as any))} style={s.later}>
                <Text style={s.laterText}>Sign out</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  body: { padding: 16, alignItems: 'stretch' },
  card: { width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: theme.colors.border },
  notice: { flexDirection: 'row', gap: 10, backgroundColor: '#E8F5E9', borderRadius: 12, padding: 12, alignItems: 'flex-start' },
  noticeText: { flex: 1, fontSize: 14, color: '#1B4D2B', lineHeight: 20 },
  help: { fontSize: 13, color: theme.colors.textMuted },
  label: { fontSize: 11.5, fontWeight: '800', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, borderRadius: 10, backgroundColor: '#FFFDF8', marginTop: 6 },
  input: { flex: 1, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15, color: theme.colors.text },
  eye: { paddingHorizontal: 12 },
  err: { color: theme.colors.danger, marginTop: 12, fontSize: 13, fontWeight: '600' },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primary, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 20, marginTop: 18 },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  later: { alignSelf: 'center', marginTop: 14, padding: 6 },
  laterText: { color: theme.colors.textMuted, fontWeight: '700', fontSize: 13 },
});
