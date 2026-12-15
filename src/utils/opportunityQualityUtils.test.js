import test from "node:test";
import assert from "node:assert/strict";

import { OFFICIAL_RWANDA_OPPORTUNITY_PORTALS } from "../data/rwandaOpportunitySources.js";
import {
  normalizeOfficialPortal,
  reconcileUpdatedOpportunities,
} from "../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils.js";
import {
  OPPORTUNITY_PUBLISH_THRESHOLD,
  buildOpportunityFingerprint,
  classifyOpportunityStage,
  isOpportunityExpired,
  scoreOpportunityQuality,
} from "./opportunityQualityUtils.js";

test("all curated OFFICIAL_RWANDA_OPPORTUNITY_PORTALS meet the publish threshold", () => {
  const normalized = OFFICIAL_RWANDA_OPPORTUNITY_PORTALS.map(normalizeOfficialPortal);
  const now = new Date("2026-12-13T00:00:00Z");

  for (const portal of normalized) {
    const decision = classifyOpportunityStage(portal, { now });
    assert.equal(
      decision.stage,
      "PUBLISH",
      `Expected official portal ${portal.id} to PUBLISH, got ${decision.stage} (${decision.score}: ${decision.reasons.join(", ")})`
    );
    assert.ok(decision.score >= OPPORTUNITY_PUBLISH_THRESHOLD);
  }
});

test("thin 30-character scraped opportunity without requirements is held in REVIEW, not auto-published", () => {
  const thinScrape = {
    id: "scrape-thin-1",
    title: "Software Engineer Kigali",
    organization: "Local Employer",
    url: "https://example.org/jobs/1",
    summary: "Apply for this role now asap.",
    descriptionHtml: "<p>Apply for this role now asap.</p>",
  };

  const quality = scoreOpportunityQuality(thinScrape);
  assert.ok(quality.score < OPPORTUNITY_PUBLISH_THRESHOLD);
  assert.ok(quality.reasons.includes("thin-description"));

  const decision = classifyOpportunityStage(thinScrape);
  assert.equal(decision.stage, "REVIEW");
});

test("expired listings, suspicious fee scams, and duplicate records are rejected", () => {
  const now = new Date("2026-12-13T00:00:00Z");

  const expiredJob = {
    id: "exp-1",
    title: "Program Coordinator Kigali",
    organization: "Rwanda NGO",
    url: "https://example.org/jobs/exp-1",
    deadlineLabel: "2026-11-01",
    summary: "Full time program coordinator role in Kigali with competitive benefits.",
  };
  assert.equal(isOpportunityExpired(expiredJob, now), true);
  assert.equal(classifyOpportunityStage(expiredJob, { now }).stage, "REJECT");

  const scamJob = {
    id: "scam-1",
    title: "Data Entry Assistant",
    organization: "Fast Recruit",
    url: "https://example.org/jobs/scam-1",
    summary: "Apply today. Registration fee required via MoMo before interview.",
  };
  const scamDecision = classifyOpportunityStage(scamJob, { now });
  assert.equal(scamDecision.stage, "REJECT");
  assert.equal(scamDecision.score, 0);
  assert.ok(scamDecision.reasons.includes("suspicious-fee-pattern"));

  const fpSet = new Set();
  const richA = {
    id: "rich-a",
    title: "Senior Backend Engineer",
    organization: "Tech Rwanda Ltd",
    organizationDomain: "techrwanda.rw",
    locationLabel: "Kigali, Rwanda",
    eligibility: "3+ years backend engineering experience.",
    deadlineLabel: "2026-12-30",
    url: "https://techrwanda.rw/careers/backend",
    summary:
      "Design and maintain scalable APIs supporting national digital services in Rwanda with mentorship, RSSB benefits, and clear growth tracks.",
    descriptionHtml:
      "<p>Design and maintain scalable APIs supporting national digital services in Rwanda. Responsibilities include API security, database modeling, automated testing, and cross-functional teamwork across Kigali.</p>",
  };
  const richB = { ...richA, id: "rich-b" };

  assert.equal(buildOpportunityFingerprint(richA), buildOpportunityFingerprint(richB));
  assert.equal(
    classifyOpportunityStage(richA, { now, seenFingerprints: fpSet }).stage,
    "PUBLISH"
  );
  const dupDecision = classifyOpportunityStage(richB, {
    now,
    seenFingerprints: fpSet,
  });
  assert.equal(dupDecision.stage, "REJECT");
  assert.ok(dupDecision.reasons.includes("duplicate"));
});

test("reconcileUpdatedOpportunities separates published items from review items", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  const richItem = normalizeOfficialPortal(OFFICIAL_RWANDA_OPPORTUNITY_PORTALS[0]);
  const thinItem = {
    id: "thin-rss-1",
    title: "Accountant Needed",
    organization: "Example Firm",
    url: "https://example.org/acct",
    summary: "Short thirty character blurb.",
    descriptionHtml: "<p>Short thirty character blurb.</p>",
  };
  const expiredItem = {
    ...richItem,
    id: "expired-rss-2",
    title: "Old Procurement Notice",
    deadlineLabel: "2025-01-15",
  };

  const result = reconcileUpdatedOpportunities(
    [richItem, thinItem, expiredItem],
    [],
    { now }
  );

  assert.equal(result.publishedItems.length, 1);
  assert.equal(result.reviewItems.length, 1);
  assert.equal(result.reviewItems[0].id, "thin-rss-1");
  assert.equal(result.stats.publishedCount, 1);
  assert.equal(result.stats.reviewCount, 1);
  assert.equal(result.stats.rejectedCount, 1);
  assert.equal(result.stats.expiredCount, 1);
});
