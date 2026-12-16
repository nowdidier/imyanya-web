import test from "node:test";
import assert from "node:assert/strict";

import careerArticles from "../data/rwandaCareerArticles.js";
import {
  computeArticleWordCount,
  enrichCareerArticle,
  evaluateArticleQuality,
  getRelatedArticles,
} from "./articleQualityUtils.js";

test("career articles enrich cleanly without duplicate province/category boilerplate", () => {
  assert.equal(careerArticles.length >= 135, true);

  let indexableCount = 0;
  let expansionCount = 0;

  for (const article of careerArticles) {
    const quality = evaluateArticleQuality(article);
    assert.ok(typeof quality.qualityScore === "number");
    assert.ok(["flagship", "verified", "needs-expansion"].includes(quality.tier));
    if (quality.indexable) indexableCount += 1;
    else expansionCount += 1;

    const enriched = enrichCareerArticle(article, careerArticles);
    assert.ok(enriched, `missing enriched output for ${article.slug}`);
    assert.ok(enriched.editorialMeta?.lastReviewed, `missing editorial metadata for ${article.slug}`);
    assert.ok(enriched.editorialMeta?.methodology, `missing methodology attribution for ${article.slug}`);
    assert.ok(enriched.officialLinks?.length >= 2, `missing official Rwanda resources for ${article.slug}`);
    assert.equal(enriched.relatedArticles.length, 3, `expected 3 related guides for ${article.slug}`);
    assert.equal(enriched.wordCount, quality.rawWordCount);
    assert.equal(
      enriched.body.some((s) =>
        /Applying This Guidance Across Kigali & Upcountry Provinces/i.test(s.heading || "")
      ),
      false,
      `unexpected duplicate boilerplate heading on ${article.slug}`
    );
  }

  assert.ok(indexableCount >= 50, `expected >= 50 indexable deep articles, got ${indexableCount}`);
  assert.ok(expansionCount >= 10, `expected thin stubs to be held as needs-expansion, got ${expansionCount}`);
});

test("thin raw stub article stays unpadded and marked non-indexable for crawlers", () => {
  const target = careerArticles.find(
    (a) => a.slug === "government-scholarship-programmes-rwanda"
  );
  assert.ok(target);
  const rawWords = computeArticleWordCount(target);
  const quality = evaluateArticleQuality(target);
  const enriched = enrichCareerArticle(target, careerArticles);

  assert.equal(rawWords < 350, true, `expected thin raw article < 350 words, got ${rawWords}`);
  assert.equal(quality.indexable, false);
  assert.equal(quality.tier, "needs-expansion");
  assert.equal(enriched.wordCount, rawWords);
  assert.equal(enriched.body.length, (target.body || []).length);
});

test("flagship cost-of-living and tax calculation guides pass quality gate with accurate stats", () => {
  const flagship = careerArticles.find(
    (a) => a.slug === "cost-of-living-rwanda-salary"
  );
  assert.ok(flagship);
  assert.equal(evaluateArticleQuality(flagship).indexable, true);
  assert.equal(evaluateArticleQuality(flagship).tier, "flagship");

  const taxGuide = careerArticles.find(
    (a) => a.slug === "tax-calculations-rwanda-salary"
  );
  assert.ok(taxGuide);
  assert.equal(evaluateArticleQuality(taxGuide).indexable, true);
  const taxText = JSON.stringify(taxGuide);
  assert.doesNotMatch(taxText, /40%.*Income above 30,000|Employee Pension \(3%\)/i);
  assert.match(taxText, /6%/);

  for (const article of careerArticles) {
    const serialized = JSON.stringify(article);
    assert.doesNotMatch(
      serialized,
      /500\+ job postings and employer surveys/i,
      `Found removed fabricated survey claim in ${article.slug}`
    );
  }
});

test("related articles prioritize indexable guides and never include the current article", () => {
  const sample = careerArticles[0];
  const related = getRelatedArticles(sample, careerArticles, 3);
  assert.equal(related.length, 3);
  assert.equal(related.some((a) => a.slug === sample.slug), false);
  assert.equal(related.every((a) => evaluateArticleQuality(a).indexable), true);
});
