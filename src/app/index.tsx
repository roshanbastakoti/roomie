import { Redirect, router } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, LogoBadge } from '../components/ui';
import { useHouse } from '../store/house-store';
import { colors, space } from '../theme';

export default function SplashScreen() {
  const { currentUser, resetDemo } = useHouse();

  // Already logged in from last time: skip straight in.
  if (currentUser) return <Redirect href={currentUser.houseId ? '/home' : '/house-setup'} />;

  // Hidden helper for rehearsing the class demo: long-press the logo to start fresh.
  const confirmReset = () =>
    Alert.alert('Reset demo data?', 'Deletes every account and house created on this phone and restores the sample house.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetDemo },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.brand}>
        <Pressable onLongPress={confirmReset} delayLongPress={1500}>
          <LogoBadge size={88} />
        </Pressable>
        <AppText variant="display" style={styles.name}>
          Roomie
        </AppText>
        <AppText variant="body" style={styles.tagline}>
          Shared living, simplified.
        </AppText>
      </View>

      <View style={styles.actions}>
        <Button label="Get started" onPress={() => router.push('/signup')} />
        <Button label="I already have an account" variant="ghost" onPress={() => router.push('/login')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, paddingHorizontal: space.xl },
  brand: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: space.xl },
  tagline: { color: colors.inkSoft, marginTop: space.xs },
  actions: { gap: space.md, paddingBottom: space.lg },
});
