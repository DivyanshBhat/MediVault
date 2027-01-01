import { Slot } from 'expo-router';

import { AppNav } from '@/components/nav/AppNav';

export default function TabsLayout() {
  return (
    <AppNav>
      <Slot />
    </AppNav>
  );
}
