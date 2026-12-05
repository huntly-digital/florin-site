# Florin — сайт

Сайт приложения Florin (Huntly Digital): главная, руководство, поддержка, политика
конфиденциальности, условия использования. Статический сайт на Astro + TypeScript, 17 языков, деплой на Vercel.
Само приложение — в `huntly-digital/florin-currency`.

Менеджер пакетов — [bun](https://bun.sh) (`bun.lock`).

```bash
bun install
bun run dev      # http://localhost:4321
bun run build    # astro check (типы) и сборка всех страниц в dist/
bun run preview  # http://localhost:4321 — собранный dist/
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
в `src/config.ts` (и `site` в `astro.config.ts`, `public/robots.txt`).

Адреса для App Store Connect: `https://<домен>/support` (Support URL) и `https://<домен>/privacy`
(Privacy Policy URL); на другом языке — `https://<домен>/de/support`.

## Устройство

- `src/pages/` — только маршруты: `[...lang].astro` (главная), `[...lang]/<страница>.astro`, `404.astro`,
  `sitemap.xml.ts`. Каждый файл берёт `getStaticPaths` из `langPaths()` и рисует вид из `src/views/`.
- `src/views/` — содержимое страниц: `Home`, `Guide`, `Support`, `Legal` (политика и условия), `NotFound`.
- `src/layouts/Base.astro` — оболочка: `<html lang>`, `<head>` (теги — `src/components/Head.astro`,
  плюс встроенные скрипты темы и языка), шапка, `<main>`, подвал.
- `src/components/` — шапка, подвал, меню языка и темы, кнопка App Store, скриншот, статья;
  для главной — `ScannerDemo` (живой сканер в первом экране) и `TryIt` (калькулятор «Попробуйте»).
- `src/scripts/` — браузерный код: обычный TS в `<script>` компонентов, Astro собирает его в
  `/_astro/*.js` или встраивает. Фреймворка в браузере нет: меню и тема — около 3 КБ на каждой странице,
  на главной ещё около 2 КБ (gzip): калькулятор (`converter.ts`), появление блоков при прокрутке
  (`reveal.ts`), пауза сканера вне экрана. Проверка калькулятора: `bun src/scripts/converter.check.ts`.
- `src/styles/global.css` — все стили. Сканер на главной — чистая CSS-анимация (раздел «Scanner demo»);
  все анимации — только при `prefers-reduced-motion: no-preference`, иначе остаётся неподвижный кадр.
  Блоки `.reveal` прячет только запущенный `reveal.ts` (класс `reveals` на `<html>`), и только те, что
  ниже первого экрана: без JS всё видно сразу.
- `src/i18n/index.ts` — языки, страницы, `localePath`, `match`; `src/i18n/locales/<lang>.json` — тексты
  на 17 языках приложения, структура у всех как у `en.json`. Новый ключ — во все словари, в разметке —
  `dict(lang).раздел.ключ`. Язык задаёт адрес (см. «Адреса и языки»).
- `src/config.ts` — почта поддержки, ссылка на App Store, дата обновления политики и условий
  (`POLICY_DATE` — менять вместе с их текстом).
- `src/data/sources.ts` — источники курсов, как в приложении (`RateProviderID.swift`).
- `src/data/rates.ts` — примерные курсы для демо на главной (сканер и калькулятор; сеть не нужна,
  на странице так и написано), валюта посетителя по языку страницы и ценники сканера.
- `public/screenshots/<App Store locale>/1–6.jpg` — скриншоты iPhone (после пересъёмки поднять
  `SHOTS_VERSION` в `src/components/Screenshot.astro`: папка кешируется как immutable). AVIF и WebP
  рядом с ними делает сборка (интеграция в `astro.config.ts`, sharp), в `dev` — на лету; в репозитории
  только JPEG. Снимаются в репозитории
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
  `/de/guide`, 308), остальное (`?lang=de-AT`, `?lang=zh-TW`) ловит встроенный скрипт в `<head>`
  (`redirect()` из `src/i18n`, его вставляет `Base.astro`) и до отрисовки уходит на нужный адрес. Язык
  из `?lang=` запоминается, как раньше.
- На английском адресе посетителя, который раньше выбрал другой язык (localStorage) или у которого
  браузер на другом языке, клиент переводит на его язык. Выбор «English» в меню запоминается и это
  отключает. Адрес с префиксом языка всегда показывает свой язык.
- Пункты меню языка — обычные ссылки на ту же страницу на другом языке; выбор запоминается
  (`florin.lang`). Внутренние ссылки строит `localePath(lang, page)`.

## Сборка

Astro (`output: "static"`, `build.format: "file"`, `trailingSlash: "never"`) пишет каждую страницу на
каждом языке в `dist/<путь>.html` (`dist/de/guide.html`, `dist/de.html`, `dist/index.html`) — с
`<html lang>`, заголовком, описанием, `canonical`, `hreflang`, Open Graph и всем текстом в разметке, —
плюс `404.html` и `sitemap.xml`. Тема (`florin.theme`) ставится встроенным скриптом до первой отрисовки,
HTML всегда собран как «Авто». `astro preview` отдаёт и `/de/guide`, но правила `vercel.json`
(редиректы, заголовки) проверяются только на Vercel.

Функции `redirect`, `match` (`src/i18n`) и `apply`, `stored` (`src/scripts/theme.ts`) вставляются в
`<head>` своим исходным текстом, поэтому не должны обращаться ни к чему вне себя, кроме аргументов и
глобальных объектов браузера.

## SEO

- `src/i18n/seo/<lang>.json` — заголовок (`<title>`) и описание каждой страницы (`pages.home|guide|support|privacy|terms`),
  описание приложения для JSON-LD (`app.description`) и подпись картинки для соцсетей (`imageAlt`); структура у всех
  как у `en.json`. Google режет по ширине в пикселях: заголовок — до 580 px (Arial 20 px), описание — до 920 px
  (Arial 14 px); держим описания до ~880 px — это ≈ 125–130 символов кириллицей, 140–150 латиницей, ~60 в CJK. Ключевые слова по языкам — в плане (раздел «SEO keywords»). Новая страница — ключ в `pages` всех 17 файлов.
- `src/seo.ts` — `head()` (заголовок, описание, `canonical`, `hreflang`), `structuredData()` (JSON-LD), `ogLocales`,
  `ogImage()`. JSON-LD — один `@graph` на страницу: `Organization` (Huntly Digital), `WebSite`, `MobileApplication`
  (описание на языке страницы, скриншоты из `public/screenshots/`, без рейтинга — оценок пока нет), `WebPage`;
  на внутренних страницах `BreadcrumbList` (названия из `nav`), на `/support` ещё `FAQPage` из `support.faq` словаря —
  тех же вопросов и ответов, что видны на странице (Google требует совпадения). На 404 JSON-LD нет.
- `src/components/Head.astro` — все теги `<head>`: заголовок, описание, `canonical`, `robots`
  (`max-image-preview:large`, на 404 — `noindex`), `hreflang`, Open Graph и Twitter (картинка —
  `https://goflorin.app/og/<язык>/<home|guide|…>.png`, 1200×630, alt из `imageAlt`), JSON-LD, иконки.
- `public/robots.txt` указывает на `sitemap.xml` — `src/pages/sitemap.xml.ts` (все страницы × 17 языков с
  альтернативами и `x-default`); новая страница или язык попадают в него сами. `<lastmod>` — только у политики и
  условий (`POLICY_DATE`): у остальных страниц честной даты изменения нет, а дата сборки ею не является.

## Картинки для ссылок (OG)

`src/pages/og/[lang]/[slug].png.ts` при сборке рисует `dist/og/<язык>/<home|guide|support|privacy|terms>.png`
(1200×630, 85 файлов, ~70 КБ каждый, ~15 с) — по адресу из `ogImage()` в `src/seo.ts`. Макет —
`src/og/render.ts`: satori раскладывает карточку (заголовок и строка под ним из словаря, иконка, скриншот
`2.jpg` языка в рамке телефона) и превращает текст в контуры, sharp растрирует SVG и сжимает PNG до палитры.
Шрифты — npm-пакеты `@fontsource/noto-*` (Noto Serif/Sans, для ja/ko/zh — Noto Sans JP/KR/SC/TC), берутся только
нужные подмножества, системные шрифты не используются. Новая страница: добавить её `slug` и тексты в эндпоинт.

## Аналитика

Google Analytics 4, ресурс «Florin (goflorin.app)» в аккаунте Huntly Digital, поток `G-W9L6SS3D0B` (`GA_ID` в `src/config.ts`).

- Ничего от Google не грузится, пока посетитель не нажмёт «Принять» в баннере (`src/components/Consent.astro`, `src/scripts/consent.ts`). Выбор хранится в `localStorage` под ключом `florin.consent`.
- «Настройки cookies» в подвале открывают баннер снова. Отказ после согласия удаляет cookies `_ga*` и перезагружает страницу.
- Тег подключается только на `goflorin.app`, превью и локальная сборка статистику не пишут.
- Политика конфиденциальности описывает это в разделе «Этот сайт» (`privacy.sections[3]`, якорь `#s4`). Если меняете тексты про аналитику, обновите `POLICY_DATE`.
