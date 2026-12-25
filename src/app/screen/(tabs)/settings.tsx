import Check from 'lucide-react-native/icons/check';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import MoonStar from 'lucide-react-native/icons/moon-star';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Sun from 'lucide-react-native/icons/sun';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  const { s } = useStyles();
  return (
    <View style={s.preview}>
      {['left', 'right'].map((side, index) => {
        const dark = theme === 'dark' || (theme === 'system' && index === 1);
        return (
          <View key={side} style={[s.half, { backgroundColor: dark ? '#101012' : '#F0F0F6' }]}>
            <View style={[s.miniature, { left: index ? -27 : 0 }]}>
              <View style={s.island} />
              <View style={[s.miniTitle, { backgroundColor: dark ? '#FFFFFF' : '#151518' }]} />
              <View style={[s.miniMonth, { backgroundColor: dark ? '#38383A' : '#FFFFFF' }]}>
                {Array.from({ length: 20 }, (_, i) => (
                  <View key={i} style={[s.miniDay, { backgroundColor: i === 8 ? '#FF453A' : dark ? '#A2A2AB' : '#B7B7C0' }]} />
                ))}
              </View>
              <View style={s.miniButton} />
            </View>
          </View>
        );
      })}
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
    <ScrollView style={layout.page} contentContainerStyle={layout.tabBody} contentInsetAdjustmentBehavior="automatic">
      <ScheduleHeader title="Ajustes" />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          {(preferencesError || profileError) && (
            <Pressable accessibilityRole="button" onPress={retry} style={s.message}>
              <Text style={s.link}>Falha ao carregar {profileError ? 'seu perfil' : 'os ajustes'}. Toque para tentar de novo.</Text>
            </Pressable>
          )}
          {!!error && <Text accessibilityRole="alert" style={[s.message, s.link]}>{error}</Text>}

          <View>
            <Text accessibilityRole="header" style={layout.section}>Meu turno · 12×36</Text>
            <View style={[layout.card, s.group]}>
              {shiftPresets.map(({ label, start, end }, index) => {
                const active = profile?.start === start;
                const morning = label === 'Manhã';
                const Icon = morning ? Sun : MoonStar;
                return (
                  <Pressable key={start} accessibilityRole="radio" aria-checked={active}
                    accessibilityLabel={label + ', das ' + start + ' às ' + end + (morning ? '' : ' do dia seguinte')}
                    disabled={!profile || saving} onPress={() => profile && save(() => updateProfile({ ...profile, start }))}
                    style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
                    <View style={[layout.icon, { backgroundColor: morning ? '#FF9500' : '#5856D6' }]}>
                      <Icon color="#FFFFFF" size={19} />
                    </View>
                    <View style={[layout.row, layout.expand, s.value, index > 0 && s.divider]}>
                      <Text style={[s.label, layout.expand]}>{label}</Text>
                      <Text style={s.hours}>{start} – {end}</Text>
                      {active && <Check size={20} strokeWidth={2.7} color={palette.blue} />}
                    </View>
                  </Pressable>
                );
              })}
              <Pressable accessibilityRole="button" accessibilityLabel="Personalizar horário" disabled={!profile || saving}
                onPress={() => { setError(''); setEditing(true); }}
                style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
                <View style={[layout.icon, { backgroundColor: '#8E8E93' }]}><SlidersHorizontal size={18} color="white" /></View>
                <View style={[layout.row, layout.expand, s.value, s.divider]}>
                  <Text style={[s.label, layout.expand]}>
                    {custom ? 'Personalizado · ' + shiftTime(profile.start) : 'Personalizar horário'}
                  </Text>
                  <ChevronRight size={17} color={palette.subtle} />
                </View>
              </Pressable>
            </View>
          </View>
          <View>
            <Text accessibilityRole="header" style={layout.section}>Aparência</Text>
            <View style={[layout.card, layout.row, s.themes]}>
              {themes.map(({ key, label }) => {
                const active = preferences.theme === key;
                return (
                  <Pressable key={key} accessibilityRole="radio" accessibilityLabel={label}
                    aria-checked={active} disabled={locked} onPress={() => change({ theme: key })}
                    style={({ pressed }) => [layout.expand, s.theme, pressed && layout.pressed]}>
                    <ThemePreview theme={key} />
                    <Text style={s.option}>{label}</Text>
                    <View style={[s.mark, active && s.checked]}>
                      {active && <Check size={14} strokeWidth={3.4} color="white" />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View>
            <Text accessibilityRole="header" style={layout.section}>Calendário</Text>
            <View style={[layout.card, s.group]}>
              <View style={s.week}>
                <Text style={s.label}>Início da semana</Text>
                <View style={layout.segments}>
                  {['Domingo', 'Segunda'].map((label, index) => {
                    const mondayFirst = index === 1;
                    const active = preferences.mondayFirst === mondayFirst;
                    return (
                      <Pressable key={label} accessibilityRole="radio" accessibilityLabel={label}
                        aria-checked={active} disabled={locked} onPress={() => change({ mondayFirst })}
                        style={({ pressed }) => [layout.segment, active && layout.selectedSegment, pressed && layout.pressed]}>
                        <Text style={s.option}>{label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              {switches.map(({ key, label, description }) => (
                <View key={key} style={[layout.row, s.value, s.divider, s.switchRow]}>
                  <View style={layout.expand}>
                    <Text style={s.label}>{label}</Text>
                    <Text style={[layout.note, s.hint]}>{description}</Text>
                  </View>
                  <View style={Platform.OS === 'web' && [s.webTrack, preferences[key] && s.enabled]}>
                    <Switch accessibilityLabel={label} accessibilityHint={description} disabled={locked}
                      {...(Platform.OS === 'web' && { activeThumbColor: '#FFFFFF', thumbColor: '#FFFFFF', style: s.webSwitch })}
                      trackColor={{ true: '#34C759', false: palette.border }} ios_backgroundColor={palette.border}
                      value={preferences[key]} onValueChange={value => change({ [key]: value })} />
                  </View>
                </View>
              ))}
            </View>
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
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16, gap: 24 },
  group: { paddingLeft: 16 },
  row: { gap: 12 },
  value: { gap: 9, paddingRight: 16, minHeight: 53, paddingVertical: 10 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.line },
  label: { fontSize: 17, color: palette.ink, ...font.regular, letterSpacing: -0.35 },
  hours: { fontSize: 15, color: palette.secondary, ...font.regular, fontVariant: ['tabular-nums'] },
  link: { color: palette.pressed, ...font.medium, fontSize: 15 },
  themes: { paddingVertical: 18, paddingHorizontal: 8 },
  theme: { alignItems: 'center', gap: 9 },
  preview: { flexDirection: 'row', borderRadius: 12, borderWidth: 1.5, borderColor: palette.border, overflow: 'hidden' },
  half: { width: 27, overflow: 'hidden' },
  miniature: { width: 54, padding: 4, gap: 5 },
  island: { alignSelf: 'center', width: 16, height: 4, borderRadius: 2, backgroundColor: '#000000' },
  miniTitle: { width: 27, height: 4, borderRadius: 2 },
  miniMonth: { padding: 5, borderRadius: 6, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  miniDay: { width: 4, height: 4, borderRadius: 2 },
  miniButton: { height: 7, borderRadius: 4, backgroundColor: '#FF5147', marginBottom: 3 },
  option: { color: palette.ink, ...font.medium, fontSize: 14 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: palette.border },
  checked: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  week: { paddingRight: 16, paddingVertical: 16, gap: 12 },
  switchRow: { paddingVertical: 14 },
  webTrack: { padding: 2, borderRadius: 16, backgroundColor: palette.border },
  enabled: { backgroundColor: '#34C759' },
  webSwitch: { width: 47, height: 27 },
  hint: { marginTop: 3, fontSize: 13, lineHeight: 17 },
  message: { padding: 14, borderRadius: 14, backgroundColor: palette.accentSoft },
  footer: { textAlign: 'center' },
}));
