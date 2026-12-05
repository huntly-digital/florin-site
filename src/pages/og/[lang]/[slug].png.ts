import type { APIRoute, GetStaticPaths } from "astro";
import { dict, languages, pages, type Lang } from "../../../i18n";
import { render } from "../../../og/render";

/** `/og/<lang>/<home|guide|…>.png` for every page in every language: the URL `ogImage()` (src/seo.ts) puts in og:image. */
export const getStaticPaths = (() =>
  languages.flatMap(({ code }) =>
    pages.map((page) => ({ params: { lang: code, slug: page === "/" ? "home" : page.slice(1) } })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Lang;
  const t = dict(lang);
  const [headline, subline] = {
    home: [t.hero.title, t.hero.eyebrow],
    guide: [t.guide.title, t.guide.lede],
    support: [t.support.title, t.support.lede],
    privacy: [t.privacy.title, t.meta.title],
    terms: [t.terms.title, t.meta.title],
  }[params.slug as "home" | "guide" | "support" | "privacy" | "terms"];
  const png = await render({ lang, headline, subline });
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
