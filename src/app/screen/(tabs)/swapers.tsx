import { router } from 'expo-router';
import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import CircleX from 'lucide-react-native/icons/circle-x';
import Pencil from 'lucide-react-native/icons/pencil';
import Search from 'lucide-react-native/icons/search';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import Undo2 from 'lucide-react-native/icons/undo-2';
import { useContext, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScheduleHeader } from '@/components/schedule-header';
import { createThemedStyles, font } from '@/constants/brand';
import { dateOf, months, Schedule, shiftTime, shortDate, status, today, weekdays, type Entry } from '@/schedule';

const filters = [
  { key: 'all', label: 'Todas' },
  { key: 'cover', label: 'Eu cubro' },
  { key: 'leave', label: 'No meu lugar' },
  { key: 'dayOff', label: 'Day off' },
] as const;
type Filter = typeof filters[number]['key'];

function searchKey(name: string) {
  return name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export default function SwapersScreen() {
  const { s, palette, layout } = useStyles();
  const { entries } = useContext(Schedule);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);
  const current = today();
  const query = searchKey(search);
  const matches = Array.from(entries.entries())
    .filter(([day, entry]) => (filter === 'all' || status(day, entry.type) === filter)
      && searchKey(entry.type === 'swap' ? entry.colleague : 'Day off ' + entry.note).includes(query))
    .sort(([a], [b]) => a - b);
  const sections = [
    { title: 'Próximas', data: matches.filter(([day]) => day >= current) },
    { title: 'Anteriores', data: matches.filter(([day]) => day < current).reverse() },
  ].filter(section => section.data.length > 0);

  return (
    <SectionList
      style={s.scroll}
      contentContainerStyle={s.body}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={([day]) => String(day)}
      ListHeaderComponent={
        <>
          <ScheduleHeader title="Minhas trocas"
            subtitle={entries.size === 1 ? '1 registro' : entries.size + ' registros'} />
          <View style={s.width}>
            <View style={[layout.card, layout.row, s.search]}>
              <Search size={19} color={palette.secondary} />
              <TextInput accessibilityLabel="Buscar por nome" placeholder="Buscar por nome"
                placeholderTextColor={palette.subtle} value={search} onChangeText={setSearch}
                autoCorrect={false} returnKeyType="search" style={s.input} />
              {!!search && (
                <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca"
                  onPress={() => setSearch('')} hitSlop={10}>
                  <CircleX color={palette.secondary} size={18} />
                </Pressable>
              )}
            </View>
            <View style={s.filters}>
              {filters.map(({ key, label }) => (
                <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: filter === key }}
                  style={({ pressed }) => [s.filter, key === 'leave' && { flex: 1.4 }, filter === key && s.active, pressed && layout.pressed]}
                  onPress={() => setFilter(key)}>
                  <Text style={[s.filterLabel, filter === key && s.activeLabel]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      }
      renderSectionHeader={({ section }) => (
        <View style={[s.width, layout.row, s.section]}>
          <Text accessibilityRole="header" style={layout.heading}>{section.title}</Text>
          <Text style={s.count}>{section.data.length}</Text>
        </View>
      )}
      renderItem={({ item: [day, entry] }) => (
        <EntryRow day={day} entry={entry} expanded={expanded === day}
          onToggle={() => setExpanded(expanded === day ? null : day)} />
      )}
      ListEmptyComponent={
        <View style={[s.width, s.empty]}>
          <Text style={layout.heading}>{entries.size ? 'Nenhum registro encontrado' : 'Nenhum registro'}</Text>
          <Text style={[layout.note, s.center]}>
            {entries.size ? 'Experimente outro nome ou filtro.' : 'Use a aba More para adicionar uma troca ou day off.'}
          </Text>
        </View>
      }
      ListFooterComponent={<Text style={[layout.note, s.footer]}>Escala de exemplo · Dados desta sessão</Text>}
    />
  );
}

type RowProps = { day: number; entry: Entry; expanded: boolean; onToggle: () => void };

function EntryRow({ day, entry, expanded, onToggle }: RowProps) {
  const { s, palette, layout, shifts } = useStyles();
  const date = dateOf(day);
  const current = today();
  const year = date.getUTCFullYear();
  const weekday = day === current ? 'Hoje' : weekdays[date.getUTCDay()].split('-')[0];
  const off = entry.type === 'dayOff';
  const time = off ? 'Dia inteiro' : shiftTime(entry.start);
  const name = off ? 'Day off' : entry.colleague;
  const kind = status(day, entry.type);
  const cover = kind === 'cover';
  const tone = shifts[kind];
  const Arrow = off ? TreePalm : cover ? ArrowUpRight : ArrowDownLeft;
  const Chevron = expanded ? ChevronUp : ChevronDown;
  const direction = off ? 'Folga' : cover ? 'Eu cubro' : 'No meu lugar';
  const fullDate = shortDate(day) + '/' + year;

  function open(mode: 'edit' | 'undo') {
    router.push({ pathname: '/screen/add', params: { day, mode } });
  }

  return (
    <View style={s.width}>
      <View style={[layout.card, s.card]}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          accessibilityLabel={[fullDate, direction, name, time].join(', ')}
          onPress={onToggle} style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
          <View style={[s.date, { backgroundColor: tone.bg }]}>
            <Text style={[s.day, { color: tone.ink }]}>{date.getUTCDate()}</Text>
            <Text style={[s.month, { color: tone.ink }]}>{months[date.getUTCMonth()].slice(0, 3).toUpperCase()}</Text>
            {year !== dateOf(current).getUTCFullYear() && <Text style={[s.month, { color: tone.ink }]}>{year}</Text>}
          </View>
          <View style={[layout.expand, s.info]}>
            <View style={[layout.row, s.direction]}>
              <Arrow size={15} strokeWidth={2.6} color={tone.ink} />
              <Text style={[s.kind, { color: tone.ink }]}>{direction}</Text>
            </View>
            <Text style={s.name} numberOfLines={expanded ? undefined : 1}>{name}</Text>
            <Text style={s.time}>{weekday} · {time}</Text>
          </View>
          <Chevron size={18} color={palette.subtle} />
        </Pressable>
        {expanded && (
          <View style={s.detail}>
            <Text style={s.description}>
              {off ? 'Você tem um day off' : cover ? 'Você trabalha no lugar de ' + name : name + ' trabalha no seu lugar'} em {fullDate}.
            </Text>
            {!!entry.note && <Text style={layout.note}>{entry.note}</Text>}
            <View style={[layout.row, s.actions]}>
              <Pressable accessibilityRole="button" onPress={() => open('edit')}
                style={({ pressed }) => [layout.row, s.action, pressed && layout.pressed]}>
                <Pencil size={15} color={palette.ink} />
                <Text style={s.actionText}>Editar</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => open('undo')}
                style={({ pressed }) => [layout.row, s.action, pressed && layout.pressed]}>
                <Undo2 size={16} color={palette.pressed} />
                <Text style={[s.actionText, s.undo]}>{off ? 'Remover day off' : 'Desfazer troca'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  scroll: { flex: 1, backgroundColor: palette.sky },
  body: { flexGrow: 1, paddingBottom: 24, backgroundColor: palette.canvas },
  width: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16 },
  search: { minHeight: 50, borderRadius: 16, paddingHorizontal: 16, gap: 10 },
  input: { flex: 1, fontFamily: font.medium, color: palette.ink, fontSize: 16, paddingVertical: 12 },
  filters: { flexDirection: 'row', marginTop: 14, borderRadius: 15, padding: 4, backgroundColor: palette.control },
  filter: { flex: 1, minHeight: 39, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  active: { backgroundColor: palette.surface, boxShadow: '0 1px 4px rgba(37, 30, 19, 0.10)' },
  filterLabel: { fontSize: 12, fontFamily: font.bold, color: palette.secondary, textAlign: 'center' },
  activeLabel: { color: palette.coral },
  section: { marginTop: 20, marginBottom: 12, gap: 9 },
  count: { fontFamily: font.bold, color: palette.secondary, backgroundColor: palette.control,
    fontSize: 12, borderRadius: 10, minWidth: 23, paddingVertical: 3, textAlign: 'center', overflow: 'hidden' },
  card: { marginBottom: 12, borderRadius: 19 },
  row: { padding: 14, gap: 10 },
  date: { alignItems: 'center', justifyContent: 'center', minWidth: 54, minHeight: 62, padding: 6, borderRadius: 15 },
  day: { fontFamily: font.heavy, fontSize: 22, letterSpacing: -0.7 },
  month: { fontFamily: font.heavy, fontSize: 11, letterSpacing: 0.7 },
  info: { gap: 3 },
  direction: { gap: 3, marginLeft: -2 },
  kind: { fontSize: 12, fontFamily: font.bold },
  name: { fontSize: 17, fontFamily: font.heavy, color: palette.ink, letterSpacing: -0.4 },
  time: { fontSize: 12, fontFamily: font.medium, color: palette.secondary },
  detail: { marginHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderTopWidth: 1, borderColor: palette.line, gap: 7 },
  description: { fontFamily: font.semi, fontSize: 14, lineHeight: 21, color: palette.ink },
  actions: { marginTop: 6, gap: 10 },
  action: { flex: 1, justifyContent: 'center', gap: 6, minHeight: 44, backgroundColor: palette.canvas, borderRadius: 12 },
  actionText: { fontFamily: font.bold, fontSize: 13, color: palette.ink, textAlign: 'center', flexShrink: 1 },
  undo: { color: palette.pressed },
  empty: { alignItems: 'center', marginVertical: 44, gap: 8 },
  center: { textAlign: 'center' },
  footer: { fontSize: 12, textAlign: 'center', color: palette.subtle, marginTop: 10 },
}));
