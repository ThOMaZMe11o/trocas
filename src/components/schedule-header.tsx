import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRightLeft from 'lucide-react-native/icons/arrow-right-left';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Clock3 from 'lucide-react-native/icons/clock-3';
import Pencil from 'lucide-react-native/icons/pencil';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { createThemedStyles, font } from '@/constants/brand';
import { useViewport } from '@/hooks/use-viewport';

export const maxWidth = 1060;

function Landscape({ compact, id }: { compact: boolean; id: string }) {
  const { s, palette, night } = useStyles();
  const { width } = useViewport();
  const scale = width >= 840 ? 1.26 : Math.min(Math.max(width, 320) / 375, 1);
  const w = width / scale;
  // Keep the sun aligned with the content while the hills span the entire screen.
  const x = (w + Math.min(w, maxWidth / scale)) / 2 - (w > 580 ? 172 : compact ? 65 : 82);
  const right = w - x;

  return (
    <View pointerEvents="none" style={[s.art, { height: 230 * scale }]}>
      <Svg width="100%" height="100%" viewBox={'0 0 ' + w + ' 230'} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={'sky' + id} x1="0" x2="0" y1="0" y2="100%">
            <Stop stopColor={palette.sky} offset="0.12" />
            <Stop stopColor={night ? '#203263' : '#FFF1DA'} offset="0.46" />
            <Stop stopColor={night ? '#785588' : '#FFDFA9'} offset="1" />
          </LinearGradient>
          <LinearGradient id={'sun' + id} x1="0" x2="0" y1="0" y2="100%">
            <Stop stopColor="#FFCA4D" offset="0" />
            <Stop stopColor="#FFA236" offset="1" />
          </LinearGradient>
        </Defs>
        <Rect width={w} height="230" fill={'url(#sky' + id + ')'} />
        <G x={x} y={compact && w <= 580 ? 6 : 0}>
          {night ? (
            <G>
              <Circle cy="115" r="66" fill="#C4D2FF" opacity={0.06} />
              <Circle cy="115" r="49" fill="#C4D2FF" opacity={0.1} />
              <Path fill="#FFF2C9" d="M8 80A35 35 0 1 0 33 128A33 33 0 0 1 8 80Z" />
              <Path fill="#FFF3D6" d="M-64 88l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z M35 74l1.5 5 5 1.5-5 1.5-1.5 5-1.5-5-5-1.5 5-1.5Z" />
              <Path stroke="#DBE5FF" strokeWidth={3} strokeLinecap="round" d="M-96 83h.1 M-38 65h.1 M-80 124h.1 M21 99h.1 M-111 107h.1 M-127 58h.1 M-5 48h.1" />
            </G>
          ) : (
            <G>
              <Circle cy="126" r="78" fill="#FFCB55" opacity={0.09} />
              <Circle cy="126" r="59" fill="#FFCE6A" opacity={0.24} />
              <Circle cy="126" r="43" fill={'url(#sun' + id + ')'} />
              <Path fill="#FFFAEA" d="M17 111Q19 106 28 106C32 96 47 94 53 104Q66 103 69 111Z M-107 125Q-104 121 -94 121C-91 114 -80 113 -76 119Q-65 116 -61 122Q-51 121 -47 125Z" />
              <Path fill="none" stroke="#9F5436" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6"
                d="M-79 86Q-73 85 -70 90Q-69 84 -63 82 M-58 73Q-53 73 -51 76Q-50 72 -46 71 M-54 95Q-50 94 -48 97Q-47 93 -43 92" />
            </G>
          )}
        </G>
        <G x={x}>
          <Path fill={night ? '#6B65A0' : '#FFCB72'} d={`M${-x} 177 Q-130 184 -68 148 T60 133 Q123 140 ${right} 103 V230 H${-x} Z`} />
          <Path fill={night ? '#65548F' : '#F9AB57'} d={`M${-x} 164 C${-x / 2} 202 -103 119 -22 148 S80 113 ${right} 142 V230 H${-x} Z`} />
          <Path fill={night ? '#484A82' : '#F78757'} d={`M${-x} 184 Q-99 204 20 145 Q${right * 0.6} 112 ${right} 110 V230 H${-x} Z`} />
          <Path fill={night ? '#323661' : '#DF6045'} d="M57 154C47 154 50 105 57 98C63 105 67 154 57 154ZM72 150C64 151 67 120 72 115C77 124 80 147 72 150Z" />
          <Path fill={night ? '#393C70' : '#ED684E'} d={`M${-x} 167 C${-x * 0.68} 174 -124 214 -21 163 S${right * 0.66} 131 ${right} 130 V230 H${-x} Z`} />
          <Path fill={night ? '#242D54' : '#BF4C3B'} d="M41 171C32 169 35 131 41 126C47 133 50 170 41 171Z" />
          <Path fill={night ? '#2A3159' : '#D95642'} d={`M${-x} 207 C-108 176 9 192 49 155 Q68 141 ${right} 146 V230 H${-x} Z`} />
        </G>
        <Path fill={palette.canvas} d={`M0 194 Q${w * 0.58} 246 ${w} 210 V230 H0Z`} />
      </Svg>
    </View>
  );
}

type HeaderProps = {
  title: string;
  form?: boolean;
  subtitle?: string;
  onEdit?: () => void;
  onToday?: () => void;
  onBack?: () => void;
};

export function ScheduleHeader({ title, subtitle, onToday, onBack, onEdit, form }: HeaderProps) {
  const { s, palette, layout } = useStyles();
  const { width } = useViewport();
  const { top, left, right } = useSafeAreaInsets();
  const wide = width >= 840;
  const SubtitleIcon = onBack ? CalendarDays : onToday ? Clock3 : ArrowRightLeft;

  return (
    <View style={{ backgroundColor: palette.sky, paddingTop: Platform.OS === 'ios' && !onBack ? 0 : top }}>
      <Landscape compact={!!onBack} id={onEdit ? 'Profile' : form ? 'Form' : onBack ? 'Change' : onToday ? 'Home' : subtitle ? 'Swaps' : 'Settings'} />
      <View style={[s.content, (form || onBack) && s.narrow, !onToday && !onBack && s.list, { paddingHorizontal: Math.max(22, left, right) }]}>
        <View style={[layout.row, s.nav]}>
          {onBack ? (
            <Pressable accessibilityRole="button" onPress={onBack} hitSlop={6}
              style={({ pressed }) => [s.control, pressed && layout.pressed]}>
              <ArrowLeft color={palette.ink} size={17} />
              <Text style={s.controlText}>Voltar</Text>
            </Pressable>
          ) : (
            <View style={layout.row}>
              <Image source={require('@/assets/expo.icon/Assets/s.png')} style={s.logo} />
              <Text style={s.brand}>trocas</Text>
            </View>
          )}
          {onEdit && (
            <Pressable accessibilityRole="button" accessibilityLabel="Editar perfil" onPress={onEdit} hitSlop={6}
              style={({ pressed }) => [s.control, pressed && layout.pressed]}>
              <Pencil color={palette.ink} size={16} />
              <Text style={s.controlText}>Editar</Text>
            </Pressable>
          )}
          {onToday && (
            <Pressable accessibilityRole="button" onPress={onToday} hitSlop={6}
              style={({ pressed }) => [s.control, pressed && layout.pressed]}>
              <CalendarDays color={palette.ink} size={16} />
              <Text style={s.controlText}>Hoje</Text>
            </Pressable>
          )}
        </View>
        <View style={{ paddingTop: wide ? 34 : 18, paddingBottom: wide ? 44 : subtitle ? 32 : 44 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.15} style={[s.title, { fontSize: wide ? 40 : width < 365 ? 25 : 30 }]}>{title}</Text>
          {subtitle && (
            <View style={[layout.row, s.subtitle]}>
              <SubtitleIcon color={palette.skyText} size={15} />
              <Text style={s.subtitleText}>{subtitle}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  art: { position: 'absolute', bottom: -50, left: 0, right: 0 },
  content: { width: '100%', maxWidth, alignSelf: 'center', paddingTop: 14 },
  narrow: { maxWidth: 540 },
  list: { maxWidth: 680 },
  nav: { justifyContent: 'space-between', minHeight: 40 },
  brand: { fontFamily: font.heavy, fontSize: 24, letterSpacing: -1.3, color: palette.ink, marginBottom: 3 },
  logo: { height: 34, width: 34, marginLeft: -5, marginRight: 3 },
  control: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, gap: 7, paddingHorizontal: 15,
    minHeight: 38, backgroundColor: palette.skyButton, borderWidth: 1, borderColor: palette.line },
  controlText: { color: palette.ink, fontFamily: font.bold, fontSize: 14 },
  title: { fontFamily: font.heavy, color: palette.ink, letterSpacing: -1.3 },
  subtitle: { gap: 6, marginTop: 5 },
  subtitleText: { fontFamily: font.semi, fontSize: 14, color: palette.skyText },
}));
