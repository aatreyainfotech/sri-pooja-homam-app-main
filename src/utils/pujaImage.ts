// Puja Vidhanam photos: Super Admin picks a photo, it is shrunk on the device and
// uploaded on its own (the API accepts at most ~1 MB per request), and the puja
// stores only the returned address (/api/puja-library/images/<id>).
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../services/api';

const ROOT = String(api.defaults.baseURL || '').replace(/\/api\/?$/, '');
const MAX_BYTES = 650 * 1024;

/** Full address for an image stored by the library (or any https link). */
export function pujaImg(u?: string | null): string {
  if (!u) return '';
  return u.startsWith('/api/') ? ROOT + u : u;
}

const b64Bytes = (dataUrl: string) => Math.floor(((dataUrl.split(',')[1] || '').length * 3) / 4);

/** Web: draw the photo smaller on a canvas until the JPEG fits. */
async function shrinkOnWeb(src: string, maxSide: number): Promise<string> {
  const img: HTMLImageElement = await new Promise((res, rej) => {
    const i = new window.Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('The photo could not be opened'));
    i.src = src;
  });
  let side = maxSide;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);   // transparent PNGs get a white background
    ctx.drawImage(img, 0, 0, w, h);
    const out = cv.toDataURL('image/jpeg', attempt < 2 ? 0.82 : 0.72);
    if (b64Bytes(out) <= MAX_BYTES) return out;
    side = Math.round(side * 0.75);
  }
  throw new Error('The photo is too large; please choose a smaller one');
}

/**
 * Opens the photo picker, shrinks and uploads the chosen photo.
 * Returns the stored address, or null when the admin cancels.
 */
export async function pickAndUploadPujaImage(opts: { aspect?: [number, number]; maxSide?: number } = {}): Promise<string | null> {
  const dataUrl = await pickPhotoDataUrl(opts);
  if (!dataUrl) return null;
  const { data } = await api.post('/admin/puja-images', { data_url: dataUrl });
  return data.url as string;
}

/** Opens the photo picker and returns the photo shrunk to a small JPEG (data URL), or null. */
export async function pickPhotoDataUrl(opts: { aspect?: [number, number]; maxSide?: number } = {}): Promise<string | null> {
  const web = Platform.OS === 'web';
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'] as any,
    quality: web ? 1 : 0.5,
    base64: !web,
    allowsEditing: !web && !!opts.aspect,
    aspect: opts.aspect,
  });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  let dataUrl: string;
  if (web) {
    dataUrl = await shrinkOnWeb(a.uri, opts.maxSide || 1600);
  } else {
    if (!a.base64) throw new Error('The photo could not be read');
    dataUrl = `data:${a.mimeType || 'image/jpeg'};base64,${a.base64}`;
    if (b64Bytes(dataUrl) > MAX_BYTES) throw new Error('The photo is too large. Please crop it smaller or choose another photo.');
  }
  return dataUrl;
}
