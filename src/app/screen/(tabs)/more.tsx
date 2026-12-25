import { router } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ArrowRightLeft from 'lucide-react-native/icons/arrow-right-left';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Pencil from 'lucide-react-native/icons/pencil';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import X from 'lucide-react-native/icons/x';
import { useContext, useState } from 'react';
import { Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EntryForm } from '@/components/entry-form';
import { MonthCalendar } from '@/components/month-calendar';
import { ScheduleHeader } from '@/components/schedule-header';
import { SwapMarkerButton } from '@/components/shift-details';
import { createThemedStyles, font } from '@/constants/brand';
import { dateOf, dayIndex, monthData, Schedule, shortDate, status, storageNotice, today, weekdays, type Entry } from '@/schedule';

const options = [
  { type: 'swap', label: 'Troca', icon: ArrowRightLeft },
  { type: 'dayOff', label: 'Day off', icon: TreePalm },
] as const;

export default function MoreScreen() {
  const { s, palette, layout, shifts } = useStyles();
  const { entries, selected, select } = useContext(Schedule);
  const [type, setType] = useState<Entry['type']>('swap');
  const [pickerOpen, setPickerOpen] = useState(false);
  const date = dateOf(selected);
  const entry = entries.get(selected);
  const current = shifts[status(selected, entry?.type)];
  const result = shifts[status(selected, type)];
  const fullDate = shortDate(selected) + '/' + date.getUTCFullYear();

  function openPicker() {
    Keyboard.dismiss();
    setPickerOpen(true);
  }

  function finish() {
    Keyboard.dismiss();
    router.navigate('/screen/home');
  }

  return (
    <ScrollView style={layout.page} contentContainerStyle={layout.tabBody} contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <ScheduleHeader form title="Novo registro" subtitle="Plantão 12×36" onToday={() => select(today())} />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          <View style={layout.segments}>
            {options.map(({ type: key, label, icon: Icon }) => (
              <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: type === key }}
                style={({ pressed }) => [layout.row, layout.segment, s.option, type === key && layout.selectedSegment, pressed && layout.pressed]}
                onPress={() => { Keyboard.dismiss(); setType(key); }}>
                <Icon color={type === key ? palette.ink : palette.secondary} size={17} />
                <Text style={[s.optionText, type === key && s.activeText]}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <View style={[layout.card, s.field]}>
            <Pressable accessibilityRole="button" accessibilityLabel={'Escolher data, ' + fullDate}
              style={({ pressed }) => [layout.row, s.date, pressed && layout.pressed]} onPress={openPicker}>
              <CalendarDays color={palette.coral} size={20} />
              <Text style={[s.dateText, layout.expand]}>{weekdays[date.getUTCDay()]}, {fullDate}</Text>
              <ChevronDown color={palette.secondary} size={18} />
            </Pressable>
            {!entry && type === 'swap' && (
              <View style={s.marker}><SwapMarkerButton key={selected} day={selected} /></View>
            )}
          </View>
          {entry ? (
            <View style={[layout.card, s.conflict]}>
              <Text style={s.label} accessibilityLiveRegion="polite">
                {entry.type === 'swap' ? 'Já existe uma troca com ' + entry.colleague : 'Já existe um day off'} nesta data.
              </Text>
              <Text style={layout.note}>Escolha outro dia para criar um novo registro.</Text>
              <Pressable accessibilityRole="button" style={({ pressed }) => [layout.row, s.edit, pressed && layout.pressed]}
                onPress={() => router.push({ pathname: '/screen/add', params: { day: selected, mode: 'edit' } })}>
                <Pencil size={16} color={palette.pressed} />
                <Text style={[s.label, s.activeText]}>Editar registro</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <View style={s.preview} accessibilityLiveRegion="polite">
                <View style={[layout.row, s.change]}>
                  <Text style={[s.shift, { color: result.ink }]}>{current.label}</Text>
                  <ArrowRight size={16} color={result.ink} />
                  <Text style={[s.shift, { color: result.ink }]}>{result.label}</Text>
                </View>
                {type === 'dayOff' && (
                  <Text style={[layout.note, { color: result.ink }]}>
                    {status(selected) === 'work' ? 'Folga de dia inteiro, sem troca com colega.' : 'Esse dia já é de folga. O total de folgas não muda.'}
                  </Text>
                )}
              </View>
              <EntryForm day={selected} type={type} submitLabel={type === 'swap' ? 'Salvar troca' : 'Salvar day off'} onSaved={finish} />
            </>
          )}
          <Text style={[layout.note, s.footer]}>{storageNotice}</Text>
        </View>
      </SafeAreaView>
      {pickerOpen && <DatePicker close={() => setPickerOpen(false)} />}
    </ScrollView>
  );
}

function DatePicker({ close }: { close: () => void }) {
  const { s, palette, layout } = useStyles();
  const { entries, selected, select } = useContext(Schedule);
  const date = dateOf(selected);
  const [first, setFirst] = useState(() => dayIndex(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const { days } = monthData(first, entries);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <SafeAreaView style={s.overlay}>
        <ScrollView contentContainerStyle={s.picker}>
          <View style={s.content}>
            <View style={[layout.card, s.sheet]}>
              <View style={s.handle} />
              <View style={[layout.row, s.pickerTitle]}>
                <Text accessibilityRole="header" style={layout.heading}>Escolha a data</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Fechar calendário" onPress={close} style={s.close}>
                  <X size={21} color={palette.secondary} />
                </Pressable>
              </View>
              <MonthCalendar days={days} selected={selected} onMonthChange={setFirst}
                select={day => { select(day); close(); }} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 16, gap: 16 },
  option: { gap: 7, minHeight: 38 },
  optionText: { color: palette.secondary, ...font.medium, fontSize: 15 },
  activeText: { color: palette.ink },
  field: { paddingHorizontal: 16, paddingVertical: 3 },
  marker: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.line, paddingVertical: 3 },
  label: { fontSize: 16, lineHeight: 21, ...font.medium, color: palette.ink },
  date: { minHeight: 54, gap: 12 },
  dateText: { ...font.regular, fontSize: 17, color: palette.ink, letterSpacing: -0.4 },
  preview: { gap: 6, paddingHorizontal: 8 },
  change: { gap: 10, justifyContent: 'center' },
  shift: { ...font.medium, fontSize: 14, flexShrink: 1, textAlign: 'center' },
  conflict: { padding: 18, gap: 6 },
  edit: { gap: 8, minHeight: 44, alignSelf: 'flex-start' },
  footer: { textAlign: 'center', fontSize: 13 },
  overlay: { flex: 1, backgroundColor: '#00000060' },
  picker: { flexGrow: 1, paddingTop: 24, paddingBottom: 16, justifyContent: 'flex-end' },
  sheet: { paddingTop: 8, borderRadius: 28 },
  handle: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: palette.border },
  pickerTitle: { justifyContent: 'space-between', marginHorizontal: 18, paddingVertical: 5,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: palette.line },
  close: { marginRight: -9, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
}));
