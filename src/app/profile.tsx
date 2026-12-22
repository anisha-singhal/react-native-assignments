import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

// A17 placeholder: the protected profile screen comes in A18.
export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <Text style={styles.text}>You are signed in. Profile details are coming next.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  text: {
    fontSize: 16,
    color: '#475569',
  },
});
