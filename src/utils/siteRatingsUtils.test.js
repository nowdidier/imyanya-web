import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFirestoreRatingPayload,
  computeRatingStats,
  getFeedbackChannels,
  mergeSiteRatings,
  sanitizeRatingDraft,
  validateRatingDraft,
} from "./siteRatingsUtils.js";

test("validateRatingDraft accepts valid ratings and enforces bounded string lengths", () => {
  const validResult = validateRatingDraft({
    rating: 5,
    reviewerName: "Alice Uwase",
    reviewerRole: "job_seeker",
    comment: "Found registered RPPA companies and exported my CV in 2 minutes!",
    highlights: ["Easy Job Search", "Free CV Builder"],
    channel: "home_inline",
  });

  assert.equal(validResult.valid, true);
  assert.equal(validResult.cleaned.rating, 5);
  assert.equal(validResult.cleaned.reviewerName, "Alice Uwase");
  assert.deepEqual(validResult.cleaned.highlights, ["Easy Job Search", "Free CV Builder"]);

  const shortResult = validateRatingDraft({ rating: 4, comment: "Hi" });
  assert.equal(shortResult.valid, false);
  assert.ok(shortResult.errors.comment);
});

test("sanitizeRatingDraft clamps rating to 1..5 and falls back safely on unknown roles/channels", () => {
  const clean = sanitizeRatingDraft({
    rating: 99,
    reviewerRole: "admin_spoof",
    channel: "unknown",
    comment: "   Great   platform   ",
  });

  assert.equal(clean.rating, 5);
  assert.equal(clean.reviewerRole, "visitor");
  assert.equal(clean.channel, "home_inline");
  assert.equal(clean.comment, "Great platform");
});

test("buildFirestoreRatingPayload emits strict allowlisted blueprint document", () => {
  const payload = buildFirestoreRatingPayload(
    {
      rating: 4,
      reviewerName: "Jean Bosco",
      reviewerRole: "employer",
      comment: "Easy to explore talent in Kigali.",
      highlights: ["RPPA Business Lookup"],
      channel: "feedback_modal",
    },
    { id: "rate_test_123" }
  );

  assert.equal(payload.docId, "rate_test_123");
  assert.equal(payload.fields.id, "rate_test_123");
  assert.equal(payload.fields.isPublic, true);
  assert.equal(payload.fields.helpfulCount, 0);
  assert.equal(payload.fields.rating, 4);
});

test("computeRatingStats calculates accurate averages and 1-5 breakdowns", () => {
  const stats = computeRatingStats([
    { rating: 5 },
    { rating: 5 },
    { rating: 4 },
    { rating: 2 },
  ]);

  assert.equal(stats.totalCount, 4);
  assert.equal(stats.averageRating, 4.0);
  assert.deepEqual(stats.breakdown, { 5: 2, 4: 1, 3: 0, 2: 1, 1: 0 });
});

test("mergeSiteRatings deduplicates and normalizes backend + Firestore reviews", () => {
  const merged = mergeSiteRatings([
    [
      {
        id: "backend-1",
        rating: 5,
        content: "Very helpful job portal in Rwanda.",
        userDict: { fullName: "Eric N.", avatarUrl: "" },
        createdAt: "2026-12-01T10:00:00Z",
      },
    ],
    [
      {
        id: "rate-2",
        rating: 4,
        reviewerName: "Claudine",
        reviewerRole: "contractor",
        comment: "Easy TIN search.",
        createdAt: "2026-12-05T10:00:00Z",
      },
    ],
  ]);

  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, "rate-2");
  assert.equal(merged[0].reviewerRoleLabel, "Registered Business");
  assert.equal(merged[1].reviewerName, "Eric N.");
});

test("getFeedbackChannels provides safe group, telegram, and email routes without personal phone number", () => {
  const channels = getFeedbackChannels({ rating: 5, message: "Fast CV export" });
  const ids = channels.map((c) => c.id);
  assert.deepEqual(ids, [
    "whatsapp_group",
    "telegram",
    "email",
  ]);
  assert.equal(channels[0].requiresJoinGate, true);
  assert.equal(channels[1].requiresJoinGate, true);
  assert.ok(channels[2].href.startsWith("mailto:nowdidier@gmail.com"));
  assert.ok(!JSON.stringify(channels).includes("0789"));
  assert.ok(!JSON.stringify(channels).includes("789690247"));
});
