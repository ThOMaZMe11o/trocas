import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import Plus from 'lucide-react-native/icons/plus';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { createThemedStyles, font } from '@/constants/brand';
import { useViewport } from '@/hooks/use-viewport';

export const maxWidth = 1020;

type HeaderProps = {
  title: string;
  form?: boolean;
  subtitle?: string;
  onEdit?: () => void;
  onToday?: () => void;
  onBack?: () => void;
  onAdd?: () => void;
};

export function ScheduleHeader({ title, subtitle, onToday, onBack, onEdit, onAdd, form }: HeaderProps) {
  const { s, palette, layout } = useStyles();
  const { width } = useViewport();
  const { top, left, right } = useSafeAreaInsets();
  const home = !!onToday && !form;
  const stacked = width < 375;
  // On the web the page handles the status bar. iOS tabs use automatic scroll insets.
  const inset = Platform.OS === 'web' || (Platform.OS === 'ios' && !onBack) ? 0 : top;
  const actions = (
    <View style={[layout.row, s.actions]}>
      {(onToday || onEdit) && (
        <Pressable accessibilityRole="button" accessibilityLabel={onEdit ? 'Editar perfil' : 'Hoje'}
          onPress={onEdit ?? onToday} style={({ pressed }) => [s.control, pressed && layout.pressed]}>
          <Text style={s.actionText}>{onEdit ? 'Editar' : 'Hoje'}</Text>
        </Pressable>
      )}
      {onAdd && (
        <Pressable accessibilityRole="button" accessibilityLabel="Novo registro" onPress={onAdd}
          style={({ pressed }) => [s.control, s.circle, pressed && layout.pressed]}>
          <Plus size={25} strokeWidth={2.2} color={palette.coral} />
        </Pressable>
      )}
    </View>
  );

  return (
    <View style={[s.content, { maxWidth: home ? maxWidth : form || onBack ? 540 : 680,
      paddingTop: inset + (home || onBack ? 12 : 22), paddingHorizontal: Math.max(stacked ? 16 : 22, left, right) }]}>
      {home && (
        <View style={[layout.row, s.toolbar]}>
          <View style={layout.row}>
            <Image source={require('@/assets/expo.icon/Assets/s.png')} style={s.logo} />
            <Text style={s.brand}>trocas</Text>
          </View>
          {actions}
        </View>
      )}
      {onBack && (
        <View style={[layout.row, s.toolbar]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack}
            style={({ pressed }) => [s.control, s.circle, pressed && layout.pressed]}>
            <ChevronLeft color={palette.ink} size={25} />
          </Pressable>
          <Text style={s.subtitle}>{subtitle}</Text>
        </View>
      )}
      <View style={[layout.row, s.main]}>
        <View style={[layout.expand, home && !stacked && s.inline]}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.25}
            style={[s.title, { fontSize: stacked ? 29 : width >= 840 ? 38 : 34 }]}>{title}</Text>
          {!!subtitle && !onBack && <Text style={s.subtitle}>{subtitle}</Text>}
        </View>
        {!home && !onBack && actions}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  content: { width: '100%', alignSelf: 'center', paddingBottom: 18 },
  toolbar: { justifyContent: 'space-between', marginBottom: 12 },
  brand: { ...font.bold, fontSize: 21, letterSpacing: -0.9, color: palette.ink },
  logo: { height: 30, width: 30, marginLeft: -5, marginRight: 2 },
  actions: { gap: 10 },
  control: { minHeight: 44, paddingHorizontal: 17, alignItems: 'center', justifyContent: 'center',
    backgroundColor: palette.surface, borderRadius: 24, boxShadow: '0 2px 9px rgba(0,0,0,0.07)' },
  circle: { width: 44, paddingHorizontal: 0 },
  actionText: { color: palette.pressed, ...font.semi, fontSize: 16, letterSpacing: -0.35 },
  main: { gap: 8 },
  inline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 4 },
  title: { ...font.bold, color: palette.ink, letterSpacing: -1.1 },
  subtitle: { ...font.regular, color: palette.secondary, fontSize: 15, marginTop: 2, letterSpacing: -0.25 },
}));
