import ArrowDownLeft from 'lucide-react-native/icons/arrow-down-left';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { createThemedStyles, font } from '@/constants/brand';
import { Schedule, swapBalance } from '@/schedule';

function balanceLabel(net: number) {
  if (net > 0) return net === 1 ? '1 folga a receber' : net + ' folgas a receber';
  if (net < 0) return net === -1 ? 'Você deve 1 plantão' : 'Você deve ' + Math.abs(net) + ' plantões';
  return 'Em dia';
}

export function SwapBalance() {
  const { s, palette, layout } = useStyles();
  const { entries } = useContext(Schedule);
  const { cover, leave, net, colleagues } = useMemo(() => swapBalance(entries), [entries]);
  const outstanding = colleagues.filter(person => person.net !== 0).length;
  const [expanded, setExpanded] = useState(false);
  const Chevron = expanded ? ChevronUp : ChevronDown;

  return (
    <View style={[layout.card, s.card]}>
      <View style={[layout.row, s.header]}>
        <Text accessibilityRole="header" style={layout.heading}>Saldo de trocas</Text>
        <Text style={s.period}>Inclui trocas futuras</Text>
      </View>
      <View style={[layout.row, s.totals]}>
        <View style={[layout.expand, s.metric]}>
          <View style={layout.row}>
            <Text style={[s.count, { color: palette.amber }]}>{cover}</Text>
            <ArrowUpRight size={20} color={palette.amber} />
          </View>
          <Text style={s.label}>Plantões extras</Text>
        </View>
        <View style={[layout.expand, s.metric, s.right]}>
          <View style={layout.row}>
            <Text style={[s.count, { color: palette.mint }]}>{leave}</Text>
            <ArrowDownLeft size={20} color={palette.mint} />
          </View>
          <Text style={s.label}>Folgas por troca</Text>
        </View>
      </View>
      <View style={[layout.row, s.summary]}>
        <View style={layout.expand} accessibilityLiveRegion="polite">
          <Text style={s.result}>{net === 0 ? 'Saldo geral zerado' : balanceLabel(net)}</Text>
          {outstanding > 1 && <Text style={s.period}>{outstanding} colegas com saldo em aberto</Text>}
        </View>
        {colleagues.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="Saldo por colega"
            accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)}
            style={({ pressed }) => [layout.row, s.toggle, pressed && layout.pressed]}>
            <Text style={[s.label, { color: palette.pressed }]}>Por colega</Text>
            <Chevron size={16} color={palette.pressed} />
          </Pressable>
        )}
      </View>
      {expanded && colleagues.map(({ name, net: balance }) => (
        <View style={[layout.row, s.person]} key={name}>
          <Text style={[layout.expand, s.name]}>{name}</Text>
          <Text style={[s.label, { color: balance > 0 ? palette.mint : balance < 0 ? palette.amber : palette.secondary }]}>
            {balanceLabel(balance)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = createThemedStyles(palette => StyleSheet.create({
  card: { padding: 16, paddingBottom: 10, marginBottom: 16 },
  header: { justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
  period: { ...font.regular, fontSize: 12, color: palette.secondary },
  totals: { alignItems: 'stretch', paddingBottom: 12 },
  metric: { paddingVertical: 2, gap: 2 },
  right: { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: palette.line, paddingLeft: 18 },
  count: { ...font.bold, fontSize: 31, letterSpacing: -0.8, marginRight: 5 },
  label: { ...font.medium, color: palette.secondary, fontSize: 14, flexShrink: 1 },
  summary: { minHeight: 50, gap: 8, paddingTop: 5, borderTopWidth: StyleSheet.hairlineWidth, borderColor: palette.line },
  result: { color: palette.ink, ...font.semi, fontSize: 16, letterSpacing: -0.3 },
  toggle: { minHeight: 44, gap: 4 },
  person: { gap: 12, paddingVertical: 12, borderTopWidth: 1, borderColor: palette.line },
  name: { ...font.medium, color: palette.ink, fontSize: 14 },
}));
