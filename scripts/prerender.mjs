// Writes every page in every language as static HTML into dist/ (after `vite build` and the SSR build
// of src/entry-server.tsx into dist-ssr/), plus 404.html and sitemap.xml. Vercel serves /de/guide from
// dist/de/guide.html (cleanUrls in vercel.json); the client hydrates over the markup.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const SITE_URL = "https://florin.huntly.digital";
const { languages, localePath, pages, renderPage } = await import("../dist-ssr/entry-server.js");
const template = await readFile("dist/index.html", "utf8");
const write = async (file, text) => {
  await mkdir(dirname(`dist/${file}`), { recursive: true });
  await writeFile(`dist/${file}`, text);
};

for (const { code } of languages) {
  for (const page of pages) {
    const path = localePath(code, page);
    const html = await renderPage(template, code, page);
    if (!html.includes('<div id="root"><')) throw new Error(`${path}: no markup rendered`);
    await write(path === "/" ? "index.html" : `${path.slice(1)}.html`, html);
  }
}
await write("404.html", await renderPage(template, "en", null));

const urls = pages.flatMap((page) => {
  const links = [...languages.map(({ code }) => [code, code]), ["x-default", "en"]]
    .map(([hreflang, code]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${SITE_URL}${localePath(code, page)}"/>`)
    .join("\n");
  return languages.map(({ code }) => `  <url>\n    <loc>${SITE_URL}${localePath(code, page)}</loc>\n${links}\n  </url>`);
});
await write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
);
await rm("dist-ssr", { recursive: true });
console.log(`prerendered ${languages.length * pages.length} pages, 404.html and sitemap.xml (${urls.length} URLs)`);
