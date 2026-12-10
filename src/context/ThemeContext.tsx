import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "normal" | "dark";

const THEME_ORDER: Theme[] = ["light", "normal", "dark"];
const THEME_V3_KEY = "theme-v3";

type ThemeContextType = {
  theme: Theme;
  cycleTheme: () => void;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

/** Resolve stored theme; one-shot migrate legacy "dark" (forest) → "normal". */
export function resolveTheme(saved: string | null): Theme {
  const migrated = localStorage.getItem(THEME_V3_KEY) === "1";
  if (!migrated) {
    if (saved === "light") return "light";
    return "normal";
  }
  if (saved === "light" || saved === "normal" || saved === "dark") return saved;
  return "normal";
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  localStorage.setItem(THEME_V3_KEY, "1");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "normal";
    const resolved = resolveTheme(localStorage.getItem("theme"));
    applyTheme(resolved);
    return resolved;
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const cycleTheme = () => {
    setTheme((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      return THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, cycleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
