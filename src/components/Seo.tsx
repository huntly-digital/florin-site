import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL } from "../config";
import { languages, useI18n, type Lang } from "../i18n";

/** Page title, canonical and hreflang links for the current page and language. Search engines that
 * render JavaScript read them from the page; public/sitemap.xml lists the same alternates. */
export function Seo() {
  const { t, lang } = useI18n();
  const { pathname } = useLocation();

  useEffect(() => {
    const pages: Record<string, string> = {
      "/guide": t.guide.title,
      "/support": t.support.title,
      "/privacy": t.privacy.title,
      "/terms": t.terms.title,
    };
    document.title = pages[pathname] ? `${pages[pathname]} — Florin` : t.meta.title;

    const url = (code: Lang) => `${SITE_URL}${pathname}${code === "en" ? "" : `?lang=${code}`}`;
    setLink("canonical", url(lang));
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url(lang));
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    const alternates: [string, Lang][] = [...languages.map(({ code }): [string, Lang] => [code, code]), ["x-default", "en"]];
    for (const [hreflang, code] of alternates) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = hreflang;
      link.href = url(code);
      document.head.append(link);
    }
  }, [t, lang, pathname]);

  return null;
}

function setLink(rel: string, href: string) {
  let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.append(link);
  }
  link.href = href;
}
