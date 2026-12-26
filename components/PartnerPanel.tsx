import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

interface PartnerPanelProps {
  /** The user's latest message, for the person opposite to read. */
  message?: string;
  /** What the app is hearing, so the speaker can check it is right. */
  heard?: string;
  isListening: boolean;
}

/** Upside-down panel, readable by someone facing the user across the phone. */
export function PartnerPanel({ message, heard, isListening }: PartnerPanelProps) {
  const colors = Colors[useColorScheme()];

  return (
    <View
      style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.tabIconDefault }]}
      accessibilityLabel="Panel for the person opposite you"
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.message, { color: colors.text }]}>
          {message ?? 'Messages for you will appear here.'}
        </Text>
      </ScrollView>
      {isListening && (
        <Text style={[styles.status, { color: colors.text }]} numberOfLines={2}>
          {heard ? `Heard: ${heard}` : '🎙️ Listening, please speak'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    padding: 16,
    borderBottomWidth: 1,
    transform: [{ rotate: '180deg' }],
  },
  content: { flexGrow: 1, justifyContent: 'center' },
  message: { fontSize: 30, lineHeight: 40, fontWeight: '600', textAlign: 'center' },
  status: { fontSize: 16, textAlign: 'center', paddingTop: 8 },
});
