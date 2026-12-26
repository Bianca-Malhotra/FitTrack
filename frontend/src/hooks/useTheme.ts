import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "fittrack_theme";

export default function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "light";
    }

    return localStorage.getItem(STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const root = document.documentElement;

    localStorage.setItem(STORAGE_KEY, theme);
    root.setAttribute("data-theme", theme);
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === "light" ? "dark" : "light",
    );
  };

  return {
    theme,
    isDark: theme === "dark",
    toggleTheme,
  };
}