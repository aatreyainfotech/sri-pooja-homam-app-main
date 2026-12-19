// Shows a photo of any size or shape in full (nothing cut off).
// autoRatio: the frame takes the photo's own shape, so the photo fills it edge to edge
//            (very tall/very wide photos are limited to minRatio..maxRatio).
// Any space left around the photo is filled with a soft, blurred copy of the same photo.
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';

const ratioCache: Record<string, number> = {};

export default function FitPhoto({ uri, label, style, children, autoRatio, minRatio = 1.2, maxRatio = 3.2, fallbackRatio = 3 }: {
  uri: string; label?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode;
  autoRatio?: boolean; minRatio?: number; maxRatio?: number; fallbackRatio?: number;
}) {
  const [ratio, setRatio] = useState<number>(ratioCache[uri] || fallbackRatio);

  useEffect(() => {
    if (!autoRatio || !uri) return;
    if (ratioCache[uri]) { setRatio(ratioCache[uri]); return; }
    let alive = true;
    Image.getSize(uri, (w, h) => {
      if (!alive || !w || !h) return;
      ratioCache[uri] = w / h;
      setRatio(w / h);
    }, () => {});
    return () => { alive = false; };
  }, [uri, autoRatio]);

  const frame = autoRatio ? { width: '100%' as const, aspectRatio: Math.min(maxRatio, Math.max(minRatio, ratio)) } : null;

  return (
    <View style={[s.wrap, frame, style]}>
      <Image source={{ uri }} style={[StyleSheet.absoluteFill, s.bg]} resizeMode="cover" blurRadius={18} />
      <View style={[StyleSheet.absoluteFill, s.dim]} />
      <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityLabel={label} />
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: '#2B1414' },
  bg: { transform: [{ scale: 1.15 }], opacity: 0.85 },
  dim: { backgroundColor: 'rgba(43,20,20,0.25)' },
});
