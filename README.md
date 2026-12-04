# Florin — сайт

Сайт приложения Florin (Huntly Digital): главная, руководство, поддержка, политика
конфиденциальности, условия использования. React + Vite + TypeScript, 17 языков, деплой на Vercel.
Само приложение — в `huntly-digital/florin-currency`.

Менеджер пакетов — [bun](https://bun.sh) (`bun.lock`).

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # проверка типов и сборка в dist/
```

## Деплой

Vercel: импортировать репозиторий, настройки сборки — в `vercel.json`: установка
`bun install --frozen-lockfile`, сборка `bun run build` в `dist/`, все пути → `index.html` (маршруты
react-router). Домен — в настройках проекта Vercel.

Адреса для App Store Connect: `https://<домен>/support` (Support URL) и `https://<домен>/privacy`
(Privacy Policy URL). `?lang=de` открывает сайт сразу на нужном языке.

## Устройство

- `src/pages/` — страницы: `Home`, `Guide`, `Support`, `Legal` (политика и условия), `NotFound`.
- `src/i18n/locales/<lang>.json` — тексты на 17 языках приложения; структура у всех как у
  `en.json`. Новый ключ — во все словари. Язык: `?lang=` → выбор посетителя (localStorage) →
  язык браузера → английский.
- `src/config.ts` — почта поддержки, ссылка на App Store, дата обновления политики и условий
  (`POLICY_DATE` — менять вместе с их текстом).
- `src/data/sources.ts` — источники курсов, как в приложении (`RateProviderID.swift`).
- `public/screenshots/<App Store locale>/1–6.jpg` — скриншоты iPhone (после пересъёмки поднять
  `SHOTS_VERSION` в `src/pages/Home.tsx`: папка кешируется как immutable). Снимаются в репозитории
  приложения (`scripts/screenshots.sh`, кадры `build/screenshots/raw/iphone/<locale>/`) и
  экспортируются сюда JPEG шириной 600 px:

  ```bash
  sips -s format jpeg -s formatOptions 78 --resampleWidth 600 <raw>/<n>-<scene>.png --out public/screenshots/<locale>/<n>.jpg
  ```

## SEO

- `index.html` — заголовок, описание, Open Graph (`public/og.png` — обложка App Store из
  `frame_screenshots.swift`, 1200 px) и JSON-LD `MobileApplication` (без рейтинга, пока нет оценок).
- `src/components/Seo.tsx` — заголовок страницы, `canonical` и `hreflang` для текущего языка (`?lang=`).
- `public/robots.txt` и `public/sitemap.xml` — все страницы × 17 языков с альтернативами. Новая
  страница или язык — обновить `sitemap.xml` (и `lastmod`).
