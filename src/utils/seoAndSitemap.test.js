import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import careerArticles from "../data/rwandaCareerArticles.js";
import { evaluateArticleQuality } from "./articleQualityUtils.js";
import {
  buildRouteJsonLdSchemas,
  getSeoForPath,
} from "../components/SeoManager/routeSeoUtils.js";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

const extractLocs = (xml) => {
  const matches = [];
  const re = /<loc>(.*?)<\/loc>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    matches.push(m[1].trim());
  }
  return matches;
};

test("public/sitemap.xml is well-formed, deduplicated, and includes quality-gated guides only", () => {
  const xml = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), "utf8");
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\s*$/);

  const locs = extractLocs(xml);
  assert.ok(locs.length >= 75, `expected >= 75 curated URLs, got ${locs.length}`);

  const uniqueLocs = new Set(locs);
  assert.equal(uniqueLocs.size, locs.length, "sitemap.xml contains duplicate <loc> entries");

  for (const requiredPath of [
    "https://imyanya.rw/",
    "https://imyanya.rw/jobs-in-rwanda",
    "https://imyanya.rw/companies",
    "https://imyanya.rw/opportunities",
    "https://imyanya.rw/talent",
    "https://imyanya.rw/rwanda-career-advice",
    "https://imyanya.rw/career-tools/cv-builder",
    "https://imyanya.rw/career-tools/cost-of-living-calculator",
    "https://imyanya.rw/rwanda-career-advice/cost-of-living-rwanda-salary",
    "https://imyanya.rw/rwanda-career-advice/tax-calculations-rwanda-salary",
  ]) {
    assert.ok(uniqueLocs.has(requiredPath), `missing required URL: ${requiredPath}`);
  }

  for (const removedPath of [
    "https://imyanya.rw/ibibanza",
    "https://imyanya.rw/tickets",
    "https://imyanya.rw/places-for-sale",
  ]) {
    assert.equal(uniqueLocs.has(removedPath), false, `removed URL should not be in sitemap.xml: ${removedPath}`);
  }

  // Verify thin needs-expansion article stubs are omitted from sitemap.xml
  const thinStub = careerArticles.find((a) => !evaluateArticleQuality(a).indexable);
  if (thinStub) {
    assert.equal(
      uniqueLocs.has(`https://imyanya.rw/rwanda-career-advice/${thinStub.slug}`),
      false,
      `thin stub article should not be in sitemap.xml: ${thinStub.slug}`
    );
  }
});

test("sitemap-index.xml references core quality sitemaps without dumping unverified raw TIN stubs", () => {
  const indexXml = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap-index.xml"), "utf8");
  assert.match(indexXml, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const indexLocs = extractLocs(indexXml);
  assert.deepEqual(indexLocs, [
    "https://imyanya.rw/sitemap.xml",
    "https://imyanya.rw/sitemap-jobs.xml",
    "https://imyanya.rw/sitemap-companies.xml",
  ]);
});

test("robots.txt allows public employment routes and declares core sitemap index", () => {
  const robots = fs.readFileSync(path.join(PUBLIC_DIR, "robots.txt"), "utf8");
  for (const directive of [
    "Allow: /jobs-in-rwanda",
    "Allow: /companies",
    "Allow: /opportunities",
    "Allow: /rwanda-career-advice",
    "Allow: /career-tools",
    "Sitemap: https://imyanya.rw/sitemap-index.xml",
    "Sitemap: https://imyanya.rw/sitemap.xml",
  ]) {
    assert.ok(robots.includes(directive), `missing robots directive: ${directive}`);
  }
  assert.doesNotMatch(robots, /\/ibibanza|\/tickets|\/places-for-sale/i);
});

test("getSeoForPath enforces homepage Rwanda jobs focus, expired job noindex, and thin RPPA stub noindex", () => {
  const homeSeo = getSeoForPath("/");
  assert.match(homeSeo.title, /Jobs in Rwanda/i);
  assert.doesNotMatch(homeSeo.description, /4,839|ibibanza|tickets\.imyanya/i);

  const homeSchemas = buildRouteJsonLdSchemas("/", homeSeo);
  assert.equal(homeSchemas.homeFaq?.["@type"], "FAQPage");
  assert.equal(homeSchemas.homeFaq?.mainEntity?.length, 3);

  const expiredJobSeo = getSeoForPath("/viec-lam/closed-job-slug", {
    jobSeoData: {
      slug: "closed-job-slug",
      jobName: "Expired Accountant",
      companyName: "Rwanda Corp",
      location: "Kigali",
      deadline: "2024-01-01",
    },
  });
  assert.equal(expiredJobSeo.noindex, true);

  const thinRppaSeo = getSeoForPath("/companies/acme-ltd-tin-100000001", {
    companySeoData: {
      companyName: "ACME LTD",
      slug: "acme-ltd-tin-100000001",
      isRppaRegistered: true,
      noindex: true,
      description: "ACME LTD (RRA TIN 100000001) registered Rwanda business under RPPA Category F.",
    },
  });
  assert.equal(thinRppaSeo.noindex, true);

  const thinArticleSeo = getSeoForPath("/rwanda-career-advice/government-scholarship-programmes-rwanda");
  assert.equal(thinArticleSeo.noindex, true);
  const thinArticleSchemas = buildRouteJsonLdSchemas(
    "/rwanda-career-advice/government-scholarship-programmes-rwanda",
    thinArticleSeo
  );
  assert.equal(thinArticleSchemas.careerArticle, undefined);

  const colArticleSeo = getSeoForPath("/rwanda-career-advice/cost-of-living-rwanda-salary");
  assert.equal(Boolean(colArticleSeo.noindex), false);
  const articleSchemas = buildRouteJsonLdSchemas(
    "/rwanda-career-advice/cost-of-living-rwanda-salary",
    colArticleSeo
  );
  assert.equal(articleSchemas.careerArticle?.["@type"], "Article");

  assert.equal(getSeoForPath("/viec-lam/pending-or-missing-job").noindex, true);
  assert.equal(getSeoForPath("/companies/pending-or-unknown-company").noindex, true);
  assert.equal(Boolean(getSeoForPath("/companies/bank-of-kigali").noindex), false);
  assert.equal(getSeoForPath("/dang-nhap").noindex, true);
  assert.equal(getSeoForPath("/bang-dieu-khien").noindex, true);
  assert.equal(getSeoForPath("/ibibanza").noindex, true);
  assert.equal(getSeoForPath("/tickets").noindex, true);
  assert.equal(getSeoForPath("/places-for-sale").noindex, true);
});
