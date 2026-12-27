import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Notice } from '@/components/Notice';
import { getLanguage } from '@/constants/languages';
import { radius, space, target, type } from '@/constants/theme';
import { usePhrases } from '@/contexts/PhrasesContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useStrings, useTheme } from '@/hooks/useTheme';
import { findProblem, MAX_PHRASE_LENGTH, withPhrase } from '@/utils/phrases';

const PROBLEMS = {
  blank: 'phraseBlank',
  duplicate: 'phraseDuplicate',
  full: 'phraseFull',
  tooLong: 'phraseLongest',
} as const;
type Problem = (typeof PROBLEMS)[keyof typeof PROBLEMS] | 'phraseNotSaved' | 'phraseNotRemoved';

interface PlainButtonProps {
  label: string;
  /** Read by a screen reader instead of the label. */
  fullLabel?: string;
  filled?: boolean;
  onPress: () => void;
}

/** Black and white, because blue and amber mean Speak and Listen. */
function PlainButton({ label, fullLabel, filled = false, onPress }: PlainButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={fullLabel ?? label}
      style={({ pressed }) => [
        styles.button,
        { borderColor: filled ? colors.text : colors.border, backgroundColor: filled ? colors.text : colors.background },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[type.body, { color: filled ? colors.background : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export default function PhrasesScreen() {
  const { language } = useSettings();
  const { list, change: edit, eraseDamaged, retry } = usePhrases();
  const { colors, inputType } = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();

  const [draft, setDraft] = useState('');
  const [changing, setChanging] = useState<string | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const adding = useRef(false);

  const { label, quickReplies } = getLanguage(language);
  const mine = list?.phrases ?? [];
  const canSave = list?.status === 'ready';

  const report = (what: Problem) => {
    setProblem(what);
    AccessibilityInfo.announceForAccessibility(t[what]);
    scrollRef.current?.scrollTo({ y: 0, animated: false }); // the message is beside the box
  };

  const stopChanging = () => {
    setChanging(null);
    setProblem(null);
  };

  const reset = () => {
    setDraft('');
    stopChanging();
  };

  const submit = async () => {
    const found = findProblem(draft, mine, quickReplies, changing);
    if (found) return report(PROBLEMS[found]);
    if (adding.current) return; // a second tap must not save it twice
    adding.current = true;
    const saved = await edit((now) => withPhrase(now, draft, changing));
    adding.current = false;
    if (!saved) return report('phraseNotSaved');
    stopChanging();
    // Keep anything typed while the phone was saving.
    setDraft((now) => (now === draft ? '' : now));
  };

  const change = (phrase: string) => {
    setDraft(phrase);
    setChanging(phrase);
    setProblem(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    inputRef.current?.focus();
  };

  const remove = (phrase: string) =>
    Alert.alert(t.removeQuestion, phrase, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.remove,
        style: 'destructive',
        onPress: async () => {
          if (!(await edit((now) => now.filter((other) => other !== phrase)))) report('phraseNotRemoved');
          else if (phrase === changing) reset();
        },
      },
    ]);

  const erase = () =>
    Alert.alert(t.eraseDamaged, t.eraseQuestion, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.erase,
        style: 'destructive',
        onPress: async () => {
          if (!(await eraseDamaged())) report('phraseNotRemoved');
        },
      },
    ]);

  // The box stops at the limit, so say why typing no longer works.
  const message = problem ?? (draft.length >= MAX_PHRASE_LENGTH ? 'phraseLongest' : null);

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]}
      >
        {/* Lists differ by language, so say which one this is. */}
        <Text style={[type.heading, { color: colors.text }]} accessibilityRole="header">
          {label.split(' (')[0]}
        </Text>

        {list?.status === 'unreadable' && (
          <Notice text={list.retried ? t.phrasesStillUnreadable : t.phrasesUnreadable} action={{ label: t.tryAgain, onPress: retry }} />
        )}
        {list?.status === 'damaged' && (
          <Notice text={t.phrasesDamaged} action={{ label: t.eraseDamaged, onPress: erase }} />
        )}

        {canSave && (
          <View style={styles.form}>
            <TextInput
              ref={inputRef}
              style={[inputType, styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
              value={draft}
              onChangeText={(text) => {
                setDraft(text);
                setProblem(null);
              }}
              placeholder={t.phraseField}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t.phraseField}
              multiline
              maxLength={MAX_PHRASE_LENGTH}
              submitBehavior="submit"
              returnKeyType="done"
              onSubmitEditing={submit}
            />
            {message && <Notice text={t[message]} />}
            <View style={styles.buttons}>
              {changing !== null && <PlainButton label={t.cancel} onPress={reset} />}
              <PlainButton filled label={changing === null ? t.add : t.save} onPress={submit} />
            </View>
          </View>
        )}

        {canSave && mine.length === 0 && <Text style={[type.body, { color: colors.text }]}>{t.noPhrases}</Text>}

        {mine.map((phrase) => (
          <View key={phrase} style={[styles.phrase, { borderColor: colors.border }]}>
            <Text style={[inputType, { color: colors.text }]}>{phrase}</Text>
            {canSave && (
              <View style={styles.buttons}>
                <PlainButton label={t.change} fullLabel={`${t.change}: ${phrase}`} onPress={() => change(phrase)} />
                <PlainButton label={t.remove} fullLabel={`${t.remove}: ${phrase}`} onPress={() => remove(phrase)} />
              </View>
            )}
          </View>
        ))}

        <Text style={[type.body, { color: colors.textMuted }]}>
          {t.phrasesPrivacy}
          {Platform.OS === 'ios' && ` ${t.phrasesPrivacyIos}`}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: space.l, gap: space.l },
  form: { gap: space.m },
  input: {
    minHeight: target.min,
    paddingHorizontal: space.l,
    paddingTop: space.m,
    paddingBottom: space.m,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  button: {
    flexGrow: 1,
    minHeight: target.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.l,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  pressed: { opacity: 0.75 },
  phrase: { gap: space.m, padding: space.l, borderWidth: 1.5, borderRadius: radius },
});
