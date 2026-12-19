// Public form: a pujari (archaka) applies with the service agreement.
// Super Admin approves it and creates the pujari account; pujaris cannot self-register.
import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image,
  ActivityIndicator, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, apiError } from '../src/services/api';
import { C, PageHero, Btn, IS_WEB, shadow } from '../src/components/web/ds';
import { FD } from '../src/constants/theme';
import WebFooter from '../src/components/WebFooter';
import ScreenHeader from '../src/components/ui/ScreenHeader';
import { pickPhotoDataUrl } from '../src/utils/pujaImage';
import { AGREEMENT_TERMS, AGREEMENT_VERSION, RENEWAL_FEE, oneYearEnd, printAgreement } from '../src/utils/pujariAgreement';

// local (India) dates, not UTC
const ymd = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const inDays = (n: number) => { const x = new Date(); x.setDate(x.getDate() + n); return ymd(x); };
const nice = (d: string) => { const x = new Date(`${d}T00:00:00`); return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };

export default function PujariApply() {
  const router = useRouter();
  const [form, setForm] = useState({
    from_date: today(),
    full_name: '', address: '', aadhaar: '', mobile: '', upi_id: '', email: '',
  });
  const [photo, setPhoto] = useState('');
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<any>(null);
  const pageRef = useRef<any>(null);
  const scrollTop = () => { try { pageRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' }); } catch {} };

  const set = (k: keyof typeof form) => (v: string) => { setForm((f) => ({ ...f, [k]: v })); setErr(''); };

  const pick = async () => {
    setPicking(true);
    try {
      const d = await pickPhotoDataUrl({ aspect: [4, 5], maxSide: 900 });
      if (d) { setPhoto(d); setErr(''); }
    } catch (e: any) { setErr(e?.message || 'Could not open the photo'); }
    finally { setPicking(false); }
  };

  const submit = async () => {
    const aadhaar = form.aadhaar.replace(/\D/g, '');
    const mobile = form.mobile.replace(/\D/g, '');
    if (form.full_name.trim().length < 3) return setErr('Please enter your full name.');
    if (form.address.trim().length < 10) return setErr('Please enter your full address.');
    if (aadhaar.length !== 12) return setErr('Please enter your 12-digit Aadhaar number.');
    if (!/^[6-9]\d{9}$/.test(mobile)) return setErr('Please enter a valid 10-digit mobile number.');
    if (!/^[\w.-]{2,}@[A-Za-z][\w.-]+$/.test(form.upi_id.trim())) return setErr('Please enter your UPI ID (for example name@okaxis).');
    if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(form.email.trim())) return setErr('Please enter a valid email address.');
    if (!form.from_date || form.from_date < today() || form.from_date > inDays(90)) return setErr('Please choose a start date between today and the next 90 days.');
    if (!photo) return setErr('Please add your photo.');
    if (!accept) return setErr('Please read the agreement and tick "I agree".');
    setBusy(true); setErr('');
    try {
      const body = { ...form, to_date: oneYearEnd(form.from_date), aadhaar, mobile, upi_id: form.upi_id.trim(), email: form.email.trim(), full_name: form.full_name.trim(), address: form.address.trim(), photo, accept_terms: true, agreement_version: AGREEMENT_VERSION };
      const { data } = await api.post('/pujari-applications', body);
      setDone({ ...body, id: data.id, status: 'pending', created_at: data.created_at, accepted_at: data.created_at, from_date: data.from_date || body.from_date, to_date: data.to_date || body.to_date });
      setTimeout(scrollTop, 50);
    } catch (e) { setErr(apiError(e)); }
    finally { setBusy(false); }
  };

  // Agreement period: the pujari picks only the start date; it is always 1 year (free)
  const endDate = oneYearEnd(form.from_date);
  const periodBox = (
    <View style={s.period}>
      <View style={[s.field, { flex: 1, minWidth: 200, marginBottom: 0 }]}>
        <Text style={s.label}>Start date *</Text>
        <View style={s.box}>
          <Ionicons name="calendar-outline" size={17} color={C.royal} />
          {IS_WEB ? React.createElement('input', {
            type: 'date', className: 'sph-date', value: form.from_date, min: today(), max: inDays(90), 'aria-label': 'Start date', 'data-testid': 'pa-from',
            onChange: (e: any) => set('from_date')(e.target.value),
            style: { flex: 1, minWidth: 0, fontSize: 15, border: 'none', outline: 'none', background: 'transparent', color: C.ink, fontFamily: 'inherit', padding: 0, cursor: 'pointer' },
          }) : (
            <TextInput style={s.input} value={form.from_date} onChangeText={set('from_date')} placeholder="YYYY-MM-DD" placeholderTextColor="#A8978C" />
          )}
        </View>
      </View>
      <View style={s.periodInfo}>
        <View style={s.periodRow}>
          <View style={[s.pill, { backgroundColor: '#E6F4EA' }]}><Text style={[s.pillText, { color: '#1B5E20' }]}>1st YEAR FREE</Text></View>
          <Text style={s.periodText}>{nice(form.from_date)} → {nice(endDate)}</Text>
        </View>
        <View style={s.periodRow}>
          <View style={[s.pill, { backgroundColor: '#FFF4D6' }]}><Text style={[s.pillText, { color: '#7A4B00' }]}>FROM 2nd YEAR</Text></View>
          <Text style={s.periodText}>Annual renewal ₹{RENEWAL_FEE.toLocaleString('en-IN')} / year</Text>
        </View>
      </View>
    </View>
  );

  const textField = (label: string, k: keyof typeof form, icon: string, opts: any = {}) => (
    <View style={[s.field, opts.half && { flex: 1, minWidth: 220 }]}>
      <Text style={s.label}>{label} *</Text>
      <View style={[s.box, opts.multiline && { alignItems: 'flex-start', paddingVertical: 10 }]}>
        <Ionicons name={icon as any} size={17} color={C.royal} style={opts.multiline ? { marginTop: 2 } : undefined} />
        <TextInput
          style={[s.input, opts.multiline && { minHeight: 64, textAlignVertical: 'top' }]}
          value={form[k]}
          onChangeText={set(k)}
          placeholder={opts.placeholder}
          placeholderTextColor="#A8978C"
          keyboardType={opts.keyboard}
          autoCapitalize={opts.caps ?? 'none'}
          multiline={opts.multiline}
          maxLength={opts.max}
          testID={`pa-${k}`}
        />
      </View>
      {!!opts.help && <Text style={s.help}>{opts.help}</Text>}
    </View>
  );

  const body = done ? (
    <View style={[s.card, shadow(2), { alignItems: 'center' }]}>
      <View style={s.okIcon}><Ionicons name="checkmark" size={34} color="#fff" /></View>
      <Text style={[s.h2, FD, { textAlign: 'center' }]}>Application sent</Text>
      <Text style={[s.p, { textAlign: 'center' }]}>
        Thank you, {done.full_name}. Your Pujari (Archaka) Service Agreement has been sent to Super Admin for approval.
        After approval, your pujari account is created and you get your sign-in details on {done.mobile}.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, justifyContent: 'center' }}>
        <Btn label="Download agreement (PDF)" icon="download-outline" onPress={() => printAgreement(done)} testID="pa-pdf" />
        <Btn label="Home" variant="outline" onPress={() => router.replace('/' as any)} />
      </View>
    </View>
  ) : (
    <>
      <View style={[s.card, shadow(1)]}>
        <Text style={[s.h2, FD]}>Your details</Text>
        <Text style={s.p}>All fields are required. Pujari accounts are created only by Super Admin after this agreement is approved.</Text>

        <Text style={s.section}>Agreement period · 1 year</Text>
        {periodBox}

        <Text style={s.section}>Personal details</Text>
        <View style={s.photoRow}>
          <TouchableOpacity onPress={pick} style={s.photoBox} testID="pa-photo" accessibilityLabel="Add your photo">
            {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : (
              picking ? <ActivityIndicator color={C.royal} /> : (
                <>
                  <Ionicons name="camera-outline" size={28} color={C.royal} />
                  <Text style={s.photoText}>Add photo *</Text>
                </>
              )
            )}
          </TouchableOpacity>
          <View style={{ flex: 1, minWidth: 0 }}>
            {textField('Full name (as in Aadhaar)', 'full_name', 'person-outline', { placeholder: 'e.g. Ramachandra Sharma', caps: 'words', max: 150 })}
            {!!photo && (
              <TouchableOpacity onPress={pick}><Text style={s.link}>Change photo</Text></TouchableOpacity>
            )}
          </View>
        </View>
        {textField('Full address', 'address', 'home-outline', { placeholder: 'House no, street, village / town, district, state, PIN', multiline: true, caps: 'sentences', max: 600 })}
        <View style={s.row}>
          {textField('Aadhaar number', 'aadhaar', 'card-outline', { placeholder: '12 digits', keyboard: 'number-pad', max: 14, half: true, help: 'Used only to verify your identity. Shown only to Super Admin.' })}
          {textField('Mobile number', 'mobile', 'call-outline', { placeholder: '10 digits', keyboard: 'phone-pad', max: 13, half: true })}
        </View>
        <View style={s.row}>
          {textField('UPI ID (for your payments)', 'upi_id', 'wallet-outline', { placeholder: 'name@okaxis', half: true, max: 100 })}
          {textField('Email', 'email', 'mail-outline', { placeholder: 'you@example.com', keyboard: 'email-address', half: true, max: 200 })}
        </View>
      </View>

      <View style={[s.card, shadow(1)]}>
        <Text style={[s.h2, FD]}>Service agreement</Text>
        <Text style={s.p}>Please read the terms. You can download a copy (PDF) after you send the form.</Text>
        <View style={s.feeNote}>
          <View style={[s.pill, { backgroundColor: '#E6F4EA' }]}><Text style={[s.pillText, { color: '#1B5E20' }]}>1st YEAR FREE</Text></View>
          <Ionicons name="arrow-forward" size={14} color={C.muted} />
          <View style={[s.pill, { backgroundColor: '#FFF4D6' }]}><Text style={[s.pillText, { color: '#7A4B00' }]}>FROM 2nd YEAR</Text></View>
          <Text style={s.periodText}>Annual renewal ₹{RENEWAL_FEE.toLocaleString('en-IN')} / year</Text>
        </View>
        <View style={s.terms}>
          {AGREEMENT_TERMS.map((t, i) => (
            <Text key={t.title} style={s.term}><Text style={{ fontWeight: '800', color: C.deep }}>{i + 1}. {t.title}. </Text>{t.text}</Text>
          ))}
        </View>
        <TouchableOpacity onPress={() => { setAccept(!accept); setErr(''); }} style={s.check} testID="pa-accept" accessibilityRole="checkbox" accessibilityState={{ checked: accept }}>
          <View style={[s.checkBox, accept && { backgroundColor: C.royal, borderColor: C.royal }]}>
            {accept && <Ionicons name="checkmark" size={16} color="#fff" />}
          </View>
          <Text style={s.checkText}>I have read the Pujari (Archaka) Service Agreement and I agree to all its terms. The details I gave are true.</Text>
        </TouchableOpacity>

        {!!err && (
          <View style={s.err}><Ionicons name="alert-circle" size={17} color="#B3261E" /><Text style={s.errText}>{err}</Text></View>
        )}
        <TouchableOpacity onPress={submit} disabled={busy} style={[s.submit, busy && { opacity: 0.7 }]} testID="pa-submit">
          {busy ? <ActivityIndicator color="#fff" /> : <Ionicons name="paper-plane-outline" size={18} color="#fff" />}
          <Text style={s.submitText}>Send to Super Admin for approval</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(auth)/login' as any)} style={{ alignSelf: 'center', marginTop: 12 }}>
          <Text style={s.link}>Already approved? Sign in</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  if (IS_WEB) {
    return (
      <View ref={pageRef} style={{ flex: 1, backgroundColor: C.ivory, overflowY: 'auto' } as any}>
        <PageHero
          eyebrow="For pujaris · archakas"
          title="Pujari Registration"
          sub="Fill the Pujari (Archaka) Service Agreement. Super Admin reviews it and creates your pujari account."
          onBack={() => router.back()}
          backLabel="Home"
          compact
        />
        <View style={s.wrap}>{body}</View>
        <WebFooter />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.ivory }} edges={['top']}>
      <ScreenHeader title="Pujari Registration" onBack={() => router.back()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{body}</ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 820, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 28, gap: 20 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 20, borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)', marginBottom: 16 },
  h2: { fontSize: 22, color: C.ink, marginBottom: 4 },
  p: { fontSize: 14, color: C.body, lineHeight: 21 },
  section: { fontSize: 11.5, fontWeight: '800', color: '#B8862F', letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 18, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  field: { marginBottom: 12 },
  label: { fontSize: 12.5, fontWeight: '700', color: C.ink, marginBottom: 6 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: 'rgba(122,36,36,0.18)', backgroundColor: '#FFFDF8', borderRadius: 12, paddingHorizontal: 12, minHeight: 48 },
  input: { flex: 1, minWidth: 0, fontSize: 15, color: C.ink, paddingVertical: 10, ...(IS_WEB ? { outlineStyle: 'none' } as any : {}) },
  help: { fontSize: 11.5, color: C.muted, marginTop: 5 },
  feeNote: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: '#FFFBF0', borderWidth: 1, borderColor: 'rgba(212,166,74,0.45)' },
  period: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end', padding: 14, borderRadius: 14, backgroundColor: '#FBF6EC', borderWidth: 1, borderColor: 'rgba(212,166,74,0.35)' },
  periodInfo: { flex: 1.3, minWidth: 230, gap: 8 },
  periodRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  pill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6 },
  periodText: { fontSize: 14, color: C.ink, fontWeight: '700' },
  photoRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  photoBox: { width: 96, height: 120, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.gold, backgroundColor: '#FBF3E4', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', gap: 4 },
  photoText: { fontSize: 11.5, color: C.royal, fontWeight: '700' },
  link: { color: C.royal, fontWeight: '700', fontSize: 13.5, textDecorationLine: 'underline' },
  terms: { marginTop: 12, padding: 14, backgroundColor: '#FBF6EC', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(212,166,74,0.3)', gap: 8, maxHeight: 360, ...(IS_WEB ? { overflowY: 'auto' } as any : {}) },
  term: { fontSize: 13, color: C.body, lineHeight: 20 },
  check: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 16 },
  checkBox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkText: { flex: 1, fontSize: 14, color: C.ink, lineHeight: 21, fontWeight: '600' },
  err: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#FDECEA', borderRadius: 10, padding: 11, marginTop: 14 },
  errText: { flex: 1, color: '#B3261E', fontSize: 13.5, fontWeight: '600' },
  submit: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: C.royal, borderRadius: 14, paddingVertical: 15, marginTop: 16 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  okIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#2E7D32', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
});
