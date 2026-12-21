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
    <ScrollView style={s.scroll} contentContainerStyle={s.body} contentInsetAdjustmentBehavior="automatic">
      <ScheduleHeader title="Meu perfil" onEdit={() => edit()} />
      <SafeAreaView edges={['left', 'right']}>
        <View style={s.content}>
          <View style={[layout.card, layout.row, s.identity]}>
            <Pressable accessibilityRole="button" accessibilityLabel="Selecionar foto do perfil" onPress={pickPhoto}
              style={({ pressed }) => pressed && layout.pressed}>
              <ProfilePhoto profile={profile} />
            </Pressable>
            <Pressable accessibilityRole="button" style={layout.expand} onPress={() => edit()}>
              <Text style={s.name}>{profile.name || 'Seu nome'}</Text>
              <Text style={s.role}>{profile.role || 'Adicionar cargo'}</Text>
              <Text style={s.link}>{profile.name ? 'Editar dados' : 'Completar perfil'}</Text>
            </Pressable>
          </View>
          {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
          <View style={[layout.card, s.shiftCard]}>
            <View style={[layout.row, s.head]}>
              <Text style={layout.heading}>Meu turno</Text>
              <Text style={s.rotation}>12×36</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => edit('shift')}
              style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
              <View style={[s.icon, s.amber]}><Clock3 color={palette.amber} size={22} /></View>
              <View style={layout.expand}>
                <Text style={s.value}>{[period, profile.team].filter(Boolean).join(' · ') || 'Turno e equipe'}</Text>
                <Text style={layout.note}>{profile.start ? shiftTime(profile.start) : 'Definir horário do plantão'}</Text>
              </View>
              <ChevronRight color={palette.subtle} size={18} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={showToday}
              style={({ pressed }) => [layout.row, s.row, s.divider, pressed && layout.pressed]}>
              <View style={[s.icon, { backgroundColor: tone.bg }]}><CalendarDays color={tone.ink} size={21} /></View>
              <View style={layout.expand}>
                <Text style={layout.note}>Hoje, {shortDate(day)}</Text>
                <Text style={s.value}>{tone.label}</Text>
                {!!start && <Text style={layout.note}>{shiftTime(start)}</Text>}
              </View>
              <ChevronRight color={palette.subtle} size={18} />
            </Pressable>
          </View>
          <View style={[layout.card, s.details]}>
            <Pressable accessibilityRole="button" onPress={() => edit('work')}
              style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
              <View style={[s.icon, s.peach]}><Building2 color={palette.coral} size={21} /></View>
              <View style={layout.expand}>
                <Text style={s.value}>{profile.company || 'Empresa'}</Text>
                <Text style={layout.note}>{companyDetails.join(' · ') || 'Adicionar setor e matrícula'}</Text>
              </View>
              <ChevronRight color={palette.subtle} size={18} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => edit('contact')}
              style={({ pressed }) => [layout.row, s.row, s.divider, pressed && layout.pressed]}>
              <View style={[s.icon, s.mint]}><ContactRound color={palette.mint} size={21} /></View>
              <View style={layout.expand}>
                <Text style={s.value}>Contato</Text>
                <Text style={layout.note}>{contact.join('\n') || 'Adicionar e-mail e telefone'}</Text>
              </View>
              <ChevronRight color={palette.subtle} size={18} />
            </Pressable>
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
  scroll: { flex: 1, backgroundColor: palette.sky },
  body: { flexGrow: 1, backgroundColor: palette.canvas },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 30, gap: 16 },
  loading: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  identity: { padding: 20, gap: 18 },
  name: { fontFamily: font.heavy, fontSize: 22, color: palette.ink, letterSpacing: -0.7 },
  role: { fontFamily: font.medium, fontSize: 14, color: palette.secondary, marginTop: 3 },
  link: { color: palette.pressed, fontFamily: font.bold, fontSize: 14, marginTop: 8 },
  error: { color: palette.pressed, fontFamily: font.semi, textAlign: 'center' },
  shiftCard: { paddingHorizontal: 18, paddingTop: 18 },
  head: { justifyContent: 'space-between' },
  rotation: { backgroundColor: palette.accentSoft, color: palette.pressed, paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 13, fontFamily: font.bold, fontSize: 13, overflow: 'hidden' },
  row: { gap: 13, paddingVertical: 17 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  amber: { backgroundColor: palette.amberSoft },
  peach: { backgroundColor: palette.accentSoft },
  mint: { backgroundColor: palette.mintSoft },
  value: { fontFamily: font.bold, fontSize: 16, color: palette.ink, letterSpacing: -0.3 },
  divider: { borderTopColor: palette.line, borderTopWidth: 1 },
  details: { paddingHorizontal: 18 },
  footer: { gap: 6, justifyContent: 'center', marginTop: 2 },
}));
