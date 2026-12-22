import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // find returns the one matching category, or undefined for an unknown ID.
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.box}>
          <Text style={styles.heading}>{category.name}</Text>
          <Text style={styles.text}>Category ID: {category.id}</Text>
          <Text style={styles.text}>Products are coming next.</Text>
        </View>
      ) : (
        <View style={styles.box}>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.text}>No category exists with ID: {id ?? 'unknown'}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  box: {
    padding: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  text: {
    fontSize: 15,
    color: '#475569',
    marginBottom: 4,
  },
});
