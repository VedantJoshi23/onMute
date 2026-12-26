import { useMode } from '@/contexts/ModeContext';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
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
  spoken?: boolean;
}

// Quick reply presets — Phase 2 will make these editable
const QUICK_REPLIES = [
  "I can't speak, please read this.",
  "Please slow down.",
  "Can you write that?",
  "Yes",
  "No",
  "Thank you",
  "One moment please",
  "I understand",
];

export default function ConversationScreen() {
  const { mode, isTTSEnabled, isSTTEnabled } = useMode();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const [pulseAnim] = useState(() => new Animated.Value(1));

  // If no mode selected, send back to mode select
  useEffect(() => {
    if (!mode) {
      router.replace('/mode-select');
    }
  }, [mode]);

  // Mic pulse animation when listening
  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening, pulseAnim]);

  const speakText = useCallback(async (text: string) => {
    try {
      await Speech.stop();
      setIsSpeaking(true);
      Speech.speak(text, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
      });
    } catch {
      setIsSpeaking(false);
    }
  }, []);

  const stopSpeaking = useCallback(async () => {
    await Speech.stop();
    setIsSpeaking(false);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const msg: Message = {
      id: `${Date.now()}`,
      text: trimmed,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, msg]);
    setInputText('');
    setShowPresets(false);

    // Auto-speak if TTS is enabled for this mode
    if (isTTSEnabled) {
      await speakText(trimmed);
    }

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [isTTSEnabled, speakText]);

  // STT: capture final transcript and append as an "other" message
  useSpeechRecognitionEvent('result', (event) => {
    if (event.isFinal && event.results[0]?.transcript) {
      const transcript = event.results[0].transcript;
      setMessages(prev => [
        ...prev,
        {
          id: `${Date.now()}`,
          text: transcript,
          sender: 'other',
          timestamp: new Date(),
        },
      ]);
      setIsListening(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  });

  useSpeechRecognitionEvent('error', () => setIsListening(false));
  useSpeechRecognitionEvent('end', () => setIsListening(false));

  const handleMicPress = useCallback(async () => {
    if (isListening) {
      ExpoSpeechRecognitionModule.stop();
      setIsListening(false);
      return;
    }

    const available = await ExpoSpeechRecognitionModule.isRecognitionAvailable();
    if (!available) {
      Alert.alert('Not available', 'Speech recognition is not available on this device.');
      return;
    }

    const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied', 'Microphone access is required for speech recognition.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsListening(true);
    ExpoSpeechRecognitionModule.start({
      lang: 'en-US',
      interimResults: false,
      maxAlternatives: 1,
      requiresOnDeviceRecognition: false, // true = fully offline but less accurate
    });
  }, [isListening]);

  const getModeLabel = () => {
    switch (mode) {
      case 'mute': return '🗣️ Mute Mode — App speaks your text aloud';
      case 'deaf': return '👂 Deaf Mode — Use mic to capture speech';
      case 'deaf-mute': return '🤝 Deaf-Mute Mode — Full STT + TTS';
      case 'general': return '🌐 General Mode';
      default: return '';
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Mode Banner */}
      <View style={[styles.modeBanner, { backgroundColor: colors.tint + '20', borderColor: colors.tint + '40' }]}>
        <Text style={[styles.modeBannerText, { color: colors.tint }]}>{getModeLabel()}</Text>
        <TouchableOpacity onPress={() => router.push('/mode-select')}>
          <Text style={[styles.changeMode, { color: colors.tint }]}>Change</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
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
                  ? 'Type your message and the app will speak it aloud'
                  : 'Type your message below'}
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
                    ? [styles.userBubble, { backgroundColor: colors.tint }]
                    : [styles.otherBubble, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }],
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    { color: msg.sender === 'user' ? '#fff' : colors.text },
                  ]}
                >
                  {msg.text}
                </Text>
                <View style={styles.bubbleMeta}>
                  <Text
                    style={[
                      styles.bubbleTime,
                      { color: msg.sender === 'user' ? 'rgba(255,255,255,0.65)' : colors.tabIconDefault },
                    ]}
                  >
                    {formatTime(msg.timestamp)}
                  </Text>
                  {/* Speak button on every message */}
                  <TouchableOpacity
                    onPress={() => speakText(msg.text)}
                    style={styles.speakBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.speakBtnText}>🔊</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Quick Reply Presets Tray */}
        {showPresets && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[styles.presetsTray, { borderTopColor: colors.tabIconDefault + '40' }]}
            contentContainerStyle={styles.presetsContent}
          >
            {QUICK_REPLIES.map((reply, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.presetChip, { backgroundColor: colors.tint + '18', borderColor: colors.tint + '50' }]}
                onPress={() => sendMessage(reply)}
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
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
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
            placeholderTextColor={colors.tabIconDefault}
            multiline
            maxLength={500}
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={() => sendMessage(inputText)}
          />

          {/* Stop speaking button — visible when TTS is active */}
          {isSpeaking && (
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#ff4444' }]} onPress={stopSpeaking}>
              <Text style={styles.iconBtnText}>⏹</Text>
            </TouchableOpacity>
          )}

          {/* Mic button — visible when STT is relevant */}
          {isSTTEnabled && !isSpeaking && (
            <Animated.View style={{ transform: [{ scale: isListening ? pulseAnim : 1 }] }}>
              <TouchableOpacity
                style={[styles.iconBtn, isListening && { backgroundColor: '#ff4444' }]}
                onPress={handleMicPress}
              >
                <Text style={styles.iconBtnText}>{isListening ? '⏹' : '🎙️'}</Text>
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Send button */}
          <TouchableOpacity
            style={[
              styles.sendBtn,
              { backgroundColor: inputText.trim() ? colors.tint : colors.tabIconDefault },
              !inputText.trim() && { opacity: 0.5 },
            ]}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim()}
          >
            <Text style={styles.sendBtnText}>{isTTSEnabled ? '🔊' : '▶'}</Text>
          </TouchableOpacity>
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
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  modeBannerText: { fontSize: 13, fontWeight: '500', flex: 1 },
  changeMode: { fontSize: 13, fontWeight: '600', marginLeft: 8 },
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
  bubbleTime: { fontSize: 11 },
  speakBtn: { padding: 2 },
  speakBtnText: { fontSize: 14 },
  presetsTray: {
    maxHeight: 52,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  presetsContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  presetText: { fontSize: 13, fontWeight: '500' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
    minHeight: 42,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: { fontSize: 20 },
});
