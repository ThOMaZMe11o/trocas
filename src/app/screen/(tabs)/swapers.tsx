import { router } from 'expo-router';
import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import Bookmark from 'lucide-react-native/icons/bookmark';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import CircleX from 'lucide-react-native/icons/circle-x';
import Pencil from 'lucide-react-native/icons/pencil';
import Search from 'lucide-react-native/icons/search';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import Undo2 from 'lucide-react-native/icons/undo-2';
import { useContext, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScheduleHeader } from '@/components/schedule-header';
import { SwapBalance } from '@/components/swap-balance';
import { createThemedStyles, font } from '@/constants/brand';
import { dateOf, months, Schedule, searchKey, shiftTime, shortDate, status, storageNotice, today, weekdays, type Entry } from '@/schedule';

const filters = [
  { key: 'all', label: 'Todas' },
  { key: 'cover', label: 'Eu cubro' },
  { key: 'leave', label: 'No meu lugar' },
  { key: 'dayOff', label: 'Day off' },
] as const;
type Filter = typeof filters[number]['key'];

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
      style={layout.page}
      contentContainerStyle={layout.tabBody}
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={([day]) => String(day)}
      ListHeaderComponent={
        <>
          <ScheduleHeader title="Minhas trocas" onAdd={() => router.navigate('/screen/more')}
            subtitle={entries.size === 1 ? '1 registro' : entries.size + ' registros'} />
          <View style={s.width}>
            <SwapBalance />
            <PendingSwaps />
            <View style={[layout.row, s.search]}>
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
            <View style={[layout.segments, s.filters]}>
              {filters.map(({ key, label }) => (
                <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: filter === key }}
                  style={({ pressed }) => [layout.segment, key === 'leave' && { flex: 1.4 }, filter === key && layout.selectedSegment, pressed && layout.pressed]}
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
      renderItem={({ item: [day, entry], index, section }) => (
        <EntryRow day={day} entry={entry} first={index === 0} last={index === section.data.length - 1} expanded={expanded === day}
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
      ListFooterComponent={<Text style={[layout.note, s.footer]}>{storageNotice}</Text>}
    />
  );
}

function PendingSwaps() {
  const { markedDays } = useContext(Schedule);
  const { s, palette, layout } = useStyles();
  const [expanded, setExpanded] = useState(false);
  if (!markedDays.size) return null;
  const current = today();
  const days = Array.from(markedDays).sort((a, b) => {
    if (a < current && b < current) return b - a;
    if (a < current || b < current) return a < current ? 1 : -1;
    return a - b;
  });

  return (
    <View style={[layout.card, s.pending]}>
      <View style={[layout.row, s.pendingTitle]}>
        <Bookmark size={17} color={palette.blue} fill={palette.blue} />
        <Text accessibilityRole="header" style={layout.heading}>Para trocar</Text>
        <Text style={[s.count, s.pendingCount]}>{days.length}</Text>
      </View>
      {(expanded ? days : days.slice(0, 2)).map(day => {
        const date = dateOf(day);
        const fullDate = shortDate(day) + '/' + date.getUTCFullYear();
        return (
          <Pressable key={day} accessibilityRole="button" accessibilityLabel={'Registrar troca em ' + fullDate}
            style={({ pressed }) => [layout.row, s.pendingDay, pressed && layout.pressed]}
            onPress={() => router.push({ pathname: '/screen/add', params: { day } })}>
            <Text style={[layout.expand, s.description]}>
              {fullDate} <Text style={s.time}>· {day === current ? 'Hoje' : weekdays[date.getUTCDay()].split('-')[0]}</Text>
            </Text>
            <Text style={s.pendingAction}>Registrar</Text>
            <ChevronRight size={16} color={palette.blue} />
          </Pressable>
        );
      })}
      {days.length > 2 && (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
          style={({ pressed }) => [s.pendingDay, pressed && layout.pressed]}>
          <Text style={s.pendingAction}>{expanded ? 'Mostrar menos' : 'Ver todas as datas'}</Text>
        </Pressable>
      )}
    </View>
  );
}

type RowProps = { day: number; entry: Entry; first: boolean; last: boolean; expanded: boolean; onToggle: () => void };

function EntryRow({ day, entry, first, last, expanded, onToggle }: RowProps) {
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
      <View style={[s.card, first && s.first, last && s.last]}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          accessibilityLabel={[fullDate, direction, name, time].join(', ')}
          onPress={onToggle} style={({ pressed }) => [layout.row, s.row, pressed && layout.pressed]}>
          <View style={s.date}>
            <Text style={s.day}>{date.getUTCDate()}</Text>
            <Text style={s.month}>{months[date.getUTCMonth()].slice(0, 3).toUpperCase()}</Text>
            {year !== dateOf(current).getUTCFullYear() && <Text style={s.month}>{year}</Text>}
          </View>
          <View style={[s.stripe, { backgroundColor: tone.mark }]} />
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
        {!last && <View style={s.divider} />}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  width: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 16 },
  pending: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, marginBottom: 16 },
  pendingTitle: { gap: 7, marginBottom: 12 },
  pendingCount: { color: palette.blue, backgroundColor: palette.blueSoft },
  pendingDay: { gap: 3, minHeight: 46, justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.line },
  pendingAction: { color: palette.blue, ...font.semi, fontSize: 13, textAlign: 'center' },
  search: { minHeight: 44, borderRadius: 15, paddingHorizontal: 12, gap: 7, backgroundColor: palette.control },
  input: { flex: 1, ...font.regular, color: palette.ink, fontSize: 17, paddingVertical: 9 },
  filters: { marginTop: 12 },
  filterLabel: { fontSize: 13, ...font.medium, color: palette.ink, textAlign: 'center', letterSpacing: -0.25 },
  activeLabel: { ...font.semi },
  section: { marginTop: 20, marginBottom: 12, gap: 9 },
  count: { ...font.semi, color: palette.secondary, backgroundColor: palette.control,
    fontSize: 12, borderRadius: 10, minWidth: 23, paddingVertical: 3, textAlign: 'center', overflow: 'hidden' },
  card: { backgroundColor: palette.surface, borderCurve: 'continuous' },
  first: { borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  last: { borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  divider: { marginLeft: 76, height: StyleSheet.hairlineWidth, backgroundColor: palette.line },
  row: { paddingVertical: 14, paddingHorizontal: 16, gap: 12 },
  date: { alignItems: 'center', justifyContent: 'center', minWidth: 36 },
  stripe: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  day: { color: palette.ink, ...font.medium, fontSize: 24, letterSpacing: -0.6 },
  month: { color: palette.secondary, ...font.semi, fontSize: 11, letterSpacing: 0.35 },
  info: { gap: 3 },
  direction: { gap: 3, marginLeft: -2 },
  kind: { fontSize: 13, ...font.semi },
  name: { fontSize: 17, ...font.semi, color: palette.ink, letterSpacing: -0.4 },
  time: { fontSize: 14, ...font.regular, color: palette.secondary },
  detail: { marginHorizontal: 16, paddingTop: 14, paddingBottom: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.line, gap: 7 },
  description: { ...font.medium, fontSize: 14, lineHeight: 21, color: palette.ink },
  actions: { marginTop: 6, gap: 10 },
  action: { flex: 1, justifyContent: 'center', gap: 6, minHeight: 44, backgroundColor: palette.inset, borderRadius: 22 },
  actionText: { ...font.semi, fontSize: 13, color: palette.ink, textAlign: 'center', flexShrink: 1 },
  undo: { color: palette.pressed },
  empty: { alignItems: 'center', marginVertical: 44, gap: 8 },
  center: { textAlign: 'center' },
  footer: { fontSize: 13, textAlign: 'center', color: palette.secondary, marginTop: 18, paddingHorizontal: 18 },
}));
