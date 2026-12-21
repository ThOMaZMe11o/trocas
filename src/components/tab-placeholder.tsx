import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles, font } from '@/constants/brand';

export function TabPlaceholder({ title, icon: Icon }: { title: string; icon: LucideIcon }) {
  const { s, palette, layout } = useStyles();
  return (
    <SafeAreaView style={[layout.page, s.center]}>
      <View style={s.icon}>
        <Icon size={36} color={palette.coral} strokeWidth={1.8} />
      </View>
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      <Text style={layout.note}>Em breve</Text>
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  icon: { alignItems: 'center', justifyContent: 'center', width: 80, height: 80,
    backgroundColor: palette.accentSoft, borderRadius: 26, marginBottom: 10 },
  title: { fontSize: 28, fontFamily: font.heavy, color: palette.ink, letterSpacing: -1 },
}));
