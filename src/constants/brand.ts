import { DarkTheme, DefaultTheme, useTheme } from 'expo-router';
import { StyleSheet } from 'react-native';

import { skyColors } from '@/constants/appearance';
import type { Shift } from '@/schedule';

export const font = {
  medium: 'JakartaMedium',
  semi: 'JakartaSemiBold',
  bold: 'JakartaBold',
  heavy: 'JakartaExtraBold',
};

const light = {
  canvas: '#F8F8F6',
  surface: '#FFFFFF',
  control: '#EFEFF0',
  border: '#DEDFE3',
  line: '#EBEBEC',
  sky: skyColors.light,
  skyText: '#624734',
  skyButton: '#FFFFFFC9',
  ink: '#21252F',
  secondary: '#666976',
  subtle: '#777984',
  faded: '#B9BBC3',
  coral: '#D6432E',
  pressed: '#BD3828',
  onAccent: '#FFFFFF',
  accentSoft: '#FFF0E9',
  amberSoft: '#FFF0CF',
  amber: '#875209',
  mintSoft: '#DDF6EE',
  mint: '#187766',
  blueSoft: '#E8EEFF',
  blue: '#4761A2',
};

const dark: typeof light = {
  canvas: '#101420',
  surface: '#1C2333',
  control: '#121927',
  border: '#3E475A',
  line: '#30394A',
  sky: skyColors.dark,
  skyText: '#DCE4FF',
  skyButton: '#293451DB',
  ink: '#F8F8FE',
  secondary: '#BEC6DA',
  subtle: '#A5B0C8',
  faded: '#707D96',
  coral: '#FF9176',
  pressed: '#FFAB91',
  onAccent: '#30160E',
  accentSoft: '#442D30',
  amberSoft: '#443622',
  amber: '#FFD182',
  mintSoft: '#173F40',
  mint: '#76DBC0',
  blueSoft: '#273758',
  blue: '#ACBEFF',
};

const shiftLabels = {
  work: { label: 'Plantão normal', legend: 'Plantão', mark: '#F1795D' },
  rest: { label: 'Folga normal', legend: 'Folga', mark: '#A5AEC0' },
  cover: { label: 'Plantão para colega', legend: 'Plantão para colega', mark: '#F6AD2D' },
  leave: { label: 'Folga por troca', legend: 'Folga por troca', mark: '#30A68E' },
  dayOff: { label: 'Day off', legend: 'Day off', mark: '#9670DB' },
};

function createBrand(palette: typeof light, base: typeof DefaultTheme) {
  const night = base.dark;
  const shifts = {
    work: { ...shiftLabels.work, bg: night ? '#51302F' : '#FFE4DA', ink: night ? '#FFA78C' : '#AF3B23' },
    rest: { ...shiftLabels.rest, bg: night ? '#283144' : '#F3F4F6', ink: night ? '#C1CBE0' : '#555D6D' },
    cover: { ...shiftLabels.cover, bg: night ? '#554023' : '#FFE7AA', ink: palette.amber },
    leave: { ...shiftLabels.leave, bg: night ? '#164642' : '#D3F3E9', ink: night ? '#83E5C6' : '#146959' },
    dayOff: { ...shiftLabels.dayOff, bg: night ? '#3E325B' : '#EDE6FF', ink: night ? '#D4B7FF' : '#6744A6' },
  } satisfies Record<Shift, { label: string; legend: string; bg: string; ink: string; mark: string }>;

  const layout = StyleSheet.create({
    page: { flex: 1, backgroundColor: palette.canvas },
    card: {
      backgroundColor: palette.surface,
      borderRadius: 24,
      boxShadow: '0px 3px 18px rgba(59, 39, 21, 0.055), 0px 1px 3px rgba(59, 39, 21, 0.04)',
    },
    row: { flexDirection: 'row', alignItems: 'center' },
    expand: { flex: 1 },
    heading: { color: palette.ink, fontFamily: font.heavy, fontSize: 18, letterSpacing: -0.6 },
    note: { color: palette.secondary, fontFamily: font.medium, fontSize: 13, lineHeight: 20 },
    pressed: { opacity: 0.65, transform: [{ scale: 0.97 }] },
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
