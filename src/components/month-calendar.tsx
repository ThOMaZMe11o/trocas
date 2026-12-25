import Bookmark from 'lucide-react-native/icons/bookmark';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import { useViewport } from '@/hooks/use-viewport';
import { usePreferences } from '@/preferences';
import { dateOf, dayIndex, months, Schedule, shortDate, today, weekdays, type monthData, type Shift } from '@/schedule';

type CalendarProps = {
  days: ReturnType<typeof monthData>['days'];
  selected: number;
  select: (day: number) => void;
  onMonthChange?: (first: number) => void;
};

function DayMark({ kind }: { kind: Shift }) {
  const { s, shifts } = useStyles();
  const exchange = kind === 'cover' || kind === 'leave';
  const color = { backgroundColor: shifts[kind].mark };
  if (exchange) {
    return (
      <View style={s.pair}>
        <View style={[s.dot, color]} /><View style={[s.dot, color]} />
      </View>
    );
  }
  return <View style={[kind === 'rest' ? s.dot : s.dash, color]} />;
}

export function MonthCalendar({ days, selected, select, onMonthChange }: CalendarProps) {
  const { s, palette, layout, shifts } = useStyles();
  const { width } = useViewport();
  const small = width < 370;
  const large = width >= 520;
  const current = today();
  const first = days[0].day;
  const date = dateOf(first);
  const month = date.getUTCMonth();
  const year = date.getUTCFullYear();
  const { preferences } = usePreferences();
  const { markedDays } = useContext(Schedule);
  const week = preferences.mondayFirst ? [...weekdays.slice(1), weekdays[0]] : weekdays;
  const offset = (date.getUTCDay() + (preferences.mondayFirst ? 6 : 0)) % 7;
  const showDayOff = days.some(day => day.kind === 'dayOff');
  const showBookmarks = days.some(({ day }) => markedDays.has(day));
  const cellCount = Math.ceil((days.length + offset) / 7) * 7;
  const diameter = large ? 40 : small ? 30 : 34;

  function navigate(delta: number) {
    const next = dayIndex(year, month + delta, 1);
    if (onMonthChange) return onMonthChange(next);
    const end = dayIndex(year, month + delta + 1, 1);
    select(current >= next && current < end ? current : next);
  }

  return (
    <View style={[!onMonthChange && layout.card, s.calendar, large && s.wide]}>
      <View style={[layout.row, s.header]}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite"
          style={[s.month, { fontSize: large ? 24 : small ? 19 : 22 }]}>
          {months[month]} <Text style={s.year}>{year}</Text>
        </Text>
        {[-1, 1].map(delta => {
          const Icon = delta < 0 ? ChevronLeft : ChevronRight;
          return (
            <Pressable key={delta} accessibilityRole="button"
              accessibilityLabel={delta < 0 ? 'Mês anterior' : 'Próximo mês'}
              onPress={() => navigate(delta)}
              style={({ pressed }) => [s.arrow, pressed && s.pressedArrow]}>
              <Icon size={22} color={palette.coral} strokeWidth={2.5} />
            </Pressable>
          );
        })}
      </View>
      <View style={s.grid}>
        {week.map(label => (
          <Text key={label} maxFontSizeMultiplier={1.2} style={s.weekday}>
            {label.slice(0, 3).toUpperCase()}
          </Text>
        ))}
        {Array.from({ length: cellCount }, (_, i) => {
          const day = first + i - offset;
          const item = days[i - offset];
          const active = day === selected;
          const isToday = day === current;
          const marked = !!item && markedDays.has(day);
          const dayDate = dateOf(day);
          const label = item ? shifts[item.kind].label : months[dayDate.getUTCMonth()];
          const ink = active ? (isToday ? '#FFFFFF' : palette.surface)
            : isToday ? palette.coral : item ? palette.ink : palette.faded;

          return (
            <Pressable key={day} accessibilityRole="button" accessibilityState={{ selected: active }}
              accessibilityLabel={[shortDate(day), isToday && 'hoje', label, marked && 'para trocar'].filter(Boolean).join(', ')}
              onPress={() => select(day)}
              style={({ pressed }) => [s.cell, { height: large ? 60 : small ? 45 : 49 }, pressed && layout.pressed]}>
              <View style={[s.tile, { width: diameter, height: diameter, borderRadius: diameter / 2 },
                active && { backgroundColor: isToday ? palette.coral : palette.ink }]}>
                <Text maxFontSizeMultiplier={1.2} style={[s.number, (active || isToday) && font.bold,
                  { color: ink, fontSize: large ? 21 : small ? 17 : 19 }]}>
                  {dayDate.getUTCDate()}
                </Text>
                {marked && (
                  <View style={s.bookmark}>
                    <Bookmark color={palette.blue} fill={palette.blue} size={12} />
                  </View>
                )}
              </View>
              <View style={s.indicator}>{item && <DayMark kind={item.kind} />}</View>
            </Pressable>
          );
        })}
      </View>
      {preferences.showLegend && (
        <View style={s.legend}>
          {(Object.keys(shifts) as Shift[]).filter(key => key !== 'dayOff' || showDayOff).map(kind => (
            <View key={kind} style={[layout.row, s.key, (kind === 'work' || kind === 'cover' || kind === 'dayOff') && s.first]}>
              <View style={s.sample}><DayMark kind={kind} /></View>
              <Text style={s.label}>{shifts[kind].legend}</Text>
            </View>
          ))}
          {showBookmarks && (
            <View style={[layout.row, s.key]}>
              <View style={s.sample}><Bookmark color={palette.blue} fill={palette.blue} size={13} /></View>
              <Text style={s.label}>Para trocar</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  calendar: { paddingHorizontal: 10, paddingTop: 9, paddingBottom: 16 },
  wide: { paddingHorizontal: 18, paddingVertical: 16 },
  header: { marginLeft: 10, marginBottom: 10 },
  month: { flex: 1, color: palette.ink, ...font.bold, letterSpacing: -0.6 },
  year: { ...font.regular },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  pressedArrow: { backgroundColor: palette.accentSoft },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', textAlign: 'center', color: palette.secondary, fontSize: 11,
    ...font.semi, letterSpacing: 0.3, marginBottom: 6 },
  cell: { width: '14.2857%', alignItems: 'center', justifyContent: 'center' },
  tile: { alignItems: 'center', justifyContent: 'center' },
  number: { ...font.regular, fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  bookmark: { position: 'absolute', top: -3, right: -4, padding: 1, backgroundColor: palette.surface, borderRadius: 5 },
  indicator: { height: 11, alignItems: 'center', justifyContent: 'center' },
  dash: { width: 15, height: 5, borderRadius: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  pair: { flexDirection: 'row', gap: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, paddingTop: 14, marginHorizontal: 6,
    marginTop: 12, borderTopColor: palette.line, borderTopWidth: StyleSheet.hairlineWidth },
  key: { width: '45%', gap: 6 },
  first: { width: '55%' },
  sample: { width: 17, alignItems: 'center' },
  label: { ...font.regular, fontSize: 13, color: palette.secondary, flexShrink: 1, letterSpacing: -0.15 },
}));
