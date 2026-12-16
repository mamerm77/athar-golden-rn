import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../store/AppContext';

// Blueprint (athar-golden-redesign-blueprint.md §2): sand = daily life,
// cream = scripture only, emerald = orientation, gold = significance.
// Mihrab arch only for prayer hero / Qibla / daily-ayah band. No emoji chrome.

export const Screen = ({ title, sub, children, onScroll, scrollEventThrottle }: {
  title: string; sub?: string; children: React.ReactNode;
  // Optional, backwards-compatible: screens that paginate on scroll (Reader
  // continuous mode) pass these; every other screen is unchanged.
  onScroll?: (e: any) => void; scrollEventThrottle?: number;
}) => {
  const { theme, go, route } = useApp();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
      onScroll={onScroll} scrollEventThrottle={scrollEventThrottle}>
      {route.name !== 'Home' && (
        <TouchableOpacity onPress={() => go('Home')} accessibilityRole="button" accessibilityLabel="Back to Home">
          <Text style={{ color: theme.primary, fontWeight: '700', marginBottom: 8, minHeight: 44 }}>‹ Home</Text>
        </TouchableOpacity>
      )}
      <Text style={{ fontSize: 28, fontWeight: '800', color: theme.deep }}>{title}</Text>
      {!!sub && <Text style={{ color: theme.muted, marginVertical: 6, lineHeight: 20 }}>{sub}</Text>}
      {children}
    </ScrollView>
  );
};
export const Card = ({ children, style }: any) => {
  const { theme } = useApp();
  return (
    <View style={[{ backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, borderRadius: 20, padding: 18, marginVertical: 8 }, style]}>
      {children}
    </View>
  );
};
/** Scripture surface: cream ground + gold frame (half strength). Cream lives here only. */
export const ScriptureCard = ({ children, style }: any) => {
  const { theme } = useApp();
  return (
    <View style={[{ backgroundColor: theme.mushafBg, borderColor: theme.gold, borderWidth: 1, borderRadius: 20, padding: 4, marginVertical: 8 }, style]}>
      <View style={{ borderColor: theme.gold, borderWidth: 2, borderRadius: 16, padding: 16 }}>{children}</View>
    </View>
  );
};
/** Mihrab-arch prayer hero: deep emerald, arch-topped. Prayer/Qibla only. */
export const ArchHero = ({ children }: any) => {
  const { theme } = useApp();
  return (
    <View
      style={{
        backgroundColor: theme.deep, borderTopLeftRadius: 120, borderTopRightRadius: 120,
        borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
        paddingTop: 44, paddingHorizontal: 24, paddingBottom: 20, marginVertical: 8, alignItems: 'center',
      }}>
      {children}
    </View>
  );
};
export const H = ({ children }: any) => {
  const { theme } = useApp();
  return <Text style={{ fontSize: 18, fontWeight: '800', color: theme.deep, marginTop: 14, marginBottom: 6 }}>{children}</Text>;
};
export const P = ({ children, style }: any) => {
  const { theme } = useApp();
  return <Text style={[{ color: theme.text, lineHeight: 22, fontSize: 16 }, style]}>{children}</Text>;
};
export const Muted = ({ children }: any) => {
  const { theme } = useApp();
  return <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 4, lineHeight: 17 }}>{children}</Text>;
};
/**
 * Vowelled Arabic in bundled Noto Naskh Arabic (SIL OFL 1.1; ATH-01 lesson:
 * Amiri-first renders cascading/detached marks, Noto Naskh seats them upright).
 * Font loaded in App.tsx; falls back to system Arabic until loaded.
 * Never letter-space or split per-letter — shaping must stay intact.
 */
export const Ar = ({ children, size = 26, lh = 2.1, style }: any) => {
  const { theme } = useApp();
  return (
    <Text style={[{ color: theme.text, fontFamily: 'NotoNaskhArabic_400Regular', fontSize: size, lineHeight: size * lh, textAlign: 'right', writingDirection: 'rtl' }, style]}>
      {children}
    </Text>
  );
};
export const Btn = ({ label, onPress, ghost }: any) => {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        backgroundColor: ghost ? 'transparent' : theme.primary, borderColor: theme.primary, borderWidth: 1,
        borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, margin: 4, alignItems: 'center', minHeight: 48,
        justifyContent: 'center',
      }}>
      <Text style={{ color: ghost ? theme.primary : theme.onPrimary, fontWeight: '700' }}>{label}</Text>
    </TouchableOpacity>
  );
};
export const Row = ({ children }: any) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>{children}</View>
);
/** Hub tile: gold-ringed medallion with the label initial — no emoji icons. */
export const Tile = ({ label, route, params }: any) => {
  const { theme, go } = useApp();
  return (
    <TouchableOpacity
      onPress={() => go(route, params)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        width: '31%', backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1,
        borderRadius: 18, padding: 12, margin: '1%', alignItems: 'center', minHeight: 96, justifyContent: 'center',
      }}>
      <View
        style={{
          width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: theme.gold,
          alignItems: 'center', justifyContent: 'center',
        }}>
        <Text style={{ color: theme.deep, fontWeight: '800', fontSize: 16 }}>{String(label).charAt(0)}</Text>
      </View>
      <Text style={{ color: theme.text, fontSize: 12.5, textAlign: 'center', marginTop: 8, fontWeight: '600' }}>{label}</Text>
    </TouchableOpacity>
  );
};
export const Badge = ({ label }: any) => {
  const { theme } = useApp();
  return (
    <View style={{ backgroundColor: theme.accent, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <Text style={{ fontSize: 10, fontWeight: '800', color: '#1E2A24' }}>{label}</Text>
    </View>
  );
};
export const styles = StyleSheet.create({});
