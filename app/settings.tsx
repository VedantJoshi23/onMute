import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NeedIcon } from '@/components/NeedIcon';
import { Notice } from '@/components/Notice';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { LANGUAGES } from '@/constants/languages';
import { NEEDS } from '@/constants/needs';
import { space, target, TextSize, textSizes, type } from '@/constants/theme';
import { useSettings } from '@/contexts/SettingsContext';
import { useStrings, useTheme } from '@/hooks/useTheme';

const TEXT_SIZES: { size: TextSize; label: 'standard' | 'large' | 'largest' }[] = [
  { size: 'standard', label: 'standard' },
  { size: 'large', label: 'large' },
  { size: 'largest', label: 'largest' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[type.heading, styles.sectionTitle, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

interface OptionProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
  fontScale?: number;
}

function Option({ label, selected, onPress, icon, fontScale = 1 }: OptionProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: selected || pressed ? colors.surface : colors.background },
      ]}
    >
      {icon}
      <Text
        style={[
          type.body,
          styles.rowLabel,
          { color: colors.text, fontSize: type.body.fontSize * fontScale, lineHeight: type.body.lineHeight * fontScale },
          selected && styles.selectedLabel,
        ]}
      >
        {label}
      </Text>
      <IconSymbol
        name={selected ? 'checkmark.circle.fill' : 'circle'}
        size={28}
        color={selected ? colors.text : colors.border}
      />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { need, language, textSize, highContrast, settingsProblem, updateSettings } = useSettings();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const t = useStrings();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + space.xl }}
    >
      {/* Face to face view may have left light icons in the status bar. */}
      <StatusBar style="auto" />
      {settingsProblem && <Notice text={t[settingsProblem]} />}
      <Section title={t.needSection}>
        {NEEDS.map((item) => (
          <Option
            key={item.need}
            label={t[item.title]}
            icon={<NeedIcon need={item.need} />}
            selected={need === item.need}
            onPress={() => updateSettings({ need: item.need })}
          />
        ))}
      </Section>

      {/* Phrases are only for speaking. */}
      {need !== 'listen' && (
        <Section title={t.phrasesSection}>
          <Pressable
            onPress={() => router.push('/phrases')}
            accessibilityRole="button"
            accessibilityLabel={t.myPhrases}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
          >
            <Text style={[type.body, styles.rowLabel, { color: colors.text }]}>{t.myPhrases}</Text>
            <IconSymbol name="chevron.right" size={24} color={colors.text} />
          </Pressable>
        </Section>
      )}

      <Section title={t.languageSection}>
        {LANGUAGES.map((item) => (
          <Option
            key={item.code}
            label={item.label}
            selected={language === item.code}
            onPress={() => updateSettings({ language: item.code })}
          />
        ))}
      </Section>

      <Section title={t.sizeSection}>
        {TEXT_SIZES.map((item) => (
          <Option
            key={item.size}
            label={t[item.label]}
            fontScale={textSizes[item.size]}
            selected={textSize === item.size}
            onPress={() => updateSettings({ textSize: item.size })}
          />
        ))}
      </Section>

      <Section title={t.coloursSection}>
        <Pressable
          onPress={() => updateSettings({ highContrast: !highContrast })}
          accessibilityRole="switch"
          accessibilityLabel={t.contrast}
          accessibilityState={{ checked: highContrast }}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
        >
          <Text style={[type.body, styles.rowLabel, { color: colors.text }]}>{t.contrast}</Text>
          {/* The whole row is the control; the switch only shows its state. */}
          <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Switch
              value={highContrast}
              trackColor={{ true: colors.text, false: colors.border }}
              thumbColor={colors.background}
              ios_backgroundColor={colors.border}
            />
          </View>
        </Pressable>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: { paddingTop: space.xl },
  sectionTitle: { paddingHorizontal: space.l, paddingBottom: space.s },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    minHeight: target.min,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
  },
  rowLabel: { flex: 1 },
  selectedLabel: { fontWeight: '700' },
});
