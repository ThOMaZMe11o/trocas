import ArrowRightLeft from 'lucide-react-native/icons/arrow-right-left';
import Bookmark from 'lucide-react-native/icons/bookmark';
import Check from 'lucide-react-native/icons/check';
import Coffee from 'lucide-react-native/icons/coffee';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import Undo2 from 'lucide-react-native/icons/undo-2';
import { useContext, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import { Schedule, type Shift } from '@/schedule';

const icons = { work: Sun, rest: Moon, cover: ArrowRightLeft, leave: Coffee, dayOff: TreePalm };

export function ShiftDetails({ kind, caption }: { kind: Shift; caption: string }) {
  const { s, layout, shifts } = useStyles();
  const Icon = icons[kind];
  const tone = shifts[kind];
  const rest = kind === 'rest';

  return (
    <View style={[layout.row, s.detail]} accessibilityLiveRegion="polite">
      <View style={[s.icon, { backgroundColor: rest ? '#6562EA20' : tone.bg }]}>
        <Icon size={24} color={rest ? '#7976F7' : tone.ink} />
      </View>
      <View style={layout.expand}>
        <Text style={s.caption}>{caption}</Text>
        <Text style={layout.heading}>{tone.label}</Text>
      </View>
    </View>
  );
}

type ActionProps = {
  label: string;
  action?: 'confirm' | 'undo' | 'swap';
  disabled?: boolean;
  onPress: () => void;
};

export function ScheduleButton({ label, action = 'confirm', disabled = false, onPress }: ActionProps) {
  const { s, palette, layout } = useStyles();
  const Icon = action === 'confirm' ? Check : action === 'undo' ? Undo2 : ArrowRightLeft;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [layout.row, s.action, action !== 'confirm' && layout.expand, action === 'undo' && s.undo,
        pressed && layout.pressed, disabled && layout.pressed]}>
      <Icon size={19} strokeWidth={2.4} color={action === 'undo' ? palette.pressed : palette.onAccent} />
      <Text style={[s.actionText, action === 'undo' && s.destructive]}>{label}</Text>
    </Pressable>
  );
}

export function SwapMarkerButton({ day, compact = false }: { day: number; compact?: boolean }) {
  const { s, palette, layout } = useStyles();
  const { markedDays, setMarked } = useContext(Schedule);
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const marked = markedDays.has(day);
  const label = marked ? 'Remover marcador' : 'Marcar para trocar';

  async function toggle() {
    setState('saving');
    try {
      await setMarked(day, !marked);
      setState('idle');
    } catch {
      setState('failed');
    }
  }

  return (
    <View style={[s.marker, compact && state === 'failed' && layout.expand]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: marked }}
        disabled={state === 'saving'} onPress={toggle}
        style={({ pressed }) => [layout.row, s.markerButton, compact && s.compact, pressed && layout.pressed]}>
        <Bookmark color={palette.blue} fill={marked ? palette.blue : 'none'} size={18} />
        {!compact && <Text style={s.markerText}>{label}</Text>}
      </Pressable>
      {marked && !compact && (
        <Text accessibilityLiveRegion="polite" style={[layout.note, s.center]}>
          Aguardando colega. A escala e o saldo continuam iguais.
        </Text>
      )}
      {state === 'failed' && (
        <Text accessibilityRole="alert" style={[layout.note, s.center, { color: palette.pressed }]}>
          Não foi possível atualizar o marcador. Tente novamente.
        </Text>
      )}
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  detail: { gap: 13 },
  icon: { alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: 24 },
  caption: { ...font.regular, fontSize: 15, color: palette.secondary, marginBottom: 2, letterSpacing: -0.3 },
  action: { backgroundColor: palette.coral, borderRadius: 28, paddingVertical: 13, paddingHorizontal: 15, minHeight: 48,
    justifyContent: 'center', gap: 8 },
  actionText: { ...font.semi, fontSize: 17, color: palette.onAccent, letterSpacing: -0.35, flexShrink: 1 },
  undo: { backgroundColor: palette.accentSoft },
  destructive: { color: palette.pressed },
  marker: { gap: 6 },
  markerButton: { minHeight: 44, justifyContent: 'center', gap: 7 },
  compact: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.blueSoft },
  markerText: { ...font.medium, fontSize: 16, color: palette.blue },
  center: { textAlign: 'center' },
}));
