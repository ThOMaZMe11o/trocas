import { router } from 'expo-router';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import { useContext } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MonthCalendar } from '@/components/month-calendar';
import { maxWidth, ScheduleHeader } from '@/components/schedule-header';
import { ShiftDetails, ScheduleButton, SwapMarkerButton } from '@/components/shift-details';
import { createThemedStyles, font } from '@/constants/brand';
import { useViewport } from '@/hooks/use-viewport';
import { usePreferences } from '@/preferences';
import { dateOf, dayIndex, dayTitle, monthData, Schedule, shiftPresets, shiftTime, shortDate, status, storageNotice, today } from '@/schedule';

export default function HomeScreen() {
  const { s, palette, layout } = useStyles();
  const { profile, preferences } = usePreferences();
  const period = shiftPresets.find(option => option.start === profile?.start)?.label;
  const { entries, markedDays, selected, select } = useContext(Schedule);
  const { width } = useViewport();
  const wide = width >= 840;
  const date = dateOf(selected);
  const first = dayIndex(date.getUTCFullYear(), date.getUTCMonth(), 1);
  const { days, shifts, cover, leave, daysOff, streak } = monthData(first, entries);
  const entry = entries.get(selected);
  const kind = status(selected, entry?.type);
  const buttonLabel = !entry ? 'Adicionar troca' : entry.type === 'dayOff' ? 'Remover day off' : 'Desfazer troca';

  return (
    <ScrollView style={layout.page} contentContainerStyle={layout.tabBody} contentInsetAdjustmentBehavior="automatic">
      <ScheduleHeader title="Minha escala" subtitle={(period || 'Plantão') + ' · 12×36'} onToday={() => select(today())}
        onAdd={() => router.navigate('/screen/more')} />
      <SafeAreaView edges={['left', 'right']}>
        <View style={[s.content, width < 365 && s.compact, wide && s.columns]}>
          <View style={wide && s.calendar}>
            <MonthCalendar days={days} selected={selected} select={select} />
          </View>
          <View style={[s.details, wide && layout.expand]}>
            <View style={[layout.card, s.card]}>
              <ShiftDetails kind={kind} caption={dayTitle(selected)} />
              {kind === 'work' && !!profile?.start && <Text style={layout.note}>{shiftTime(profile.start)}</Text>}
              {entry?.type === 'swap' && (
                <Text style={layout.note}>
                  {kind === 'cover' ? 'Você cobre' : 'No seu lugar'} · {entry.colleague}
                  {entry.start ? '\n' + shiftTime(entry.start) : ''}
                </Text>
              )}
              {entry?.type === 'dayOff' && !!entry.note && <Text style={layout.note}>{entry.note}</Text>}
              {markedDays.has(selected) && (
                <Text accessibilityLiveRegion="polite" style={s.pending}>Para trocar · Aguardando colega</Text>
              )}
              <View style={s.actions}>
                <ScheduleButton label={buttonLabel} action={entry ? 'undo' : 'swap'}
                  onPress={() => router.push({ pathname: '/screen/add', params: { day: selected } })} />
                {!entry && <SwapMarkerButton key={selected} day={selected} compact />}
              </View>
            </View>
            <View style={[layout.card, s.card]}>
              <Text style={layout.heading}>Resumo do mês</Text>
              <View style={layout.row}>
                <View style={layout.expand}>
                  <View style={[layout.row, s.metric]}>
                    <Sun size={17} color={palette.coral} />
                    <Text style={s.label}>Plantões</Text>
                  </View>
                  <Text style={s.count}>{shifts}</Text>
                  <Text style={layout.note}>{cover} para {cover === 1 ? 'colega' : 'colegas'}</Text>
                </View>
                <View style={[layout.expand, s.right]}>
                  <View style={[layout.row, s.metric]}>
                    <Moon size={17} color={palette.blue} />
                    <Text style={s.label}>Folgas</Text>
                  </View>
                  <Text style={s.count}>{days.length - shifts}</Text>
                  <Text style={layout.note}>{leave} por troca{daysOff > 0 ? ' · ' + daysOff + (daysOff === 1 ? ' day off' : ' days off') : ''}</Text>
                </View>
              </View>
              {preferences.streakAlerts && streak && (
                <View style={[layout.row, s.notice]}>
                  <CircleAlert size={20} color={palette.amber} />
                  <View style={layout.expand}>
                    <Text style={s.warning}>{streak.length} plantões seguidos</Text>
                    <Text style={s.range}>De {shortDate(streak.start)} a {shortDate(streak.end)}</Text>
                  </View>
                </View>
              )}
            </View>
            <Text style={[layout.note, s.footer]}>{storageNotice}</Text>
          </View>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  content: { width: '100%', maxWidth, alignSelf: 'center', paddingHorizontal: 16, gap: 16 },
  compact: { paddingHorizontal: 12 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 24, paddingHorizontal: 22 },
  calendar: { width: '59%' },
  details: { gap: 16 },
  card: { padding: 18, gap: 14 },
  actions: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  pending: { color: palette.blue, ...font.medium, fontSize: 15 },
  metric: { gap: 6 },
  label: { color: palette.secondary, ...font.medium, fontSize: 14 },
  count: { ...font.bold, color: palette.ink, fontSize: 28, letterSpacing: -1, marginVertical: 2 },
  right: { borderLeftWidth: 1, borderLeftColor: palette.line, paddingLeft: 22 },
  notice: { gap: 10, backgroundColor: palette.amberSoft, padding: 13, borderRadius: 14 },
  warning: { color: palette.amber, fontSize: 14, ...font.semi },
  range: { color: palette.amber, fontSize: 13, ...font.regular, marginTop: 2 },
  footer: { fontSize: 12, textAlign: 'center', color: palette.subtle },
}));
