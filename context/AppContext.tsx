import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { I18nManager } from "react-native";
import { languages, t as translate } from "@/i18n/translations";
import { DhikrEntry, LanguageCode, ReminderSettings } from "@/types/app";

interface AppState {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  isRtl: boolean;
  t: (key: string) => string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  recent: string[];
  markRecent: (id: string) => void;
  counters: Record<string, number>;
  incrementCounter: (entry: DhikrEntry) => void;
  resetCounter: (id: string) => void;
  reminders: ReminderSettings;
  setReminders: (settings: ReminderSettings) => void;
}

const defaultReminders: ReminderSettings = {
  enabled: false,
  morningTime: "06:00",
  eveningTime: "18:00",
  dhikrFrequencyHours: 4,
  prayerNotifications: false,
  sound: "default"
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [language, setLanguageState] = useState<LanguageCode>("ar");
  const [darkMode, setDarkMode] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [counters, setCounters] = useState<Record<string, number>>({});
  const [reminders, setReminderState] = useState<ReminderSettings>(defaultReminders);

  useEffect(() => {
    void Promise.all([
      AsyncStorage.getItem("language"),
      AsyncStorage.getItem("darkMode"),
      AsyncStorage.getItem("favorites"),
      AsyncStorage.getItem("recent"),
      AsyncStorage.getItem("counters"),
      AsyncStorage.getItem("reminders")
    ]).then(([storedLanguage, storedDark, storedFavorites, storedRecent, storedCounters, storedReminders]) => {
      if (storedLanguage && languages.some((item) => item.code === storedLanguage)) setLanguageState(storedLanguage as LanguageCode);
      if (storedDark) setDarkMode(storedDark === "true");
      if (storedFavorites) setFavorites(JSON.parse(storedFavorites) as string[]);
      if (storedRecent) setRecent(JSON.parse(storedRecent) as string[]);
      if (storedCounters) setCounters(JSON.parse(storedCounters) as Record<string, number>);
      if (storedReminders) setReminderState({ ...defaultReminders, ...(JSON.parse(storedReminders) as ReminderSettings) });
    });
  }, []);

  const isRtl = languages.find((item) => item.code === language)?.rtl ?? false;

  useEffect(() => {
    I18nManager.allowRTL(isRtl);
  }, [isRtl]);

  const setLanguage = (next: LanguageCode) => {
    setLanguageState(next);
    void AsyncStorage.setItem("language", next);
  };

  const toggleDarkMode = () => {
    setDarkMode((value) => {
      void AsyncStorage.setItem("darkMode", String(!value));
      return !value;
    });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      void AsyncStorage.setItem("favorites", JSON.stringify(next));
      return next;
    });
  };

  const markRecent = (id: string) => {
    setRecent((current) => {
      const next = [id, ...current.filter((item) => item !== id)].slice(0, 20);
      void AsyncStorage.setItem("recent", JSON.stringify(next));
      return next;
    });
  };

  const incrementCounter = (entry: DhikrEntry) => {
    setCounters((current) => {
      const nextValue = Math.min((current[entry.id] ?? 0) + 1, entry.repeat);
      const next = { ...current, [entry.id]: nextValue };
      void AsyncStorage.setItem("counters", JSON.stringify(next));
      return next;
    });
  };

  const resetCounter = (id: string) => {
    setCounters((current) => {
      const next = { ...current, [id]: 0 };
      void AsyncStorage.setItem("counters", JSON.stringify(next));
      return next;
    });
  };

  const setReminders = (settings: ReminderSettings) => {
    setReminderState(settings);
    void AsyncStorage.setItem("reminders", JSON.stringify(settings));
  };

  const value = useMemo<AppState>(() => ({
    language,
    setLanguage,
    isRtl,
    t: (key: string) => translate(language, key),
    darkMode,
    toggleDarkMode,
    favorites,
    toggleFavorite,
    recent,
    markRecent,
    counters,
    incrementCounter,
    resetCounter,
    reminders,
    setReminders
  }), [language, isRtl, darkMode, favorites, recent, counters, reminders]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}
