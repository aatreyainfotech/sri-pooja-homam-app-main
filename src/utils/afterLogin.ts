// Where to go after sign-in / registration (e.g. back to the pooja being booked).
// Kept for 1 hour, used once.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'sph_after_login';
const TTL_MS = 60 * 60 * 1000;

export async function setAfterLogin(path: string) {
  try { await AsyncStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() })); } catch {}
}

export async function takeAfterLogin(): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    await AsyncStorage.removeItem(KEY);
    const v = JSON.parse(raw);
    if (!v?.path || typeof v.path !== 'string' || !v.path.startsWith('/') || Date.now() - (v.at || 0) > TTL_MS) return null;
    return v.path;
  } catch { return null; }
}
