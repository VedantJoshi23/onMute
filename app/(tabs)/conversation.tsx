import { PartnerPanel } from '@/components/PartnerPanel';
import { getLanguage } from '@/constants/languages';
import { useMode } from '@/contexts/ModeContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSpeechToText } from '@/hooks/useSpeechToText';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'other';
  timestamp: Date;
}

export default function ConversationScreen() {
  const { mode, isTTSEnabled, isSTTEnabled } = useMode();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];
  const { language, faceToFace, updateSettings } = useSettings();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [showPresets, setShowPresets] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const nextId = useRef(0);
  const speechId = useRef(0);

  const addMessage = useCallback((text: string, sender: Message['sender']) => {
    const id = `${nextId.current++}`;
    setMessages(prev => [...prev, { id, text, sender, timestamp: new Date() }]);
  }, []);

  const onHeard = useCallback((text: string) => addMessage(text, 'other'), [addMessage]);
  const stt = useSpeechToText(language, onHeard);
  const { isListening, interim, pause: pauseListening, resume: resumeListening } = stt;

  // If no mode selected, send back to mode select
  useEffect(() => {
    if (!mode) {
      router.replace('/mode-select');
    }
  }, [mode]);

  // Mic pulse animation when listening
  useEffect(() => {
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => {
        pulse.stop();
        pulseAnim.setValue(1);
      };
    }
  }, [isListening, pulseAnim]);

  const speakText = useCallback(async (text: string) => {
    // Only the newest speech request may change state when it finishes.
    const id = ++speechId.current;
    const finish = () => {
      if (speechId.current !== id) return;
      setIsSpeaking(false);
      resumeListening();
    };

    setIsSpeaking(true);
    pauseListening();
    try {
      await Speech.stop();
      const voices = await Speech.getAvailableVoicesAsync();
      if (speechId.current !== id) return;
      const prefix = language.split('-')[0];
      const hasVoice = voices.some(v => v.language.toLowerCase().startsWith(prefix));
      setVoiceNotice(
        hasVoice ? null : `This phone has no ${getLanguage(language).label} voice. Add one in your phone's speech settings.`
      );
      if (!hasVoice) {
        finish();
        return;
      }
      Speech.speak(text, {
        language,
        rate: 0.9,
        onDone: finish,
        onError: finish,
        onStopped: finish,
      });
    } catch {
      finish();
    }
  }, [language, pauseListening, resumeListening]);

  const stopSpeaking = useCallback(async () => {
    speechId.current++;
    await Speech.stop();
    setIsSpeaking(false);
    resumeListening();
  }, [resumeListening]);

  // Don't keep talking after leaving the screen.
  useEffect(() => () => { Speech.stop(); }, []);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    addMessage(trimmed, 'user');
    setInputText('');
    setShowPresets(false);

    // Auto-speak if TTS is enabled for this mode
    if (isTTSEnabled) {
      await speakText(trimmed);
    }
  }, [addMessage, isTTSEnabled, speakText]);

  const handleMicPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isListening) stt.stop();
    else stt.start();
  }, [isListening, stt]);

  const notice = stt.error ?? voiceNotice;
  const lastFrom = (sender: Message['sender']) => messages.findLast(m => m.sender === sender)?.text;

  const getModeLabel = () => {
    switch (mode) {
      case 'mute': return '🗣️ Mute Mode';
      case 'deaf': return '👂 Deaf Mode';
      case 'deaf-mute': return '🤝 Deaf-Mute Mode';
      case 'general': return '🌐 General Mode';
      default: return '';
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {faceToFace && (
          <PartnerPanel
            message={lastFrom('user')}
            heard={interim || lastFrom('other')}
            isListening={isListening}
          />
        )}

        <View style={styles.flex}>
          {/* Mode Banner */}
          <View style={[styles.modeBanner, { backgroundColor: colors.tint + '20', borderColor: colors.tint + '40' }]}>
            <Text style={[styles.modeBannerText, { color: colors.tint }]}>{getModeLabel()}</Text>
            <TouchableOpacity
              style={styles.bannerBtn}
              onPress={() => updateSettings({ faceToFace: !faceToFace })}
              accessibilityRole="switch"
              accessibilityLabel="Face to face view"
              accessibilityHint="Shows your messages upside down for the person opposite"
              accessibilityState={{ checked: faceToFace }}
            >
              <Text style={[styles.changeMode, { color: colors.tint }]}>{faceToFace ? 'Single view' : 'Face to face'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bannerBtn}
              onPress={() => router.push('/mode-select')}
              accessibilityRole="button"
              accessibilityLabel="Change mode"
            >
              <Text style={[styles.changeMode, { color: colors.tint }]}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Message List */}
          <ScrollView
            ref={scrollRef}
            style={styles.messageList}
            contentContainerStyle={styles.messageContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>
                  {mode === 'mute' ? '🗣️' : mode === 'deaf' ? '👂' : mode === 'deaf-mute' ? '🤝' : '💬'}
                </Text>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Ready to communicate</Text>
                <Text style={[styles.emptySubtitle, { color: colors.tabIconDefault }]}>
                  {isTTSEnabled
                    ? 'Type your message and the app will speak it aloud.'
                    : 'Type your message below.'}
                  {isSTTEnabled && ' Tap the microphone to see what others say.'}
                </Text>
              </View>
            )}

            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  msg.sender === 'user' ? styles.userRow : styles.otherRow,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    msg.sender === 'user'
                      ? [styles.userBubble, { backgroundColor: colors.primary }]
                      : [styles.otherBubble, { backgroundColor: colors.surface }],
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: msg.sender === 'user' ? colors.onPrimary : colors.text },
                    ]}
                  >
                    {msg.text}
                  </Text>
                  <View style={styles.bubbleMeta}>
                    <Text
                      style={[
                        styles.bubbleTime,
                        { color: msg.sender === 'user' ? colors.onPrimary : colors.text },
                      ]}
                    >
                      {formatTime(msg.timestamp)}
                    </Text>
                    {/* Speak button on every message */}
                    <TouchableOpacity
                      onPress={() => speakText(msg.text)}
                      style={styles.speakBtn}
                      hitSlop={14}
                      accessibilityRole="button"
                      accessibilityLabel={`Speak: ${msg.text}`}
                    >
                      <Text style={styles.speakBtnText}>🔊</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}

            {/* Live caption: words appear here while the other person is speaking */}
            {isListening && (
              <View style={[styles.messageRow, styles.otherRow]}>
                <View style={[styles.bubble, styles.otherBubble, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.bubbleText, { color: colors.text }]}>{interim || 'Listening…'}</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {notice && (
            <Text accessibilityRole="alert" style={[styles.notice, { backgroundColor: colors.danger }]}>
              {notice}
            </Text>
          )}

          {/* Quick Reply Presets Tray */}
          {showPresets && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={[styles.presetsTray, { borderTopColor: colors.tabIconDefault + '40' }]}
              contentContainerStyle={styles.presetsContent}
            >
              {getLanguage(language).quickReplies.map((reply, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.presetChip, { backgroundColor: colors.tint + '18', borderColor: colors.tint + '50' }]}
                  onPress={() => sendMessage(reply)}
                  accessibilityRole="button"
                >
                  <Text style={[styles.presetText, { color: colors.tint }]}>{reply}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          {/* Input Bar */}
          <View style={[styles.inputBar, { backgroundColor: colors.background, borderTopColor: colors.tabIconDefault + '30' }]}>
            {/* Presets toggle */}
            <TouchableOpacity
              style={[styles.iconBtn, showPresets && { backgroundColor: colors.tint + '20' }]}
              onPress={() => setShowPresets(p => !p)}
              accessibilityRole="button"
              accessibilityLabel="Quick replies"
              accessibilityState={{ expanded: showPresets }}
            >
              <Text style={styles.iconBtnText}>⚡</Text>
            </TouchableOpacity>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#f5f5f5',
                  borderColor: colors.tabIconDefault + '50',
                  color: colors.text,
                },
              ]}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type your message..."
              accessibilityLabel="Your message"
              placeholderTextColor={colors.tabIconDefault}
              multiline
              maxLength={500}
              returnKeyType="send"
              blurOnSubmit={false}
              onSubmitEditing={() => sendMessage(inputText)}
            />

            {/* Stop speaking button — visible when TTS is active */}
            {isSpeaking && (
              <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.danger }]} onPress={stopSpeaking} accessibilityRole="button" accessibilityLabel="Stop speaking">
                <Text style={styles.iconBtnText}>⏹</Text>
              </TouchableOpacity>
            )}

            {/* Mic button — visible when STT is relevant */}
            {isSTTEnabled && !isSpeaking && (
              <Animated.View style={{ transform: [{ scale: isListening ? pulseAnim : 1 }] }}>
                <TouchableOpacity
                  style={[styles.iconBtn, isListening && { backgroundColor: colors.danger }]}
                  onPress={handleMicPress}
                  accessibilityRole="button"
                  accessibilityLabel={isListening ? 'Stop listening' : 'Start listening'}
                >
                  <Text style={styles.iconBtnText}>{isListening ? '⏹' : '🎙️'}</Text>
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* Send button */}
            <TouchableOpacity
              style={[
                styles.sendBtn,
                { backgroundColor: inputText.trim() ? colors.primary : colors.tabIconDefault },
                !inputText.trim() && { opacity: 0.5 },
              ]}
              onPress={() => sendMessage(inputText)}
              disabled={!inputText.trim()}
              accessibilityRole="button"
              accessibilityLabel={isTTSEnabled ? 'Send and speak' : 'Send'}
              accessibilityState={{ disabled: !inputText.trim() }}
            >
              <Text style={styles.sendBtnText}>{isTTSEnabled ? '🔊' : '▶'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  modeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  modeBannerText: { fontSize: 13, fontWeight: '500', flex: 1 },
  bannerBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  changeMode: { fontSize: 14, fontWeight: '600' },
  notice: { color: '#fff', fontSize: 15, paddingHorizontal: 16, paddingVertical: 10 },
  messageList: { flex: 1 },
  messageContent: { padding: 16, flexGrow: 1 },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  messageRow: { marginVertical: 4 },
  userRow: { alignItems: 'flex-end' },
  otherRow: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: { borderBottomRightRadius: 4 },
  otherBubble: { borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 17, lineHeight: 23 },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  bubbleTime: { fontSize: 13 },
  speakBtn: { padding: 2 },
  speakBtnText: { fontSize: 14 },
  presetsTray: {
    flexGrow: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  presetsContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 14,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
  },
  presetText: { fontSize: 15, fontWeight: '500' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  iconBtnText: { fontSize: 20 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 110,
    minHeight: 48,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: { fontSize: 20 },
});
