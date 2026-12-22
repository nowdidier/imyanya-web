import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPostViewsTooltip,
  computeMatchedPostViews,
  resolvePostDateWindow,
  sanitizeDailyVisitorsMap,
  sumVisitorsForDateRange,
  toKigaliDayKey,
} from "./siteVisitorUtils.js";

test("toKigaliDayKey normalizes plain YYYY-MM-DD and UTC ISO timestamps to Africa/Kigali", () => {
  assert.equal(toKigaliDayKey("2026-12-21"), "2026-12-21");
  // 2026-12-20 23:30 UTC is 2026-12-21 01:30 in Africa/Kigali (UTC+2)
  assert.equal(toKigaliDayKey("2026-12-20T23:30:00Z"), "2026-12-21");
  assert.equal(toKigaliDayKey("2026-12-20T12:00:00Z"), "2026-12-20");
  assert.equal(toKigaliDayKey("2026-02-30"), null);
  assert.equal(toKigaliDayKey("not-a-date"), null);
  assert.equal(toKigaliDayKey(null), null);
});

test("resolvePostDateWindow caps active future deadline at today and closes ended posts at deadline", () => {
  const now = new Date("2026-12-21T10:00:00Z");

  const openPost = resolvePostDateWindow(
    { publishedAt: "2026-12-18T08:00:00Z", deadline: "2026-12-30" },
    now
  );
  assert.equal(openPost.isValidWindow, true);
  assert.equal(openPost.startDay, "2026-12-18");
  assert.equal(openPost.endDay, "2026-12-21");

  const closedPost = resolvePostDateWindow(
    { createAt: "2026-12-10T08:00:00Z", deadline: "2026-12-15" },
    now
  );
  assert.equal(closedPost.isValidWindow, true);
  assert.equal(closedPost.startDay, "2026-12-10");
  assert.equal(closedPost.endDay, "2026-12-15");

  const futurePost = resolvePostDateWindow(
    { publishedAt: "2026-12-25", deadline: "2026-12-31" },
    now
  );
  assert.equal(futurePost.isValidWindow, false);
});

test("sumVisitorsForDateRange sums only real recorded positive integer days inclusively", () => {
  const map = sanitizeDailyVisitorsMap({
    "2026-12-18": 12,
    "2026-12-19": 15,
    "2026-12-20": 0,
    "2026-12-21": 8,
    "2026-12-22": 99,
    "bad-key": 500,
    "2026-12-17": -5,
  });

  assert.equal(sumVisitorsForDateRange(map, "2026-12-18", "2026-12-21"), 35);
  assert.equal(sumVisitorsForDateRange(map, "2026-12-19", "2026-12-19"), 15);
  assert.equal(sumVisitorsForDateRange(map, "2026-12-01", "2026-12-05"), 0);
  assert.equal(sumVisitorsForDateRange(map, "2026-12-21", "2026-12-18"), 0);
});

test("computeMatchedPostViews uses max of recorded direct post views and website visitors in post window", () => {
  const now = new Date("2026-12-21T10:00:00Z");
  const visitors = {
    "2026-12-18": 20,
    "2026-12-19": 25,
    "2026-12-20": 30,
    "2026-12-21": 10,
  };

  // Visitor window sum = 20 + 25 + 30 + 10 = 85 > raw 4
  assert.equal(
    computeMatchedPostViews({
      itemViewsCount: 4,
      dailyVisitorsMap: visitors,
      item: { publishedAt: "2026-12-18", deadline: "2026-12-30" },
      now,
    }),
    85
  );

  // Ended on 2026-12-19 -> visitor sum = 20 + 25 = 45
  assert.equal(
    computeMatchedPostViews({
      itemViewsCount: 2,
      dailyVisitorsMap: visitors,
      item: { createAt: "2026-12-18", deadline: "2026-12-19" },
      now,
    }),
    45
  );

  // Raw post views higher than tracked visitors -> preserve real higher count
  assert.equal(
    computeMatchedPostViews({
      itemViewsCount: 120,
      dailyVisitorsMap: visitors,
      item: { publishedAt: "2026-12-21", deadline: "2026-12-30" },
      now,
    }),
    120
  );

  // No tracked visitors and 0 raw views -> strictly 0 (never fabricated)
  assert.equal(
    computeMatchedPostViews({
      itemViewsCount: 0,
      dailyVisitorsMap: {},
      item: { publishedAt: "2026-12-21", deadline: "2026-12-30" },
      now,
    }),
    0
  );
});

test("buildPostViewsTooltip clearly states the exact tracking window", () => {
  const now = new Date("2026-12-21T10:00:00Z");
  assert.equal(
    buildPostViewsTooltip({ publishedAt: "2026-12-21", deadline: "2026-12-30" }, now),
    "Matches website accesses recorded on 2026-12-21"
  );
  assert.equal(
    buildPostViewsTooltip({ publishedAt: "2026-12-18", deadline: "2026-12-20" }, now),
    "Matches website accesses recorded from 2026-12-18 to 2026-12-20 (closed)"
  );
  assert.equal(
    buildPostViewsTooltip({ publishedAt: "2026-12-18", deadline: "2026-12-29" }, now),
    "Matches website accesses recorded from 2026-12-18 to 2026-12-21 (to date)"
  );
});
