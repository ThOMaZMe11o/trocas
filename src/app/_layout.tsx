import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { useBrand } from '@/constants/brand';
import { PreferencesProvider, usePreferences } from '@/preferences';
import { example, Schedule, today, type Entry } from '@/schedule';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return <PreferencesProvider><AppStack /></PreferencesProvider>;
}

function AppStack() {
  const { ready } = usePreferences();
  const { palette, night } = useBrand();
  const [entries, setEntries] = useState(() => example);
  const [selected, select] = useState(today);
  const [loaded, error] = useFonts({
    JakartaMedium: PlusJakartaSans_500Medium,
    JakartaSemiBold: PlusJakartaSans_600SemiBold,
    JakartaBold: PlusJakartaSans_700Bold,
    JakartaExtraBold: PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (ready && (loaded || error)) SplashScreen.hide();
  }, [ready, loaded, error]);

  function saveEntry(day: number, entry: Entry | null) {
    setEntries(previous => {
      const next = new Map(previous);
      if (entry) next.set(day, entry);
      else next.delete(day);
      return next;
    });
  }

  if (!ready || (!loaded && !error)) return null;

  return (
    <Schedule.Provider value={{ entries, saveEntry, selected, select }}>
      <StatusBar style={night ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }} />
    </Schedule.Provider>
  );
}
