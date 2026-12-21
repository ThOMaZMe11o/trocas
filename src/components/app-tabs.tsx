import { NativeTabs } from 'expo-router/native-tabs';

import { useBrand } from '@/constants/brand';
import { tabs } from '@/constants/tabs';

export default function AppTabs() {
  const { palette } = useBrand();
  return (
    <NativeTabs tintColor={palette.coral} labelVisibilityMode="labeled">
      {tabs.map(({ name, label, sf, md }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Icon sf={sf} md={md} />
          <NativeTabs.Trigger.Label>{label}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
