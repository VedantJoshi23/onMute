import { StatusBar } from 'expo-status-bar';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { space, type } from '@/constants/theme';
import { useStrings, useTheme } from '@/hooks/useTheme';

interface PartnerPanelProps {
  text: string;
  /** Only true while the microphone is really on, so nobody talks to a closed microphone. */
  theirTurn: boolean;
}

/**
 * Upside-down panel, readable by someone facing the user across the phone.
 * Blue shows the user's words; amber means it is the other person's turn to talk.
 */
export function PartnerPanel({ text, theirTurn }: PartnerPanelProps) {
  const { colors, isDark } = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const ink = theirTurn ? colors.onListen : colors.onSpeak;

  return (
    <View
      style={[
        styles.panel,
        // Rotated, so the bottom padding is what clears the notch.
        { backgroundColor: theirTurn ? colors.listen : colors.speak, paddingBottom: insets.top },
      ]}
    >
      <StatusBar style={theirTurn || isDark ? 'dark' : 'light'} />
      {theirTurn && (
        <View style={styles.status}>
          <IconSymbol name="ear" size={28} color={ink} />
          <Text style={[type.heading, { color: ink }]}>{t.partnerTalk}</Text>
        </View>
      )}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        // Follow live words, but let a finished message be read from its start.
        onContentSizeChange={() =>
          theirTurn ? scrollRef.current?.scrollToEnd({ animated: false }) : scrollRef.current?.scrollTo({ y: 0, animated: false })
        }
      >
        <Text style={[type.partner, styles.message, { color: ink }]}>{text}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    paddingHorizontal: space.l,
    paddingTop: space.m,
    transform: [{ rotate: '180deg' }],
  },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s },
  content: { flexGrow: 1, justifyContent: 'center' },
  message: { textAlign: 'center' },
});
