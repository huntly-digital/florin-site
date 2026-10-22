/** Rate sources the app offers (FlorinCore/Rates/RateProviderID.swift), for Settings → Rate Sources. */
export type Kind = "fiat" | "crypto" | "metal";
export type Frequency = "daily" | "twiceDaily" | "live";

export interface Source {
  name: string;
  url: string;
  kinds: Kind[];
  frequency: Frequency;
  /** Kinds this source is the default for (`RateSourceSelection.recommended`). */
  defaultFor: Kind[];
}

export const sources: Source[] = [
  { name: "ExchangeRate-API", url: "https://www.exchangerate-api.com", kinds: ["fiat"], frequency: "daily", defaultFor: ["fiat"] },
  { name: "Frankfurter (ECB)", url: "https://frankfurter.dev", kinds: ["fiat"], frequency: "daily", defaultFor: [] },
  {
    name: "Fawaz Currency API",
    url: "https://github.com/fawazahmed0/exchange-api",
    kinds: ["fiat", "crypto", "metal"],
    frequency: "daily",
    defaultFor: ["metal"],
  },
  { name: "FloatRates", url: "https://www.floatrates.com", kinds: ["fiat"], frequency: "twiceDaily", defaultFor: [] },
  { name: "Coinbase", url: "https://www.coinbase.com", kinds: ["fiat", "crypto"], frequency: "live", defaultFor: ["crypto"] },
  { name: "Binance", url: "https://www.binance.com", kinds: ["crypto"], frequency: "live", defaultFor: [] },
  { name: "CoinGecko", url: "https://www.coingecko.com", kinds: ["crypto"], frequency: "live", defaultFor: [] },
  { name: "Gold API", url: "https://gold-api.com", kinds: ["metal"], frequency: "live", defaultFor: [] },
];

export const kinds: Kind[] = ["fiat", "crypto", "metal"];
