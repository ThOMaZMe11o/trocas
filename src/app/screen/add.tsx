import { router, useLocalSearchParams } from 'expo-router';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import { useContext } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EntryForm } from '@/components/entry-form';
import { ScheduleHeader } from '@/components/schedule-header';
import { ShiftDetails, ScheduleButton } from '@/components/shift-details';
import { createThemedStyles, font } from '@/constants/brand';
import { dateOf, Schedule, shiftTime, shortDate, status, today } from '@/schedule';

export default function AddScreen() {
  const { s, palette, layout } = useStyles();
  const params = useLocalSearchParams<{ day?: string; mode?: string }>();
  const value = Number(params.day);
  const day = Number.isInteger(value) && Math.abs(value) < 1000000 ? value : today();
  const { entries, saveEntry } = useContext(Schedule);
  const entry = entries.get(day);
  const editing = !!entry && params.mode === 'edit';
  const undo = !!entry && !editing;
  const off = entry?.type === 'dayOff';
  const kind = status(day, entry?.type);
  const title = undo ? (off ? 'Remover day off' : 'Desfazer troca')
    : editing ? (off ? 'Editar day off' : 'Editar troca') : 'Nova troca';

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <ScrollView style={layout.page} contentInsetAdjustmentBehavior="never"
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
      <ScheduleHeader title={title} onBack={close} subtitle={shortDate(day) + '/' + dateOf(day).getUTCFullYear()} />
      <SafeAreaView edges={['left', 'right', 'bottom']}>
        <View style={s.content}>
          <View style={[layout.card, s.card]}>
            <ShiftDetails kind={kind} caption="Escala atual" />
            {!editing && (
              <>
                <View style={[layout.row, s.separator]}>
                  <ArrowDown color={palette.subtle} size={18} />
                  <View style={s.line} />
                </View>
                <ShiftDetails kind={status(day, undo ? undefined : 'swap')}
                  caption={undo ? 'Após desfazer' : 'Após a troca'} />
              </>
            )}
            <View style={s.form}>
              {undo ? (
                <>
                  {entry.type === 'swap' && (
                    <View>
                      <Text style={s.label}>{kind === 'cover' ? 'Você cobre' : 'No seu lugar'} · {entry.colleague}</Text>
                      <Text style={layout.note}>{shiftTime(entry.start)}</Text>
                    </View>
                  )}
                  {!!entry.note && <Text style={layout.note}>{entry.note}</Text>}
                  <ScheduleButton label="Confirmar" onPress={() => { saveEntry(day, null); close(); }} />
                </>
              ) : (
                <EntryForm day={day} type={entry?.type ?? 'swap'} initial={entry} submitLabel="Confirmar" onSaved={close} />
              )}
            </View>
            <Pressable accessibilityRole="button" onPress={close}
              style={({ pressed }) => [s.cancel, pressed && layout.pressed]}>
              <Text style={s.cancelText}>Cancelar</Text>
            </Pressable>
          </View>
          <Text style={[layout.note, s.footer]}>A alteração vale apenas para esta sessão.</Text>
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  content: { width: '100%', maxWidth: 540, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 32 },
  card: { padding: 20, paddingTop: 24, paddingBottom: 12 },
  separator: { marginVertical: 10, paddingLeft: 15, gap: 28 },
  line: { flex: 1, height: 1, backgroundColor: palette.line },
  form: { marginTop: 18, gap: 16 },
  label: { color: palette.ink, fontSize: 14, fontFamily: font.bold },
  cancel: { paddingVertical: 14, marginTop: 4, alignItems: 'center' },
  cancelText: { color: palette.secondary, fontSize: 15, fontFamily: font.bold },
  footer: { textAlign: 'center', marginTop: 16 },
}));
