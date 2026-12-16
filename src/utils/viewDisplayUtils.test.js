import test from "node:test";
import assert from "node:assert/strict";

import { formatPublicViewCount } from "./viewDisplayUtils.js";

test("formatPublicViewCount hides zero, negative, and non-numeric view counts", () => {
  assert.equal(formatPublicViewCount(0), null);
  assert.equal(formatPublicViewCount("0"), null);
  assert.equal(formatPublicViewCount(-5), null);
  assert.equal(formatPublicViewCount(null), null);
  assert.equal(formatPublicViewCount(undefined), null);
  assert.equal(formatPublicViewCount(NaN), null);
});

test("formatPublicViewCount formats real positive counts accurately", () => {
  assert.equal(formatPublicViewCount(1), "1 view");
  assert.equal(formatPublicViewCount(2), "2 views");
  assert.equal(formatPublicViewCount(18), "18 views");
  assert.equal(
    formatPublicViewCount(1, { singular: "view", plural: "views" }),
    "1 view"
  );
});
