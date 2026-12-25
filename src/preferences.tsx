import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from 'expo-router';
import { createContext, type PropsWithChildren, useContext, useEffect, useState } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import { preferencesKey, backgrounds } from '@/constants/appearance';
import { brands } from '@/constants/brand';
import { loadProfile, saveProfile, type Profile } from '@/profile';

export type Preferences = {
  theme: 'light' | 'dark' | 'system';
  mondayFirst: boolean;
  showLegend: boolean;
  streakAlerts: boolean;
};

const defaults: Preferences = {
  theme: 'system',
  mondayFirst: false,
  showLegend: true,
  streakAlerts: true,
};

async function loadPreferences(): Promise<Preferences> {
  const raw = await AsyncStorage.getItem(preferencesKey);
  if (!raw) return defaults;
  const saved = JSON.parse(raw);
  return {
    theme: saved?.theme === 'light' || saved?.theme === 'dark' ? saved.theme : 'system',
    mondayFirst: saved?.mondayFirst === true,
    showLegend: saved?.showLegend !== false,
    streakAlerts: saved?.streakAlerts !== false,
  };
}

type PreferencesContextValue = {
  preferences: Preferences;
  updatePreferences: (patch: Partial<Preferences>) => Promise<void>;
  preferencesError: boolean;
  profile: Profile | null;
  updateProfile: (draft: Profile) => Promise<void>;
  profileError: boolean;
  retry: () => void;
  ready: boolean;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('PreferencesProvider ausente');
  return value;
}

export function PreferencesProvider({ children }: PropsWithChildren) {
  const [preferences, setPreferences] = useState(defaults);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [preferencesError, setPreferencesError] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const system = useColorScheme();
  const theme = preferences.theme;
  const night = theme === 'system' ? system === 'dark' : theme === 'dark';

  useEffect(() => {
    let active = true;
    Promise.allSettled([loadPreferences(), loadProfile()]).then(([settings, user]) => {
      if (!active) return;
      if (settings.status === 'fulfilled') setPreferences(settings.value);
      if (user.status === 'fulfilled') setProfile(user.value);
      setPreferencesError(settings.status === 'rejected');
      setProfileError(user.status === 'rejected');
      setReady(true);
    });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (!ready) return;
    if (Platform.OS === 'web') {
      const mode = night ? 'dark' : 'light';
      document.documentElement.dataset.theme = mode;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', backgrounds[mode]);
    } else {
      Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
    }
  }, [theme, night, ready]);

  async function updatePreferences(patch: Partial<Preferences>) {
    const next = { ...preferences, ...patch };
    await AsyncStorage.setItem(preferencesKey, JSON.stringify(next));
    setPreferences(next);
  }

  async function updateProfile(draft: Profile) {
    setProfile(await saveProfile(draft));
  }

  return (
    <PreferencesContext.Provider value={{
      preferences, updatePreferences, preferencesError, profile, updateProfile, profileError,
      retry: () => setAttempt(previous => previous + 1), ready,
    }}>
      <ThemeProvider value={night ? brands.dark.navigation : brands.light.navigation}>
        {children}
      </ThemeProvider>
    </PreferencesContext.Provider>
  );
}
