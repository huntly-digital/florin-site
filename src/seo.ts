import { APP_STORE_URL, POLICY_DATE, SCREENSHOT_LOCALES, SHOTS_VERSION, SITE_URL, SUPPORT_EMAIL } from "./config";
import { languages, localePath, pages, type Dict, type Lang, type Page } from "./i18n";
import en from "./i18n/seo/en.json";

/** Search-result titles and descriptions, share-image alt and the app's JSON-LD description; src/i18n/seo/<lang>.json, same structure as en.json. */
export type SeoDict = typeof en;
type Slug = keyof SeoDict["pages"];

const seoDicts = import.meta.glob<SeoDict>("./i18n/seo/*.json", { eager: true, import: "default" });
export const seo = (lang: Lang): SeoDict => seoDicts[`./i18n/seo/${lang}.json`] ?? en;

export interface Head {
  title: string;
  description: string;
  /** Absent on a 404: such a page has no address of its own. */
  canonical?: string;
  alternates: { hreflang: string; href: string }[];
}

export const pageUrl = (lang: Lang, page: string) => `${SITE_URL}${localePath(lang, page)}`;

const isPage = (page: string): page is Page => (pages as readonly string[]).includes(page);
/** `home` for `/`, else the path without its slash; the key of a page in the seo dictionary, nav and og images. */
const slugOf = (page: Page) => (page === "/" ? "home" : page.slice(1)) as Slug;

/** Title, description, canonical and hreflang of a page; src/components/Head.astro writes them into its HTML. */
export function head(t: Dict, lang: Lang, page: string): Head {
  if (!isPage(page)) {
    return { title: `${t.notFound.title} — Florin`, description: seo(lang).pages.home.description, alternates: [] };
  }
  return {
    ...seo(lang).pages[slugOf(page)],
    canonical: pageUrl(lang, page),
    alternates: [
      ...languages.map(({ code }) => ({ hreflang: code, href: pageUrl(code, page) })),
      { hreflang: "x-default", href: pageUrl("en", page) },
    ],
  };
}

/**
 * JSON-LD of a page as one `@graph`: the publisher, the site, the app, the page itself, a breadcrumb on inner
 * pages and the FAQ on /support (built from the same dictionary entries the page shows). None on a 404.
 */
export function structuredData(t: Dict, lang: Lang, page: string): object | undefined {
  if (!isPage(page)) return undefined;
  const { title, description } = seo(lang).pages[slugOf(page)];
  const url = pageUrl(lang, page);
  const home = pageUrl(lang, "/");
  const ids = { org: `${SITE_URL}/#organization`, site: `${SITE_URL}/#website`, app: `${home}#app` };
  const shots = `${SITE_URL}/screenshots/${SCREENSHOT_LOCALES[lang] ?? lang}`;

  const graph: object[] = [
    {
      "@type": "Organization",
      "@id": ids.org,
      name: "Huntly Digital",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      email: SUPPORT_EMAIL,
    },
    {
      "@type": "WebSite",
      "@id": ids.site,
      name: "Florin",
      url: `${SITE_URL}/`,
      inLanguage: languages.map(({ code }) => code),
      publisher: { "@id": ids.org },
    },
    {
      "@type": "MobileApplication",
      "@id": ids.app,
      name: "Florin: Currency Converter",
      alternateName: "Florin",
      description: seo(lang).app.description,
      inLanguage: lang,
      applicationCategory: "FinanceApplication",
      operatingSystem: "iOS 17.0 or later, iPadOS 17.0 or later, macOS 14.0 or later",
      url: home,
      downloadUrl: APP_STORE_URL,
      installUrl: APP_STORE_URL,
      image: `${SITE_URL}/icon.png`,
      screenshot: [1, 2, 3, 4, 5, 6].map((n) => `${shots}/${n}.jpg?v=${SHOTS_VERSION}`),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": ids.org },
    },
    {
      "@type": page === "/support" ? ["WebPage", "FAQPage"] : "WebPage",
      "@id": url,
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: { "@id": ids.site },
      primaryImageOfPage: ogImage(lang, page),
      author: { "@id": ids.org },
      publisher: { "@id": ids.org },
      // The legal pages carry their real "last updated" date; the others have no truthful one.
      ...(page === "/privacy" || page === "/terms" ? { dateModified: POLICY_DATE.toISOString().slice(0, 10) } : {}),
      ...(page === "/" ? { about: { "@id": ids.app } } : { breadcrumb: { "@id": `${url}#breadcrumb` } }),
      ...(page === "/support" && {
        mainEntity: t.support.faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a.replaceAll("{email}", SUPPORT_EMAIL) },
        })),
      }),
    },
  ];
  if (page !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.nav.home, item: home },
        { "@type": "ListItem", position: 2, name: t.nav[slugOf(page) as Exclude<Slug, "home">], item: url },
      ],
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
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
  return `${SITE_URL}/og/${lang}/${isPage(page) ? slugOf(page) : "home"}.png`;
}
