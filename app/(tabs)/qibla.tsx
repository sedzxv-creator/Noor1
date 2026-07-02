import { Feather } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useLocationPermission } from "@/hooks/useLocationPermission";
import { distanceToMakkah, qiblaBearing } from "@/services/qibla";

export default function QiblaScreen() {
  const colors = useColors();
  const { t } = useApp();
  const { coords, loading, error, refresh } = useLocationPermission();
  const result = useMemo(() => coords ? { bearing: qiblaBearing(coords), distance: distanceToMakkah(coords) } : null, [coords]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Header title={t("qibla")} subtitle={t("qiblaDirection")} />
        {loading ? (
          <Card><Text style={{ color: colors.mutedForeground }}>{t("allowLocation")}</Text></Card>
        ) : error || !result ? (
          <Card style={styles.center}>
            <Feather name="navigation" size={30} color={colors.destructive} />
            <Text style={[styles.error, { color: colors.destructive }]}>{t("locationRequired")}</Text>
            <Pressable onPress={refresh} style={[styles.button, { backgroundColor: colors.primary }]}>
              <Text style={styles.buttonText}>{t("allowLocation")}</Text>
            </Pressable>
          </Card>
        ) : (
          <>
            <View style={[styles.compass, { borderColor: colors.primary }]}>
              <View style={[styles.needle, { transform: [{ rotate: `${result.bearing}deg` }], backgroundColor: colors.gold }]} />
              <Feather name="home" size={42} color={colors.primary} />
            </View>
            <Card>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{t("qiblaDirection")}</Text>
                <Text style={[styles.infoValue, { color: colors.primary }]}>{Math.round(result.bearing)}°</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{t("distanceToMakkah")}</Text>
                <Text style={[styles.infoValue, { color: colors.primary }]}>{Math.round(result.distance).toLocaleString()} km</Text>
              </View>
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 18, paddingBottom: 28 },
  center: { alignItems: "center", gap: 12 },
  error: { textAlign: "center", lineHeight: 20, fontWeight: "700" },
  button: { borderRadius: 8, paddingHorizontal: 16, paddingVertical: 11 },
  buttonText: { color: "#FFFFFF", fontWeight: "900" },
  compass: { alignSelf: "center", width: 260, height: 260, borderRadius: 130, borderWidth: 4, alignItems: "center", justifyContent: "center", marginTop: 20 },
  needle: { position: "absolute", width: 4, height: 105, top: 25, borderRadius: 4 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 10 },
  infoLabel: { fontSize: 14, fontWeight: "700" },
  infoValue: { fontSize: 18, fontWeight: "900" }
});
