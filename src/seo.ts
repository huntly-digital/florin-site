import { SITE_URL, SUPPORT_EMAIL } from "./config";
import { languages, localePath, pages, type Dict, type Lang } from "./i18n";

export interface Head {
  title: string;
  description: string;
  /** Absent on a 404: such a page has no address of its own. */
  canonical?: string;
  alternates: { hreflang: string; href: string }[];
}

export const pageUrl = (lang: Lang, page: string) => `${SITE_URL}${localePath(lang, page)}`;

/** Title, description, canonical and hreflang of a page; src/components/Head.astro writes them into its HTML. */
export function head(t: Dict, lang: Lang, page: string): Head {
  const text: Record<string, [string, string]> = {
    "/": [t.meta.title, t.meta.description],
    "/guide": [t.guide.title, clip(`${t.guide.lede} ${t.guide.sections[0].body[0]}`)],
    "/support": [t.support.title, clip(t.support.lede)],
    "/privacy": [t.privacy.title, clip(t.privacy.intro)],
    "/terms": [t.terms.title, clip(t.terms.intro)],
  };
  if (!(pages as readonly string[]).includes(page)) {
    return { title: `${t.notFound.title} — Florin`, description: t.meta.description, alternates: [] };
  }
  const [title, description] = text[page];
  return {
    title: page === "/" ? title : `${title} — Florin`,
    description: description.replace("{email}", SUPPORT_EMAIL),
    canonical: pageUrl(lang, page),
    alternates: [
      ...languages.map(({ code }) => ({ hreflang: code, href: pageUrl(code, page) })),
      { hreflang: "x-default", href: pageUrl("en", page) },
    ],
  };
}

/** Descriptions taken from page text are cut to the ~160 characters search results show, at a word where the language has spaces. */
function clip(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${space > max * 0.6 ? cut.slice(0, space) : cut}…`;
}

/** Open Graph locale of each language (`og:locale`, `og:locale:alternate`). */
export const ogLocales: Record<Lang, string> = {
  en: "en_US",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  id: "id_ID",
  it: "it_IT",
  nl: "nl_NL",
  pl: "pl_PL",
  "pt-BR": "pt_BR",
  tr: "tr_TR",
  vi: "vi_VN",
  uk: "uk_UA",
  ru: "ru_RU",
  ja: "ja_JP",
  ko: "ko_KR",
  "zh-Hans": "zh_CN",
  "zh-Hant": "zh_TW",
};

/** Share image of a page, 1200×630 PNG: `https://goflorin.app/og/de/guide.png` (`home` for `/`; a 404 shares the home one). */
export function ogImage(lang: Lang, page: string): string {
  const slug = page === "/" || !(pages as readonly string[]).includes(page) ? "home" : page.slice(1);
  return `${SITE_URL}/og/${lang}/${slug}.png`;
}
