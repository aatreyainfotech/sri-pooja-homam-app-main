import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

export const isJitsiStream = (s: any) =>
  s?.provider === 'jitsi' || /^https:\/\/meet\.(jit\.si|aatreya\.org)\//i.test(String(s?.stream_url || ''));

/**
 * Open a Jitsi Meet room in the browser - no Jitsi app needed (disableDeepLinking stops the
 * "download the app" page on phones). Devotees join with camera and mic off.
 */
export function openJitsi(url: string, role: 'pujari' | 'devotee', name?: string, email?: string) {
  const cfg = ['config.prejoinPageEnabled=false', 'config.disableDeepLinking=true'];
  if (role === 'devotee') cfg.push('config.startWithVideoMuted=true', 'config.startWithAudioMuted=true');
  if (name) cfg.push(`userInfo.displayName=${encodeURIComponent(JSON.stringify(name))}`);
  if (email) cfg.push(`userInfo.email=${encodeURIComponent(JSON.stringify(email))}`);
  const full = `${url}#${cfg.join('&')}`;
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.open(full, '_blank', 'noopener');
    return;
  }
  // App: opens inside an in-app browser tab, so the user stays in Sri Pooja Homam.
  WebBrowser.openBrowserAsync(full).catch(() => {});
}
