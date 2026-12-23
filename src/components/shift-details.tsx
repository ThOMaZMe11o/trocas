import ArrowRightLeft from 'lucide-react-native/icons/arrow-right-left';
import Check from 'lucide-react-native/icons/check';
import Coffee from 'lucide-react-native/icons/coffee';
import Moon from 'lucide-react-native/icons/moon';
import Sun from 'lucide-react-native/icons/sun';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import Undo2 from 'lucide-react-native/icons/undo-2';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import type { Shift } from '@/schedule';

const icons = { work: Sun, rest: Moon, cover: ArrowRightLeft, leave: Coffee, dayOff: TreePalm };

export function ShiftDetails({ kind, caption }: { kind: Shift; caption: string }) {
  const { s, layout, shifts } = useStyles();
  const Icon = icons[kind];
  const tone = shifts[kind];

  return (
    <View style={[layout.row, s.detail]} accessibilityLiveRegion="polite">
      <View style={[s.icon, { backgroundColor: tone.bg }]}>
        <Icon size={25} color={tone.ink} />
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
      style={({ pressed }) => [layout.row, s.action, pressed && s.pressed, disabled && layout.pressed]}>
      <Icon size={19} strokeWidth={2.4} color={palette.onAccent} />
      <Text style={s.actionText}>{label}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  detail: { gap: 13 },
  icon: { alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: 16 },
  caption: { fontFamily: font.semi, fontSize: 13, color: palette.secondary, marginBottom: 3 },
  action: { backgroundColor: palette.coral, borderRadius: 15, padding: 14, minHeight: 51,
    justifyContent: 'center', gap: 9, boxShadow: '0 4px 10px rgba(219, 73, 51, 0.14)' },
  actionText: { fontFamily: font.bold, fontSize: 15, color: palette.onAccent, letterSpacing: -0.25 },
  pressed: { backgroundColor: palette.pressed, transform: [{ scale: 0.985 }] },
}));
