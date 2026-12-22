import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

// A13 placeholder; the full cart screen comes in A14.
export default function CartScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Your Cart' }} />
      <Text style={styles.text}>Cart screen coming next.</Text>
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
