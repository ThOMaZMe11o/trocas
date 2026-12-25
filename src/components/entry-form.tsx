import { useContext, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { ScheduleButton } from '@/components/shift-details';
import { createThemedStyles, font } from '@/constants/brand';
import { usePreferences } from '@/preferences';
import { formatStart, isValidStart, Schedule, shiftTime, status, type Entry } from '@/schedule';

type Props = {
  day: number;
  type: Entry['type'];
  initial?: Entry;
  submitLabel: string;
  onSaved: () => void;
};

type SaveProps = Pick<Props, 'day' | 'submitLabel' | 'onSaved'> & {
  entry: Entry | null;
  validate?: () => boolean;
};

export function SaveEntryButton({ day, entry, submitLabel, onSaved, validate }: SaveProps) {
  const { s } = useStyles();
  const { saveEntry } = useContext(Schedule);
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const saving = state === 'saving';

  async function submit() {
    if (saving || (validate && !validate())) return;
    setState('saving');
    try {
      await saveEntry(day, entry);
    } catch {
      setState('failed');
      return;
    }
    setState('idle');
    onSaved();
  }

  return (
    <>
      {state === 'failed' && (
        <Text accessibilityRole="alert" style={s.error}>
          Não foi possível salvar a alteração. Verifique o espaço e o acesso ao armazenamento e tente novamente.
        </Text>
      )}
      <ScheduleButton disabled={saving} label={saving ? 'Salvando…' : submitLabel} onPress={submit} />
    </>
  );
}

export function EntryForm({ day, type, initial, submitLabel, onSaved }: Props) {
  const { s, palette, layout } = useStyles();
  const swap = initial?.type === 'swap' ? initial : undefined;
  const [colleague, setColleague] = useState(swap?.colleague ?? '');
  const { profile } = usePreferences();
  const [editedStart, setStart] = useState<string>();
  const start = editedStart ?? swap?.start ?? profile?.start ?? '';
  const [note, setNote] = useState(initial?.note ?? '');
  const [submitted, setSubmitted] = useState(false);
  const validTime = isValidStart(start);
  const nameLabel = status(day, type) === 'cover' ? 'Quem você vai cobrir?' : 'Quem vai no seu lugar?';

  const entry: Entry = type === 'dayOff'
    ? { type, note: note.trim() }
    : { type, colleague: colleague.trim(), start, note: note.trim() };

  function validate() {
    setSubmitted(true);
    return entry.type === 'dayOff' || (!!entry.colleague && validTime);
  }

  return (
    <View style={s.form}>
      <View style={[layout.card, s.group]}>
        {type === 'swap' && (
          <>
            <View style={s.field}>
              <Text style={s.label}>{nameLabel}</Text>
              <TextInput style={s.input} accessibilityLabel={nameLabel} placeholder="Nome do colega"
                placeholderTextColor={palette.subtle} autoCapitalize="words" autoCorrect={false}
                maxLength={80} value={colleague} onChangeText={setColleague} />
              {submitted && !colleague.trim() && <Text accessibilityRole="alert" style={s.error}>Informe o nome do colega.</Text>}
            </View>
            <View style={[s.field, s.divider]}>
              <Text style={s.label}>Início do plantão <Text style={layout.note}>(opcional)</Text></Text>
              <View style={[layout.row, s.time]}>
                <TextInput accessibilityLabel="Início do plantão" style={[s.input, s.hour]}
                  placeholder="HH:MM" keyboardType="number-pad" placeholderTextColor={palette.subtle}
                  value={start} onChangeText={text => setStart(formatStart(text))} />
                <Text style={[layout.note, layout.expand]}>
                  {start && validTime ? shiftTime(start) : 'Plantão de 12 horas'}
                </Text>
              </View>
              {submitted && !validTime && <Text accessibilityRole="alert" style={s.error}>Use um horário entre 00:00 e 23:59.</Text>}
            </View>
          </>
        )}
        <View style={[s.field, type === 'swap' && s.divider]}>
          <Text style={s.label}>Observação <Text style={layout.note}>(opcional)</Text></Text>
          <TextInput accessibilityLabel="Observação" style={[s.input, s.note]} multiline
            placeholder={type === 'dayOff' ? 'Motivo ou lembrete' : 'O que ficou combinado?'}
            placeholderTextColor={palette.subtle} value={note} onChangeText={setNote} maxLength={400} />
        </View>
      </View>
      <SaveEntryButton day={day} entry={entry} submitLabel={submitLabel} validate={validate} onSaved={onSaved} />
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  form: { gap: 20 },
  group: { paddingHorizontal: 16 },
  field: { paddingVertical: 12 },
  divider: { borderTopColor: palette.line, borderTopWidth: StyleSheet.hairlineWidth },
  label: { color: palette.secondary, ...font.medium, fontSize: 14 },
  input: { color: palette.ink, ...font.regular, fontSize: 17, paddingHorizontal: 0, paddingVertical: 6, minHeight: 38 },
  note: { textAlignVertical: 'top', minHeight: 62 },
  error: { color: palette.pressed, ...font.medium, fontSize: 14 },
  time: { gap: 14 },
  hour: { width: 76 },
}));
