import { Pressable, StyleSheet, Text } from 'react-native';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { radius, space, target, type } from '@/constants/theme';
import { useStrings, useTheme } from '@/hooks/useTheme';

interface ActionButtonProps {
  /** "type" and "close" (the keyboard) are the Speak button while there is nothing to say. */
  kind: 'speak' | 'type' | 'close' | 'listen';
  /** While running, the same button stops it. */
  active: boolean;
  onPress: () => void;
}

const ICONS = { speak: 'speaker.wave.2.fill', type: 'keyboard', close: 'keyboard.chevron.compact.down', listen: 'ear' } as const;

/** The two main actions. Each keeps its colour and side of the screen in every state. */
export function ActionButton({ kind, active, onPress }: ActionButtonProps) {
  const { colors } = useTheme();
  const t = useStrings();
  const listens = kind === 'listen';
  const ink = listens ? colors.onListen : colors.onSpeak;
  const label = kind === 'close' ? t.closeKeyboard : t[kind];
  const edge = listens ? colors.listenEdge : colors.speak;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={active ? (listens ? t.stopListening : t.stopSpeaking) : label}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: listens ? colors.listen : colors.speak, borderColor: active ? colors.text : edge },
        pressed && styles.pressed,
      ]}
    >
      <IconSymbol name={active ? 'stop.fill' : ICONS[kind]} size={30} color={ink} />
      <Text style={[styles.label, { color: ink }]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.5}>
        {active ? t.stop : t[kind]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: target.action,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.m,
    paddingHorizontal: space.m,
    borderRadius: radius,
    borderWidth: 3,
  },
  pressed: { opacity: 0.75 },
  label: { ...type.action, flexShrink: 1 },
});
