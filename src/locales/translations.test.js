import test from "node:test";
import assert from "node:assert/strict";
import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  normalizeLanguage,
  translate,
} from "./translations.js";

const flattenKeys = (obj, prefix = "") => {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, next));
    } else {
      keys.push(next);
    }
  }
  return keys.sort();
};

test("SUPPORTED_LANGUAGES defines English, Kinyarwanda, and French", () => {
  const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
  assert.deepEqual(codes, ["en", "rw", "fr"]);
});

test("Every language dictionary matches all English translation keys", () => {
  const enKeys = flattenKeys(TRANSLATIONS.en);
  assert.ok(enKeys.length > 40);

  for (const code of ["rw", "fr"]) {
    const langKeys = flattenKeys(TRANSLATIONS[code]);
    assert.deepEqual(
      langKeys,
      enKeys,
      `Translation key mismatch in "${code}" dictionary`
    );
    for (const key of langKeys) {
      const value = translate(code, key);
      assert.ok(
        typeof value === "string" && value.trim().length > 0,
        `Empty translation for ${code}.${key}`
      );
    }
  }
});

test("translate interpolates variables and falls back gracefully", () => {
  assert.equal(normalizeLanguage("RW"), "rw");
  assert.equal(normalizeLanguage("unknown"), "en");

  const enOpp = translate("en", "opp.opportunitiesCount", { count: 42 });
  assert.equal(enOpp, "42 opportunities");

  const rwOpp = translate("rw", "opp.opportunitiesCount", { count: 42 });
  assert.equal(rwOpp, "amahirwe 42");

  const frOpp = translate("fr", "opp.opportunitiesCount", { count: 42 });
  assert.equal(frOpp, "42 opportunités");

  assert.equal(translate("rw", "missing.key"), "missing.key");
});
