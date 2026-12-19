// Convert Telugu-script text (mantras, shlokas) into other Indian scripts,
// letter by letter, so the Sanskrit sound stays the same.
//
// Devanagari, Bengali, Kannada and Malayalam share Telugu's Unicode layout, so
// most letters map by a fixed offset. Tamil has fewer consonants, so it uses
// its own table (ka/kha/ga/gha -> க, ś -> ச, with the Grantha letters ஜ ஷ ஸ ஹ).
// English uses IAST romanisation (ā ī ū ṛ ṁ ḥ ś ṣ ...).

export type PujaLang = 'te' | 'en' | 'hi' | 'ta' | 'kn' | 'ml' | 'bn' | 'mr';

export const PUJA_LANGS: { code: PujaLang; label: string; native: string; speech: string }[] = [
  { code: 'te', label: 'Telugu', native: 'తెలుగు', speech: 'te-IN' },
  { code: 'en', label: 'English', native: 'English', speech: 'en-IN' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', speech: 'hi-IN' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', speech: 'ta-IN' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', speech: 'kn-IN' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', speech: 'ml-IN' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', speech: 'bn-IN' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', speech: 'mr-IN' },
];

// Web font stack per script (fonts are loaded in app/+html.tsx).
export const SCRIPT_FONT: Record<PujaLang, string> = {
  te: "'Noto Serif Telugu', 'DM Sans', serif",
  en: "'DM Sans', system-ui, sans-serif",
  hi: "'Noto Sans Devanagari', 'DM Sans', sans-serif",
  mr: "'Noto Sans Devanagari', 'DM Sans', sans-serif",
  ta: "'Noto Sans Tamil', 'DM Sans', sans-serif",
  kn: "'Noto Sans Kannada', 'DM Sans', sans-serif",
  ml: "'Noto Sans Malayalam', 'DM Sans', sans-serif",
  bn: "'Noto Sans Bengali', 'DM Sans', sans-serif",
};

const TE = 0x0c00;
const isTelugu = (cp: number) => cp >= 0x0c00 && cp <= 0x0c7f;

// ── offset scripts ─────────────────────────────────────────────────────────
const OFFSET_BASE: Partial<Record<PujaLang, number>> = { hi: 0x0900, mr: 0x0900, bn: 0x0980, kn: 0x0c80, ml: 0x0d00 };

// Telugu short e/o have no Sanskrit equivalent in Devanagari/Bengali: use long e/o.
const SHORT_TO_LONG: Record<number, number> = { 0x0c0e: 0x0c0f, 0x0c12: 0x0c13, 0x0c46: 0x0c47, 0x0c4a: 0x0c4b };
const DROP = new Set([0x0c55, 0x0c56]); // Telugu length marks
const BENGALI_FIX: Record<number, number> = { 0x0c35: 0x09ac, 0x0c33: 0x09b2, 0x0c31: 0x09b0, 0x0c34: 0x09b2 };

const isLetter = (cp: number | undefined) => cp !== undefined && isTelugu(cp) && cp !== 0x0c4d;
// Malayalam chillu letters for a consonant + virama at the end of a syllable.
const ML_CHILLU: Record<number, string> = { 0x0c30: 'ർ', 0x0c28: 'ൻ', 0x0c32: 'ൽ', 0x0c23: 'ൺ', 0x0c33: 'ൾ' };

function offsetConvert(text: string, lang: PujaLang): string {
  const base = OFFSET_BASE[lang]!;
  const cps = Array.from(text).map((c) => c.codePointAt(0)!);
  let out = '';
  for (let i = 0; i < cps.length; i++) {
    let cp = cps[i];
    if (!isTelugu(cp)) { out += String.fromCodePoint(cp); continue; }
    if (DROP.has(cp)) continue;
    const prev = cps[i - 1], next = cps[i + 1], after = cps[i + 2];
    if ((lang === 'hi' || lang === 'mr' || lang === 'bn') && SHORT_TO_LONG[cp]) cp = SHORT_TO_LONG[cp];
    if (lang === 'bn') {
      if (BENGALI_FIX[cp]) { out += String.fromCodePoint(BENGALI_FIX[cp]); continue; }
      // ya inside a word (not after virama) is written য়
      if (cp === 0x0c2f && isLetter(prev) && prev !== 0x0c4d) { out += 'য়'; continue; }
      // word-final t + virama is written ৎ
      if (cp === 0x0c24 && next === 0x0c4d && !isLetter(after)) { out += 'ৎ'; i++; continue; }
    }
    if (lang === 'ml' && next === 0x0c4d) {
      // ര് before another consonant, and n/l/ṇ/ḷ at a word end, become chillu letters
      if (cp === 0x0c30 && isLetter(after) && after !== 0x0c30) { out += 'ർ'; i++; continue; }
      if (ML_CHILLU[cp] && cp !== 0x0c30 && !isLetter(after)) { out += ML_CHILLU[cp]; i++; continue; }
      if (cp === 0x0c2e && !isLetter(after)) { out += 'ം'; i++; continue; }   // final m -> anusvara
    }
    out += String.fromCodePoint(cp - TE + base);
  }
  return out;
}

// ── Tamil ──────────────────────────────────────────────────────────────────
const TA_CONS: Record<number, string> = {
  0x0c15: 'க', 0x0c16: 'க', 0x0c17: 'க', 0x0c18: 'க', 0x0c19: 'ங',
  0x0c1a: 'ச', 0x0c1b: 'ச', 0x0c1c: 'ஜ', 0x0c1d: 'ஜ', 0x0c1e: 'ஞ',
  0x0c1f: 'ட', 0x0c20: 'ட', 0x0c21: 'ட', 0x0c22: 'ட', 0x0c23: 'ண',
  0x0c24: 'த', 0x0c25: 'த', 0x0c26: 'த', 0x0c27: 'த', 0x0c28: 'ந',
  0x0c2a: 'ப', 0x0c2b: 'ப', 0x0c2c: 'ப', 0x0c2d: 'ப', 0x0c2e: 'ம',
  0x0c2f: 'ய', 0x0c30: 'ர', 0x0c31: 'ற', 0x0c32: 'ல', 0x0c33: 'ள', 0x0c34: 'ழ',
  0x0c35: 'வ', 0x0c36: 'ச', 0x0c37: 'ஷ', 0x0c38: 'ஸ', 0x0c39: 'ஹ',
};
const TA_VOWEL: Record<number, string> = {
  0x0c05: 'அ', 0x0c06: 'ஆ', 0x0c07: 'இ', 0x0c08: 'ஈ', 0x0c09: 'உ', 0x0c0a: 'ஊ',
  0x0c0b: 'ரு', 0x0c60: 'ரூ', 0x0c0e: 'எ', 0x0c0f: 'ஏ', 0x0c10: 'ஐ', 0x0c12: 'ஒ', 0x0c13: 'ஓ', 0x0c14: 'ஔ',
};
const TA_SIGN: Record<number, string> = {
  0x0c3e: 'ா', 0x0c3f: 'ி', 0x0c40: 'ீ', 0x0c41: 'ு', 0x0c42: 'ூ',
  0x0c43: '்ரு', 0x0c44: '்ரூ', 0x0c46: 'ெ', 0x0c47: 'ே', 0x0c48: 'ை', 0x0c4a: 'ொ', 0x0c4b: 'ோ', 0x0c4c: 'ௌ',
  0x0c4d: '்',
};
// Anusvara takes the nasal of the following consonant's class.
function taNasal(next: number | undefined): string {
  if (next === undefined) return 'ம்';
  if (next >= 0x0c15 && next <= 0x0c18) return 'ங்';
  if (next >= 0x0c1a && next <= 0x0c1d) return 'ஞ்';
  if (next >= 0x0c1f && next <= 0x0c22) return 'ண்';
  if (next >= 0x0c24 && next <= 0x0c27) return 'ந்';
  return 'ம்';
}

function toTamil(text: string): string {
  const cps = Array.from(text).map((c) => c.codePointAt(0)!);
  let out = '';
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    if (!isTelugu(cp)) { out += String.fromCodePoint(cp); continue; }
    // శ్రీ is written ஸ்ரீ in Tamil; other ś are written ச as in Tamil prayer books
    if (cp === 0x0c36 && cps[i + 1] === 0x0c4d && cps[i + 2] === 0x0c30) { out += 'ஸ'; continue; }
    if (TA_CONS[cp]) { out += TA_CONS[cp]; continue; }
    if (TA_SIGN[cp]) { out += TA_SIGN[cp]; continue; }
    if (TA_VOWEL[cp]) { out += TA_VOWEL[cp]; continue; }
    if (cp === 0x0c02) { out += taNasal(cps[i + 1]); continue; }   // ం
    if (cp === 0x0c03) { out += ':'; continue; }                    // ః (written : in Tamil prayer books)
    if (cp === 0x0c01) { out += 'ம்'; continue; }                   // ఁ
    if (cp === 0x0c3d) { out += 'ऽ'; continue; }                    // avagraha
    if (cp >= 0x0c66 && cp <= 0x0c6f) { out += String.fromCodePoint(cp - 0x0c66 + 0x0be6); continue; }
    if (DROP.has(cp)) continue;
    out += String.fromCodePoint(cp);
  }
  return out;
}

// ── IAST (English) ─────────────────────────────────────────────────────────
const IA_CONS: Record<number, string> = {
  0x0c15: 'k', 0x0c16: 'kh', 0x0c17: 'g', 0x0c18: 'gh', 0x0c19: 'ṅ',
  0x0c1a: 'c', 0x0c1b: 'ch', 0x0c1c: 'j', 0x0c1d: 'jh', 0x0c1e: 'ñ',
  0x0c1f: 'ṭ', 0x0c20: 'ṭh', 0x0c21: 'ḍ', 0x0c22: 'ḍh', 0x0c23: 'ṇ',
  0x0c24: 't', 0x0c25: 'th', 0x0c26: 'd', 0x0c27: 'dh', 0x0c28: 'n',
  0x0c2a: 'p', 0x0c2b: 'ph', 0x0c2c: 'b', 0x0c2d: 'bh', 0x0c2e: 'm',
  0x0c2f: 'y', 0x0c30: 'r', 0x0c31: 'ṟ', 0x0c32: 'l', 0x0c33: 'ḷ', 0x0c34: 'ḻ',
  0x0c35: 'v', 0x0c36: 'ś', 0x0c37: 'ṣ', 0x0c38: 's', 0x0c39: 'h',
};
const IA_VOWEL: Record<number, string> = {
  0x0c05: 'a', 0x0c06: 'ā', 0x0c07: 'i', 0x0c08: 'ī', 0x0c09: 'u', 0x0c0a: 'ū', 0x0c0b: 'ṛ', 0x0c60: 'ṝ',
  0x0c0c: 'ḷ', 0x0c0e: 'e', 0x0c0f: 'e', 0x0c10: 'ai', 0x0c12: 'o', 0x0c13: 'o', 0x0c14: 'au',
};
const IA_SIGN: Record<number, string> = {
  0x0c3e: 'ā', 0x0c3f: 'i', 0x0c40: 'ī', 0x0c41: 'u', 0x0c42: 'ū', 0x0c43: 'ṛ', 0x0c44: 'ṝ',
  0x0c46: 'e', 0x0c47: 'e', 0x0c48: 'ai', 0x0c4a: 'o', 0x0c4b: 'o', 0x0c4c: 'au',
};

function toIAST(text: string): string {
  const cps = Array.from(text).map((c) => c.codePointAt(0)!);
  let out = '';
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    if (cp === 0x200c || cp === 0x200d) continue;
    if (cp === 0x0964) { out += '|'; continue; }
    if (cp === 0x0965) { out += '||'; continue; }
    if (!isTelugu(cp)) { out += String.fromCodePoint(cp); continue; }
    if (IA_CONS[cp] !== undefined) {
      out += IA_CONS[cp];
      const next = cps[i + 1];
      if (next !== undefined && IA_SIGN[next] !== undefined) { out += IA_SIGN[next]; i++; }
      else if (next === 0x0c4d) { i++; }            // virama: no vowel
      else { out += 'a'; }
      continue;
    }
    if (IA_VOWEL[cp] !== undefined) { out += IA_VOWEL[cp]; continue; }
    if (cp === 0x0c02) { out += 'ṁ'; continue; }
    if (cp === 0x0c03) { out += 'ḥ'; continue; }
    if (cp === 0x0c01) { out += 'm̐'; continue; }
    if (cp === 0x0c3d) { out += "'"; continue; }
    if (cp >= 0x0c66 && cp <= 0x0c6f) { out += String(cp - 0x0c66); continue; }
    if (DROP.has(cp)) continue;
    out += String.fromCodePoint(cp);
  }
  return out;
}

/** Convert Telugu-script text to the script used by `lang`. */
export function teluguTo(text: string, lang: PujaLang): string {
  if (!text) return '';
  switch (lang) {
    case 'te': return text;
    case 'en': return toIAST(text);
    case 'ta': return toTamil(text);
    default: return offsetConvert(text, lang);
  }
}

/** A mantra as shown in `lang`: the editor's manual override if any, otherwise converted from Telugu. */
export function mantraIn(mantra: Record<string, string> | undefined, lang: PujaLang): string {
  if (!mantra) return '';
  const own = (mantra[lang] || '').trim();
  if (own) return own;
  return teluguTo(mantra.te || '', lang);
}
