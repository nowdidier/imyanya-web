import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_POST_VIEW_KEY_LENGTH,
  buildPerPostViewsTooltip,
  resolvePerPostViewCount,
  sanitizePostViewKey,
  sanitizePostViewsMap,
} from "./postViewsUtils.js";

test("sanitizePostViewKey produces Firestore-safe unique keys even for long or special slugs", () => {
  assert.equal(sanitizePostViewKey(""), "");
  assert.equal(sanitizePostViewKey("software-engineer-kigali_2026"), "software-engineer-kigali_2026");

  const longA = `opp-${"software-engineer-kigali-".repeat(8)}a`;
  const longB = `opp-${"software-engineer-kigali-".repeat(8)}b`;
  const keyA = sanitizePostViewKey(longA);
  const keyB = sanitizePostViewKey(longB);

  assert.ok(keyA.length > 0 && keyA.length <= MAX_POST_VIEW_KEY_LENGTH);
  assert.ok(keyB.length > 0 && keyB.length <= MAX_POST_VIEW_KEY_LENGTH);
  assert.match(keyA, /^[a-zA-Z0-9_-]+$/);
  assert.match(keyB, /^[a-zA-Z0-9_-]+$/);
  assert.notEqual(keyA, keyB);
});

test("resolvePerPostViewCount keeps each post's real view count independent", () => {
  const postViewsMap = sanitizePostViewsMap({
    "post-alpha": 14,
    "post-beta": 3,
    "post-zero": 0,
    "post-neg": -5,
  });

  assert.equal(
    resolvePerPostViewCount({ slug: "post-alpha", itemViewsCount: 0, postViewsMap }),
    14
  );
  assert.equal(
    resolvePerPostViewCount({ slug: "post-beta", itemViewsCount: 0, postViewsMap }),
    3
  );
  assert.equal(
    resolvePerPostViewCount({ slug: "post-gamma", itemViewsCount: 0, postViewsMap }),
    0
  );
  assert.equal(
    resolvePerPostViewCount({ slug: "post-beta", itemViewsCount: 9, postViewsMap }),
    9
  );
  assert.notEqual(
    resolvePerPostViewCount({ slug: "post-alpha", itemViewsCount: 0, postViewsMap }),
    resolvePerPostViewCount({ slug: "post-beta", itemViewsCount: 0, postViewsMap })
  );
});

test("buildPerPostViewsTooltip reflects per-post real views", () => {
  assert.equal(buildPerPostViewsTooltip(1), "1 view recorded for this post on Imyanya");
  assert.equal(buildPerPostViewsTooltip(42), "42 views recorded for this post on Imyanya");
  assert.equal(buildPerPostViewsTooltip(0), "Views recorded for this post on Imyanya");
});
