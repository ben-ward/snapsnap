import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VoicePicker } from '@/components/VoicePicker';
import { useConnection } from '@/hooks/useConnection';
import { router } from 'expo-router';

export default function SettingsScreen() {
  const { connection, disconnect } = useConnection();

  const handleDisconnect = () => {
    disconnect();
    router.replace('/pair');
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.scroll}>
        {/* Voice Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Voice</Text>
          <VoicePicker />
        </View>

        {/* Connection Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connection</Text>
          {connection ? (
            <>
              <Text style={styles.label}>Gateway</Text>
              <Text style={styles.value}>{connection.gatewayUrl}</Text>
              <Text style={styles.label}>Status</Text>
              <Text style={styles.value}>{connection.state}</Text>
            </>
          ) : (
            <Text style={styles.value}>Not connected</Text>
          )}
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.button} onPress={handleDisconnect}>
            <Text style={styles.buttonText}>Disconnect & Re-pair</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.value}>SnapSnap v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scroll: {
    flex: 1,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  value: {
    fontSize: 16,
    color: '#fff',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ff4444',
    fontSize: 16,
    fontWeight: '600',
  },
});
