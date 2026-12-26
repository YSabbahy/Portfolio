import { createContext } from "react";

/**
 * Single source of truth for light/dark mode and the accent colour.
 * Consumed through the `useMode()` / `useTheme()` hooks — never directly.
 */
export type Mode = "dark" | "light";
export type Theme = "red" | "green" | "blue";

export type Appearance = {
  mode: Mode;
  setMode: (next: Mode) => void;
  theme: Theme;
  setTheme: (next: Theme) => void;
};

export const AppearanceContext = createContext<Appearance | null>(null);
