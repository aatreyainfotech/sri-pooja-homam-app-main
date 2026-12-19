import { Alert, Platform } from 'react-native';

/** Alert.alert does nothing on react-native-web, so show a browser alert there. */
export function notify(title: string, message?: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}
