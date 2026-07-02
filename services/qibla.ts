import { Coordinates } from "@/types/app";

const KAABA: Coordinates = { latitude: 21.4225, longitude: 39.8262 };
const toRad = (value: number) => (value * Math.PI) / 180;
const toDeg = (value: number) => (value * 180) / Math.PI;

export function qiblaBearing(coords: Coordinates): number {
  const lat = toRad(coords.latitude);
  const kaabaLat = toRad(KAABA.latitude);
  const deltaLon = toRad(KAABA.longitude - coords.longitude);
  const y = Math.sin(deltaLon) * Math.cos(kaabaLat);
  const x = Math.cos(lat) * Math.sin(kaabaLat) - Math.sin(lat) * Math.cos(kaabaLat) * Math.cos(deltaLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function distanceToMakkah(coords: Coordinates): number {
  const radiusKm = 6371;
  const dLat = toRad(KAABA.latitude - coords.latitude);
  const dLon = toRad(KAABA.longitude - coords.longitude);
  const lat1 = toRad(coords.latitude);
  const lat2 = toRad(KAABA.latitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return radiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
