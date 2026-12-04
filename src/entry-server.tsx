import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { App, routerFuture } from "./App";
import { SITE_URL } from "./config";
import { I18nProvider, languages, load, localePath, pages, type Lang } from "./i18n";
import { head } from "./seo";

export { SITE_URL, languages, localePath, pages };

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The built index.html with one page's language, head and markup filled in; `page` null is the 404 shell. */
export async function renderPage(template: string, lang: Lang, page: string | null): Promise<string> {
  const t = await load(lang);
  const meta = head(t, lang, page ?? "/404");
  const html = page
    ? renderToString(
        <StrictMode>
          <StaticRouter location={localePath(lang, page)} future={routerFuture}>
            <I18nProvider initial={{ lang, t }}>
              <App />
            </I18nProvider>
          </StaticRouter>
        </StrictMode>,
      )
    : "";
  const links = meta.alternates
    .map(({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`)
    .join("\n    ");
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*/, `$1${escape(meta.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(meta.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${escape(meta.description)}`)
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      meta.canonical ? `<link rel="canonical" href="${meta.canonical}" />\n    ${links}` : '<meta name="robots" content="noindex" />',
    )
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${meta.canonical ?? ""}`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}
