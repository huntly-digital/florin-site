import { readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import type { AstroIntegration } from "astro";
import sharp from "sharp";

/** AVIF and WebP next to every screenshot JPEG (`/screenshots/de-DE/2.avif`); public/screenshots keeps only the JPEGs. */
const publicShots = fileURLToPath(new URL("./public/screenshots/", import.meta.url));
const encode = (file: string, format: "avif" | "webp") =>
  sharp(file)[format]({ quality: format === "avif" ? 50 : 75 }).toBuffer();

const screenshots = (): AstroIntegration => ({
  name: "screenshots",
  hooks: {
    // Dev: encode on request, so the <picture> sources work without a build.
    "astro:server:setup": ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const match = req.url?.match(/^\/screenshots\/([\w-]+\/\d+)\.(avif|webp)(\?|$)/);
        if (!match) return next();
        try {
          const body = await encode(join(publicShots, `${match[1]}.jpg`), match[2] as "avif" | "webp");
          res.setHeader("Content-Type", `image/${match[2]}`);
          res.end(body);
        } catch {
          next();
        }
      });
    },
    "astro:build:done": async ({ dir, logger }) => {
      const root = fileURLToPath(new URL("screenshots/", dir));
      const files = (await readdir(root, { recursive: true })).filter((file) => file.endsWith(".jpg"));
      await Promise.all(
        files.flatMap((file) =>
          (["avif", "webp"] as const).map(async (format) => {
            const source = join(root, file);
            await writeFile(source.replace(/\.jpg$/, `.${format}`), await encode(source, format));
          }),
        ),
      );
      logger.info(`${files.length} screenshots encoded as AVIF and WebP`);
    },
  },
});

export default defineConfig({
  site: "https://goflorin.app",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [screenshots()],
});
