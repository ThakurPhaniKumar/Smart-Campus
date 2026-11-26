import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeMode = "cyber-dark" | "tech-light" | "nature-dark";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
  isNatureDark: boolean; // Alias for backward compatibility
  isTechLight: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = "smart_campus_erp_theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
      if (stored === "tech-light" || stored === "nature-dark" || stored === "cyber-dark") {
        return stored;
      }
    }
    return "cyber-dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);

    root.classList.remove("theme-tech-light", "theme-cyber-dark", "theme-nature-dark", "dark");
    if (theme === "tech-light") {
      root.classList.add("theme-tech-light");
    } else if (theme === "nature-dark") {
      root.classList.add("theme-nature-dark", "dark");
    } else {
      root.classList.add("theme-cyber-dark", "dark");
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage fallback
    }
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "cyber-dark" ? "nature-dark" : prev === "nature-dark" ? "tech-light" : "cyber-dark"));
  };

  const isDarkMode = theme === "cyber-dark" || theme === "nature-dark";

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isDarkMode,
        isNatureDark: isDarkMode,
        isTechLight: theme === "tech-light",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
