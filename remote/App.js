import { View } from 'react-native';
import Card from './Card';

// The remote on its own. The host never loads this file; it loads `./Card` through federation.
export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Card />
    </View>
  );
}
