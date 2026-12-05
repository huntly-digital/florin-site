/** Arithmetic and money formatting shared by the home page demos (build time and the browser). */
import { rates, type Code } from "../data/rates";

/** `amount` of `from` in `to`, at the sample rates. */
export const convert = (amount: number, from: Code, to: Code) => (amount / rates[from]) * rates[to];

/** The locale's decimal mark: "." or ",". */
export const decimalMark = (lang: string) =>
  new Intl.NumberFormat(lang).formatToParts(1.5).find((part) => part.type === "decimal")?.value ?? ".";

/** Money in the visitor's format; whole units once it reaches four digits, like a price tag. */
export const money = (lang: string, value: number, code: string) => {
  const digits = Math.abs(value) >= 1000 ? { maximumFractionDigits: 0, minimumFractionDigits: 0 } : {};
  return new Intl.NumberFormat(lang, { style: "currency", currency: code, ...digits }).format(value);
};

/** "1,234" and "1.234,5" alike: with both marks the last one is decimal; a lone mark followed by
 * exactly three digits groups thousands unless it is the locale's own decimal mark. */
function toNumber(token: string, decimal: string): number {
  const marks = token.match(/[.,]/g) ?? [];
  let mark: string | undefined;
  if (new Set(marks).size === 2) mark = marks[marks.length - 1];
  else if (marks.length === 1 && (marks[0] === decimal || !/[.,]\d{3}$/.test(token))) mark = marks[0];
  const [whole, fraction = ""] = mark ? [token.slice(0, token.lastIndexOf(mark)), token.slice(token.lastIndexOf(mark) + 1)] : [token];
  return Number(`${whole.replace(/[.,]/g, "")}.${fraction}`);
}

/**
 * A sum typed like in the app: + − × ÷ (or * / x :), multiplication before addition, `decimal` as
 * the decimal mark. A trailing operator is ignored while typing. NaN if it isn't a sum.
 */
export function evaluate(text: string, decimal = "."): number {
  const source = text
    .replace(/[\s  ']/g, "")
    .replace(/[×xX*]/g, "*")
    .replace(/[÷:/]/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/[-+*/]+$/, "");
  const tokens = source.match(/\d[\d.,]*|[.,]\d+|[-+*/]|./g) ?? [];
  let index = 0;
  const factor = (): number => {
    const token = tokens[index++];
    if (token === "-") return -factor();
    return token && /\d/.test(token) ? toNumber(token, decimal) : NaN;
  };
  const term = () => {
    let value = factor();
    while (tokens[index] === "*" || tokens[index] === "/") value = tokens[index++] === "*" ? value * factor() : value / factor();
    return value;
  };
  let value = term();
  while (tokens[index] === "+" || tokens[index] === "-") value = tokens[index++] === "+" ? value + term() : value - term();
  return index === tokens.length && Number.isFinite(value) ? value : NaN;
}

/** What the demo converter shows for `text` typed in `from`: the result, "= 279" under a sum, the rate. */
export function describe(lang: string, text: string, from: Code, to: Code) {
  const amount = evaluate(text, decimalMark(lang));
  const valid = !Number.isNaN(amount);
  return {
    valid,
    result: valid ? money(lang, convert(amount, from, to), to) : "—",
    sum: valid && /\d\s*[-+×xX*÷:/−]/.test(text) ? `= ${new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(amount)}` : "",
    rate: `1 ${from} = ${new Intl.NumberFormat(lang, { maximumSignificantDigits: 4 }).format(convert(1, from, to))} ${to}`,
  };
}
