// Self-check of the demo calculator: `bun src/scripts/converter.check.ts` (prints "ok").
import assert from "node:assert/strict";
import { convert, evaluate } from "./converter";

assert.equal(evaluate("89×3+12"), 279);
assert.equal(evaluate("89*3+12"), 279);
assert.equal(evaluate("100 + 20 × 3"), 160);
assert.equal(evaluate("10 ÷ 4 − 1"), 1.5);
assert.equal(evaluate("-5+2"), -3);
assert.equal(evaluate("89×3+"), 267);
assert.equal(evaluate("1,234.5"), 1234.5);
assert.equal(evaluate("1.234,5", ","), 1234.5);
assert.equal(evaluate("12,5", ","), 12.5);
assert.equal(evaluate("12,5"), 12.5);
assert.equal(evaluate("1.200", ","), 1200);
assert.equal(evaluate("1,200"), 1200);
assert.equal(evaluate("45 000"), 45000);
assert.ok(Number.isNaN(evaluate("")));
assert.ok(Number.isNaN(evaluate("abc")));
assert.ok(Number.isNaN(evaluate("5/0")));
assert.equal(evaluate("3++"), 3);
assert.equal(convert(86, "EUR", "USD"), 100);
console.log("ok");
