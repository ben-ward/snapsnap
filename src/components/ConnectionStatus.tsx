import { StyleSheet, View, Text } from 'react-native';
import { ConnectionState } from '@/types';

interface ConnectionStatusProps {
  state: ConnectionState;
}

export function ConnectionStatus({ state }: ConnectionStatusProps) {
  const config = {
    connected: { color: '#34c759', label: 'Connected', icon: '●' },
    connecting: { color: '#ff9500', label: 'Connecting...', icon: '◐' },
    disconnected: { color: '#ff3b30', label: 'Disconnected', icon: '○' },
  };

  const { color, label, icon } = config[state];

  return (
    <View style={styles.container}>
      <Text style={[styles.icon, { color }]}>{icon}</Text>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  icon: {
    fontSize: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
});
