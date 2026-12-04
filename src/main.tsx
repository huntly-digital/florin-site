import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App, routerFuture } from "./App";
import { I18nProvider, load, localePath, match, parsePath, preferred, store, type Lang } from "./i18n";
import "./styles.css";

const { pathname, search, hash } = window.location;
const { lang, page } = parsePath(pathname);

/** Language the visitor should see instead of this address's: an old `?lang=` link (Vercel redirects the
 * exact codes, this catches the rest), or, on an English page, their last choice or browser language. */
function redirectTarget(): Lang | undefined {
  const queried = new URLSearchParams(search).get("lang");
  if (queried) {
    const lang = match(queried);
    if (lang) store(lang);
    return lang;
  }
  return lang === "en" ? preferred() : undefined;
}

const target = redirectTarget();
if (target && target !== lang) {
  window.location.replace(localePath(target, page) + hash);
} else {
  load(lang).then((t) => {
    const root = document.getElementById("root")!;
    const app = (
      <StrictMode>
        <BrowserRouter future={routerFuture}>
          <I18nProvider initial={{ lang, t }}>
            <App />
          </I18nProvider>
        </BrowserRouter>
      </StrictMode>
    );
    // Prerendered pages are hydrated; 404.html ships an empty root and is rendered here.
    if (root.hasChildNodes()) {
      hydrateRoot(root, app);
    } else {
      createRoot(root).render(app);
    }
  });
}
