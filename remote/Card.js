import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function Card() {
  const [chunk, setChunk] = useState('loading…');

  // The remote's own dynamic import: a second split bundle, loaded by the remote's loader.
  useEffect(() => {
    import('./chunk').then(
      (module) => setChunk(module.default),
      (error) => setChunk(`failed: ${error.message}`),
    );
  }, []);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Remote (repro_remote, :8082)</Text>
      <Text>The remote's component rendered.</Text>
      <Text>Its own import(): {chunk}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 16, gap: 8, backgroundColor: '#e6f4ea' },
  title: { fontSize: 16, fontWeight: '600' },
});
