import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { parsePath, useI18n } from "../i18n";
import { head } from "../seo";

/** Keeps the head in step with client-side navigation; the prerendered HTML already has it for the first page. */
export function Seo() {
  const { t, lang } = useI18n();
  const { page } = parsePath(useLocation().pathname);

  useEffect(() => {
    const { title, description, canonical, alternates } = head(t, lang, page);
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    if (canonical) {
      document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
      document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonical);
    }
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    for (const { hreflang, href } of alternates) {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = hreflang;
      link.href = href;
      document.head.append(link);
    }
  }, [t, lang, page]);

  return null;
}
