import { Feather } from "@expo/vector-icons";
import React, { useEffect, useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useLocationPermission } from "@/hooks/useLocationPermission";
import { calculatePrayerTimes, formatClock, hijriDate, nextPrayer } from "@/services/prayerTimes";
import { rescheduleReminders } from "@/services/notifications";
import { PrayerName } from "@/types/app";

const prayerLabels: Record<PrayerName, string> = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha"
};

export default function PrayerScreen() {
  const colors = useColors();
  const { language, t, reminders } = useApp();
  const { coords, loading, error, refresh } = useLocationPermission();
  const locale = language === "ar" ? "ar-SA" : language === "ur" ? "ur-PK" : language === "tr" ? "tr-TR" : language === "id" ? "id-ID" : "en-US";
  const times = useMemo(() => (coords ? calculatePrayerTimes(new Date(), coords) : null), [coords]);
  const next = times ? nextPrayer(times) : null;

  useEffect(() => {
    if (times) void rescheduleReminders(reminders, times);
  }, [reminders, times]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header title={t("prayer")} subtitle={t("todayPrayers")} />
        <Card>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t("hijriDate")}</Text>
          <Text style={[styles.bigValue, { color: colors.primary }]}>{hijriDate(new Date(), locale)}</Text>
        </Card>
        {loading ? (
          <Card><Text style={{ color: colors.mutedForeground }}>{t("allowLocation")}</Text></Card>
        ) : error || !times ? (
          <Card style={styles.center}>
            <Feather name="map-pin" size={28} color={colors.destructive} />
            <Text style={[styles.error, { color: colors.destructive }]}>{t("locationRequired")}</Text>
            <Pressable onPress={refresh} style={[styles.primaryButton, { backgroundColor: colors.primary }]}>
              <Text style={styles.primaryButtonText}>{t("allowLocation")}</Text>
            </Pressable>
          </Card>
        ) : (
          <>
            {next ? (
              <Card style={{ backgroundColor: colors.primary }}>
                <Text style={styles.nextLabel}>Next prayer</Text>
                <Text style={styles.nextTitle}>{prayerLabels[next.name]} · {formatClock(next.time, locale)}</Text>
              </Card>
            ) : null}
            <Card>
              {(Object.entries(times) as [PrayerName, Date][]).map(([name, time]) => (
                <View key={name} style={[styles.prayerRow, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.prayerName, { color: colors.navy }]}>{prayerLabels[name]}</Text>
                  <Text style={[styles.prayerTime, { color: colors.primary }]}>{formatClock(time, locale)}</Text>
                </View>
              ))}
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 28 },
  sectionTitle: { fontSize: 14, fontWeight: "800", marginBottom: 6 },
  bigValue: { fontSize: 22, fontWeight: "900" },
  center: { alignItems: "center", gap: 12 },
  error: { textAlign: "center", lineHeight: 20, fontWeight: "700" },
  primaryButton: { borderRadius: 8, paddingHorizontal: 16, paddingVertical: 11 },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "900" },
  nextLabel: { color: "#FFFFFFCC", fontSize: 13, fontWeight: "700" },
  nextTitle: { color: "#FFFFFF", fontSize: 24, fontWeight: "900", marginTop: 4 },
  prayerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  prayerName: { fontSize: 16, fontWeight: "800" },
  prayerTime: { fontSize: 17, fontWeight: "900" }
});
