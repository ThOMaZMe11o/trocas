import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { isValidStart, type Entry } from '@/schedule';

// One key per calendar day keeps changes in different tabs from replacing the whole schedule.
const prefix = '@trocas/entries/v1/';
const markerPrefix = '@trocas/markers/v1/';

function isScheduleKey(key: string) {
  return key.startsWith(prefix) || key.startsWith(markerPrefix);
}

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
  const keys = (await AsyncStorage.getAllKeys()).filter(isScheduleKey);
  const entries = new Map<number, Entry>();
  const markedDays = new Set<number>();
  if (keys.length === 0) return { entries, markedDays };

  for (const [key, raw] of await AsyncStorage.multiGet(keys)) {
    const marker = key.startsWith(markerPrefix);
    const day = Number(key.slice(marker ? markerPrefix.length : prefix.length));
    if (raw === null || !Number.isInteger(day) || Math.abs(day) >= 1_000_000) continue;
    if (!marker) entries.set(day, parseEntry(raw));
    else if (raw === '1') markedDays.add(day);
  }
  // A confirmed record wins even if the app closed before removing its marker.
  for (const day of entries.keys()) markedDays.delete(day);
  return { entries, markedDays };
}

export function useScheduleEntries() {
  const [{ entries, markedDays }, setSchedule] = useState(() => ({
    entries: new Map<number, Entry>(),
    markedDays: new Set<number>(),
  }));
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const saved = await loadEntries();
        if (!active) return;
        setSchedule(saved);
        setStatus('ready');
      } catch {
        if (active) setStatus('error');
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === null || isScheduleKey(event.key)) void restore();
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

  async function setMarked(day: number, marked: boolean) {
    const key = markerPrefix + day;
    if (marked) {
      if (entries.has(day)) throw new Error('Dia já registrado');
      await AsyncStorage.setItem(key, '1');
    } else {
      await AsyncStorage.removeItem(key);
    }
    setSchedule(previous => {
      if (previous.entries.has(day)) return previous;
      const next = new Set(previous.markedDays);
      if (marked) next.add(day);
      else next.delete(day);
      return { ...previous, markedDays: next };
    });
  }

  async function saveEntry(day: number, entry: Entry | null) {
    const key = prefix + day;
    if (entry) {
      await AsyncStorage.setItem(key, JSON.stringify(entry));
      if (markedDays.has(day)) {
        try {
          await AsyncStorage.removeItem(markerPrefix + day);
        } catch {
          // The entry is durable. loadEntries ignores stale markers and undo retries cleanup.
        }
      }
    } else {
      await AsyncStorage.removeItem(markerPrefix + day);
      await AsyncStorage.removeItem(key);
    }

    setSchedule(previous => {
      const entries = new Map(previous.entries);
      const markedDays = new Set(previous.markedDays);
      if (entry) entries.set(day, entry);
      else entries.delete(day);
      markedDays.delete(day);
      return { entries, markedDays };
    });
  }

  return { entries, saveEntry, markedDays, setMarked, status, retry };
}
