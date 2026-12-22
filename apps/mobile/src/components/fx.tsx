/**
 * Animations des directions Eternal et Arcade (API Animated de React Native : rien à installer,
 * compatible Expo Go). Elles soulignent un événement réel (une série validée, un record, un chiffre qui change),
 * jamais pour décorer une liste à lire.
 */
import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useDirection, useTheme } from '../theme';
import { Segments } from './ui';

const native = Platform.OS !== 'web';

/** Respecte le réglage « réduire les animations » du téléphone. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

/** Vibrations : courte pour une validation, lourde pour un record. Silencieuses si le téléphone ne sait pas faire. */
export const haptic = {
  tap: () => { if (native) Haptics.selectionAsync().catch(() => undefined); },
  set: () => { if (native) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined); },
  record: () => { if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined); },
  alarm: () => { if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined); },
};

// ───────── Braises : des étincelles qui montent du bas de l'en-tête.
const pseudo = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Ember({ i, width, height, color }: { i: number; width: number; height: number; color: string }) {
  const t = useRef(new Animated.Value(0)).current;
  const size = 2 + Math.round(pseudo(i, 1) * 2);
  const x = pseudo(i, 2) * width;
  const drift = (pseudo(i, 3) - 0.5) * 40;
  const duration = 3200 + pseudo(i, 4) * 3600;
  const delay = pseudo(i, 5) * 4000;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(t, { toValue: 1, duration, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: native }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [t, delay, duration]);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, bottom: 0, width: size, height: size, backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 0.95, 0.5, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -height * (0.6 + pseudo(i, 6) * 0.4)] }) },
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, drift] }) },
          { rotate: `${Math.round(pseudo(i, 7) * 90)}deg` },
        ],
      }}
    />
  );
}

export function Embers({ width, height, count = 18, color }: { width: number; height: number; count?: number; color?: string }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  if (reduced || width <= 0) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => <Ember key={i} i={i} width={width} height={height} color={color ?? t.accent} />)}
    </View>
  );
}

// ───────── Pulsation : un halo qui respire derrière un élément important (bouton « démarrer », chrono).
export function Pulse({ children, color, active = true, style }: { children: ReactNode; color?: string; active?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const d = useDirection();
  // Boutons taillés (Arcade, propositions de charte) : un halo rectangulaire trahirait la découpe, et un bouton
  // qui grossit en boucle devient une cible mouvante. Rien ne pulse : la couleur d'action suffit à le désigner.
  const shaped = !!d.shape.tactical || !!d.kit;
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active || reduced) { v.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(v, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [active, reduced, v]);
  if (shaped) return <View style={style}>{children}</View>;
  return (
    <View style={style}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, {
          backgroundColor: color ?? t.accent,
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 0.28] }),
          transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }, { scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
        }]}
      />
      {children}
    </View>
  );
}

// ───────── Compteur : le chiffre défile jusqu'à sa nouvelle valeur.
export function CountUp({ value, decimals = 0, suffix = '', style }: { value: number; decimals?: number; suffix?: string; style?: StyleProp<TextStyle> }) {
  const reduced = useReducedMotion();
  const anim = useRef(new Animated.Value(value)).current;
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced) { setShown(value); return; }
    anim.setValue(from.current);
    const id = anim.addListener(({ value: v }) => setShown(v));
    Animated.timing(anim, { toValue: value, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => { from.current = value; });
    return () => anim.removeListener(id);
  }, [value, reduced, anim]);
  const f = 10 ** decimals;
  return <Text style={style}>{(Math.round(shown * f) / f).toFixed(decimals).replace('.', ',')}{suffix}</Text>;
}

// ───────── Barre de jauge : se remplit depuis la gauche, avec un léger décalage selon son rang.
export function Gauge({ ratio, color, track, height = 8, delay = 0, segments = 20 }: { ratio: number; color: string; track: string; height?: number; delay?: number; segments?: number }) {
  const d = useDirection();
  // Arcade : barre segmentée, un cran par unité, remplie sans transition.
  if (d.shape.tactical) return <Segments total={segments} filled={Math.round(Math.max(0, Math.min(1, ratio)) * segments)} color={color} height={height} />;
  return <SmoothGauge ratio={ratio} color={color} track={track} height={height} delay={delay} />;
}

function SmoothGauge({ ratio, color, track, height, delay }: { ratio: number; color: string; track: string; height: number; delay: number }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? ratio : 0)).current;
  useEffect(() => {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (reduced) { v.setValue(clamped); return; }
    Animated.timing(v, { toValue: clamped, duration: 650, delay, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [ratio, delay, reduced, v]);
  return (
    <View style={{ height, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={{ height, backgroundColor: color, width: '100%', transformOrigin: 'left', transform: [{ scaleX: v }] }} />
    </View>
  );
}

// ───────── Flash plein écran : record battu, séance terminée.
interface FxApi { record: (title: string, detail?: string) => void; done: (title: string, detail?: string) => void }
const FxContext = createContext<FxApi>({ record: () => undefined, done: () => undefined });
export const useFx = () => useContext(FxContext);

export function FxProvider({ children }: { children: ReactNode }) {
  const t = useTheme();
  const d = useDirection();
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  const [msg, setMsg] = useState<{ title: string; detail?: string; kind: 'record' | 'done' } | null>(null);

  const play = useCallback((kind: 'record' | 'done', title: string, detail?: string) => {
    setMsg({ title, detail, kind });
    if (kind === 'record') haptic.record(); else haptic.set();
    v.setValue(0);
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: reduced ? 1 : 180, easing: Easing.out(Easing.back(2)), useNativeDriver: native }),
      Animated.delay(kind === 'record' ? 1100 : 900),
      Animated.timing(v, { toValue: 2, duration: reduced ? 1 : 320, easing: Easing.in(Easing.quad), useNativeDriver: native }),
    ]).start(() => setMsg(null));
  }, [reduced, v]);
  const api = useMemo<FxApi>(() => ({ record: (a, b) => play('record', a, b), done: (a, b) => play('done', a, b) }), [play]);
  const color = msg?.kind === 'record' ? t.success : d.shape.tactical ? t.info : t.accent;

  return (
    <FxContext.Provider value={api}>
      {children}
      {msg && d.shape.tactical && (
        // Arcade : bandeau central (64 px au plus), ancré à 15 % sous le centre, encadré de filets néon.
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }) }]}>
          <Animated.View style={[styles.band, { borderColor: color, transform: [{ scaleX: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0.6, 1, 1] }) }] }]}>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: msg.kind === 'record' ? t.successSoft : t.infoSoft, opacity: 0.92 }]} />
            <View style={[styles.bandTag, { borderColor: color }]}>
              <Text style={[d.type.badge, { color }]}>{msg.kind === 'record' ? 'Record' : 'Validé'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={[d.type.heading, { color: t.text, fontSize: 19, lineHeight: 22 }]}>{msg.title}</Text>
              {msg.detail ? <Text numberOfLines={1} style={[d.type.number, { color, fontSize: 13, lineHeight: 17 }]}>{msg.detail}</Text> : null}
            </View>
          </Animated.View>
        </Animated.View>
      )}
      {msg && !d.shape.tactical && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.flash, { opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }) }]}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.14 }]} />
          <Animated.View style={{ alignItems: 'center', gap: 6, transform: [{ scale: v.interpolate({ inputRange: [0, 1, 2], outputRange: [1.8, 1, 0.92] }) }] }}>
            <View style={[styles.flashTag, { backgroundColor: color }]}>
              <Text style={[d.type.badge, { color: t.bg, fontSize: 14, letterSpacing: 3 }]}>{msg.kind === 'record' ? 'Record' : 'Validé'}</Text>
            </View>
            <Text style={[d.type.heroTitle, { color: t.text, textAlign: 'center' }]}>{msg.title}</Text>
            {msg.detail ? <Text style={[d.type.label, { color, textAlign: 'center' }]}>{msg.detail}</Text> : null}
          </Animated.View>
        </Animated.View>
      )}
    </FxContext.Provider>
  );
}

const styles = StyleSheet.create({
  flash: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  flashTag: { paddingHorizontal: 12, paddingVertical: 4 },
  band: { position: 'absolute', left: 0, right: 0, top: '65%', marginTop: -32, height: 64, borderTopWidth: 1, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, overflow: 'hidden' },
  bandTag: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3 },
});
