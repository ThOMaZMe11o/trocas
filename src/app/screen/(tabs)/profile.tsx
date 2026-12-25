import { router } from 'expo-router';
import Building2 from 'lucide-react-native/icons/building-2';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Clock3 from 'lucide-react-native/icons/clock-3';
import ContactRound from 'lucide-react-native/icons/contact-round';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { useContext, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfileEditor, ProfilePhoto, type ProfileSection } from '@/components/profile-editor';
import { ScheduleHeader } from '@/components/schedule-header';
import { createThemedStyles, font } from '@/constants/brand';
import { usePreferences } from '@/preferences';
import { choosePhoto, type Profile } from '@/profile';
import { Schedule, shiftPresets, shiftTime, shortDate, status, today } from '@/schedule';

export default function ProfileScreen() {
  const { s, palette, layout, shifts } = useStyles();
  const { entries, select } = useContext(Schedule);
  const { profile, profileError, retry } = usePreferences();
  const [editor, setEditor] = useState<{ initial: Profile; section?: ProfileSection } | null>(null);
  const [error, setError] = useState('');
  const day = today();
  const entry = entries.get(day);
  const kind = status(day, entry?.type);
  const tone = shifts[kind];

  function edit(section?: ProfileSection) {
    if (!profile) return;
    setError('');
    setEditor({ initial: profile, section });
  }

  async function pickPhoto() {
    if (!profile) return;
    setError('');
    try {
      const photo = await choosePhoto();
      if (photo) setEditor({ initial: { ...profile, photo } });
    } catch {
      setError('Não foi possível abrir a foto. Escolha outra imagem.');
    }
  }

  function showToday() {
    select(today());
    router.navigate('/screen/home');
  }

  if (!profile) {
    return (
      <View style={[layout.page, s.loading]}>
        {profileError ? (
          <>
            <Text style={layout.note}>Não foi possível carregar seu perfil.</Text>
            <Pressable accessibilityRole="button" onPress={retry}>
              <Text style={s.link}>Tentar novamente</Text>
            </Pressable>
          </>
        ) : <ActivityIndicator color={palette.coral} />}
      </View>
    );
  }

  const period = shiftPresets.find(option => option.start === profile.start)?.label;
  const companyDetails = [profile.department, profile.employeeId && 'Matrícula ' + profile.employeeId].filter(Boolean);
  const contact = [profile.email, profile.phone].filter(Boolean);
  const start = entry?.type === 'swap' && kind === 'cover' ? entry.start : kind === 'work' ? profile.start : '';

  return (
    <ScrollView style={layout.page} contentContainerStyle={layout.tabBody} contentInsetAdjustmentBehavior="automatic">
      <ScheduleHeader title="Meu perfil" onEdit={() => edit()} />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          <View style={s.identity}>
            <Pressable accessibilityRole="button" accessibilityLabel="Selecionar foto do perfil" onPress={pickPhoto}
              style={({ pressed }) => pressed && layout.pressed}>
              <ProfilePhoto profile={profile} />
            </Pressable>
            <Pressable accessibilityRole="button" style={s.bio} onPress={() => edit()}>
              <Text style={s.name}>{profile.name || 'Seu nome'}</Text>
              <Text style={s.role}>{profile.role || 'Adicionar cargo'}</Text>
              <Text style={s.link}>{profile.name ? 'Editar dados' : 'Completar perfil'}</Text>
            </Pressable>
          </View>
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <View>
            <Text accessibilityRole="header" style={layout.section}>Meu turno · 12×36</Text>
            <View style={[layout.card, s.details]}>
              <Pressable accessibilityRole="button" onPress={() => edit('shift')}
                style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
                <View style={[layout.icon, { backgroundColor: '#FF9500' }]}><Clock3 color="white" size={19} /></View>
                <View style={layout.expand}>
                  <Text style={s.value}>{[period, profile.team].filter(Boolean).join(' · ') || 'Turno e equipe'}</Text>
                  <Text style={layout.note}>{profile.start ? shiftTime(profile.start) : 'Definir horário do plantão'}</Text>
                </View>
                <ChevronRight color={palette.subtle} size={18} />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={showToday}
                style={({ pressed }) => [layout.row, s.row, s.divider, pressed && layout.pressed]}>
                <View style={[layout.icon, { backgroundColor: '#FF453A' }]}><CalendarDays color="white" size={19} /></View>
                <View style={layout.expand}>
                  <Text style={layout.note}>Hoje, {shortDate(day)}</Text>
                  <Text style={s.value}>{tone.label}</Text>
                  {!!start && <Text style={layout.note}>{shiftTime(start)}</Text>}
                </View>
                <ChevronRight color={palette.subtle} size={18} />
              </Pressable>
            </View>
          </View>
          <View>
            <Text accessibilityRole="header" style={layout.section}>Dados profissionais e contato</Text>
            <View style={[layout.card, s.details]}>
              <Pressable accessibilityRole="button" onPress={() => edit('work')}
                style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
                <View style={[layout.icon, { backgroundColor: '#5856D6' }]}><Building2 color="white" size={19} /></View>
                <View style={layout.expand}>
                  <Text style={s.value}>{profile.company || 'Empresa'}</Text>
                  <Text style={layout.note}>{companyDetails.join(' · ') || 'Adicionar setor e matrícula'}</Text>
                </View>
                <ChevronRight color={palette.subtle} size={18} />
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => edit('contact')}
                style={({ pressed }) => [layout.row, s.row, s.divider, pressed && layout.pressed]}>
                <View style={[layout.icon, { backgroundColor: '#007AFF' }]}><ContactRound color="white" size={19} /></View>
                <View style={layout.expand}>
                  <Text style={s.value}>Contato</Text>
                  <Text style={layout.note}>{contact.join('\n') || 'Adicionar e-mail e telefone'}</Text>
                </View>
                <ChevronRight color={palette.subtle} size={18} />
              </Pressable>
            </View>
          </View>
          <View style={[layout.row, s.footer]}>
            <Smartphone size={15} color={palette.secondary} />
            <Text style={layout.note}>Perfil salvo apenas neste dispositivo</Text>
          </View>
        </View>
      </SafeAreaView>
      {editor && (
        <ProfileEditor initial={editor.initial} section={editor.section} onCancel={() => setEditor(null)}
          onSave={() => setEditor(null)} />
      )}
    </ScrollView>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16, gap: 24 },
  loading: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  identity: { alignItems: 'center', gap: 12, paddingBottom: 4 },
  bio: { alignItems: 'center', gap: 3 },
  name: { ...font.bold, textAlign: 'center', fontSize: 26, color: palette.ink, letterSpacing: -0.7 },
  role: { ...font.regular, textAlign: 'center', fontSize: 16, color: palette.secondary },
  link: { color: palette.blue, ...font.medium, fontSize: 16, marginTop: 6 },
  error: { color: palette.pressed, ...font.medium, textAlign: 'center' },
  row: { gap: 12, paddingVertical: 14 },
  value: { ...font.medium, fontSize: 17, color: palette.ink, letterSpacing: -0.35 },
  divider: { borderTopColor: palette.line, borderTopWidth: StyleSheet.hairlineWidth },
  details: { paddingHorizontal: 16 },
  footer: { gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
}));
