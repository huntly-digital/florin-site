# Florin — сайт

Сайт приложения Florin (Huntly Digital): главная, руководство, поддержка, политика
конфиденциальности, условия использования. React + Vite + TypeScript, 17 языков, деплой на Vercel.
Само приложение — в `huntly-digital/florin-currency`.

Менеджер пакетов — [bun](https://bun.sh) (`bun.lock`).

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # проверка типов, сборка и предрендер всех страниц в dist/
bun run preview  # http://localhost:4173 — собранный сайт, как на Vercel
```

## Деплой

Vercel: импортировать репозиторий, настройки сборки — в `vercel.json`: установка
`bun install --frozen-lockfile`, сборка `bun run build` в `dist/`, `cleanUrls` (`/de/guide` отдаётся
из `dist/de/guide.html`), `trailingSlash: false`, неизвестный адрес — `404.html` с кодом 404.
Домен — `goflorin.app` (куплен в Cloudflare, DNS там же, подключён в настройках проекта Vercel).
Сайт рассчитан на всю линейку Florin: сейчас это конвертер, позже здесь же появятся Florin Expenses
(`/expenses`) и общая главная. Прежний адрес `florin.huntly.digital` постоянно (308) перенаправляет
на тот же путь на `goflorin.app` — правило с `has: host` в `vercel.json`; поддомен должен оставаться
подключённым к проекту Vercel, иначе редирект перестанет работать. Адрес сайта в коде — `SITE_URL`
в `src/config.ts` (и в `index.html`, `public/robots.txt`).

Адреса для App Store Connect: `https://<домен>/support` (Support URL) и `https://<домен>/privacy`
(Privacy Policy URL); на другом языке — `https://<домен>/de/support`.

## Устройство

- `src/pages/` — страницы: `Home`, `Guide`, `Support`, `Legal` (политика и условия), `NotFound`.
- `src/i18n/locales/<lang>.json` — тексты на 17 языках приложения; структура у всех как у
  `en.json`. Новый ключ — во все словари. Язык задаёт адрес (см. «Адреса и языки»).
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

## Адреса и языки

Английский — в корне (`/`, `/guide`), остальные 16 языков — под своим кодом (`/de`, `/de/guide`,
`/zh-Hant/privacy`). Раньше язык выбирался через `?lang=de`, но Vercel отдаёт статику по пути, а не по
query: один файл на адрес нельзя было бы сделать разным для разных языков, и краулеры без JS видели бы
только английский. Поэтому язык — часть пути, и у каждой страницы на каждом языке свой HTML-файл.

- Старые ссылки `?lang=` работают: `vercel.json` перенаправляет точные коды (`/guide?lang=de` →
  `/de/guide`, 308), остальное (`?lang=de-AT`, `?lang=zh-TW`) ловит клиент (`src/main.tsx`) и уходит на
  нужный адрес. Язык из `?lang=` запоминается, как раньше.
- На английском адресе посетителя, который раньше выбрал другой язык (localStorage) или у которого
  браузер на другом языке, клиент переводит на его язык. Выбор «English» в меню запоминается и это
  отключает. Адрес с префиксом языка всегда показывает свой язык.
- Переключатель языка меняет адрес; внутренние ссылки строит `path()` из `useI18n()`.

## Предрендер

`bun run build` после обычной сборки собирает `src/entry-server.tsx` для Node (`vite build --ssr`) и
запускает `scripts/prerender.mjs`: тот рендерит `react-dom/server` каждую страницу (`pages` в
`src/i18n`) на каждом языке в `dist/<путь>.html` — с `<html lang>`, `<title>`, `description`,
`canonical`, `hreflang`, Open Graph и текстом страницы в разметке, — плюс `404.html` и `sitemap.xml`.
В браузере `src/main.tsx` загружает словарь языка из адреса и гидрирует готовую разметку
(`hydrateRoot`); пустой `404.html` рендерится с нуля. Тема в HTML всегда «Авто», сохранённая
подхватывается сразу после гидрации (тёмную до первой отрисовки по-прежнему ставит скрипт в `index.html`).

Код, который выполняется при рендере, не должен трогать `window`/`document`/`localStorage` вне
эффектов, иначе предрендер упадёт или гидрация разойдётся с разметкой.

## SEO

- `index.html` — заголовок, описание, Open Graph (`public/og.png` — обложка App Store из
  `frame_screenshots.swift`, 1200 px) и JSON-LD `MobileApplication` (без рейтинга, пока нет оценок).
- `src/seo.ts` — заголовок, описание, `canonical` и `hreflang` страницы; их пишет в HTML предрендер и
  обновляет при переходах `src/components/Seo.tsx`. Описание главной — `meta.description` словаря,
  остальных — из текста страницы, до ~160 символов.
- `public/robots.txt`; `sitemap.xml` генерирует предрендер (все страницы × 17 языков с альтернативами),
  новая страница или язык попадают в него сами.
