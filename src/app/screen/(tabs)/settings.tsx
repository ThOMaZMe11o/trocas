import Check from 'lucide-react-native/icons/check';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import MoonStar from 'lucide-react-native/icons/moon-star';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Sun from 'lucide-react-native/icons/sun';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { ProfileEditor } from '@/components/profile-editor';
import { ScheduleHeader } from '@/components/schedule-header';
import { createThemedStyles, font } from '@/constants/brand';
import { usePreferences, type Preferences } from '@/preferences';
import { shiftPresets, shiftTime } from '@/schedule';

const themes = [
  { key: 'light', label: 'Claro' },
  { key: 'dark', label: 'Escuro' },
  { key: 'system', label: 'Sistema' },
] as const;

const switches = [
  { key: 'showLegend', label: 'Legenda de cores', description: 'Mostrar o significado das cores no calendário.' },
  { key: 'streakAlerts', label: 'Plantões seguidos', description: 'Avisar no resumo do mês quando houver 3 ou mais plantões seguidos.' },
] as const;

function ThemePreview({ theme }: { theme: Preferences['theme'] }) {
  const day = theme === 'light';
  const split = theme === 'system';
  return (
    <Svg viewBox="0 0 100 56" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <Rect width="100" height="56" fill={day ? '#FFE6B6' : '#273862'} />
      {split && <Path fill="#FFE6B6" d="M0 0H56L44 56H0Z" />}
      {(day || split) && <Circle cx={split ? 26 : 58} cy="26" r="12" fill="#FFAC35" />}
      {!day && (
        <>
          <Path fill="#FFF1C2" transform={split ? 'translate(14 0)' : undefined} d="M58 12A12 12 0 1 0 69 28A12 12 0 0 1 58 12Z" />
          <Path stroke="#FFF3D9" strokeWidth="2" strokeLinecap="round" d="M86 12h.1 M64 9h.1 M89 25h.1" />
        </>
      )}
      <Path fill={day ? '#FFB459' : '#6869AC'} d="M0 34C26 22 38 45 69 32Q87 24 100 27V56H0Z" />
      <Path fill={day ? '#F88757' : '#4A4F8F'} d="M0 41Q17 42 35 35T74 39T100 34V56H0Z" />
      <Path fill={day ? '#DF5B43' : '#363568'} d="M0 40C32 37 39 57 74 42Q90 36 100 38V56H0Z" />
      {split && (
        <>
          <Path fill="#FFB459" d="M0 34Q15 27 48 36L44 56H0Z" />
          <Path fill="#F88757" d="M0 41Q17 42 35 35L49 31L44 56H0Z" />
          <Path fill="#DF5B43" d="M0 40C23 37 33 48 46 47L44 56H0Z" />
        </>
      )}
    </Svg>
  );
}

function ChoiceMark({ active }: { active: boolean }) {
  const { s, palette } = useStyles();
  return (
    <View style={[s.mark, active && s.checked]}>
      {active && <Check size={12} strokeWidth={3.5} color={palette.onAccent} />}
    </View>
  );
}

export default function SettingsScreen() {
  const { s, palette, layout } = useStyles();
  const { profile, preferences, updateProfile, updatePreferences, preferencesError, profileError, retry } = usePreferences();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const custom = profile?.start && !shiftPresets.some(option => option.start === profile.start);
  const locked = preferencesError || saving;

  async function save(change: () => Promise<void>) {
    setSaving(true);
    setError('');
    try {
      await change();
    } catch {
      setError('Não foi possível salvar a alteração. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  function change(patch: Partial<Preferences>) {
    return save(() => updatePreferences(patch));
  }

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.body} contentInsetAdjustmentBehavior="automatic">
      <ScheduleHeader title="Ajustes" />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          {(preferencesError || profileError) && (
            <Pressable accessibilityRole="button" onPress={retry} style={s.message}>
              <Text style={s.link}>Falha ao carregar {profileError ? 'seu perfil' : 'os ajustes'}. Toque para tentar de novo.</Text>
            </Pressable>
          )}
          {!!error && <Text accessibilityRole="alert" style={[s.message, s.link]}>{error}</Text>}

          <View style={[layout.card, s.card, s.shiftCard]}>
            <View style={[layout.row, s.titleRow]}>
              <Text accessibilityRole="header" style={layout.heading}>Meu turno</Text>
              <Text style={s.rotation}>12×36</Text>
            </View>
            <View style={s.options}>
              {shiftPresets.map(({ label, start, end }) => {
                const active = profile?.start === start;
                const morning = label === 'Manhã';
                const Icon = morning ? Sun : MoonStar;
                return (
                  <Pressable key={start} accessibilityRole="radio" aria-checked={active}
                    accessibilityLabel={label + ', das ' + start + ' às ' + end + (morning ? '' : ' do dia seguinte')}
                    disabled={!profile || saving} onPress={() => profile && save(() => updateProfile({ ...profile, start }))}
                    style={({ pressed }) => [s.shift, active && s.selected, pressed && layout.pressed]}>
                    <View style={[layout.row, s.shiftTitle]}>
                      <Icon color={morning ? palette.amber : palette.blue} size={20} strokeWidth={2.2} />
                      <Text adjustsFontSizeToFit numberOfLines={1} style={[s.label, layout.expand]}>{label}</Text>
                      <ChoiceMark active={active} />
                    </View>
                    <Text style={s.hours}>{start} – {end}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Personalizar horário" disabled={!profile || saving}
              onPress={() => { setError(''); setEditing(true); }}
              style={({ pressed }) => [layout.row, s.custom, pressed && layout.pressed]}>
              <SlidersHorizontal size={16} color={palette.pressed} />
              <Text style={[s.link, layout.expand]}>
                {custom ? 'Personalizado · ' + shiftTime(profile.start) : 'Personalizar horário'}
              </Text>
              <ChevronRight size={17} color={palette.subtle} />
            </Pressable>
          </View>

          <View style={[layout.card, s.card]}>
            <Text accessibilityRole="header" style={layout.heading}>Aparência</Text>
            <View style={s.options}>
              {themes.map(({ key, label }) => {
                const active = preferences.theme === key;
                return (
                  <Pressable key={key} accessibilityRole="radio" accessibilityLabel={label}
                    aria-checked={active} disabled={locked} onPress={() => change({ theme: key })}
                    style={({ pressed }) => [layout.expand, s.theme, pressed && layout.pressed]}>
                    <View style={[s.previewBorder, active && s.selected]}>
                      <View style={s.preview}><ThemePreview theme={key} /></View>
                    </View>
                    <View style={[layout.row, s.themeLabel]}>
                      <Text adjustsFontSizeToFit numberOfLines={1} style={[s.optionLabel, active && s.activeText]}>{label}</Text>
                      {active && <ChoiceMark active />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[layout.card, s.card]}>
            <Text accessibilityRole="header" style={layout.heading}>Calendário</Text>
            <Text style={s.label}>Início da semana</Text>
            <View style={s.segments}>
              {['Domingo', 'Segunda'].map((label, index) => {
                const mondayFirst = index === 1;
                const active = preferences.mondayFirst === mondayFirst;
                return (
                  <Pressable key={label} accessibilityRole="radio" accessibilityLabel={label}
                    aria-checked={active} disabled={locked} onPress={() => change({ mondayFirst })}
                    style={({ pressed }) => [s.segment, active && s.activeSegment, pressed && layout.pressed]}>
                    <Text style={[s.optionLabel, active && s.activeText]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {switches.map(({ key, label, description }) => (
              <View key={key} style={[layout.row, s.switchRow]}>
                <View style={layout.expand}>
                  <Text style={s.label}>{label}</Text>
                  <Text style={layout.note}>{description}</Text>
                </View>
                <Switch accessibilityLabel={label} accessibilityHint={description} disabled={locked}
                  {...(Platform.OS === 'web' && { activeThumbColor: '#FFFFFF' })}
                  trackColor={{ true: palette.coral, false: palette.border }} ios_backgroundColor={palette.border}
                  value={preferences[key]} onValueChange={value => change({ [key]: value })} />
              </View>
            ))}
          </View>
          <Text style={[layout.note, s.footer]}>Ajustes salvos neste dispositivo</Text>
        </View>
      </SafeAreaView>
      {editing && profile && (
        <ProfileEditor initial={profile} section="shift" onCancel={() => setEditing(false)} onSave={() => setEditing(false)} />
      )}
    </ScrollView>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  scroll: { flex: 1, backgroundColor: palette.sky },
  body: { flexGrow: 1, backgroundColor: palette.canvas },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 32, gap: 16 },
  card: { padding: 18, gap: 14 },
  shiftCard: { paddingBottom: 5, rowGap: 10 },
  titleRow: { justifyContent: 'space-between', marginBottom: 3 },
  rotation: { backgroundColor: palette.accentSoft, color: palette.pressed, paddingHorizontal: 12, paddingVertical: 5,
    fontFamily: font.bold, fontSize: 13, borderRadius: 14, overflow: 'hidden' },
  options: { flexDirection: 'row', gap: 10 },
  shift: { flex: 1, gap: 7, justifyContent: 'center', borderWidth: 1.5, borderColor: palette.border, borderRadius: 16,
    paddingVertical: 13, paddingHorizontal: 10 },
  shiftTitle: { gap: 5 },
  label: { fontSize: 15, color: palette.ink, fontFamily: font.bold, letterSpacing: -0.35 },
  hours: { fontSize: 13, fontFamily: font.semi, color: palette.secondary, fontVariant: ['tabular-nums'] },
  mark: { width: 17, height: 17, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: palette.border },
  checked: { backgroundColor: palette.coral, borderColor: palette.coral },
  custom: { gap: 8, minHeight: 44, marginTop: -6 },
  link: { color: palette.pressed, fontFamily: font.bold, fontSize: 13 },
  theme: { gap: 8 },
  previewBorder: { borderWidth: 1.5, borderRadius: 15, borderColor: palette.border, padding: 3 },
  preview: { borderRadius: 10, overflow: 'hidden', aspectRatio: 1.7 },
  selected: { borderColor: palette.coral, backgroundColor: palette.accentSoft },
  themeLabel: { justifyContent: 'center', gap: 4 },
  optionLabel: { flexShrink: 1, color: palette.secondary, fontFamily: font.bold, fontSize: 13, letterSpacing: -0.2 },
  activeText: { color: palette.pressed },
  segments: { flexDirection: 'row', backgroundColor: palette.control, padding: 4, borderRadius: 14, marginTop: -5 },
  segment: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10, minHeight: 38 },
  activeSegment: { backgroundColor: palette.surface, boxShadow: '0px 1px 5px rgba(37, 30, 19, 0.12)' },
  switchRow: { gap: 18, paddingTop: 14, borderTopWidth: 1, borderColor: palette.line },
  message: { padding: 14, borderRadius: 14, backgroundColor: palette.accentSoft },
  footer: { textAlign: 'center' },
}));
