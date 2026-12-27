import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import CircleEllipsis from 'lucide-react-native/icons/circle-ellipsis';
import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import UserRound from 'lucide-react-native/icons/user-round';
import UsersRound from 'lucide-react-native/icons/users-round';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { createThemedStyles } from '@/constants/brand';
import { tabs } from '@/constants/tabs';

const icons = { home: House, swapers: UsersRound, more: CircleEllipsis, profile: UserRound, settings: Settings };

// A floating Liquid Glass pill in the style of iOS 26 (and Instagram on iOS).
// The glass material, the sliding lens and the scroll edge live in +html.tsx as CSS.
export default function AppTabs() {
  const { s } = useStyles();
  const pathname = usePathname();
  const active = Math.max(0, tabs.findIndex(({ name }) => pathname.endsWith(`/${name}`)));

  return (
    <Tabs>
      <TabSlot style={s.slot} />
      <View nativeID="trocas-scroll-edge" pointerEvents="none" style={s.edge} />
      <TabList nativeID="trocas-tabs" accessibilityRole="tablist" style={s.bar}>
        <View nativeID="trocas-tab-lens" pointerEvents="none"
          style={[s.lens, { transform: [{ translateX: `${active * 100}%` }] }]} />
        {tabs.map(({ name, label }) => (
          <TabTrigger key={name} name={name} href={`/screen/${name}`} asChild>
            <TabButton tab={name} label={label} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;

function TabButton({ tab, label, isFocused, ...props }: TabProps & { tab: keyof typeof icons; label: string }) {
  const { s, palette } = useStyles();
  const Icon = icons[tab];
  const color = isFocused ? palette.tabs.tint : palette.tabs.ink;

  return (
    <Pressable {...props} accessibilityRole="tab" accessibilityLabel={label} aria-selected={isFocused} style={s.button}>
      <Icon size={26} color={color} strokeWidth={isFocused ? 2.4 : 1.9} />
    </Pressable>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  slot: { flex: 1, minHeight: 0 },
  edge: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 1 },
  bar: { position: 'absolute', zIndex: 2, left: 20, right: 20, alignSelf: 'center', maxWidth: 400,
    marginHorizontal: 'auto', flexDirection: 'row', padding: 5, borderRadius: 999,
    backgroundColor: palette.tabs.glass },
  // Inset by the bar padding. Its width and glass come from +html.tsx.
  lens: { position: 'absolute', top: 5, bottom: 5, left: 5, borderRadius: 999 },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 52, borderRadius: 999 },
}));
