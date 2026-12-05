/** Cookie consent for Google Analytics: nothing from Google loads until the visitor accepts; the choice is stored in `florin.consent`. */
import { GA_ID } from "../config";

const KEY = "florin.consent";
const banner = document.getElementById("consent")!;

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const save = (choice: string) => {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Private mode: the banner comes back on the next page.
  }
};

const load = () => {
  // Previews and local builds would pollute the stats.
  if (location.hostname !== "goflorin.app") return;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    // gtag.js reads the Arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
};

/** GA's own cookies (`_ga`, `_ga_<id>`) live on the parent domain. */
const forget = () => {
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=.${location.hostname}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
};

const choice = read();
if (choice === "granted") load();
else if (choice !== "denied") banner.hidden = false;

banner.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("[data-choice]");
  if (!button) return;
  const next = button.dataset.choice!;
  const before = read();
  save(next);
  banner.hidden = true;
  if (next === "granted" && before !== "granted") load();
  // A running gtag can't be stopped: drop its cookies and reload without it.
  if (next === "denied" && before === "granted") {
    forget();
    location.reload();
  }
});

document.querySelectorAll("[data-consent-open]").forEach((button) =>
  button.addEventListener("click", () => {
    banner.hidden = false;
    banner.querySelector<HTMLButtonElement>("[data-choice]")?.focus();
  }),
);
