/**
 * Sample rates for the home page demos (the scanner in the hero, the "Try it" converter): units per
 * 1 USD, rounded, December 2026. They never change and nothing is fetched; the page says so. The app
 * itself downloads live rates from the source the user picks (src/data/sources.ts).
 */
import type { Lang } from "../i18n";

export const rates = {
  USD: 1,
  EUR: 0.86,
  GBP: 0.76,
  JPY: 155,
  THB: 32.3,
  TRY: 42.5,
  CHF: 0.8,
  AUD: 1.52,
  CAD: 1.4,
  MXN: 18.3,
  AED: 3.6725,
  PLN: 3.65,
  BRL: 5.35,
  IDR: 16600,
  VND: 26300,
  UAH: 42,
  RUB: 78,
  KRW: 1460,
  CNY: 7.08,
  TWD: 31.2,
} as const;

export type Code = keyof typeof rates;

export const codes = Object.keys(rates) as Code[];

/** The money a visitor most likely thinks in, by page language. */
export const homeCurrency: Record<Lang, Code> = {
  en: "USD",
  de: "EUR",
  es: "EUR",
  fr: "EUR",
  id: "IDR",
  it: "EUR",
  nl: "EUR",
  pl: "PLN",
  "pt-BR": "BRL",
  tr: "TRY",
  vi: "VND",
  uk: "UAH",
  ru: "RUB",
  ja: "JPY",
  ko: "KRW",
  "zh-Hans": "CNY",
  "zh-Hant": "TWD",
};

/**
 * Price tags the hero scanner reads, written as they hang in a shop abroad; `item` indexes
 * `demo.items` of the dictionary. The hero shows the first three that aren't in the visitor's money.
 */
export const tags: { code: Code; amount: number; text: string; item: number }[] = [
  { code: "EUR", amount: 24.9, text: "€24.90", item: 0 },
  { code: "THB", amount: 890, text: "฿890", item: 1 },
  { code: "JPY", amount: 1200, text: "¥1,200", item: 2 },
  { code: "USD", amount: 18.5, text: "$18.50", item: 3 },
];
