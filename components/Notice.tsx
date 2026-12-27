import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space, target, type } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

interface NoticeProps {
  text: string;
  action?: { label: string; onPress: () => void };
}

/** Something went wrong and the user needs to know. */
export function Notice({ text, action }: NoticeProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.notice, { backgroundColor: colors.danger }]}>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[type.body, { color: colors.onDanger }]}>
        {text}
      </Text>
      {action && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, { borderColor: colors.onDanger }, pressed && styles.pressed]}
        >
          <Text style={[type.body, { color: colors.onDanger }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { gap: space.s, paddingHorizontal: space.l, paddingVertical: space.m },
  button: {
    minHeight: target.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius,
  },
  pressed: { opacity: 0.75 },
});
