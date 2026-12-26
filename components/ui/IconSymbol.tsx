// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

// Use string key — SymbolViewProps['name'] is a complex cross-platform union in newer expo-symbols
type IconMapping = Record<string, ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // Core
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  // Tabs
  'bubble.left.and.bubble.right': 'chat-bubble-outline',
  'bubble.left.and.bubble.right.fill': 'chat-bubble',
  'gearshape': 'settings',
  'gearshape.fill': 'settings',
  // Settings screen
  'speaker.wave.2': 'volume-up',
  'mic': 'mic',
  'text.bubble': 'sms',
  'textformat.size': 'format-size',
  'circle.lefthalf.filled': 'brightness-medium',
  'arrow.triangle.2.circlepath': 'flip',
  'info.circle': 'info',
  // Profile / misc
  'person.circle': 'account-circle',
  'person.crop.circle': 'account-circle',
  'person.crop.circle.fill': 'account-circle',
  'bell': 'notifications',
  'lock': 'lock',
  'questionmark.circle': 'help',
  'arrow.right.square': 'logout',
  'message': 'chat-bubble-outline',
  'message.fill': 'chat-bubble',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
