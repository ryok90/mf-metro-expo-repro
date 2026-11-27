import { Component, lazy, Suspense } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const RemoteCard = lazy(() => import('repro_remote/Card'));

class RemoteBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error === null) return this.props.children;

    return (
      <View style={[styles.card, styles.failed]}>
        <Text style={styles.title}>The remote failed to load</Text>
        <Text style={styles.message}>{String(this.state.error.message ?? this.state.error)}</Text>
      </View>
    );
  }
}

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Host (repro_host, :8081)</Text>
      <RemoteBoundary>
        <Suspense fallback={<Text>Loading the remote…</Text>}>
          <RemoteCard />
        </Suspense>
      </RemoteBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 24, gap: 16 },
  heading: { fontSize: 20, fontWeight: '600' },
  card: { borderRadius: 12, padding: 16, gap: 8 },
  failed: { backgroundColor: '#fde8e8' },
  title: { fontSize: 16, fontWeight: '600' },
  message: { fontFamily: 'Menlo', fontSize: 13 },
});
