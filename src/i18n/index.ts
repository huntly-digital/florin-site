import en from "./locales/en.json";

export type Dict = typeof en;

/** The app's languages (ADR-024), each named in itself. */
export const languages = [
  { code: "en", name: "English" },
  { code: "de", name: "Deutsch" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "it", name: "Italiano" },
  { code: "nl", name: "Nederlands" },
  { code: "pl", name: "Polski" },
  { code: "pt-BR", name: "Português (Brasil)" },
  { code: "tr", name: "Türkçe" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "uk", name: "Українська" },
  { code: "ru", name: "Русский" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "zh-Hans", name: "简体中文" },
  { code: "zh-Hant", name: "繁體中文" },
] as const;

export type Lang = (typeof languages)[number]["code"];

/** Every page of the site; each exists in every language (one routing file per page in src/pages). */
export const pages = ["/", "/guide", "/support", "/privacy", "/terms"] as const;
export type Page = (typeof pages)[number];

const dictionaries = import.meta.glob<Dict>("./locales/*.json", { eager: true, import: "default" });

/** A language's texts; the build reads them all, nothing is loaded in the browser. */
export const dict = (lang: Lang): Dict => dictionaries[`./locales/${lang}.json`] ?? en;

/** `getStaticPaths` of every page: English at the root (`[...lang]` undefined), the rest under their code. */
export const langPaths = () =>
  languages.map(({ code }) => ({ params: { lang: code === "en" ? undefined : code }, props: { lang: code } }));

/** English lives at the root (`/guide`), every other language under its code (`/de/guide`, `/de`). */
export function localePath(lang: Lang, page: string): string {
  if (lang === "en") return page;
  return page === "/" ? `/${lang}` : `/${lang}${page}`;
}

/** `/de/guide` → de and `/guide`; an unknown first segment stays part of the page (a 404). */
export function parsePath(pathname: string): { lang: Lang; page: string } {
  const [, first, ...rest] = pathname.replace(/\/+$/, "").split("/");
  const lang = languages.find((language) => language.code !== "en" && language.code === first)?.code;
  if (!lang) return { lang: "en", page: pathname.replace(/(.)\/+$/, "$1") || "/" };
  return { lang, page: rest.length ? `/${rest.join("/")}` : "/" };
}

/**
 * Closest supported language for a BCP 47 tag: `zh-TW` → zh-Hant, `pt-PT` → pt-BR, `de-AT` → de.
 * Also runs in the browser: Base.astro inlines its source, passing `codes`, so it must use nothing else.
 */
export function match(tag: string, codes: readonly string[] = languages.map((language) => language.code)): Lang | undefined {
  const lower = tag.toLowerCase();
  if (lower.startsWith("zh")) {
    return /hant|tw|hk|mo/.test(lower) ? "zh-Hant" : "zh-Hans";
  }
  if (lower.startsWith("pt")) return "pt-BR";
  const primary = lower.split("-")[0];
  return codes.includes(primary) ? (primary as Lang) : undefined;
}

/**
 * Runs inline in <head> before the first paint (Base.astro inlines its source; it must use only its
 * arguments and browser globals). An old `?lang=` link (Vercel redirects the exact codes, this catches
 * `de-AT`, `zh-TW`) is remembered and followed; on an English page the visitor's last choice from the
 * menu, then the browser's languages, pick the language. `paths` is this page in every language.
 */
export function redirect(lang: string, paths: Record<string, string>, codes: readonly string[], matcher: typeof match) {
  const key = "florin.lang";
  let target: string | undefined;
  const queried = new URLSearchParams(location.search).get("lang");
  if (queried) {
    target = matcher(queried, codes);
    try {
      if (target) localStorage.setItem(key, target);
    } catch {}
  } else if (lang === "en") {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(key);
    } catch {}
    for (const candidate of [stored, ...navigator.languages]) {
      target = candidate ? matcher(candidate, codes) : undefined;
      if (target) break;
    }
  }
  if (target && target !== lang) location.replace(paths[target] + location.hash);
}
