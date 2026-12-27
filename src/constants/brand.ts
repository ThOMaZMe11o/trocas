import { DarkTheme, DefaultTheme, useTheme } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';

import { backgrounds } from '@/constants/appearance';
import type { Shift } from '@/schedule';

const fontFamily = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif',
  ios: 'System',
  default: 'sans-serif',
});

export const font = {
  regular: { fontFamily, fontWeight: '400' },
  medium: { fontFamily, fontWeight: '500' },
  semi: { fontFamily, fontWeight: '600' },
  bold: { fontFamily, fontWeight: '700' },
} as const;

const light = {
  canvas: backgrounds.light,
  surface: '#FFFFFF',
  inset: '#F2F2F7',
  control: '#E4E4EA',
  segment: '#FFFFFF',
  border: '#C7C7CC',
  line: '#E3E3E8',
  ink: '#111114',
  secondary: '#62626B',
  subtle: '#767680',
  faded: '#B8B8C0',
  coral: '#DF3027',
  pressed: '#CC2D23',
  onAccent: '#FFFFFF',
  accentSoft: '#FFEBE9',
  amberSoft: '#FFF2DA',
  amber: '#A95600',
  mintSoft: '#DFF7F0',
  mint: '#007B66',
  blueSoft: '#E6F1FF',
  blue: '#0066D6',
  // Translucent fill under the web tab bar's backdrop blur (opaque fallback lives in +html.tsx).
  tabs: { glass: 'rgba(250,250,252,0.52)', ink: '#1C1F27', tint: '#D6432E' },
};

const dark: typeof light = {
  canvas: backgrounds.dark,
  surface: '#1C1C1E',
  inset: '#2C2C2E',
  control: '#29292D',
  segment: '#515154',
  border: '#48484A',
  line: '#38383A',
  ink: '#FFFFFF',
  secondary: '#B1B1B9',
  subtle: '#9D9DA7',
  faded: '#5F5F66',
  coral: '#FF6157',
  pressed: '#FF7168',
  onAccent: '#1C0907',
  accentSoft: '#472522',
  amberSoft: '#42311B',
  amber: '#FFB844',
  mintSoft: '#153C34',
  mint: '#52DDC4',
  blueSoft: '#142F50',
  blue: '#63AEFF',
  tabs: { glass: 'rgba(36,36,40,0.5)', ink: '#F8F8FE', tint: '#FF9176' },
};

const shiftLabels = {
  work: { label: 'Plantão normal', legend: 'Plantão', mark: '#FF5147' },
  rest: { label: 'Folga normal', legend: 'Folga', mark: '#A5A5B1' },
  cover: { label: 'Plantão para colega', legend: 'Plantão para colega', mark: '#FF9F0A' },
  leave: { label: 'Folga por troca', legend: 'Folga por troca', mark: '#11B49B' },
  dayOff: { label: 'Day off', legend: 'Day off', mark: '#AF75EB' },
};

function createBrand(palette: typeof light, base: typeof DefaultTheme) {
  const night = base.dark;
  const shifts = {
    work: { ...shiftLabels.work, bg: palette.accentSoft, ink: palette.pressed },
    rest: { ...shiftLabels.rest, bg: palette.inset, ink: palette.secondary },
    cover: { ...shiftLabels.cover, bg: palette.amberSoft, ink: palette.amber },
    leave: { ...shiftLabels.leave, bg: palette.mintSoft, ink: palette.mint },
    dayOff: { ...shiftLabels.dayOff, bg: night ? '#39304E' : '#F1E9FF', ink: night ? '#D4B7FF' : '#7543B3' },
  } satisfies Record<Shift, { label: string; legend: string; bg: string; ink: string; mark: string }>;

  const layout = StyleSheet.create({
    page: { flex: 1, backgroundColor: palette.canvas },
    // The web tab bar floats over the content. Native tabs manage their own inset.
    tabBody: { flexGrow: 1, paddingBottom: Platform.OS === 'web' ? 112 : 24 },
    card: { backgroundColor: palette.surface, borderRadius: 22, borderCurve: 'continuous' },
    row: { flexDirection: 'row', alignItems: 'center' },
    expand: { flex: 1 },
    heading: { color: palette.ink, ...font.bold, fontSize: 20, letterSpacing: -0.55 },
    section: { color: palette.secondary, ...font.medium, fontSize: 14, marginLeft: 16, marginBottom: 8 },
    note: { color: palette.secondary, ...font.regular, fontSize: 14, lineHeight: 19 },
    pressed: { opacity: 0.62 },
    icon: { width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous',
      justifyContent: 'center', alignItems: 'center' },
    segments: { flexDirection: 'row', backgroundColor: palette.control, padding: 3, borderRadius: 13 },
    segment: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 36, borderRadius: 10 },
    selectedSegment: { backgroundColor: palette.segment, boxShadow: '0 1px 4px rgba(0,0,0,0.12)' },
  });

  const colors = { ...base.colors, primary: palette.coral, background: palette.canvas,
    card: palette.surface, text: palette.ink, border: palette.line };
  return { navigation: { ...base, colors }, layout, palette, shifts, night };
}

export const brands = { light: createBrand(light, DefaultTheme), dark: createBrand(dark, DarkTheme) };

export function useBrand() {
  return useTheme().dark ? brands.dark : brands.light;
}

// Build both stylesheets once and switch them along with the navigation theme.
export function createThemedStyles<T>(create: (palette: typeof light) => T) {
  const day = { ...brands.light, s: create(light) };
  const night = { ...brands.dark, s: create(dark) };
  return function useStyles() {
    return useTheme().dark ? night : day;
  };
}
