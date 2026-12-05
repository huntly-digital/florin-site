/**
 * Share images (Open Graph / Twitter), 1200×630 PNG, rendered at build time by src/pages/og/[lang]/[slug].png.ts.
 * satori lays out the card and turns text into SVG paths with the fonts below (npm @fontsource packages, so
 * nothing depends on the build machine's fonts); sharp rasterizes the SVG and quantizes the PNG.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import satori, { type Font } from "satori";
import sharp from "sharp";
import type { Lang } from "../i18n";

export const WIDTH = 1200;
export const HEIGHT = 630;

const color = { bg: "#0b0c0f", text: "#f0f1f4", muted: "#9a9faa", accent: "#f2c14e", frame: "#2a2d35" };

/** CJK text uses that language's Noto Sans (its own glyph forms); everything else Noto Serif and Noto Sans. */
const cjk: Partial<Record<Lang, string>> = {
  ja: "Noto Sans JP",
  ko: "Noto Sans KR",
  "zh-Hans": "Noto Sans SC",
  "zh-Hant": "Noto Sans TC",
};

const require = createRequire(import.meta.url);
const files = new Map<string, Buffer>();
const read = (file: string) => files.get(file) ?? files.set(file, readFileSync(file)).get(file)!;

/**
 * The .woff files of a @fontsource family whose unicode-range covers `text` (CJK packages split into ~100
 * subsets; loading only the needed ones keeps satori fast). satori cannot read woff2. Each subset gets its own
 * name (satori keeps one font per name and weight) and `stack` is the CSS font-family list of them all.
 */
function fonts(family: string, weight: 400 | 500 | 600 | 700, text: string): { stack: string; fonts: Font[] } {
  const dir = dirname(require.resolve(`@fontsource/${family.toLowerCase().replaceAll(" ", "-")}/package.json`));
  const css = read(join(dir, `${weight}.css`)).toString();
  const codes = [...new Set(text)].map((char) => char.codePointAt(0)!);
  const list = [...css.matchAll(/url\(\.\/(files\/[^)]+\.woff)\) format\('woff'\);\s*unicode-range: ([^;]+);/g)]
    .filter(([, , ranges]) =>
      ranges.split(",").some((range) => {
        const [from, to = from] = range.trim().slice(2).split("-").map((hex) => parseInt(hex, 16));
        return codes.some((code) => code >= from && code <= to);
      }),
    )
    .map(([, file]) => ({ name: file.slice(6, -5), data: read(join(dir, file)), weight, style: "normal" as const }));
  return { stack: list.map(({ name }) => `"${name}"`).join(", "), fonts: list };
}

/** Screenshot folders are App Store locales (`en-US`, `de-DE`, `ja`); see src/components/Screenshot.astro. */
const shotsDir = resolve("public/screenshots");
const shotLocale = (lang: Lang) =>
  readdirSync(shotsDir).find((dir) => dir === lang) ?? readdirSync(shotsDir).find((dir) => dir.startsWith(`${lang}-`)) ?? "en-US";

const dataUri = async (file: string, width: number, format: "png" | "jpeg") =>
  `data:image/${format};base64,${(await sharp(read(file)).resize(width)[format]().toBuffer()).toString("base64")}`;

type Node = { type: string; props: Record<string, unknown> };
// satori takes React elements; these plain objects are ones, whether or not @types/react is installed.
const layout = satori as (node: Node, options: Parameters<typeof satori>[1]) => ReturnType<typeof satori>;
const h = (type: string, style: Record<string, unknown>, children?: unknown, props: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...props },
});

const PHONE = { width: 300, top: 40, border: 10 };
/** Text column: 64 px from the left edge to the phone, minus a gap. */
const COLUMN = WIDTH - 64 - PHONE.width - 2 * PHONE.border - 56 - 64;

/**
 * Largest headline size (56–84 px) at which the longest line fits the column without wrapping, estimated
 * from average glyph widths (CJK ≈ 1 em, other scripts ≈ 0.56 em); longer lines still wrap instead of overflowing.
 */
function headlineSize(lines: string[]): number {
  const em = Math.max(...lines.map((line) => [...line].reduce((sum, char) => sum + (/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(char) ? 1 : 0.56), 0)));
  return Math.max(56, Math.min(84, Math.floor(COLUMN / em)));
}

export async function render({ lang, headline, subline }: { lang: Lang; headline: string; subline: string }) {
  // A dash never starts a line ("ценник —").
  const lines = headline.replace(/ (?=[—–])/g, "\u00a0").split("\n");
  const size = headlineSize(lines);
  const cjkFamily = cjk[lang];
  const wordmark = fonts("Noto Serif", 600, "Florin");
  const url = fonts("Noto Sans", 600, "goflorin.app");
  const title = cjkFamily ? fonts(cjkFamily, 700, headline) : fonts("Noto Serif", 600, headline);
  const lede = fonts(cjkFamily ?? "Noto Sans", 500, subline);

  const svg = await layout(
    h(
      "div",
      {
        width: WIDTH,
        height: HEIGHT,
        display: "flex",
        position: "relative",
        backgroundColor: color.bg,
        backgroundImage: `radial-gradient(circle at 78% 30%, rgba(242,193,78,0.22), rgba(242,193,78,0) 55%), radial-gradient(circle at 0% 0%, rgba(242,193,78,0.10), rgba(242,193,78,0) 45%)`,
      },
      [
        h(
          "div",
          { display: "flex", flexDirection: "column", position: "absolute", left: 64, top: 60, bottom: 60, width: COLUMN },
          [
            h("div", { display: "flex", alignItems: "center" }, [
              h("img", { width: 64, height: 64, borderRadius: 15 }, undefined, {
                src: await dataUri(resolve("public/icon.png"), 128, "png"),
                width: 64,
                height: 64,
              }),
              h("div", { marginLeft: 18, fontFamily: wordmark.stack, fontWeight: 600, fontSize: 40, color: color.text }, "Florin"),
            ]),
            h(
              "div",
              { display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center" },
              [
                h(
                  "div",
                  {
                    display: "flex",
                    flexDirection: "column",
                    fontFamily: title.stack,
                    fontWeight: cjkFamily ? 700 : 600,
                    fontSize: size,
                    lineHeight: 1.12,
                    letterSpacing: cjkFamily ? 0 : -0.5,
                    color: color.text,
                  },
                  lines.map((line) => h("div", { display: "flex", textWrap: "balance" }, line)),
                ),
                h(
                  "div",
                  {
                    display: "block",
                    marginTop: 28,
                    fontFamily: lede.stack,
                    fontWeight: 500,
                    fontSize: 26,
                    lineHeight: 1.35,
                    color: color.muted,
                    lineClamp: 2,
                  },
                  subline,
                ),
              ],
            ),
            h("div", { fontFamily: url.stack, fontWeight: 600, fontSize: 28, color: color.accent }, "goflorin.app"),
          ],
        ),
        h(
          "div",
          {
            display: "flex",
            position: "absolute",
            right: 64,
            top: PHONE.top,
            padding: PHONE.border,
            borderRadius: 54,
            backgroundColor: color.frame,
            boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          },
          h("img", { width: PHONE.width, borderRadius: 44 }, undefined, {
            src: await dataUri(join(shotsDir, shotLocale(lang), "2.jpg"), PHONE.width * 2, "jpeg"),
            width: PHONE.width,
            height: Math.round((PHONE.width * 1303) / 600),
          }),
        ),
      ],
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [...new Map([wordmark, url, title, lede].flatMap(({ fonts }) => fonts).map((font) => [font.name, font])).values()],
    },
  );
  // 256-colour palette with dithering: ~4× smaller than truecolour, no visible banding on the gradients.
  return sharp(Buffer.from(svg)).png({ palette: true, quality: 90, dither: 1, compressionLevel: 9, effort: 10 }).toBuffer();
}
