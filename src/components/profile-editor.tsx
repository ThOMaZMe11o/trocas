import ImagePlus from 'lucide-react-native/icons/image-plus';
import UserRound from 'lucide-react-native/icons/user-round';
import { useState } from 'react';
import { ActivityIndicator, Image, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createThemedStyles, font } from '@/constants/brand';
import { usePreferences } from '@/preferences';
import { choosePhoto, type Profile } from '@/profile';
import { formatStart, isValidStart, shiftTime } from '@/schedule';

const sections = [
  { id: 'personal', title: 'Dados pessoais', fields: [
    ['name', 'Nome', 'Seu nome completo'],
  ] },
  { id: 'contact', title: 'Contato', fields: [
    ['email', 'E-mail', 'nome@exemplo.com'],
    ['phone', 'Telefone', '(00) 00000-0000'],
  ] },
  { id: 'work', title: 'Dados profissionais', fields: [
    ['company', 'Empresa', 'Nome da empresa'],
    ['role', 'Cargo', 'Sua função'],
    ['department', 'Setor', 'Setor ou unidade'],
    ['employeeId', 'Matrícula', 'Número ou código'],
  ] },
  { id: 'shift', title: 'Meu turno · 12×36', fields: [
    ['team', 'Equipe', 'Ex.: Equipe B'],
    ['start', 'Início do plantão', 'HH:MM'],
  ] },
] as const;

export function ProfilePhoto({ profile }: { profile: Profile }) {
  const { s, palette } = useStyles();
  const words = profile.name.trim().split(/\s+/);
  const initials = (words[0][0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '');

  return (
    <View style={s.frame}>
      <View style={s.avatar}>
        {profile.photo ? (
          <Image accessibilityLabel="Foto do perfil" source={{ uri: profile.photo }} style={s.image} />
        ) : initials ? (
          <Text style={s.initials}>{initials.toUpperCase()}</Text>
        ) : (
          <UserRound size={37} color={palette.coral} strokeWidth={1.8} />
        )}
      </View>
      <View style={s.badge}>
        <ImagePlus size={15} color={palette.onAccent} />
      </View>
    </View>
  );
}

export type ProfileSection = typeof sections[number]['id'];

type EditorProps = {
  section?: ProfileSection;
  initial: Profile;
  onSave: () => void;
  onCancel: () => void;
};

export function ProfileEditor({ initial, section, onSave, onCancel }: EditorProps) {
  const { s, palette, layout } = useStyles();
  const { updateProfile } = usePreferences();
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const validStart = isValidStart(draft.start);
  const validEmail = !draft.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim());

  function update(key: keyof Profile, value: string) {
    setError('');
    setDraft(previous => ({ ...previous, [key]: key === 'start' ? formatStart(value) : value }));
  }

  async function pickPhoto() {
    Keyboard.dismiss();
    try {
      const photo = await choosePhoto();
      if (photo) update('photo', photo);
    } catch {
      setError('Não foi possível abrir a foto. Escolha outra imagem.');
    }
  }

  async function save() {
    Keyboard.dismiss();
    if (!validEmail) return setError('Confira o endereço de e-mail.');
    if (!validStart) return setError('Informe um horário entre 00:00 e 23:59.');
    setSaving(true);
    try {
      await updateProfile(draft);
      onSave();
    } catch {
      setError('Não foi possível salvar o perfil neste aparelho. Tente novamente.');
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={saving ? undefined : onCancel}>
      <SafeAreaView style={layout.page}>
        <View style={[layout.row, s.nav]}>
          <Pressable accessibilityRole="button" onPress={onCancel} disabled={saving} hitSlop={8}>
            <Text style={s.cancel}>Cancelar</Text>
          </Pressable>
          <Text accessibilityRole="header" style={s.title}>Editar perfil</Text>
          <Pressable accessibilityRole="button" onPress={save} disabled={saving} hitSlop={8} style={s.save}>
            {saving ? <ActivityIndicator color={palette.coral} /> : <Text style={s.link}>Salvar</Text>}
          </Pressable>
        </View>
        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag" contentContainerStyle={s.content}>
          {!section && (
            <Pressable accessibilityRole="button" onPress={pickPhoto} style={s.photo}>
              <ProfilePhoto profile={draft} />
              <Text style={s.link}>{draft.photo ? 'Trocar foto' : 'Escolher foto'}</Text>
            </Pressable>
          )}
          {!section && !!draft.photo && (
            <Pressable accessibilityRole="button" onPress={() => update('photo', '')} style={s.remove}>
              <Text style={s.cancel}>Remover foto</Text>
            </Pressable>
          )}
          {sections.filter(group => !section || group.id === section).map(group => (
            <View key={group.id} style={[layout.card, s.card]}>
              <Text style={layout.heading}>{group.title}</Text>
              {group.fields.map(([key, label, placeholder]) => (
                <View key={key} style={s.field}>
                  <Text style={s.label}>{label}</Text>
                  <TextInput accessibilityLabel={label} style={s.input} placeholder={placeholder}
                    placeholderTextColor={palette.subtle} value={draft[key]} editable={!saving}
                    onChangeText={value => update(key, value)}
                    keyboardType={key === 'start' ? 'number-pad' : key === 'phone' ? 'phone-pad' : key === 'email' ? 'email-address' : 'default'}
                    autoCapitalize={key === 'email' ? 'none' : 'words'} autoCorrect={false}
                    maxLength={key === 'phone' ? 24 : 100} />
                  {key === 'start' && validStart && !!draft.start && (
                    <Text style={layout.note}>Horário do turno · {shiftTime(draft.start)}</Text>
                  )}
                </View>
              ))}
            </View>
          ))}
          <Text style={[layout.note, s.note]}>Todos os campos são opcionais. O perfil fica salvo neste dispositivo.</Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  frame: { width: 86, height: 86, borderRadius: 43, padding: 3, borderWidth: 2, borderColor: '#F9AD43', backgroundColor: palette.surface },
  avatar: { flex: 1, borderRadius: 40, backgroundColor: palette.accentSoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  initials: { fontFamily: font.heavy, fontSize: 26, color: palette.pressed },
  badge: { position: 'absolute', right: -2, bottom: -1, width: 29, height: 29, borderRadius: 15, borderWidth: 2,
    borderColor: palette.surface, backgroundColor: palette.coral, justifyContent: 'center', alignItems: 'center' },
  nav: { width: '100%', maxWidth: 600, alignSelf: 'center', justifyContent: 'space-between',
    paddingHorizontal: 18, minHeight: 56, borderBottomColor: palette.line, borderBottomWidth: 1 },
  title: { color: palette.ink, fontFamily: font.heavy, fontSize: 17, letterSpacing: -0.4, flexShrink: 1, textAlign: 'center' },
  save: { minWidth: 65, alignItems: 'flex-end' },
  cancel: { color: palette.secondary, fontFamily: font.semi, fontSize: 15 },
  link: { color: palette.pressed, fontFamily: font.bold, fontSize: 15 },
  error: { color: palette.pressed, fontFamily: font.semi, fontSize: 14, textAlign: 'center', padding: 12, backgroundColor: palette.accentSoft },
  content: { width: '100%', maxWidth: 600, alignSelf: 'center', padding: 16, paddingBottom: 36, gap: 16 },
  photo: { alignItems: 'center', alignSelf: 'center', gap: 10, paddingTop: 6 },
  remove: { alignSelf: 'center', padding: 10, marginTop: -14 },
  card: { padding: 18, gap: 14 },
  field: { gap: 6 },
  label: { color: palette.ink, fontFamily: font.bold, fontSize: 14 },
  input: { color: palette.ink, fontFamily: font.medium, fontSize: 16, borderColor: palette.border, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: 46 },
  note: { textAlign: 'center', paddingHorizontal: 12 },
}));
