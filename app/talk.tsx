import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ActionButton';
import { PartnerPanel } from '@/components/PartnerPanel';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { getLanguage } from '@/constants/languages';
import { radius, space, target, type } from '@/constants/theme';
import { useSettings } from '@/contexts/SettingsContext';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import { useStrings, useTheme } from '@/hooks/useTheme';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'other';
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const shown = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return open;
}

export default function TalkScreen() {
  const { need, language, faceToFace, textSize, updateSettings } = useSettings();
  const canSpeak = need !== 'listen';
  const canListen = need !== 'speak';
  const { colors, inputType, messageType } = useTheme();
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<'notSaid' | 'noVoice' | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const heardTop = useRef(0);
  const listHeight = useRef(0);
  const contentHeight = useRef(0);
  const nextId = useRef(0);
  const speechRequest = useRef(0);

  const addMessage = useCallback((text: string, sender: Message['sender']) => {
    const id = `${nextId.current++}`;
    setMessages((prev) => [...prev, { id, text, sender }]);
    return id;
  }, []);

  const onHeard = useCallback(
    (text: string) => {
      addMessage(text, 'other');
      // A tap on the hand: there is something new to read.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    [addMessage]
  );
  const { isListening, interim, error, start, stop, pause, resume } = useSpeechToText(language, onHeard);

  const stopSpeaking = useCallback(async () => {
    const request = ++speechRequest.current;
    await Speech.stop();
    if (speechRequest.current !== request) return; // something newer is being said
    setSpeakingId(null);
    resume();
  }, [resume]);

  const speak = useCallback(
    async ({ id, text }: Pick<Message, 'id' | 'text'>) => {
      // Only the newest speech request may change state when it finishes.
      const request = ++speechRequest.current;
      const finish = () => {
        if (speechRequest.current !== request) return;
        setSpeakingId(null);
        resume();
      };

      const failed = (reason: 'notSaid' | 'noVoice') => {
        if (speechRequest.current !== request) return;
        // The user may not hear that nothing was said, so tell them.
        setVoiceNotice(reason);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        finish();
      };

      setSpeakingId(id);
      setVoiceNotice(null);
      pause();
      try {
        await Speech.stop();
        const voices = await Speech.getAvailableVoicesAsync();
        if (speechRequest.current !== request) return;
        const prefix = language.split('-')[0];
        const hasVoice = voices.some((v) => v.language.toLowerCase().startsWith(prefix));
        if (!hasVoice) {
          failed('noVoice');
          return;
        }
        Speech.speak(text, {
          language,
          rate: 0.9,
          onDone: finish,
          onError: () => failed('notSaid'),
          onStopped: finish,
        });
      } catch {
        failed('notSaid');
      }
    },
    [language, pause, resume]
  );

  const say = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      if (keyboardOpen) Keyboard.dismiss();
      else inputRef.current?.focus();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInputText('');
    Keyboard.dismiss(); // make room for the answer
    pause(); // saves anything they were saying before the user's reply
    speak({ id: addMessage(trimmed, 'user'), text: trimmed });
  };

  const toggleListening = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isListening) {
      stop();
    } else {
      Keyboard.dismiss();
      setVoiceNotice(null); // or it would hide a microphone problem
      start();
      if (speakingId !== null) {
        pause(); // hold the microphone until the phone is quiet, or it captions itself
        stopSpeaking();
      }
    }
  };

  // Stop anything the user has just switched off in Settings.
  useEffect(() => {
    if (!canListen) stop();
  }, [canListen, stop]);
  useEffect(() => {
    if (!canSpeak) Speech.stop(); // its onStopped callback updates the screen
  }, [canSpeak]);

  // Don't keep talking after leaving the screen.
  useEffect(
    () => () => {
      Speech.stop();
    },
    []
  );

  // A message that was not said matters more than a microphone problem.
  const notice = voiceNotice ?? error;
  const theirTurn = isListening && speakingId === null;
  // While listening, keep the question in view until the answer starts to appear.
  const partnerMessage =
    messages.find((m) => m.id === speakingId) ??
    (theirTurn ? messages.at(-1) : messages.findLast((m) => m.sender === 'user'));
  const partnerText =
    (theirTurn && interim) ||
    partnerMessage?.text ||
    (theirTurn ? t.partnerWords : canSpeak ? t.partnerRead : t.partnerListenOnly);
  const isEmpty = messages.length === 0 && !isListening;
  // Face to face with the keyboard open there is little room, so keep only the newest
  // words from the other person.
  const tight = faceToFace && keyboardOpen;
  const lastHeard = messages.findLast((m) => m.sender === 'other');
  const visibleMessages = tight
    ? messages.filter((m) => m === lastHeard && !interim)
    : messages;
  // A new answer is read from its first word, so never scroll past its start.
  const newest = tight ? lastHeard : messages.at(-1);
  const readFromStart = !interim && newest !== undefined && newest === lastHeard;
  const followConversation = () => {
    if (isEmpty) return;
    const end = Math.max(contentHeight.current - listHeight.current, 0);
    const y = readFromStart ? Math.min(heardTop.current - space.s, end) : end;
    scrollRef.current?.scrollTo({ y: Math.max(y, 0), animated: false });
  };
  // Live words can replace "Listening…" without changing the height, so follow them too.
  const hasLiveWords = interim !== '';
  const onLiveWords = useEffectEvent(followConversation);
  useEffect(() => {
    onLiveWords();
  }, [hasLiveWords]);
  const showMessages = !tight || visibleMessages.length > 0 || isListening;

  const phrases = canSpeak && !keyboardOpen && (
    <>
      {getLanguage(language).quickReplies.map((phrase) => (
        <Pressable
          key={phrase}
          onPress={() => say(phrase)}
          accessibilityRole="button"
          accessibilityLabel={`${t.say}: ${phrase}`}
          style={({ pressed }) => [
            styles.phrase,
            { borderColor: colors.speak, backgroundColor: pressed ? colors.surface : colors.background },
          ]}
        >
          <Text style={[inputType, { color: colors.text }]}>{phrase}</Text>
        </Pressable>
      ))}
    </>
  );

  return (
    <KeyboardAvoidingView
      style={[
        styles.flex,
        {
          backgroundColor: colors.background,
          paddingTop: faceToFace ? 0 : insets.top,
        },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {faceToFace && (
        <PartnerPanel text={partnerText} theirTurn={theirTurn} />
      )}

      {/* Larger than the partner's panel: captions and controls need the room. */}
      <View style={!tight && { flex: !faceToFace ? 1 : textSize === 'standard' ? 2.4 : 3 }}>
        {!tight && (
          <View style={styles.header}>
            <Pressable
              onPress={() => updateSettings({ faceToFace: !faceToFace })}
              accessibilityRole="switch"
              accessibilityLabel={t.faceToFace}
              accessibilityHint={t.faceToFaceHint}
              accessibilityState={{ checked: faceToFace }}
              style={({ pressed }) => [
                styles.headerButton,
                { borderColor: colors.border, backgroundColor: faceToFace ? colors.text : colors.background },
                pressed && styles.pressed,
              ]}
            >
              <IconSymbol name="person.2.fill" size={26} color={faceToFace ? colors.background : colors.text} />
              <Text style={[type.body, styles.headerLabel, { color: faceToFace ? colors.background : colors.text }]}>
                {t.faceToFace}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                stop(); // never leave the microphone on behind another screen
                router.push('/settings');
              }}
              accessibilityRole="button"
              accessibilityLabel={t.settings}
              style={({ pressed }) => [styles.headerButton, { borderColor: colors.border }, pressed && styles.pressed]}
            >
              <IconSymbol name="gearshape.fill" size={24} color={colors.text} />
              <Text style={[type.body, styles.headerLabel, { color: colors.text }]}>{t.settings}</Text>
            </Pressable>
          </View>
        )}

        {showMessages && (
          <ScrollView
            ref={scrollRef}
            style={tight ? { height: messageType.lineHeight * 2 + space.m * 2 + space.l * 2 } : styles.flex}
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
            onLayout={(event) => {
              listHeight.current = event.nativeEvent.layout.height;
              followConversation();
            }}
            onContentSizeChange={(_, height) => {
              contentHeight.current = height;
              followConversation();
            }}
          >
            {isEmpty && !(canSpeak && keyboardOpen) && (
              <>
                <Text style={[type.title, styles.emptyTitle, { color: colors.text }]}>
                  {canSpeak ? t.tapPhrase : t.tapListen}
                </Text>
                <View style={styles.phraseGrid}>{phrases}</View>
              </>
            )}

            {visibleMessages.map((message) =>
              message.sender === 'user' ? (
                <Pressable
                  key={message.id}
                  onPress={() => (speakingId === message.id ? stopSpeaking() : speak(message))}
                  disabled={!canSpeak}
                  accessibilityRole="button"
                  accessibilityLabel={`${t.youSaid}: ${message.text}`}
                  accessibilityHint={speakingId === message.id ? t.stopSpeaking : t.sayAgain}
                  style={({ pressed }) => [
                    styles.message,
                    styles.mine,
                    { backgroundColor: colors.speak },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.messageText}>
                    <Text style={[messageType, { color: colors.onSpeak }]}>{message.text}</Text>
                    {speakingId === message.id && (
                      <Text style={[type.body, { color: colors.onSpeak }]}>{t.speaking}</Text>
                    )}
                  </View>
                  {canSpeak && (
                    <IconSymbol
                      name={speakingId === message.id ? 'stop.fill' : 'speaker.wave.2.fill'}
                      size={24}
                      color={colors.onSpeak}
                    />
                  )}
                </Pressable>
              ) : (
                <View
                  key={message.id}
                  onLayout={(event) => {
                    if (message !== lastHeard) return;
                    heardTop.current = event.nativeEvent.layout.y;
                    followConversation();
                  }}
                  accessible
                  accessibilityLabel={`${t.theySaid}: ${message.text}`}
                  style={[styles.message, { backgroundColor: colors.listenSoft, borderColor: colors.listenEdge }]}
                >
                  <Text style={[messageType, styles.messageText, { color: colors.onListenSoft }]}>{message.text}</Text>
                </View>
              )
            )}

            {/* Live caption: words appear here while the other person is speaking. */}
            {isListening && !(tight && lastHeard && !interim) && (
              <View
                accessibilityLiveRegion="polite"
                style={[styles.message, { backgroundColor: colors.listenSoft, borderColor: colors.listenEdge }]}
              >
                <Text style={[messageType, styles.messageText, { color: colors.onListenSoft }]}>
                  {interim || (theirTurn ? t.listening : t.paused)}
                </Text>
              </View>
            )}
          </ScrollView>
        )}

        {notice && (
          <View style={[styles.notice, { backgroundColor: colors.danger }]}>
            <Text accessibilityRole="alert" style={[type.body, { color: colors.onDanger }]}>
              {t[notice]}
            </Text>
            {notice === 'notAllowed' && (
              <Pressable
                onPress={() => Linking.openSettings()}
                accessibilityRole="button"
                style={[styles.noticeButton, { borderColor: colors.onDanger }]}
              >
                <Text style={[type.body, { color: colors.onDanger }]}>{t.openPhoneSettings}</Text>
              </Pressable>
            )}
          </View>
        )}

        <View style={[styles.controls, { paddingBottom: keyboardOpen ? space.s : Math.max(insets.bottom, space.m) }]}>
          {!isEmpty && phrases && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.phraseRow}
              contentContainerStyle={styles.phraseRowContent}
            >
              {phrases}
            </ScrollView>
          )}

          {canSpeak && (
            <TextInput
              ref={inputRef}
              style={[
                inputType,
                styles.input,
                { maxHeight: inputType.lineHeight * 4 + space.m * 2, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text },
              ]}
              value={inputText}
              onChangeText={setInputText}
              placeholder={t.inputPlaceholder}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t.inputLabel}
              multiline
              maxLength={500}
              returnKeyType="send"
              submitBehavior="submit"
              onSubmitEditing={() => inputText.trim() && say(inputText)}
            />
          )}

          <View style={styles.actions}>
            {canListen && (
              <ActionButton kind="listen" active={isListening} onPress={toggleListening} />
            )}
            {canSpeak && (
              <ActionButton
                kind={inputText.trim() || speakingId !== null ? 'speak' : keyboardOpen ? 'close' : 'type'}
                active={speakingId !== null}
                onPress={() => (speakingId !== null ? stopSpeaking() : say(inputText))}
              />
            )}
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  header: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, paddingHorizontal: space.l, paddingVertical: space.s },
  headerButton: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.s,
    minHeight: target.min,
    paddingHorizontal: space.m,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  headerLabel: { flexShrink: 1 },
  // Newest words sit just above the controls, close to the thumb.
  messages: { flexGrow: 1, justifyContent: 'flex-end', padding: space.l, gap: space.m },
  emptyTitle: { paddingBottom: space.s },
  message: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    borderRadius: radius,
    borderWidth: 1.5,
  },
  mine: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: space.m, borderWidth: 0 },
  messageText: { flexShrink: 1 },
  noticeButton: {
    minHeight: target.min,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius,
  },
  notice: { gap: space.s, paddingHorizontal: space.l, paddingVertical: space.m },
  controls: { gap: space.m, paddingTop: space.s },
  phraseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  phraseRow: { flexGrow: 0 },
  phraseRowContent: { paddingHorizontal: space.l, gap: space.s },
  phrase: {
    minHeight: target.min,
    justifyContent: 'center',
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  input: {
    minHeight: target.min,
    marginHorizontal: space.l,
    paddingHorizontal: space.l,
    paddingTop: space.m,
    paddingBottom: space.m,
    borderWidth: 1.5,
    borderRadius: radius,
  },
  actions: { flexDirection: 'row', gap: space.m, paddingHorizontal: space.l },
});
