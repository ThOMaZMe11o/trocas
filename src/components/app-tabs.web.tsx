import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import CircleEllipsis from 'lucide-react-native/icons/circle-ellipsis';
import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import UserRound from 'lucide-react-native/icons/user-round';
import UsersRound from 'lucide-react-native/icons/users-round';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createThemedStyles, font } from '@/constants/brand';
import { tabs } from '@/constants/tabs';

const icons = { home: House, swapers: UsersRound, more: CircleEllipsis, profile: UserRound, settings: Settings };

export default function AppTabs() {
  const { s } = useStyles();
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot style={s.slot} />
      <TabList accessibilityRole="tablist" style={[s.bar, { marginBottom: Math.max(bottom, 12) }]}>
        {tabs.map(({ name, label }) => (
          <TabTrigger key={name} name={name} href={`/screen/${name}`} asChild>
            <TabButton tab={name}>{label}</TabButton>
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;

function TabButton({ tab, children, isFocused, ...props }: TabProps & { tab: keyof typeof icons }) {
  const { s, palette } = useStyles();
  const Icon = icons[tab];
  const color = isFocused ? palette.coral : palette.ink;

  return (
    <Pressable {...props} accessibilityRole="tab" aria-selected={isFocused}
      style={({ pressed }) => [s.button, isFocused && s.active, pressed && s.pressed]}>
      <Icon size={23} color={color} strokeWidth={isFocused ? 2.5 : 2} />
      <Text style={[s.label, { color }]}>{children}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  slot: { flex: 1, minHeight: 0 },
  bar: { alignSelf: 'center', width: '94%', maxWidth: 480, marginTop: 4, padding: 5,
    borderRadius: 36, backgroundColor: palette.surface,
    boxShadow: '0 4px 20px rgba(34, 25, 18, 0.12), 0 1px 4px rgba(34, 25, 18, 0.05)' },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 54, borderRadius: 28 },
  active: { backgroundColor: palette.control },
  pressed: { opacity: 0.65 },
  label: { fontSize: 10, fontFamily: font.bold },
}));
