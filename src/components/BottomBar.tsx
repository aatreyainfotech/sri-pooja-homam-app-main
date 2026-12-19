// App-style bottom bar (maroon + gold), shared by the Android/iOS app and the phone website.
// The active button rises into a gold bubble with a spring; the others stay as ivory icons.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export type BarItem = { key: string; label: string; icon: string; iconOn: string; badge?: boolean };

const GOLD = '#D4A64A';
const GOLD_LIGHT = '#F3D38B';
const IVORY = 'rgba(255,249,239,0.72)';
const DEEP = '#3A0E0E';
const MAROON = '#5B1717';

function BarButton({ item, active, onPress }: { item: BarItem; active: boolean; onPress: () => void }) {
  // starts at 0 so the active button springs up into place when the bar appears
  const v = useRef(new Animated.Value(0)).current;
  const tap = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(v, { toValue: active ? 1 : 0, friction: 6, tension: 120, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [active, v]);

  const press = () => {
    Animated.sequence([
      Animated.timing(tap, { toValue: 0.86, duration: 90, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      Animated.spring(tap, { toValue: 1, friction: 4, tension: 160, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
    onPress();
  };

  const lift = v.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });
  const bubbleScale = v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  return (
    <Pressable onPress={press} style={s.btn} accessibilityRole="button" accessibilityLabel={item.label}
      accessibilityState={{ selected: active }} testID={`bottombar-${item.key}`}>
      <Animated.View style={{ transform: [{ translateY: lift }, { scale: tap }], alignItems: 'center' }}>
        <View style={s.iconBox}>
          <Animated.View style={[s.bubble, { opacity: v, transform: [{ scale: bubbleScale }] }]}>
            <LinearGradient colors={[GOLD_LIGHT, GOLD, '#B88A35']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Ionicons name={(active ? item.iconOn : item.icon) as any} size={active ? 23 : 22} color={active ? MAROON : IVORY} />
          {item.badge && <View style={[s.dot, active && { borderColor: GOLD }]} />}
        </View>
      </Animated.View>
      <Text numberOfLines={1} style={[s.label, active && s.labelOn]}>{item.label}</Text>
    </Pressable>
  );
}

export default function BottomBar({ items, activeKey, onSelect, bottomInset = 0 }: {
  items: BarItem[]; activeKey: string | null; onSelect: (key: string) => void; bottomInset?: number;
}) {
  // Web: draw the bar only after the page has loaded in the browser (the pre-rendered
  // page does not know the address yet, so its highlight would be wrong).
  const [ready, setReady] = useState(Platform.OS !== 'web');
  useEffect(() => { setReady(true); }, []);
  if (!ready) return <View style={[s.placeholder, { paddingBottom: bottomInset }]} />;

  return (
    <View style={[s.outer, { paddingBottom: bottomInset }]}>
      <View style={[StyleSheet.absoluteFill, s.bgClip]}>
        <LinearGradient colors={[MAROON, DEEP]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      </View>
      <View style={s.goldLine} />
      <View style={s.row}>
        {items.map((it) => (
          <BarButton key={it.key} item={it} active={it.key === activeKey} onPress={() => onSelect(it.key)} />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  outer: {
    borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'visible',
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 -6px 24px rgba(43,20,20,0.35)' } as any
      : { elevation: 24, shadowColor: '#2B1414', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.3, shadowRadius: 16 }),
  },
  placeholder: { height: 66, backgroundColor: DEEP, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  bgClip: { borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' },
  goldLine: { position: 'absolute', top: 0, left: 22, right: 22, height: 1.5, backgroundColor: 'rgba(212,166,74,0.55)' },
  row: { flexDirection: 'row', height: 66, alignItems: 'flex-end', paddingHorizontal: 6 },
  btn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 8, height: '100%', ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}) },
  iconBox: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  bubble: {
    position: 'absolute', top: 0, left: 0, width: 46, height: 46, borderRadius: 23, overflow: 'hidden',
    borderWidth: 3, borderColor: DEEP,
  },
  label: { marginTop: -6, fontSize: 10.5, fontWeight: '600', color: IVORY, letterSpacing: 0.2 },
  labelOn: { color: GOLD_LIGHT, fontWeight: '800' },
  dot: { position: 'absolute', top: 9, right: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF4D4D', borderWidth: 1.5, borderColor: DEEP },
});
