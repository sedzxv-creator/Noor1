import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { PrayerTimes, ReminderSettings } from "@/types/app";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleDailyReminder(id: string, title: string, body: string, time: string) {
  const [hour, minute] = time.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, sound: "default" },
    trigger: { hour, minute, repeats: true }
  });
}

export async function schedulePrayerNotifications(times: PrayerTimes) {
  for (const [name, time] of Object.entries(times)) {
    if (time.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: `prayer-${name}`,
      content: { title: "Prayer time", body: `${name} time has entered.`, sound: "default" },
      trigger: time
    });
  }
}

export async function rescheduleReminders(settings: ReminderSettings, prayerTimes?: PrayerTimes) {
  if (Platform.OS === "web" || !settings.enabled) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return;
  }
  const granted = await requestNotificationPermission();
  if (!granted) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await scheduleDailyReminder("dhikr-morning", "Morning adhkar", "Take a moment for your morning adhkar.", settings.morningTime);
  await scheduleDailyReminder("dhikr-evening", "Evening adhkar", "Take a moment for your evening adhkar.", settings.eveningTime);
  if (settings.prayerNotifications && prayerTimes) {
    await schedulePrayerNotifications(prayerTimes);
  }
}
