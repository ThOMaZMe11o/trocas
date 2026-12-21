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
import { createThemedStyles, font } from '@/constants/brand';
import { dateOf, dayIndex, monthData, Schedule, shortDate, status, today, weekdays, type Entry } from '@/schedule';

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
    <ScrollView style={s.scroll} contentContainerStyle={s.body} contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <ScheduleHeader form title="Novo registro" subtitle="Plantão 12×36" onToday={() => select(today())} />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          <View style={[layout.card, s.card]}>
            <View style={s.options}>
              {options.map(({ type: key, label, icon: Icon }) => (
                <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: type === key }}
                  style={({ pressed }) => [layout.row, s.option, type === key && s.active, pressed && layout.pressed]}
                  onPress={() => { Keyboard.dismiss(); setType(key); }}>
                  <Icon color={type === key ? palette.coral : palette.secondary} size={19} />
                  <Text style={[s.optionText, type === key && s.activeText]}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={s.field}>
              <Text style={s.label}>Data</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={'Escolher data, ' + fullDate}
                style={({ pressed }) => [layout.row, s.date, pressed && layout.pressed]} onPress={openPicker}>
                <CalendarDays color={palette.coral} size={20} />
                <Text style={[s.dateText, layout.expand]}>{weekdays[date.getUTCDay()]}, {fullDate}</Text>
                <ChevronDown color={palette.secondary} size={18} />
              </Pressable>
            </View>
            {entry ? (
              <View style={s.conflict}>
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
                <View style={[s.preview, { backgroundColor: result.bg }]} accessibilityLiveRegion="polite">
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
          </View>
          <Text style={[layout.note, s.footer]}>Os registros ficam salvos apenas nesta sessão.</Text>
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
            <View style={layout.card}>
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
  scroll: { flex: 1, backgroundColor: palette.sky },
  body: { flexGrow: 1, backgroundColor: palette.canvas },
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 24 },
  card: { padding: 18, gap: 17 },
  options: { flexDirection: 'row', borderRadius: 16, backgroundColor: palette.control, padding: 4 },
  option: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 13, gap: 7 },
  active: { backgroundColor: palette.surface, boxShadow: '0 1px 5px rgba(37, 30, 19, 0.12)' },
  optionText: { color: palette.secondary, fontFamily: font.bold, fontSize: 15 },
  activeText: { color: palette.pressed },
  field: { gap: 7 },
  label: { fontSize: 14, lineHeight: 20, fontFamily: font.bold, color: palette.ink },
  date: { borderWidth: 1, borderColor: palette.border, minHeight: 48, gap: 10, borderRadius: 12, padding: 12 },
  dateText: { fontFamily: font.semi, fontSize: 15, color: palette.ink },
  preview: { gap: 5, padding: 12, borderRadius: 12 },
  change: { gap: 8, justifyContent: 'center' },
  shift: { fontFamily: font.bold, fontSize: 13, flexShrink: 1, textAlign: 'center' },
  conflict: { backgroundColor: palette.canvas, padding: 16, borderRadius: 14, gap: 6 },
  edit: { gap: 8, minHeight: 44, alignSelf: 'flex-start' },
  footer: { marginTop: 14, textAlign: 'center', fontSize: 12 },
  overlay: { flex: 1, backgroundColor: '#151421AA' },
  picker: { flexGrow: 1, paddingTop: 24, justifyContent: 'center' },
  pickerTitle: { justifyContent: 'space-between', marginHorizontal: 18, paddingVertical: 7,
    borderBottomWidth: 1, borderColor: palette.line },
  close: { marginRight: -9, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
}));
