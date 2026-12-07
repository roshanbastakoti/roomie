import * as Clipboard from 'expo-clipboard';
import { Alert, Linking } from 'react-native';

// Opens the phone's mail app with a message to a housemate already filled in.
// Roomie stores emails (not phone numbers), so email is the contact channel.
// If no mail app is set up (for example on the iOS Simulator), offer to copy the address instead.
export async function emailHousemate(email: string, subject: string, body = '') {
  const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('No mail app found', `You can copy ${email} and message them another way.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Copy email', onPress: () => Clipboard.setStringAsync(email) },
    ]);
  }
}
