export const tabs = [
  { name: 'home', label: 'Home', sf: { default: 'house', selected: 'house.fill' }, md: 'home' },
  { name: 'swapers', label: 'Swapers', sf: { default: 'person.2', selected: 'person.2.fill' }, md: 'group' },
  { name: 'more', label: 'More', sf: { default: 'ellipsis.circle', selected: 'ellipsis.circle.fill' }, md: 'more_horiz' },
  { name: 'profile', label: 'Profile', sf: { default: 'person', selected: 'person.fill' }, md: 'person' },
  { name: 'settings', label: 'Settings', sf: { default: 'gearshape', selected: 'gearshape.fill' }, md: 'settings' },
] as const;
