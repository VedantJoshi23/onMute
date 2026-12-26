import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { type } from '@/constants/theme';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { useStrings, useTheme } from '@/hooks/useTheme';

function Screens() {
  const { colors, isDark } = useTheme();
  const t = useStrings();
  const base = isDark ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          background: colors.background,
          card: colors.background,
          text: colors.text,
          primary: colors.text,
          border: colors.border,
        },
      }}
    >
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="talk" />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            title: t.settings,
            headerBackTitle: t.talk,
            headerTitleStyle: { fontSize: type.heading.fontSize, fontWeight: '700' },
          }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <Screens />
    </SettingsProvider>
  );
}
