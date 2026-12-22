import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = {
  inline: 4,
  stack: 8,
  item: 12,
  inset: 16,
  margin: 20,
  group: 32,
  pause: 48,
  hero: 96,
} as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Idea: el mandado se pide como se lee un rótulo pintado: banda amarilla, letra azul gruesa, llega rápido.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#1c1613",
    card: "#f7f4f2",
    cardForeground: "#1c1613",
    primary: "#1b3bb8",
    primaryForeground: "#ffffff",
    secondary: "#efebe8",
    secondaryForeground: "#1c1613",
    muted: "#efebe8",
    mutedForeground: "#685f59",
    destructive: "#be2018",
    destructiveForeground: "#ffffff",
    border: "#e6e1dd",
    input: "#efebe8",
  },
  dark: {
    background: "#14110f",
    foreground: "#f7f2ee",
    card: "#211c19",
    cardForeground: "#f7f2ee",
    primary: "#96aaff",
    primaryForeground: "#0a1240",
    secondary: "#2b2522",
    secondaryForeground: "#f7f2ee",
    muted: "#2b2522",
    mutedForeground: "#aca29b",
    destructive: "#ff695c",
    destructiveForeground: "#2b0603",
    border: "#37302c",
    input: "#2b2522",
  },
} as const;

// La banda de rótulo: igual en claro y oscuro. tailwind.config.ts usa los mismos valores (bg-sun, text-cobalt).
export const brand = {
  sun: "#ffc629",
  cobalt: "#1b3bb8",
  ink: "#1c1613",
  inkSoft: "#5c4a1f",
  paper: "#ffffff",
} as const;

// Lo que flota o sostiene lo principal: una sombra baja y cercana de la tinta.
export const depth = {
  boxShadow: "0 1px 0 rgba(28,22,19,0.06), 0 6px 16px rgba(28,22,19,0.14)",
} as const;

export const displayFont = "ArchivoBlack_400Regular";

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
