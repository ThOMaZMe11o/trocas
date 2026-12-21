import { createContext } from 'react';

const ms = 86400000;

// Calendar days use UTC indices so daylight saving never changes the rotation.
export function dayIndex(year: number, month: number, day: number) {
  return Date.UTC(year, month, day) / ms;
}

export function today() {
  const now = new Date();
  return dayIndex(now.getFullYear(), now.getMonth(), now.getDate());
}

export function dateOf(day: number) {
  return new Date(day * ms);
}

export function shortDate(day: number) {
  const date = dateOf(day);
  return [date.getUTCDate(), date.getUTCMonth() + 1].map(n => String(n).padStart(2, '0')).join('/');
}

const anchor = dayIndex(2026, 11, 2);
export type Swap = {
  type: 'swap';
  colleague: string;
  start: string;
  note: string;
};

export type Entry = Swap | { type: 'dayOff'; note: string };

export const example = new Map<number, Entry>([
  [dayIndex(2026, 11, 12), { type: 'swap', colleague: 'Marina Costa', start: '07:00', note: 'Troca combinada para o dia 23.' }],
  [dayIndex(2026, 11, 13), { type: 'swap', colleague: 'Bruno Lima', start: '19:00', note: '' }],
  [dayIndex(2026, 11, 18), { type: 'swap', colleague: 'Rafael Souza', start: '07:00', note: '' }],
  [dayIndex(2026, 11, 23), { type: 'swap', colleague: 'Marina Costa', start: '07:00', note: 'Compensação do plantão de 12/12.' }],
  [dayIndex(2026, 11, 25), { type: 'swap', colleague: 'Rafael Souza', start: '19:00', note: 'Plantão de Natal.' }],
]);

export const Schedule = createContext({
  entries: example,
  saveEntry: (_day: number, _entry: Entry | null) => {},
  selected: today(),
  select: (_day: number) => {},
});

export function formatStart(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? digits.slice(0, 2) + ':' + digits.slice(2) : digits;
}

export function isValidStart(value: string) {
  return !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// The 12×36 rotation uses a 12-hour shift, including overnight shifts.
export const shiftPresets = [
  { label: 'Manhã', start: '07:00', end: '19:00' },
  { label: 'Noite', start: '19:00', end: '07:00' },
] as const;

export function shiftTime(start: string) {
  if (!start) return 'Horário não informado';
  const [hour, minutes] = start.split(':');
  const end = (Number(hour) + 12) % 24;
  return start + '–' + String(end).padStart(2, '0') + ':' + minutes + (Number(hour) >= 12 ? ' (+1\u00a0dia)' : '');
}

export type Shift = 'work' | 'rest' | 'cover' | 'leave' | 'dayOff';

export const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const weekdays = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export function dayTitle(day: number) {
  const date = dateOf(day);
  const label = today() === day ? 'Hoje' : weekdays[date.getUTCDay()];
  return label + ', ' + date.getUTCDate() + ' de ' + months[date.getUTCMonth()].toLowerCase();
}

export function status(day: number, type?: Entry['type']): Shift {
  if (type === 'dayOff') return 'dayOff';
  if ((day - anchor) % 2 === 0) return type === 'swap' ? 'leave' : 'work';
  return type === 'swap' ? 'cover' : 'rest';
}

export function monthData(first: number, entries: ReadonlyMap<number, Entry>) {
  const date = dateOf(first);
  const end = dayIndex(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  const days = Array.from({ length: end - first }, (_, i) => {
    const day = first + i;
    return { day, kind: status(day, entries.get(day)?.type) };
  });

  const working = (day: number) => ['work', 'cover'].includes(status(day, entries.get(day)?.type));
  let longest = 0;
  let start = first;
  for (let day = first; day < end; day++) {
    if (!working(day)) continue;
    let from = day;
    while (working(from - 1)) from--;
    while (working(day + 1)) day++;
    if (day - from + 1 > longest) {
      longest = day - from + 1;
      start = from;
    }
  }

  return {
    days,
    shifts: days.filter(({ day }) => working(day)).length,
    cover: days.filter(d => d.kind === 'cover').length,
    leave: days.filter(d => d.kind === 'leave').length,
    daysOff: days.filter(d => d.kind === 'dayOff').length,
    streak: longest >= 3 ? { start, end: start + longest - 1, length: longest } : null,
  };
}
