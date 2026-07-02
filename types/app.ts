export type LanguageCode = "ar" | "en" | "tr" | "ur" | "id";

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DhikrEntry {
  id: string;
  categoryId: string;
  arabic: string;
  translations?: Partial<Record<LanguageCode, string>>;
  transliteration?: string;
  source: string;
  repeat: number;
  audioUrl?: string;
}

export interface DhikrCategory {
  id: string;
  title: Record<LanguageCode, string>;
  icon: string;
  color: string;
}

export interface PrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export type PrayerName = keyof PrayerTimes;

export interface ReminderSettings {
  enabled: boolean;
  morningTime: string;
  eveningTime: string;
  dhikrFrequencyHours: number;
  prayerNotifications: boolean;
  sound: "default" | "silent";
}
