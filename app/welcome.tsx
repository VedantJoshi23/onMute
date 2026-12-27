import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Notice } from '@/components/Notice';
import { NeedIcon } from '@/components/NeedIcon';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { getDefaultLanguage, LANGUAGES } from '@/constants/languages';
import { Need, NEEDS } from '@/constants/needs';
import { radius, space, target, type } from '@/constants/theme';
import { useSettings } from '@/contexts/SettingsContext';
import { useStrings, useTheme } from '@/hooks/useTheme';

// One English button: the phone decides between Indian and US English.
const CHOICES = [
  { code: getDefaultLanguage() === 'en-US' ? 'en-US' : 'en-IN', label: 'English' },
  ...LANGUAGES.filter((l) => !l.code.startsWith('en')).map(({ code, label }) => ({ code, label })),
] as const;

export default function WelcomeScreen() {
  const { language, settingsProblem, updateSettings } = useSettings();
  const t = useStrings();
  const { colors } = useTheme();

  const choose = (need: Need) => {
    updateSettings({ need });
    router.replace('/talk');
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {settingsProblem && <Notice text={t[settingsProblem]} />}
        <View style={styles.languages} accessibilityRole="radiogroup">
          {CHOICES.map(({ code, label }) => {
            const selected = code.slice(0, 2) === language.slice(0, 2);
            return (
              <Pressable
                key={code}
                onPress={() => updateSettings({ language: code })}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ checked: selected }}
                style={[
                  styles.language,
                  { borderColor: colors.border, backgroundColor: selected ? colors.text : colors.background },
                ]}
              >
                {selected && <IconSymbol name="checkmark.circle.fill" size={22} color={colors.background} />}
                <Text style={[type.body, { color: selected ? colors.background : colors.text }]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.intro}>
          <Text style={[type.title, { color: colors.text }]} accessibilityRole="header">
            {t.welcomeTitle}
          </Text>
          <Text style={[type.body, { color: colors.textMuted }]}>{t.welcomeNote}</Text>
        </View>

        {NEEDS.map(({ need, title, detail }) => (
          <Pressable
            key={need}
            onPress={() => choose(need)}
            accessibilityRole="button"
            accessibilityLabel={`${t[title]}. ${t[detail]}`}
            style={({ pressed }) => [
              styles.choice,
              { borderColor: colors.border, backgroundColor: pressed ? colors.surface : colors.background },
            ]}
          >
            <NeedIcon need={need} />
            <View style={styles.words}>
              <Text style={[type.action, { color: colors.text }]}>{t[title]}</Text>
              <Text style={[type.body, { color: colors.textMuted }]}>{t[detail]}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Choices sit low on the screen, within reach of a thumb.
  content: { flexGrow: 1, justifyContent: 'flex-end', padding: space.l, gap: space.m },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  language: {
    flexGrow: 1,
    flexDirection: 'row',
    gap: space.s,
    minHeight: target.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.m,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  intro: { flexGrow: 1, justifyContent: 'center', gap: space.s, paddingVertical: space.xl },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.l,
    padding: space.l,
    minHeight: 120,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  words: { flex: 1, gap: space.xs },
});
