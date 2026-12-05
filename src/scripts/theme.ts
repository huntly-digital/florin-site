/** Site theme: `system` follows the device, the others pin it, stored in `florin.theme`. */
export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "florin.theme";

/** The stored theme. Base.astro inlines this and `apply` before the first paint, so neither may use
 * anything outside itself (not even STORAGE_KEY). */
export function stored(): Theme {
  try {
    const theme = localStorage.getItem("florin.theme");
    return theme === "light" || theme === "dark" ? theme : "system";
  } catch {
    return "system";
  }
}

export function apply(theme: Theme) {
  const backgrounds = { light: "#f3f0e8", dark: "#0b0c0f" };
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
}
