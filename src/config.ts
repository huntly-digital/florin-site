/** Addresses and dates shown across the site. */
export const SITE_URL = "https://goflorin.app";
export const SUPPORT_EMAIL = "support@huntly.digital";
export const APP_STORE_URL = "https://apps.apple.com/app/id6825271830";
export const APPLE_EULA_URL = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

/** "Last updated" of the privacy policy and the terms; bump when their text changes. */
export const POLICY_DATE = new Date(Date.UTC(2026, 9, 22));

/** Screenshot folders in public/screenshots are named by App Store locale (scripts/screenshots.sh in the app repo); the other languages use their own code. */
export const SCREENSHOT_LOCALES: Partial<Record<string, string>> = {
  en: "en-US",
  de: "de-DE",
  fr: "fr-FR",
  nl: "nl-NL",
  es: "es-ES",
};
/** Bumped with every reshoot: /screenshots/ is cached as immutable (vercel.json). */
export const SHOTS_VERSION = "1.1";
