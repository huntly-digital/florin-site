import type { APIRoute } from "astro";
import { SITE_URL } from "../config";
import { languages, localePath, pages } from "../i18n";

/** Every page in every language, each with its alternates (hreflang, x-default → English). */
export const GET: APIRoute = () => {
  const urls = pages.flatMap((page) => {
    const links = [...languages.map(({ code }) => [code, code] as const), ["x-default", "en"] as const]
      .map(([hreflang, code]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${SITE_URL}${localePath(code, page)}"/>`)
      .join("\n");
    return languages.map(({ code }) => `  <url>\n    <loc>${SITE_URL}${localePath(code, page)}</loc>\n${links}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
