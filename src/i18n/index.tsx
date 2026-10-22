import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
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

/** `?lang=` (links from App Store pages, kept for later visits), then the visitor's last choice, then the browser. */
function detect(): Lang {
  const fromQuery = new URLSearchParams(window.location.search).get("lang");
  const queried = fromQuery ? match(fromQuery) : undefined;
  if (queried) {
    store(queried);
    return queried;
  }
  for (const candidate of [readStored(), ...navigator.languages]) {
    const lang = candidate ? match(candidate) : undefined;
    if (lang) return lang;
  }
  return "en";
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function store(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private mode: the choice lasts until the tab closes.
  }
}

async function load(lang: Lang): Promise<Dict> {
  if (lang === "en") return en;
  const loader = loaders[`./locales/${lang}.json`];
  return loader ? (await loader()).default : en;
}

interface I18n {
  lang: Lang;
  t: Dict;
  setLang: (lang: Lang) => void;
}

const I18nContext = createContext<I18n>({ lang: "en", t: en, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect);
  const [t, setT] = useState<Dict>(en);

  useEffect(() => {
    let current = true;
    load(lang).then((dict) => {
      if (!current) return;
      setT(dict);
      document.documentElement.lang = lang;
      document.title = dict.meta.title;
      document.querySelector('meta[name="description"]')?.setAttribute("content", dict.meta.description);
    });
    return () => {
      current = false;
    };
  }, [lang]);

  const setLang = (next: Lang) => {
    store(next);
    setLangState(next);
  };

  return <I18nContext.Provider value={{ lang, t, setLang }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
