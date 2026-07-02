import { Feather } from "@expo/vector-icons";
import { Link } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useApp } from "@/context/AppContext";
import { dhikrSeed, hasCompleteHisnDataset } from "@/data/dhikrSeed";
import { useColors } from "@/hooks/useColors";

const links = [
  { href: "/adhkar", icon: "book-open", label: "adhkar" },
  { href: "/prayer", icon: "clock", label: "prayer" },
  { href: "/qibla", icon: "compass", label: "qibla" },
  { href: "/settings", icon: "settings", label: "settings" }
] as const;

export default function HomeScreen() {
  const colors = useColors();
  const { t, recent, favorites } = useApp();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header title={t("appName")} subtitle={t("todayPrayers")} />
        {!hasCompleteHisnDataset ? (
          <Card style={{ backgroundColor: colors.gold + "18", borderColor: colors.gold + "55" }}>
            <View style={styles.warningRow}>
              <Feather name="alert-triangle" size={20} color={colors.gold} />
              <Text style={[styles.warningText, { color: colors.navy }]}>{t("datasetMissing")}</Text>
            </View>
          </Card>
        ) : null}
        <View style={styles.grid}>
          {links.map((item) => (
            <Link key={item.href} href={item.href} asChild>
              <Pressable>
                <Card style={styles.tile}>
                  <Feather name={item.icon} size={24} color={colors.primary} />
                  <Text style={[styles.tileText, { color: colors.navy }]}>{t(item.label)}</Text>
                </Card>
              </Pressable>
            </Link>
          ))}
        </View>
        <Card>
          <Text style={[styles.metricTitle, { color: colors.navy }]}>{t("counters")}</Text>
          <View style={styles.metricRow}>
            <Text style={[styles.metric, { color: colors.primary }]}>{dhikrSeed.length}</Text>
            <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>{t("adhkar")}</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={[styles.metric, { color: colors.primary }]}>{favorites.length}</Text>
            <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>{t("favorites")}</Text>
          </View>
          <View style={styles.metricRow}>
            <Text style={[styles.metric, { color: colors.primary }]}>{recent.length}</Text>
            <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>{t("recent")}</Text>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 28, gap: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: { width: "47%", minHeight: 112, gap: 12, justifyContent: "center" },
  tileText: { fontSize: 16, fontWeight: "800" },
  warningRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  warningText: { flex: 1, fontSize: 13, lineHeight: 20, fontWeight: "700" },
  metricTitle: { fontSize: 18, fontWeight: "800", marginBottom: 8 },
  metricRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 5 },
  metric: { fontSize: 22, fontWeight: "900", minWidth: 36 },
  metricLabel: { fontSize: 14, fontWeight: "700" }
});
