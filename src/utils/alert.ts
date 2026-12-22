import { Alert, Platform } from 'react-native';

// react-native-web's Alert.alert does nothing, so on web we use the browser's alert box.
export function showAlert(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}
