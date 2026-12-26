import { useMode, AppMode } from '@/contexts/ModeContext';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ModeOption {
  mode: AppMode;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: [string, string];
  features: string;
}

const MODES: ModeOption[] = [
  {
    mode: 'mute',
    emoji: '🗣️',
    title: 'Mute Mode',
    subtitle: 'I can hear but cannot speak',
    gradient: ['#667eea', '#764ba2'],
    features: 'Type → App speaks aloud for you',
  },
  {
    mode: 'deaf',
    emoji: '👂',
    title: 'Deaf Mode',
    subtitle: 'I can speak but cannot hear',
    gradient: ['#f093fb', '#f5576c'],
    features: 'Others speak → Text appears on screen',
  },
  {
    mode: 'deaf-mute',
    emoji: '🤝',
    title: 'Deaf-Mute Mode',
    subtitle: 'I need both speech and hearing support',
    gradient: ['#4facfe', '#00f2fe'],
    features: 'Full STT + TTS support',
  },
  {
    mode: 'general',
    emoji: '🌐',
    title: 'General Mode',
    subtitle: 'Travel, language barriers, or all features',
    gradient: ['#43e97b', '#38f9d7'],
    features: 'All features available',
  },
];

export default function ModeSelectScreen() {
  const { setMode } = useMode();

  const handleSelect = (selectedMode: AppMode) => {
    setMode(selectedMode);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>onMute</Text>
        <Text style={styles.headerTitle}>How would you like to communicate?</Text>
        <Text style={styles.headerSubtitle}>Choose your mode to get started</Text>
      </View>

      <View style={styles.modesContainer}>
        {MODES.map((item) => (
          <TouchableOpacity
            key={item.mode}
            style={styles.modeCard}
            onPress={() => handleSelect(item.mode)}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={item.gradient}
              style={styles.cardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardLeft}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <View style={styles.cardText}>
                  <Text style={styles.modeTitle}>{item.title}</Text>
                  <Text style={styles.modeSubtitle}>{item.subtitle}</Text>
                  <Text style={styles.modeFeatures}>{item.features}</Text>
                </View>
              </View>
              <Text style={styles.arrow}>›</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 20,
  },
  appName: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 34,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#888',
  },
  modesContainer: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 14,
    justifyContent: 'center',
  },
  modeCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 36,
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  modeSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  modeFeatures: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontStyle: 'italic',
  },
  arrow: {
    fontSize: 28,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '300',
    marginLeft: 8,
  },
});
