import { Platform } from 'react-native';

// ── Canonical premium palette ──────────────────────────────────────────────
// Rich deep-maroon + antique-gold theme shared across every page.
// Import these named tokens instead of hard-coding hex values so the whole
// app stays visually consistent.
export const palette = {
  gold: '#D4A64A',        // antique gold (primary accent)
  goldLight: '#E6C47A',
  goldDark: '#B88A35',
  goldSoft: '#F2D06B',
  maroon: '#7A2424',      // deep maroon (primary brand)
  maroonLight: '#8E2B2B',
  maroonDeep: '#5B1717',  // rich shadow maroon for gradients
  dark: '#240808',        // near-black warm base
  cream: '#FFF9EF',       // warm ivory background
  creamPaper: '#FDF6EA',
  creamDeep: '#F7E9CF',
  text: '#3A2A22',        // warm dark body text
  textSecondary: '#4A2C2A',
  textMuted: '#8A7A6A',
  success: '#2E7D5B',
  danger: '#B22222',
  saffron: '#7A2424',     // legacy name: warm accent used for text/icons on light backgrounds
  saffronBright: '#E6A23C', // true saffron: highlights, badges, gradients (not for small text on white)
  royalMaroon: '#7A2424',
  deepMaroon: '#5B1717',
  ivory: '#FFF9EF',
  ink: '#2B1414',         // headings on light backgrounds
  white: '#FFFFFF',
};

// Web font stacks (loaded from Google Fonts in app/+html.tsx). Native falls back to system fonts.
export const fonts = {
  display: Platform.OS === 'web' ? "'SPH Rupee', 'Playfair Display', Georgia, serif" : undefined,
  body: Platform.OS === 'web' ? "'SPH Rupee', 'DM Sans', system-ui, sans-serif" : undefined,
  telugu: Platform.OS === 'web' ? "'SPH Rupee', 'Noto Serif Telugu', 'DM Sans', serif" : undefined,
};
// Plain objects (NOT StyleSheet.create) so react-native-web renders them inline:
// append to a style array, e.g. style={[styles.title, FD]}.
export const FD = { fontFamily: fonts.display } as const;
export const FT = { fontFamily: fonts.telugu } as const;

export const theme = {
  colors: {
    primary: palette.maroon,
    primaryLight: palette.maroonLight,
    primaryDark: palette.maroonDeep,
    secondary: palette.gold,
    secondaryLight: palette.goldLight,
    secondaryDark: palette.goldDark,
    accent: palette.maroon,
    bg: palette.cream,
    bgPaper: palette.creamPaper,
    bgDark: palette.dark,
    overlay: 'rgba(36,8,8,0.65)',
    text: palette.text,
    textSecondary: palette.textSecondary,
    textMuted: palette.textMuted,
    border: 'rgba(122,36,36,0.18)',
    borderFocus: palette.maroon,
    success: palette.success,
    danger: palette.danger,
    white: palette.white,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radius: {
    sm: 6,
    md: 12,
    lg: 20,
    xl: 28,
    full: 999,
  },
  font: {
    heading: 'Cinzel-Bold',
    body: 'DMSans-Regular',
  },
  typography: {
    h1: { fontFamily: 'Cinzel-Bold', fontSize: 32, lineHeight: 40 },
    h2: { fontFamily: 'Cinzel-Bold', fontSize: 24, lineHeight: 32 },
    h3: { fontFamily: 'Cinzel-Bold', fontSize: 19, lineHeight: 26 },
    subtitle: { fontFamily: 'DMSans-Regular', fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
    body: { fontFamily: 'DMSans-Regular', fontSize: 15, lineHeight: 22 },
    bodySmall: { fontFamily: 'DMSans-Regular', fontSize: 13, lineHeight: 18 },
    caption: { fontFamily: 'DMSans-Regular', fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  },
  shadow: {
    sm: Platform.select({
      web: { boxShadow: '0 2px 8px rgba(91,23,23,0.10)' },
      default: {
        shadowColor: palette.maroonDeep,
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
      },
    }),
    md: Platform.select({
      web: { boxShadow: '0 8px 24px rgba(91,23,23,0.14)' },
      default: {
        shadowColor: palette.maroonDeep,
        shadowOpacity: 0.14,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 6,
      },
    }),
    lg: Platform.select({
      web: { boxShadow: '0 20px 60px rgba(91,23,23,0.28)' },
      default: {
        shadowColor: palette.maroonDeep,
        shadowOpacity: 0.28,
        shadowRadius: 30,
        shadowOffset: { width: 0, height: 14 },
        elevation: 12,
      },
    }),
  },
  breakpoints: {
    mobile: 0,
    tablet: 700,
    desktop: 1100,
    maxContentWidth: 1280,
  },
  gradients: {
    headerPrimary: [palette.maroon, palette.maroonDeep] as [string, string],
    goldCta: [palette.goldLight, palette.gold, palette.goldDark] as [string, string, string],
    hero: [palette.maroonDeep, palette.maroon, `${palette.gold}22`] as [string, string, string],
  },
  // Status pill / badge bg+text pairs — single source of truth for the
  // success/warning/danger/info colors previously re-declared per screen.
  statusColors: {
    success: { bg: '#E8F5E9', text: '#2E7D32' },
    warning: { bg: '#FFF3E0', text: '#E65100' },
    danger: { bg: '#FFEBEE', text: '#C62828' },
    info: { bg: '#E3F2FD', text: '#1565C0' },
    neutral: { bg: 'rgba(122,36,36,0.08)', text: palette.textMuted },
  },
};

export type Theme = typeof theme;
