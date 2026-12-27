import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';

import { useBrand } from '@/constants/brand';
import { tabs } from '@/constants/tabs';

// On iOS 26+ the system draws the floating Liquid Glass tab bar.
// Like Instagram, iOS shows icons only; the label stays as the accessibility label.
const iconsOnly = Platform.OS === 'ios';

export default function AppTabs() {
  const { palette } = useBrand();
  return (
    <NativeTabs tintColor={palette.tabs.tint} labelVisibilityMode="labeled">
      {tabs.map(({ name, label, sf, md }) => (
        <NativeTabs.Trigger key={name} name={name}>
          <NativeTabs.Trigger.Icon sf={sf} md={md} />
          <NativeTabs.Trigger.Label hidden={iconsOnly}>{label}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
