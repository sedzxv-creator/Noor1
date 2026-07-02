import { useApp } from "@/context/AppContext";

export interface ColorSet {
  background: string;
  card: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  primary: string;
  secondary: string;
  destructive: string;
  success: string;
  gold: string;
  navy: string;
}

const light: ColorSet = {
  background: "#F7F8F5",
  card: "#FFFFFF",
  foreground: "#16211D",
  muted: "#EEF1EC",
  mutedForeground: "#66736D",
  border: "#DEE5DF",
  primary: "#1E7F64",
  secondary: "#EAF2EE",
  destructive: "#DC2626",
  success: "#16A34A",
  gold: "#B58B19",
  navy: "#12312A"
};

const dark: ColorSet = {
  background: "#09110F",
  card: "#111C18",
  foreground: "#EDF5F0",
  muted: "#16241F",
  mutedForeground: "#A7B4AE",
  border: "#263A33",
  primary: "#35B98F",
  secondary: "#13251F",
  destructive: "#F87171",
  success: "#4ADE80",
  gold: "#D7AF35",
  navy: "#EDF5F0"
};

export function useColors(): ColorSet {
  const { darkMode } = useApp();
  return darkMode ? dark : light;
}
