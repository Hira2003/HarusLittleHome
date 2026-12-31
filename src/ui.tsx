import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Topic } from './levels';
import type { ItemId } from './game';

export const colors = {
  ink: '#4d345d', plum: '#7950a9', muted: '#836d8e', purple: '#8654c3',
  paper: '#fffaf1', lilac: '#f2e6fc', line: '#ead9ec', mint: '#33745d',
};
export const icons = {
  home: require('../assets/home.png'), levels: require('../assets/levels.png'),
  shop: require('../assets/shop.png'), computer: require('../assets/computer.png'),
  ai: require('../assets/ai.png'), bulb: require('../assets/bulb.png'),
  coin: require('../assets/coin.png'), cup: require('../assets/cup.png'),
  gear: require('../assets/gear.png'), haru: require('../assets/haru.png'),
};
export const furniture: Record<ItemId, number> = {
  table: require('../assets/table.png'), fridge: require('../assets/fridge.png'),
  chair: require('../assets/chair.png'), shelf: require('../assets/shelf.png'),
  bed: require('../assets/bed.png'), basket: require('../assets/basket.png'),
  teddy: require('../assets/teddy.png'), clock: require('../assets/clock.png'),
  plant: require('../assets/plant.png'),
};
export const topicArt: Record<Topic, keyof typeof icons> = {
  'Computer science': 'computer', 'Artificial intelligence': 'ai', Electronics: 'bulb',
};
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center' };
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' };
export const shadow: ViewStyle = { boxShadow: '0px 3px 0px rgba(99,55,111,0.12)' };

type CopyProps = {
  children: React.ReactNode;
  size?: number;
  color?: string;
  title?: boolean;
  style?: StyleProp<TextStyle>;
};
export function T({ children, size = 15, color = colors.ink, title, style }: CopyProps) {
  return <Text maxFontSizeMultiplier={1.25}
    style={[{ color, fontSize: size, fontFamily: title ? 'Baloo' : 'Nunito',
      lineHeight: Math.ceil(size * (title ? 1.18 : 1.36)), includeFontPadding: false }, style]}>
    {children}
  </Text>;
}

export function Icon({ name, size = 36 }: { name: keyof typeof icons; size?: number }) {
  return <Image source={icons[name]} style={{ width: size, height: size }} resizeMode="contain" fadeDuration={0} />;
}

type MarkName = 'close' | 'back' | 'next' | 'tick' | 'play' | 'lock' | 'star' | 'heart' | 'refresh';
export function Mark({ name, size = 20, color = colors.plum }: { name: MarkName; size?: number; color?: string }) {
  const paths = {
    close: 'M6 6L18 18M18 6L6 18', back: 'M14.5 5L7.5 12L14.5 19',
    next: 'M9 5L16 12L9 19', tick: 'M4 12L9.5 17.5L20 6',
    play: 'M6 4Q6 1.7 8.5 3L21 10.2Q23.2 12 21 13.8L8.5 21Q6 22.3 6 20Z',
    star: 'M12 0Q13.4 10.5 23.5 12Q13.3 13.4 12 24Q10.6 13.4 0.5 12Q10.6 10.6 12 0',
    heart: 'M12 21C-5 11 4 -2 12 6C20 -2 29 11 12 21Z',
    refresh: 'M20 11A8 8 0 1 0 18 17 M20 4L20 11L13 11',
    lock: 'M7 10V8A5 5 0 0 1 17 8V10',
  };
  const filled = ['play', 'heart', 'star'].includes(name);
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    {name === 'lock' && <Rect x={4} y={10} width={16} height={12} rx={4} fill={color} />}
    <Path d={paths[name]} fill={filled ? color : 'none'} stroke={filled ? 'none' : color}
      strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

export function Tap({ onPress, children, style, label, disabled, selected }: {
  onPress: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle>;
  label?: string; disabled?: boolean; selected?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label}
    accessibilityState={{ disabled: !!disabled, selected }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [style, pressed && { opacity: 0.87, transform: [{ scale: 0.97 }] }]}>
    {children}
  </Pressable>;
}

export function CircleButton({ label, onPress, name }: {
  label: string; onPress: () => void; name: 'back' | 'close' | 'gear';
}) {
  return <Tap label={label} onPress={onPress} style={[s.circle, shadow, center]}>
    {name === 'gear' ? <Icon name="gear" size={32} /> : <Mark name={name} size={23} />}
  </Tap>;
}

export function Money({ amount, gain, pill, small }: {
  amount: number; gain?: boolean; pill?: boolean; small?: boolean;
}) {
  return <View accessibilityLabel={amount + ' coins'} accessible style={[row, { gap: 3 }, pill && [shadow, s.pill]]}>
    <Icon name="coin" size={pill ? 31 : small ? 20 : 24} />
    <T title size={pill ? 21 : small ? 16 : 18} color="#8a552d">{gain ? '+' : ''}{amount}</T>
  </View>;
}

export function Button({ label, onPress, mark, secondary, compact }: {
  label: string; onPress: () => void; mark?: MarkName; secondary?: boolean; compact?: boolean;
}) {
  const fg = secondary ? colors.plum : '#fff';
  return <Tap label={label} onPress={onPress} style={[s.base, secondary && { backgroundColor: '#d9bde9' }]}>
    <LinearGradient colors={secondary ? ['#fcf5ff', '#f2e5ff'] : ['#b780eb', '#9255d1']}
      style={[row, center, s.btn, { minHeight: compact ? 45 : 54, borderColor: secondary ? '#e5ccf0' : '#8850be' }]}>
      {mark && <Mark name={mark} color={fg} size={20} />}
      <T title color={fg} size={compact ? 19 : 22} style={{ textAlign: 'center', flexShrink: 1 }}>{label}</T>
      {!secondary && <>
        <View style={{ position: 'absolute', left: 18, top: 9 }}><Mark name="star" size={12} color="#e9cbff" /></View>
        <View style={{ position: 'absolute', right: 20, bottom: 10 }}><Mark name="star" size={15} color="#ead2ff" /></View>
      </>}
    </LinearGradient>
  </Tap>;
}

export function Meter({ value, max }: { value: number; max: number }) {
  return <View style={[row, { gap: 5 }]}>
    {Array.from({ length: max }, (_, i) => <View key={i} style={{
      backgroundColor: i < value ? '#9a65d3' : '#e4d5ec', height: 9, borderRadius: 10, flex: 1,
    }} />)}
  </View>;
}

const s = StyleSheet.create({
  base: { backgroundColor: '#704197', paddingBottom: 4, alignSelf: 'stretch', borderRadius: 22 },
  btn: { paddingHorizontal: 26, paddingVertical: 6, gap: 9, borderRadius: 21, borderWidth: 1.5 },
  circle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fffcf6', borderColor: '#efdeea', borderWidth: 1.4 },
  pill: { paddingLeft: 6, paddingRight: 13, minWidth: 72, justifyContent: 'center',
    backgroundColor: '#fffaf0', borderWidth: 1.4, borderColor: '#f2d9c5', borderRadius: 24, height: 42 },
});
