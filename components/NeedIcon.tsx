import { StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { Need } from '@/constants/needs';
import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** The same colour and icon as the button it turns on. "Both" shows the pair, in button order. */
export function NeedIcon({ need }: { need: Need }) {
  const { colors } = useTheme();

  return (
    <View style={styles.pair}>
      {need !== 'speak' && (
        <View
          style={[
            styles.tile,
            need === 'both' && styles.left,
            { backgroundColor: colors.listen, borderColor: colors.listenEdge },
          ]}
        >
          <IconSymbol name="ear" size={need === 'both' ? 26 : 34} color={colors.onListen} />
        </View>
      )}
      {need !== 'listen' && (
        <View
          style={[
            styles.tile,
            need === 'both' && styles.right,
            { backgroundColor: colors.speak, borderColor: colors.speak },
          ]}
        >
          <IconSymbol name="speaker.wave.2.fill" size={need === 'both' ? 26 : 34} color={colors.onSpeak} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { width: 80, height: 64, flexDirection: 'row' },
  tile: { flex: 1, borderRadius: radius, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  left: { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  right: { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
});
