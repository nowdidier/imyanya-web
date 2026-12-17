import test from "node:test";
import assert from "node:assert/strict";
import { getSeoForPath } from "./routeSeoUtils.js";

test("valid career tool routes remain indexable with canonical metadata", () => {
  const seo = getSeoForPath("/career-tools/salary-calculator");
  assert.notEqual(seo.noindex, true);
  assert.equal(seo.canonicalPath, "/career-tools/salary-calculator");
  assert.ok(seo.tool);
});

test("unknown /career-tools/:slug routes are marked noindex to prevent soft-404 indexing", () => {
  const seo = getSeoForPath("/career-tools/does-not-exist-test");
  assert.equal(seo.noindex, true);
  assert.equal(seo.canonicalPath, "/career-tools/does-not-exist-test");
});

test("unknown career advice slugs and auth/private routes are marked noindex", () => {
  assert.equal(getSeoForPath("/rwanda-career-advice/missing-article").noindex, true);
  assert.equal(getSeoForPath("/dang-nhap").noindex, true);
  assert.equal(getSeoForPath("/bang-dieu-khien").noindex, true);
  assert.equal(getSeoForPath("/non-existent-route").noindex, true);
});
