import { Link } from "react-router-dom";
import { AppStoreButton } from "../components/Layout";
import { kinds, sources } from "../data/sources";
import { useI18n, type Lang } from "../i18n";

/** Screenshot folders are named by App Store locale (scripts/screenshots.sh). */
const screenshotLocale: Partial<Record<Lang, string>> = {
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  nl: "nl-NL",
  es: "es-ES",
};

/** Bumped with every reshoot: /screenshots/ is cached as immutable (vercel.json). */
const SHOTS_VERSION = "1.1";

function shot(lang: Lang, index: number) {
  return `/screenshots/${screenshotLocale[lang] ?? lang}/${index}.jpg?v=${SHOTS_VERSION}`;
}

/** "First line\nsecond line" as one heading with a line break. */
function lines(text: string) {
  return text.split("\n").map((line, index) => (
    <span key={line}>
      {index > 0 && <br />}
      {line}
    </span>
  ));
}

export function Home() {
  const { t, lang, path } = useI18n();
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <h1>{lines(t.hero.title)}</h1>
            <p className="lede">{t.hero.lede}</p>
            <AppStoreButton large />
            <p className="note">{t.hero.note}</p>
          </div>
          <div className="hero-phones">
            <img className="phone phone-back" src={shot(lang, 1)} alt="" />
            <img className="phone phone-front" src={shot(lang, 2)} alt={t.gallery.captions[1]} />
          </div>
        </div>
      </section>

      <section className="section" id="scanner">
        <div className="container">
          <header className="section-header">
            <p className="eyebrow">{t.scanner.eyebrow}</p>
            <h2>{t.scanner.title}</h2>
          </header>
          <ol className="feature-grid steps">
            {t.scanner.steps.map((step, index) => (
              <li className="card feature" key={step.title}>
                <span className="feature-icon">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="fine-print steps-note">{t.scanner.note}</p>
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <header className="section-header">
            <h2>{t.features.title}</h2>
            <p className="lede">{t.features.lede}</p>
          </header>
          <div className="feature-grid">
            {t.features.items.map((item, index) => (
              <article className="card feature" key={item.title}>
                <span className="feature-icon">{featureIcons[index]}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section gallery-section">
        <div className="container">
          <header className="section-header">
            <h2>{t.gallery.title}</h2>
          </header>
          <div className="gallery">
            {t.gallery.captions.map((caption, index) => (
              <figure key={caption}>
                <img className="phone" src={shot(lang, index + 1)} alt={caption} loading="lazy" />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="sources">
        <div className="container">
          <header className="section-header">
            <h2>{t.sources.title}</h2>
            <p className="lede">{t.sources.lede}</p>
          </header>
          <div className="source-grid">
            {kinds.map((kind) => (
              <article className="card source-card" key={kind}>
                <h3>{t.sources.kinds[kind]}</h3>
                <ul>
                  {sources
                    .filter((source) => source.kinds.includes(kind))
                    .map((source) => (
                      <li key={source.name}>
                        <a href={source.url} rel="noopener">
                          {source.name}
                        </a>
                        <span className="source-meta">
                          {t.sources.frequency[source.frequency]}
                          {source.defaultFor.includes(kind) && <em className="badge">{t.sources.default}</em>}
                        </span>
                      </li>
                    ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="fine-print">{t.sources.note}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card privacy-card">
            <span className="feature-icon">{lockIcon}</span>
            <div>
              <h2>{t.privacyTeaser.title}</h2>
              <p>{t.privacyTeaser.text}</p>
              <Link to={path("/privacy")}>{t.privacyTeaser.link} →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section cta">
        <div className="container cta-inner">
          <img src="/icon.png" alt="" width="88" height="88" />
          <h2>{t.cta.title}</h2>
          <p className="lede">{t.cta.text}</p>
          <AppStoreButton large />
        </div>
      </section>
    </>
  );
}

const icon = (path: string) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
  </svg>
);

const featureIcons = [
  icon("M4 5h16v4H4zM4 11h16v4H4zM4 17h16v2H4z"),
  icon("M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"),
  icon("M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 20h.01M3 3l18 18"),
  icon("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 8h4.5a2 2 0 0 1 0 4H9zm0 4h5a2 2 0 0 1 0 4H9zM11 6.5V8M11 16v1.5"),
  icon("M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4"),
  icon("M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-1.2-1-1.5-1-2.5 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.1-4-7.5-9-7.5zM7.5 11h.01M10 7.5h.01M15 7.5h.01"),
];

const lockIcon = icon("M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3");
