import { Coordinates, PrayerName, PrayerTimes } from "@/types/app";

const degToRad = (value: number) => (value * Math.PI) / 180;
const radToDeg = (value: number) => (value * 180) / Math.PI;
const fixAngle = (value: number) => ((value % 360) + 360) % 360;
const fixHour = (value: number) => ((value % 24) + 24) % 24;

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

function sunPosition(julianDay: number) {
  const d = julianDay - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g)));
  const e = 23.439 - 0.00000036 * d;
  const declination = radToDeg(Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(l))));
  const rightAscension = radToDeg(Math.atan2(Math.cos(degToRad(e)) * Math.sin(degToRad(l)), Math.cos(degToRad(l)))) / 15;
  const equation = q / 15 - fixHour(rightAscension);
  return { declination, equation };
}

function julian(date: Date): number {
  const time = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  return time / 86400000 + 2440587.5;
}

function timeForAngle(midday: number, angle: number, coords: Coordinates, declination: number, direction: "am" | "pm") {
  const numerator = -Math.sin(degToRad(angle)) - Math.sin(degToRad(coords.latitude)) * Math.sin(degToRad(declination));
  const denominator = Math.cos(degToRad(coords.latitude)) * Math.cos(degToRad(declination));
  const hourAngle = radToDeg(Math.acos(Math.max(-1, Math.min(1, numerator / denominator)))) / 15;
  return direction === "am" ? midday - hourAngle : midday + hourAngle;
}

function asrTime(midday: number, coords: Coordinates, declination: number) {
  const angle = -radToDeg(Math.atan(1 / (1 + Math.tan(Math.abs(degToRad(coords.latitude - declination))))));
  return timeForAngle(midday, angle, coords, declination, "pm");
}

function toDate(date: Date, hours: number): Date {
  const wholeHours = Math.floor(fixHour(hours));
  const minutesFloat = (fixHour(hours) - wholeHours) * 60;
  const minutes = Math.floor(minutesFloat);
  const seconds = Math.round((minutesFloat - minutes) * 60);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), wholeHours, minutes, seconds);
}

export function calculatePrayerTimes(date: Date, coords: Coordinates): PrayerTimes {
  const zone = -date.getTimezoneOffset() / 60;
  const { declination, equation } = sunPosition(julian(date));
  const midday = fixHour(12 + zone - coords.longitude / 15 - equation);
  return {
    fajr: toDate(date, timeForAngle(midday, 18, coords, declination, "am")),
    sunrise: toDate(date, timeForAngle(midday, 0.833, coords, declination, "am")),
    dhuhr: toDate(date, midday + 2 / 60),
    asr: toDate(date, asrTime(midday, coords, declination)),
    maghrib: toDate(date, timeForAngle(midday, 0.833, coords, declination, "pm")),
    isha: toDate(date, timeForAngle(midday, 17, coords, declination, "pm"))
  };
}

export function nextPrayer(times: PrayerTimes, now = new Date()): { name: PrayerName; time: Date } {
  const entries = Object.entries(times) as [PrayerName, Date][];
  const upcoming = entries.find(([, time]) => time.getTime() > now.getTime());
  if (upcoming) return { name: upcoming[0], time: upcoming[1] };
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { name: "fajr", time: tomorrow };
}

export function formatClock(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }).format(date);
}

export function hijriDate(date: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(`${locale}-u-ca-islamic`, {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
  }
}
