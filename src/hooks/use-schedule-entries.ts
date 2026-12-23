import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { isValidStart, type Entry } from '@/schedule';

// One key per calendar day keeps changes in different tabs from replacing the whole schedule.
const prefix = '@trocas/entries/v1/';

function parseEntry(raw: string): Entry {
  const entry = JSON.parse(raw);
  if (typeof entry?.note === 'string') {
    if (entry.type === 'dayOff') return entry;
    if (entry.type === 'swap' && typeof entry.colleague === 'string' && entry.colleague.trim()
      && typeof entry.start === 'string' && isValidStart(entry.start)) return entry;
  }
  throw new Error('Registro da escala inválido');
}

async function loadEntries() {
  const keys = (await AsyncStorage.getAllKeys()).filter(key => key.startsWith(prefix));
  const entries = new Map<number, Entry>();
  if (keys.length === 0) return entries;

  for (const [key, raw] of await AsyncStorage.multiGet(keys)) {
    const day = Number(key.slice(prefix.length));
    if (raw !== null && Number.isInteger(day) && Math.abs(day) < 1_000_000) {
      entries.set(day, parseEntry(raw));
    }
  }
  return entries;
}

export function useScheduleEntries() {
  const [entries, setEntries] = useState(new Map<number, Entry>());
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const saved = await loadEntries();
        if (!active) return;
        setEntries(saved);
        setStatus('ready');
      } catch {
        if (active) setStatus('error');
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(prefix)) void restore();
    }

    void restore();
    if (Platform.OS === 'web') window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      if (Platform.OS === 'web') window.removeEventListener('storage', onStorage);
    };
  }, [attempt]);

  function retry() {
    setStatus('loading');
    setAttempt(value => value + 1);
  }

  async function saveEntry(day: number, entry: Entry | null) {
    const key = prefix + day;
    if (entry) await AsyncStorage.setItem(key, JSON.stringify(entry));
    else await AsyncStorage.removeItem(key);

    setEntries(previous => {
      const next = new Map(previous);
      if (entry) next.set(day, entry);
      else next.delete(day);
      return next;
    });
  }

  return { entries, saveEntry, status, retry };
}
