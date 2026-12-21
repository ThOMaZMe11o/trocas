import ArrowRightLeft from 'lucide-react-native/icons/arrow-right-left';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import { useViewport } from '@/hooks/use-viewport';
import { usePreferences } from '@/preferences';
import { dateOf, dayIndex, months, shortDate, today, weekdays, type monthData } from '@/schedule';

type CalendarProps = {
  days: ReturnType<typeof monthData>['days'];
  selected: number;
  select: (day: number) => void;
  onMonthChange?: (first: number) => void;
};

export function MonthCalendar({ days, selected, select, onMonthChange }: CalendarProps) {
  const { s, palette, layout, shifts } = useStyles();
  const { width, fontScale } = useViewport();
  const small = width < 370;
  const large = width >= 520;
  const current = today();
  const first = days[0].day;
  const date = dateOf(first);
  const month = date.getUTCMonth();
  const year = date.getUTCFullYear();
  const { preferences } = usePreferences();
  const week = preferences.mondayFirst ? [...weekdays.slice(1), weekdays[0]] : weekdays;
  const offset = (date.getUTCDay() + (preferences.mondayFirst ? 6 : 0)) % 7;
  const showDayOff = days.some(day => day.kind === 'dayOff');
  const cellCount = Math.ceil((days.length + offset) / 7) * 7;

  function navigate(delta: number) {
    const next = dayIndex(year, month + delta, 1);
    if (onMonthChange) return onMonthChange(next);
    const end = dayIndex(year, month + delta + 1, 1);
    select(current >= next && current < end ? current : next);
  }

  return (
    <View style={[!onMonthChange && layout.card, { padding: large ? 24 : small ? 12 : 16 }]}>
      <View style={[layout.row, s.header]}>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite"
          style={[s.month, { fontSize: large ? 24 : small ? 18 : 21 }]}>
          {months[month]} <Text style={s.year}>{year}</Text>
        </Text>
        {[-1, 1].map(delta => {
          const Icon = delta < 0 ? ChevronLeft : ChevronRight;
          return (
            <Pressable key={delta} accessibilityRole="button" hitSlop={4}
              accessibilityLabel={delta < 0 ? 'Mês anterior' : 'Próximo mês'}
              onPress={() => navigate(delta)}
              style={({ pressed }) => [s.arrow, pressed && layout.pressed]}>
              <Icon size={19} color={palette.ink} strokeWidth={2.3} />
            </Pressable>
          );
        })}
      </View>
      <View style={s.grid}>
        {week.map(label => (
          <Text key={label} maxFontSizeMultiplier={1.2} style={[s.weekday, large && s.largeWeekday]}>
            {label.slice(0, 3).toUpperCase()}
          </Text>
        ))}
        {Array.from({ length: cellCount }, (_, i) => {
          const day = first + i - offset;
          const item = days[i - offset];
          const active = day === selected;
          const isToday = day === current;
          const Marker = item?.kind === 'dayOff' ? TreePalm
            : item?.kind === 'cover' || item?.kind === 'leave' ? ArrowRightLeft : null;
          const tone = item ? shifts[item.kind] : undefined;
          const ink = active ? palette.onAccent : tone?.ink ?? palette.faded;

          return (
            <Pressable key={day} accessibilityRole="button" accessibilityState={{ selected: active }}
              accessibilityLabel={[shortDate(day), isToday && 'hoje', tone?.label ?? months[dateOf(day).getUTCMonth()]].filter(Boolean).join(', ')}
              onPress={() => select(day)}
              style={({ pressed }) => [s.cell, { height: large ? 62 : small ? 42 : 48 },
                active && s.selected, pressed && layout.pressed]}>
              <View style={[s.tile, { backgroundColor: active ? palette.coral : tone?.bg },
                large && s.largeTile]}>
                <Text maxFontSizeMultiplier={1.25} style={[s.number, { color: ink, fontSize: large ? 18 : small ? 14 : 16 },
                  Marker && s.swapped]}>
                  {dateOf(day).getUTCDate()}
                </Text>
                {Marker && (
                  <View style={s.swapMark}>
                    <Marker color={ink} size={small ? 10 : 12} strokeWidth={2.6} />
                  </View>
                )}
                {isToday && !Marker && <View style={[s.dot, { backgroundColor: active ? palette.onAccent : palette.coral }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      {preferences.showLegend && (
        <View style={[s.legend, large && s.wideLegend]}>
          {Object.entries(shifts).filter(([key]) => key !== 'dayOff' || showDayOff).map(([kind, tone]) => (
            <View key={kind} style={[layout.row, s.key,
              !large && fontScale < 1.3 && { width: kind === 'work' || kind === 'cover' ? '56%' : '44%' }]}>
              <View style={[s.swatch, { backgroundColor: tone.mark }]} />
              <Text style={[s.label, large && (width < 840 || width > 900) && s.largeLabel]}>{tone.legend}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  header: { marginBottom: 18, paddingHorizontal: 3, gap: 10 },
  month: { flex: 1, color: palette.ink, fontFamily: font.heavy, letterSpacing: -0.8 },
  year: { fontFamily: font.medium, color: palette.secondary },
  arrow: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', textAlign: 'center', color: palette.subtle, fontSize: 10,
    letterSpacing: 0.6, fontFamily: font.bold, marginBottom: 8 },
  largeWeekday: { fontSize: 12, marginBottom: 12 },
  cell: { width: '14.2857%', borderWidth: 1.5, borderColor: 'transparent', padding: 1.5, borderRadius: 15 },
  selected: { borderColor: palette.coral },
  tile: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  largeTile: { borderRadius: 13 },
  number: { fontFamily: font.bold, letterSpacing: -0.35 },
  swapped: { marginBottom: 10 },
  swapMark: { position: 'absolute', bottom: '6%' },
  dot: { position: 'absolute', width: 4, height: 4, bottom: '9%', borderRadius: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, paddingHorizontal: 4, paddingTop: 16,
    marginTop: 14, marginBottom: 3, borderTopColor: palette.line, borderTopWidth: 1 },
  wideLegend: { justifyContent: 'space-between', columnGap: 12, paddingTop: 20, marginTop: 18 },
  key: { gap: 7 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  label: { fontSize: 12, fontFamily: font.semi, color: palette.secondary, flexShrink: 1 },
  largeLabel: { fontSize: 13 },
}));
