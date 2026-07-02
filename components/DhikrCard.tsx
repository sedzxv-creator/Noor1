import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { DhikrEntry } from "@/types/app";

interface Props {
  entry: DhikrEntry;
}

export function DhikrCard({ entry }: Props) {
  const colors = useColors();
  const { language, favorites, toggleFavorite, counters, incrementCounter, resetCounter, t } = useApp();
  const count = counters[entry.id] ?? 0;
  const done = count >= entry.repeat;
  const isFavorite = favorites.includes(entry.id);
  const translation = entry.translations?.[language];

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <Pressable accessibilityRole="button" onPress={() => toggleFavorite(entry.id)} style={styles.iconButton}>
          <Feather name="heart" size={19} color={isFavorite ? "#DB2777" : colors.mutedForeground} />
        </Pressable>
        <Text style={[styles.source, { color: colors.mutedForeground }]}>{entry.source}</Text>
      </View>
      <Text style={[styles.arabic, { color: colors.navy }]}>{entry.arabic}</Text>
      {translation ? <Text style={[styles.translation, { color: colors.foreground }]}>{translation}</Text> : null}
      <View style={styles.footer}>
        <Pressable onPress={() => resetCounter(entry.id)} style={[styles.smallButton, { borderColor: colors.border }]}>
          <Feather name="rotate-ccw" size={16} color={colors.mutedForeground} />
          <Text style={[styles.smallText, { color: colors.mutedForeground }]}>{t("reset")}</Text>
        </Pressable>
        <Pressable onPress={() => incrementCounter(entry)} style={[styles.countButton, { backgroundColor: done ? colors.success : colors.primary }]}>
          <Text style={styles.countText}>{done ? t("completed") : `${count} / ${entry.repeat}`}</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  iconButton: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  source: { fontSize: 12, fontWeight: "600" },
  arabic: { fontSize: 22, lineHeight: 40, textAlign: "right", writingDirection: "rtl", fontWeight: "700" },
  translation: { fontSize: 14, lineHeight: 22 },
  footer: { flexDirection: "row", gap: 10, alignItems: "center" },
  smallButton: { height: 42, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, flexDirection: "row", gap: 6, alignItems: "center" },
  smallText: { fontSize: 13, fontWeight: "700" },
  countButton: { flex: 1, height: 42, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  countText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" }
});
