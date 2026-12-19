import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert, Image, useWindowDimensions,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useSafeBack } from '../../src/hooks/useSafeBack';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, apiError } from '../../src/services/api';
import { theme, FD, FT } from '../../src/constants/theme';
import Input from '../../src/components/ui/Input';
import Button from '../../src/components/ui/Button';
import Surface from '../../src/components/ui/Surface';

export default function Register() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [form, setForm] = useState({
    full_name: '', mobile: '', email: '', address: '', city: '', pincode: '', password: '',
  });
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const splitWeb = Platform.OS === 'web' && width >= 900;

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async () => {
    for (const [k, v] of Object.entries(form)) {
      if (!v.trim()) {
        Alert.alert('Required', `Please fill ${k.replace('_', ' ')}`);
        return;
      }
    }
    if (form.mobile.length !== 10) {
      Alert.alert('Invalid', 'Mobile must be 10 digits');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      const params: any = { mobile: form.mobile };
      if (data.otp_mock) params.otp_mock = data.otp_mock;
      if (data.delivery_failed) params.delivery_failed = '1';
      if (data.delivery_failed) {
        Alert.alert(
          'WhatsApp Delivery Failed',
          'Registration saved, but OTP could not be sent via WhatsApp.\n\nPlease tap "Resend OTP" on the next screen to try again.',
          [{ text: 'OK', onPress: () => router.push({ pathname: '/(auth)/verify-otp', params }) }]
        );
      } else {
        router.push({ pathname: '/(auth)/verify-otp', params });
      }
    } catch (e) {
      Alert.alert('Registration failed', apiError(e));
    } finally {
      setLoading(false);
    }
  };

  const fields: { key: keyof typeof form; label: string; icon: any; keyboardType?: any; secure?: boolean; maxLen?: number }[] = [
    { key: 'full_name', label: 'Full Name', icon: 'person-outline' },
    { key: 'mobile', label: 'Mobile Number', icon: 'call-outline', keyboardType: 'phone-pad', maxLen: 10 },
    { key: 'email', label: 'Email', icon: 'mail-outline', keyboardType: 'email-address' },
    { key: 'address', label: 'Full Address', icon: 'home-outline' },
    { key: 'city', label: 'City', icon: 'location-outline' },
    { key: 'pincode', label: 'Pincode', icon: 'keypad-outline', keyboardType: 'number-pad', maxLen: 6 },
    { key: 'password', label: 'Password', icon: 'lock-closed-outline', secure: true },
  ];

  const renderField = (f: (typeof fields)[number]) => (
    <Input
      key={f.key}
      testID={`register-${f.key}-input`}
      icon={f.icon}
      value={form[f.key]}
      onChangeText={(v) => set(f.key, v)}
      placeholder={f.label}
      keyboardType={f.keyboardType ?? 'default'}
      secureTextEntry={!!f.secure}
      autoCapitalize={f.key === 'email' ? 'none' : 'sentences'}
      maxLength={f.maxLen}
    />
  );

  const legal = (
    <View style={styles.legalNote}>
      <Text style={styles.legalText}>By registering you agree to our </Text>
      <Link href="/legal/terms" asChild>
        <TouchableOpacity><Text style={styles.legalLink}>Terms of Service</Text></TouchableOpacity>
      </Link>
      <Text style={styles.legalText}>, </Text>
      <Link href="/legal/privacy-policy" asChild>
        <TouchableOpacity><Text style={styles.legalLink}>Privacy Policy</Text></TouchableOpacity>
      </Link>
      <Text style={styles.legalText}> and </Text>
      <Link href="/legal/refund" asChild>
        <TouchableOpacity><Text style={styles.legalLink}>Refund Policy</Text></TouchableOpacity>
      </Link>
    </View>
  );

  // Desktop web: brand panel + two-column form (same look as Sign In)
  if (splitWeb) {
    const byKey = (k: string) => fields.find((f) => f.key === k)!;
    const pairs: string[][] = [['full_name', 'mobile'], ['email', 'city'], ['address'], ['pincode', 'password']];
    return (
      <View style={styles.split}>
        <LinearGradient colors={['#2B0A0A', '#5B1717', '#7A2424']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.brand}>
          <Text style={styles.brandOm}>ॐ</Text>
          <View style={{ maxWidth: 420 }}>
            <Image source={require('../../assets/images/icon.png')} style={styles.brandLogo} />
            <Text style={[styles.brandTe, FT]}>శ్రీ పూజా హోమం</Text>
            <Text style={[styles.brandHeading, FD]}>Join the Sri Pooja Homam family</Text>
            <Text style={styles.brandSub}>Create your free account in a minute and verify it with a WhatsApp OTP.</Text>
            {[
              { i: 'flower-outline', t: 'Book poojas & homams with verified pujaris' },
              { i: 'videocam-outline', t: 'Watch live darshan from temples across India' },
              { i: 'receipt-outline', t: 'Keep every booking and receipt in one place' },
              { i: 'lock-closed-outline', t: 'Secure Razorpay payments' },
            ].map((b) => (
              <View key={b.t} style={styles.brandItem}>
                <View style={styles.brandIcon}><Ionicons name={b.i as any} size={17} color="#F3D38B" /></View>
                <Text style={styles.brandItemText}>{b.t}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.brandCopy}>© {new Date().getFullYear()} Aatreya Infotech Systems LLP</Text>
        </LinearGradient>

        <ScrollView style={{ flex: 1.1, backgroundColor: '#FFF9EF' }} contentContainerStyle={styles.formSide} keyboardShouldPersistTaps="handled">
          <View style={styles.formBox}>
            <TouchableOpacity testID="register-back-btn" onPress={() => safeBack('/(auth)/login')} style={styles.backDark}>
              <Ionicons name="chevron-back" size={18} color={theme.colors.primary} />
              <Text style={styles.backDarkText}>Back</Text>
            </TouchableOpacity>
            <Text style={[styles.formTitle, FD]}>Create Account</Text>
            <Text style={styles.formSub}>All fields are required.</Text>
            {pairs.map((row) => (
              <View key={row.join()} style={{ flexDirection: 'row', gap: 14 }}>
                {row.map((k) => <View key={k} style={{ flex: 1 }}>{renderField(byKey(k))}</View>)}
              </View>
            ))}
            <Button
              testID="register-submit-btn"
              title="Send WhatsApp OTP"
              icon="logo-whatsapp"
              iconPosition="right"
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              onPress={onSubmit}
              style={{ marginTop: theme.spacing.xs }}
            />
            <Text style={styles.info}>We'll send a 6-digit OTP to your WhatsApp to verify your mobile.</Text>
            {legal}
            <View style={styles.haveAcc}>
              <Text style={styles.legalText}>Pujari / Archaka? </Text>
              <TouchableOpacity onPress={() => router.push('/pujari-apply' as any)}><Text style={[styles.legalLink, { fontSize: 14 }]}>Apply with the service agreement</Text></TouchableOpacity>
            </View>
            <View style={styles.haveAcc}>
              <Text style={styles.legalText}>Already registered? </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity><Text style={[styles.legalLink, { fontSize: 14 }]}>Sign in</Text></TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark, theme.colors.bgDark]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity testID="register-back-btn" onPress={() => safeBack('/(auth)/login')} style={styles.back} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="chevron-back" size={24} color="#FDFBF7" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>

            <Text style={[styles.title, FD]}>Create Account</Text>
            <Text style={styles.subtitle}>Join Sri Pooja Homam family</Text>

            <Surface elevation="lg" padding="lg" radius="xl" style={styles.card}>
              {fields.map(renderField)}

              <Button
                testID="register-submit-btn"
                title="Send WhatsApp OTP"
                icon="logo-whatsapp"
                iconPosition="right"
                variant="secondary"
                size="lg"
                fullWidth
                loading={loading}
                onPress={onSubmit}
                style={{ marginTop: theme.spacing.xs }}
              />

              <Text style={styles.info}>📱 We'll send a 6-digit OTP to verify your mobile</Text>

              {legal}
            </Surface>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  split: { flex: 1, flexDirection: 'row', minHeight: '100%' as any },
  brand: { flex: 1, padding: 56, justifyContent: 'space-between', overflow: 'hidden' },
  brandOm: { position: 'absolute', right: -30, bottom: -60, fontSize: 360, color: 'rgba(212,166,74,0.07)' },
  brandLogo: { width: 64, height: 64, borderRadius: 16, borderWidth: 2, borderColor: 'rgba(212,166,74,0.6)', marginBottom: 18 },
  brandTe: { color: '#F3D38B', fontSize: 22, fontWeight: '700' },
  brandHeading: { color: '#FFF6E8', fontSize: 38, lineHeight: 46, fontWeight: '700', marginTop: 10 },
  brandSub: { color: 'rgba(255,246,232,0.75)', fontSize: 15.5, lineHeight: 24, marginTop: 12, marginBottom: 26 },
  brandItem: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  brandIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(212,166,74,0.14)', borderWidth: 1, borderColor: 'rgba(212,166,74,0.4)', alignItems: 'center', justifyContent: 'center' },
  brandItemText: { color: 'rgba(255,246,232,0.88)', fontSize: 15, flex: 1 },
  brandCopy: { color: 'rgba(255,246,232,0.45)', fontSize: 12 },
  formSide: { flexGrow: 1, justifyContent: 'center', padding: 40 },
  formBox: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  backDark: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginBottom: 16 },
  backDarkText: { color: theme.colors.primary, fontSize: 14, fontWeight: '700' },
  formTitle: { color: '#2B1414', fontSize: 34, fontWeight: '700' },
  formSub: { color: theme.colors.textMuted, fontSize: 14, marginTop: 4, marginBottom: 22 },
  haveAcc: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 18 },
  scroll: {
    padding: 24, paddingBottom: 40,
    ...(Platform.OS === 'web' ? { maxWidth: 520, alignSelf: 'center', width: '100%' } as any : {}),
  },
  back: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 2 },
  backText: { color: '#FDFBF7', fontSize: 15 },
  title: { ...theme.typography.h1, color: theme.colors.secondary, marginTop: 8 },
  subtitle: { fontSize: 14, color: 'rgba(253,251,247,0.7)', marginBottom: 20 },
  card: {
    backgroundColor: theme.colors.bgPaper,
    borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)',
  },
  info: { textAlign: 'center', color: theme.colors.textMuted, fontSize: 12, marginTop: 14 },
  legalNote: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    marginTop: 16, paddingHorizontal: 4,
  },
  legalText: { fontSize: 12, color: theme.colors.textMuted },
  legalLink: { fontSize: 12, color: theme.colors.primary, fontWeight: '600', textDecorationLine: 'underline' },
});
