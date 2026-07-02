import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { Card } from "@/components/Card";
import { Header } from "@/components/Header";
import { Screen } from "@/components/Screen";
import { useApp } from "@/context/AppContext";
import { languages } from "@/i18n/translations";
import { useColors } from "@/hooks/useColors";
import { requestNotificationPermission, rescheduleReminders } from "@/services/notifications";
import { LanguageCode, ReminderSettings } from "@/types/app";

export default function SettingsScreen() {
  const colors = useColors();
  const { t, language, setLanguage, darkMode, toggleDarkMode, reminders, setReminders } = useApp();
  const [draft, setDraft] = useState<ReminderSettings>(reminders);

  useEffect(() => setDraft(reminders), [reminders]);

  const save = async () => {
    setReminders(draft);
    if (draft.enabled) await requestNotificationPermission();
    await rescheduleReminders(draft);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Header title={t("settings")} />
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t("language")}</Text>
          <View style={styles.languageGrid}>
            {languages.map((item) => (
              <Pressable
                key={item.code}
                onPress={() => setLanguage(item.code as LanguageCode)}
                style={[styles.langButton, { backgroundColor: language === item.code ? colors.primary : colors.muted, borderColor: colors.border }]}
              >
                <Text style={[styles.langText, { color: language === item.code ? "#fff" : colors.navy }]}>{item.nativeName}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
        <Card>
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: colors.navy }]}>{t("darkMode")}</Text>
            </View>
            <Switch value={darkMode} onValueChange={toggleDarkMode} trackColor={{ false: colors.border, true: colors.primary }} />
          </View>
        </Card>
        <Card style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>{t("reminders")}</Text>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.navy }]}>{t("enableReminders")}</Text>
            <Switch value={draft.enabled} onValueChange={(enabled) => setDraft((current) => ({ ...current, enabled }))} />
          </View>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.navy }]}>{t("prayerNotifications")}</Text>
            <Switch value={draft.prayerNotifications} onValueChange={(prayerNotifications) => setDraft((current) => ({ ...current, prayerNotifications }))} />
          </View>
          <View style={styles.timeGrid}>
            <View style={styles.timeBox}>
              <Text style={[styles.caption, { color: colors.mutedForeground }]}>{t("morning")}</Text>
              <TextInput value={draft.morningTime} onChangeText={(morningTime) => setDraft((current) => ({ ...current, morningTime }))} style={[styles.timeInput, { color: colors.foreground, borderColor: colors.border }]} />
            </View>
            <View style={styles.timeBox}>
              <Text style={[styles.caption, { color: colors.mutedForeground }]}>{t("evening")}</Text>
              <TextInput value={draft.eveningTime} onChangeText={(eveningTime) => setDraft((current) => ({ ...current, eveningTime }))} style={[styles.timeInput, { color: colors.foreground, borderColor: colors.border }]} />
            </View>
          </View>
          <Pressable onPress={save} style={[styles.saveButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.saveText}>{t("save")}</Text>
          </Pressable>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 14, paddingBottom: 28 },
  section: { gap: 14 },
  sectionTitle: { fontSize: 18, fontWeight: "900" },
  languageGrid: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  langButton: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  langText: { fontSize: 14, fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  label: { fontSize: 15, fontWeight: "800" },
  timeGrid: { flexDirection: "row", gap: 12 },
  timeBox: { flex: 1 },
  caption: { fontSize: 12, fontWeight: "800", marginBottom: 6 },
  timeInput: { height: 46, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontSize: 16, fontWeight: "800" },
  saveButton: { height: 48, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  saveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" }
});
