import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScheduleButton } from '@/components/shift-details';
import { useBrand } from '@/constants/brand';
import { useScheduleEntries } from '@/hooks/use-schedule-entries';
import { PreferencesProvider, usePreferences } from '@/preferences';
import { Schedule, today } from '@/schedule';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return <PreferencesProvider><AppStack /></PreferencesProvider>;
}

function AppStack() {
  const { ready } = usePreferences();
  const { palette, night, layout } = useBrand();
  const { status, retry, ...schedule } = useScheduleEntries();
  const [selected, select] = useState(today);
  const initialized = ready && status !== 'loading';
  useEffect(() => {
    if (initialized) SplashScreen.hide();
  }, [initialized]);

  if (!initialized) return null;
  if (status === 'error') {
    return (
      <View style={[layout.page, styles.center]}>
        <StatusBar style={night ? 'light' : 'dark'} />
        <View style={[layout.card, styles.error]}>
          <Text accessibilityRole="alert" style={layout.heading}>Não foi possível abrir a escala</Text>
          <Text style={layout.note}>Verifique o acesso ao armazenamento e tente novamente. Seus registros não foram alterados.</Text>
          <ScheduleButton label="Tentar novamente" onPress={retry} />
        </View>
      </View>
    );
  }

  return (
    <Schedule.Provider value={{ ...schedule, selected, select }}>
      <StatusBar style={night ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }} />
    </Schedule.Provider>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  error: { width: '100%', maxWidth: 440, padding: 22, gap: 16 },
});
