import { LANGUAGES } from '@/constants/languages';
import { useMode } from '@/contexts/ModeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { router } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, TouchableOpacity, View, ScrollView } from 'react-native';

const MODE_LABELS: Record<string, { label: string; emoji: string }> = {
  mute: { label: 'Mute Mode', emoji: '🗣️' },
  deaf: { label: 'Deaf Mode', emoji: '👂' },
  'deaf-mute': { label: 'Deaf-Mute Mode', emoji: '🤝' },
  general: { label: 'General Mode', emoji: '🌐' },
};

type SettingRowProps = {
  icon: React.ComponentProps<typeof IconSymbol>['name'];
  title: string;
  value?: string;
  onPress?: () => void;
  colors: typeof Colors.light;
};

function SettingRow({
  icon,
  title,
  value,
  onPress,
  colors,
}: SettingRowProps) {
  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.tabIconDefault + '30' }]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={value ? `${title}, ${value}` : title}
    >
      <View style={styles.rowLeft}>
        <IconSymbol name={icon} size={22} color={colors.tint} style={styles.rowIcon} />
        <ThemedText style={styles.rowTitle}>{title}</ThemedText>
      </View>
      <View style={styles.rowRight}>
        {value ? (
          <ThemedText style={[styles.rowValue, { color: colors.tabIconDefault }]}>{value}</ThemedText>
        ) : null}
        {onPress && (
          <IconSymbol name="chevron.right" size={14} color={colors.tabIconDefault} />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const { mode, isTTSEnabled, isSTTEnabled } = useMode();
  const { language, faceToFace, updateSettings } = useSettings();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const current = mode ? MODE_LABELS[mode] : null;

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Current Mode Card */}
        <View style={[styles.modeCard, { backgroundColor: colors.tint + '15', borderColor: colors.tint + '40' }]}>
          <ThemedText style={styles.modeCardLabel}>Current Mode</ThemedText>
          <ThemedText style={styles.modeCardValue}>
            {current ? `${current.emoji} ${current.label}` : 'None selected'}
          </ThemedText>
          <TouchableOpacity
            style={[styles.changeModeBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/mode-select')}
            accessibilityRole="button"
          >
            <ThemedText style={styles.changeModeBtnText}>Change Mode</ThemedText>
          </TouchableOpacity>
        </View>

        <ThemedText style={[styles.sectionHeader, { color: colors.tabIconDefault }]}>SPEECH LANGUAGE</ThemedText>
        {LANGUAGES.map((item) => {
          const selected = item.code === language;
          return (
            <TouchableOpacity
              key={item.code}
              style={[styles.row, { borderBottomColor: colors.tabIconDefault + '30' }]}
              onPress={() => updateSettings({ language: item.code })}
              accessibilityRole="radio"
              accessibilityLabel={item.label}
              accessibilityState={{ checked: selected }}
            >
              <ThemedText style={styles.rowTitle}>{item.label}</ThemedText>
              {selected && <ThemedText style={styles.rowTitle}>✓</ThemedText>}
            </TouchableOpacity>
          );
        })}

        {/* Feature Settings */}
        <ThemedText style={[styles.sectionHeader, { color: colors.tabIconDefault }]}>FEATURES</ThemedText>
        <SettingRow
          icon="speaker.wave.2"
          title="Text-to-Speech"
          value={isTTSEnabled ? 'On' : 'Off'}
          colors={colors}
        />
        <SettingRow
          icon="mic"
          title="Speech-to-Text"
          value={isSTTEnabled ? 'On' : 'Off'}
          colors={colors}
        />
        <SettingRow
          icon="text.bubble"
          title="Quick Reply Presets"
          value="8 presets"
          colors={colors}
          onPress={() => Alert.alert('Coming in Phase 2', 'Editable presets coming soon!')}
        />

        {/* App Settings */}
        <ThemedText style={[styles.sectionHeader, { color: colors.tabIconDefault }]}>APP</ThemedText>
        <SettingRow
          icon="textformat.size"
          title="Large Text Mode"
          colors={colors}
          onPress={() => Alert.alert('Coming Soon', 'Large text mode is planned for Phase 2.')}
        />
        <SettingRow
          icon="circle.lefthalf.filled"
          title="High Contrast"
          colors={colors}
          onPress={() => Alert.alert('Coming Soon', 'High contrast mode is planned for Phase 2.')}
        />
        <SettingRow
          icon="arrow.triangle.2.circlepath"
          title="Face to face view"
          value={faceToFace ? 'On' : 'Off'}
          colors={colors}
          onPress={() => updateSettings({ faceToFace: !faceToFace })}
        />
        <SettingRow
          icon="info.circle"
          title="About onMute"
          value="v1.0.0"
          colors={colors}
          onPress={() =>
            Alert.alert('onMute', 'Communication without barriers.\n\nBuilt with Expo + React Native.')
          }
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  modeCard: {
    margin: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  modeCardLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 1, opacity: 0.6, marginBottom: 4 },
  modeCardValue: { fontSize: 22, fontWeight: '700', marginBottom: 14 },
  changeModeBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  changeModeBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    minHeight: 52,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  rowIcon: { marginRight: 14 },
  rowTitle: { fontSize: 16, fontWeight: '500' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontSize: 14 },
});
