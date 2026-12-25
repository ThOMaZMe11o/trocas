import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import CircleEllipsis from 'lucide-react-native/icons/circle-ellipsis';
import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import UserRound from 'lucide-react-native/icons/user-round';
import UsersRound from 'lucide-react-native/icons/users-round';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import { tabs } from '@/constants/tabs';

const icons = { home: House, swapers: UsersRound, more: CircleEllipsis, profile: UserRound, settings: Settings };

export default function AppTabs() {
  const { s } = useStyles();

  return (
    <Tabs>
      <TabSlot style={s.slot} />
      <View nativeID="trocas-scroll-edge" pointerEvents="none" style={s.edge} />
      <TabList nativeID="trocas-tabs" accessibilityRole="tablist" style={s.bar}>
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
      <Icon size={25} color={color} strokeWidth={isFocused ? 2.35 : 1.95}
        fill={isFocused && (tab === 'home' || tab === 'profile') ? color : 'none'} />
      <Text style={[s.label, { color }]}>{children}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  slot: { flex: 1, minHeight: 0 },
  edge: { position: 'absolute', bottom: 0, width: '100%', zIndex: 1, backgroundColor: palette.canvas },
  bar: { position: 'absolute', zIndex: 2, alignSelf: 'center', width: '92%', maxWidth: 465, padding: 4,
    borderRadius: 36, backgroundColor: palette.glass, borderWidth: 1, borderColor: palette.edge,
    boxShadow: '0 3px 22px rgba(0,0,0,0.13), 0 0 2px rgba(0,0,0,0.15), inset 0 1px 1px rgba(255,255,255,0.24)' },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 54, borderRadius: 28 },
  active: { backgroundColor: palette.selection },
  pressed: { opacity: 0.65 },
  label: { fontSize: 11, ...font.semi, letterSpacing: -0.2 },
}));
