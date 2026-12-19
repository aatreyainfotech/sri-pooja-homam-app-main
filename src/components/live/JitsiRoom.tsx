import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Platform, PermissionsAndroid, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WebView from 'react-native-webview';
import { api, apiError } from '../../services/api';
import { openJitsi } from '../../utils/jitsi';

type Join = { url: string; jwt: string | null; role: 'pujari' | 'devotee' };

// Android System WebView adds "; wv" to its user agent; Jitsi then shows "browser not supported".
const CHROME_MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

function roomAddress(j: Join) {
  // Join screen is switched off in the server's config.js (turning it off here stops the camera from starting).
  const cfg = ['config.disableDeepLinking=true'];
  if (j.role === 'devotee') cfg.push('config.startWithVideoMuted=true', 'config.startWithAudioMuted=true');
  return `${j.url}${j.jwt ? `?jwt=${encodeURIComponent(j.jwt)}` : ''}#${cfg.join('&')}`;
}

/** The live pooja video, shown inside Sri Pooja Homam (our own Jitsi server, meet.aatreya.org). */
export default function JitsiRoom({ streamId, style }: { streamId: string; style?: any }) {
  const [join, setJoin] = useState<Join | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(Platform.OS !== 'android');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await api.get(`/live-streams/${streamId}/jitsi-join`);
        if (!alive) return;
        if (Platform.OS === 'android') {
          // The pujari needs camera + mic; devotees only need permission so the page can start.
          const perms = data.role === 'pujari'
            ? [PermissionsAndroid.PERMISSIONS.CAMERA, PermissionsAndroid.PERMISSIONS.RECORD_AUDIO]
            : [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
          try { await PermissionsAndroid.requestMultiple(perms); } catch {}
          if (alive) setReady(true);
        }
        setJoin(data);
      } catch (e) {
        if (alive) setError(apiError(e));
      }
    })();
    return () => { alive = false; };
  }, [streamId]);

  if (error) {
    return (
      <View style={[styles.center, style]}>
        <Ionicons name="alert-circle" size={36} color="#E6A23C" />
        <Text style={styles.msg}>{error}</Text>
      </View>
    );
  }
  if (!join || !ready) {
    return (
      <View style={[styles.center, style]}>
        <ActivityIndicator color="#D4A64A" size="large" />
        <Text style={styles.msg}>Connecting to the live pooja…</Text>
      </View>
    );
  }

  // Rooms on the public meet.jit.si server (made before our own server) cannot be shown inside the app.
  if (!join.jwt) {
    return (
      <View style={[styles.center, style]}>
        <TouchableOpacity style={styles.btn} onPress={() => openJitsi(join.url, join.role)}>
          <Ionicons name="play-circle" size={24} color="#2B0C0C" />
          <Text style={styles.btnText}>Join Live Pooja</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const src = roomAddress(join);
  if (Platform.OS === 'web') {
    return (
      <View style={style}>
        <iframe
          src={src}
          title="Live Pooja"
          allow="camera; microphone; fullscreen; autoplay; display-capture"
          allowFullScreen
          style={{ width: '100%', height: '100%', border: 'none', background: '#000' } as any}
        />
      </View>
    );
  }
  return (
    <View style={style}>
      <WebView
        source={{ uri: src }}
        style={{ flex: 1, backgroundColor: '#000' }}
        userAgent={CHROME_MOBILE_UA}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        mediaCapturePermissionGrantType="grant"
        originWhitelist={['https://*']}
        onError={() => setError('Could not load the live pooja. Please check your internet and try again.')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: '#000' },
  msg: { color: '#fff', fontSize: 14, textAlign: 'center' },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#D4A64A', paddingHorizontal: 22, paddingVertical: 14, borderRadius: 999 },
  btnText: { color: '#2B0C0C', fontWeight: '800', fontSize: 17 },
});
