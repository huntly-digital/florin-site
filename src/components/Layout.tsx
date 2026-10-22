import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { APP_STORE_URL, APPLE_EULA_URL, SUPPORT_EMAIL } from "../config";
import { languages, useI18n, type Lang } from "../i18n";
import { setTheme, useTheme, type Theme } from "../theme";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { to: "/guide", label: t.nav.guide },
    { to: "/support", label: t.nav.support },
    { to: "/privacy", label: t.nav.privacy },
    { to: "/terms", label: t.nav.terms },
  ];

  return (
    <header className={`site-header${open ? " is-open" : ""}`}>
      <div className="container header-row">
        <Link to="/" className="brand" aria-label="Florin">
          <img src="/icon.png" alt="" width="32" height="32" />
          <span>Florin</span>
        </Link>
        <nav className="header-nav" aria-label={t.nav.menu}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeSwitch />
          <LanguageSelect />
          <a className="button button-small" href={APP_STORE_URL}>
            {t.nav.download}
          </a>
          <button
            className="menu-button"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <nav className="mobile-nav container" aria-label={t.nav.menu}>
        <NavLink to="/" end>
          {t.nav.home}
        </NavLink>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
        <div className="mobile-settings">
          <LanguageSelect />
          <ThemeSwitch />
        </div>
      </nav>
    </header>
  );
}

const themeOptions: { value: Theme; path: string }[] = [
  { value: "system", path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 0v18" },
  {
    value: "light",
    path: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  },
  { value: "dark", path: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" },
];

/** Auto / light / dark, each a button: one tap, no cycling to guess through. */
function ThemeSwitch() {
  const { t } = useI18n();
  const theme = useTheme();
  return (
    <div className="theme-switch" role="radiogroup" aria-label={t.theme.label}>
      {themeOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={theme === option.value}
          aria-label={t.theme[option.value]}
          title={t.theme[option.value]}
          onClick={() => setTheme(option.value)}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d={option.path} />
          </svg>
        </button>
      ))}
    </div>
  );
}

export function LanguageSelect() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="language-select">
      <GlobeIcon />
      <span className="visually-hidden">{t.nav.language}</span>
      <select value={lang} onChange={(event) => setLang(event.target.value as Lang)}>
        {languages.map((language) => (
          <option key={language.code} value={language.code} lang={language.code}>
            {language.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <img src="/icon.png" alt="" width="32" height="32" />
            <span>Florin</span>
          </Link>
          <p>{t.footer.tagline}</p>
          <AppStoreButton />
        </div>
        <div>
          <h2>{t.footer.product}</h2>
          <Link to="/">{t.nav.home}</Link>
          <Link to="/guide">{t.nav.guide}</Link>
          <Link to="/support">{t.nav.support}</Link>
        </div>
        <div>
          <h2>{t.footer.legal}</h2>
          <Link to="/privacy">{t.nav.privacy}</Link>
          <Link to="/terms">{t.nav.terms}</Link>
          <a href={APPLE_EULA_URL}>{t.footer.eula}</a>
        </div>
        <div>
          <h2>{t.footer.contact}</h2>
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          <LanguageSelect />
        </div>
      </div>
      <div className="container footer-bottom">
        <span>{t.footer.madeBy}</span>
        <span>{t.footer.rights}</span>
      </div>
    </footer>
  );
}

export function AppStoreButton({ large = false }: { large?: boolean }) {
  const { t } = useI18n();
  return (
    <a className={`store-button${large ? " store-button-large" : ""}`} href={APP_STORE_URL}>
      <AppleIcon />
      <span>
        <small>{t.appStore.badgeTop}</small>
        <strong>{t.appStore.badgeBottom}</strong>
      </span>
    </a>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.73c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.17-1.54 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.14.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.28-.87-2.3-3.47zM14.2 6.26c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.64-1.05 1.68-.92 2.67.97.07 1.96-.49 2.56-1.22z" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  );
}
