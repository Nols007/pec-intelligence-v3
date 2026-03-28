import { useSyncExternalStore } from "react";

type Theme = "dark" | "light";

let currentTheme: Theme = "dark";
const listeners = new Set<() => void>();

const emitChange = () => listeners.forEach((l) => l());

export const setTheme = (theme: Theme) => {
  if (theme === currentTheme) return;
  currentTheme = theme;
  document.documentElement.classList.toggle("light", theme === "light");
  emitChange();
};

export const toggleTheme = () => setTheme(currentTheme === "dark" ? "light" : "dark");

export const getTheme = () => currentTheme;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, getTheme);
