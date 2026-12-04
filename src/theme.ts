import { useSyncExternalStore } from "react";

/** Site theme: `system` follows the device, the others pin it. index.html applies it before the first paint. */
export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "florin.theme";
const backgrounds = { light: "#f3f0e8", dark: "#0b0c0f" };
const listeners = new Set<() => void>();
let current: Theme = "system";

function read(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
  // Browser chrome follows the page, not the device, once the theme is pinned.
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    const scheme = meta.getAttribute("media")?.includes("dark") ? "dark" : "light";
    meta.setAttribute("content", backgrounds[theme === "system" ? scheme : theme]);
  });
}

export function setTheme(theme: Theme) {
  current = theme;
  try {
    if (theme === "system") {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, theme);
    }
  } catch {
    // Private mode: the choice lasts until the tab closes.
  }
  apply(theme);
  listeners.forEach((listener) => listener());
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    // Prerendered HTML is built as "system"; the stored theme takes over right after hydration.
    () => "system",
  );
}

// The prerender (scripts/prerender.mjs) runs without a page: it builds everything as "system".
if (typeof document !== "undefined") {
  current = read();
  apply(current);
}
