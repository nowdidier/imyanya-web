import test from "node:test";
import assert from "node:assert/strict";
import { buildSitemapJobsXml } from "./sitemap-jobs.xml.js";

test("buildSitemapJobsXml outputs individual job URLs when direct jobs exist", () => {
  const xml = buildSitemapJobsXml([
    { slug: "senior-engineer-kigali", lastmod: "2026-12-15T10:00:00.000Z" },
    { slug: "finance-analyst-rwanda" },
  ]);

  assert.ok(xml.includes("<loc>https://imyanya.rw/viec-lam/senior-engineer-kigali</loc>"));
  assert.ok(xml.includes("<lastmod>2026-12-15T10:00:00.000Z</lastmod>"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/viec-lam/finance-analyst-rwanda</loc>"));
  assert.ok(!xml.includes("https://imyanya.rw/jobs-by-career"));
});

test("buildSitemapJobsXml falls back to canonical job hub routes when direct job list is empty", () => {
  const xml = buildSitemapJobsXml([]);

  assert.ok(xml.includes("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/jobs-in-rwanda</loc>"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/opportunities</loc>"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/jobs-by-career</loc>"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/jobs-by-location</loc>"));
  assert.ok(xml.includes("<loc>https://imyanya.rw/jobs-by-type</loc>"));
});
