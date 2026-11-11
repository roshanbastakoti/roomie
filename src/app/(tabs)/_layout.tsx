import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { useHouse } from '../../store/house-store';
import { colors, font } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icons: Record<string, [IconName, IconName]> = {
  home: ['home', 'home-outline'],
  chores: ['checkbox', 'checkbox-outline'],
  expenses: ['wallet', 'wallet-outline'],
  house: ['people', 'people-outline'],
};

export default function TabLayout() {
  const { currentUser } = useHouse();
  // In-memory data resets on reload, so send people back to the start instead of an empty house.
  if (!currentUser?.houseId) return <Redirect href="/" />;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.coral,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        sceneStyle: { backgroundColor: colors.cream },
        tabBarIcon: ({ color, focused }) => {
          const [active, inactive] = icons[route.name] ?? icons.home;
          return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="chores" options={{ title: 'Chores' }} />
      <Tabs.Screen name="expenses" options={{ title: 'Expenses' }} />
      <Tabs.Screen name="house" options={{ title: 'House' }} />
    </Tabs>
  );
}
