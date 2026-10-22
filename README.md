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
- `public/screenshots/<App Store locale>/1–3.jpg` — скриншоты iPhone. Снимаются в репозитории
  приложения (`scripts/screenshots.sh`, кадры `build/screenshots/raw/iphone/<locale>/`) и
  экспортируются сюда JPEG шириной 600 px:

  ```bash
  sips -s format jpeg -s formatOptions 78 --resampleWidth 600 <raw>/1-converter.png --out public/screenshots/<locale>/1.jpg
  ```
