import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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

/** Every page of the site; each exists in every language (scripts/prerender.mjs writes them all). */
export const pages = ["/", "/guide", "/support", "/privacy", "/terms"] as const;

const STORAGE_KEY = "florin.lang";
const loaders = import.meta.glob<{ default: Dict }>("./locales/*.json");

/** Closest supported language for a BCP 47 tag: `zh-TW` → zh-Hant, `pt-PT` → pt-BR, `de-AT` → de. */
export function match(tag: string): Lang | undefined {
  const lower = tag.toLowerCase();
  if (lower.startsWith("zh")) {
    return /hant|tw|hk|mo/.test(lower) ? "zh-Hant" : "zh-Hans";
  }
  if (lower.startsWith("pt")) return "pt-BR";
  const primary = lower.split("-")[0];
  return languages.find((language) => language.code === primary)?.code;
}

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

/** The visitor's last choice from the menu (or an old `?lang=` link), then the browser's languages. */
export function preferred(): Lang | undefined {
  for (const candidate of [readStored(), ...navigator.languages]) {
    const lang = candidate ? match(candidate) : undefined;
    if (lang) return lang;
  }
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function store(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private mode: the choice lasts until the tab closes.
  }
}

export async function load(lang: Lang): Promise<Dict> {
  if (lang === "en") return en;
  const loader = loaders[`./locales/${lang}.json`];
  return loader ? (await loader()).default : en;
}

interface I18n {
  lang: Lang;
  t: Dict;
  setLang: (lang: Lang) => void;
  /** A page's address in the current language: `path("/guide")` → `/de/guide`. */
  path: (page: string) => string;
}

const I18nContext = createContext<I18n>({ lang: "en", t: en, setLang: () => {}, path: (page) => page });

/** The language comes from the address; `initial` is its dictionary, loaded before the first render
 * so the client hydrates the prerendered page with the same text. */
export function I18nProvider({ initial, children }: { initial: { lang: Lang; t: Dict }; children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { lang: wanted, page } = parsePath(pathname);
  const [{ lang, t }, setState] = useState(initial);

  useEffect(() => {
    if (wanted === lang) return;
    let current = true;
    load(wanted).then((dict) => current && setState({ lang: wanted, t: dict }));
    return () => {
      current = false;
    };
  }, [wanted, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    store(next);
    navigate(localePath(next, page) + hash);
  };

  return (
    <I18nContext.Provider value={{ lang, t, setLang, path: (target) => localePath(lang, target) }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
