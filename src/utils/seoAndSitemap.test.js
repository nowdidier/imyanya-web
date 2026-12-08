import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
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

test("public/sitemap.xml is well-formed, deduplicated, and includes all core routes", () => {
  const xml = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), "utf8");
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<\/urlset>\s*$/);

  const locs = extractLocs(xml);
  assert.ok(locs.length >= 175, `expected >= 175 URLs, got ${locs.length}`);

  const uniqueLocs = new Set(locs);
  assert.equal(uniqueLocs.size, locs.length, "sitemap.xml contains duplicate <loc> entries");

  for (const requiredPath of [
    "https://imyanya.rw/",
    "https://imyanya.rw/jobs-in-rwanda",
    "https://imyanya.rw/companies",
    "https://imyanya.rw/ibibanza",
    "https://imyanya.rw/tickets",
    "https://imyanya.rw/paid-services",
    "https://imyanya.rw/places-for-sale",
    "https://imyanya.rw/opportunities",
    "https://imyanya.rw/talent",
    "https://imyanya.rw/career-tools/cv-builder",
    "https://imyanya.rw/career-tools/cost-of-living-calculator",
    "https://imyanya.rw/rwanda-career-advice/cost-of-living-rwanda-salary",
  ]) {
    assert.ok(uniqueLocs.has(requiredPath), `missing required URL: ${requiredPath}`);
  }
});

test("sitemap-index.xml and sitemap-registered-businesses.xml reference all 4,839 RPPA businesses", () => {
  const indexXml = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap-index.xml"), "utf8");
  assert.match(indexXml, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const indexLocs = extractLocs(indexXml);
  assert.deepEqual(indexLocs, [
    "https://imyanya.rw/sitemap.xml",
    "https://imyanya.rw/sitemap-jobs.xml",
    "https://imyanya.rw/sitemap-companies.xml",
    "https://imyanya.rw/sitemap-registered-businesses.xml",
  ]);

  const rppaXml = fs.readFileSync(
    path.join(PUBLIC_DIR, "sitemap-registered-businesses.xml"),
    "utf8"
  );
  const rppaLocs = extractLocs(rppaXml);
  assert.equal(rppaLocs.length, 4839);
  assert.equal(new Set(rppaLocs).size, 4839);
  assert.ok(rppaLocs.every((loc) => loc.startsWith("https://imyanya.rw/companies/")));
});

test("robots.txt explicitly allows core public directories and declares sitemap index", () => {
  const robots = fs.readFileSync(path.join(PUBLIC_DIR, "robots.txt"), "utf8");
  for (const directive of [
    "Allow: /jobs-in-rwanda",
    "Allow: /companies",
    "Allow: /ibibanza",
    "Allow: /tickets",
    "Allow: /paid-services",
    "Allow: /places-for-sale",
    "Sitemap: https://imyanya.rw/sitemap-index.xml",
    "Sitemap: https://imyanya.rw/sitemap-registered-businesses.xml",
  ]) {
    assert.ok(robots.includes(directive), `missing robots directive: ${directive}`);
  }
});

test("getSeoForPath and buildRouteJsonLdSchemas resolve canonicals and rich schemas cleanly", () => {
  const ibibanzaSeo = getSeoForPath("/ibibanza");
  assert.match(ibibanzaSeo.title, /Imyanya y'Ibibanza/);
  assert.ok(ibibanzaSeo.description.length >= 110 && ibibanzaSeo.description.length <= 165);

  const aliasPlotSeo = getSeoForPath("/plots-for-sale");
  assert.equal(aliasPlotSeo.canonicalPath, "/ibibanza");

  const ibibanzaSchemas = buildRouteJsonLdSchemas("/plots-for-sale", aliasPlotSeo);
  assert.equal(ibibanzaSchemas.ibibanzaCollection?.["@type"], "CollectionPage");
  assert.equal(ibibanzaSchemas.ibibanzaCollection?.mainEntity?.["@type"], "ItemList");
  assert.ok(ibibanzaSchemas.ibibanzaCollection?.mainEntity?.numberOfItems >= 10);

  const ticketsSeo = getSeoForPath("/tickets");
  assert.match(ticketsSeo.title, /Imyanya Tickets/);
  assert.ok(ticketsSeo.description.length >= 110 && ticketsSeo.description.length <= 165);
  const ticketsAliasSeo = getSeoForPath("/events");
  assert.equal(ticketsAliasSeo.canonicalPath, "/tickets");
  const ticketsSchemas = buildRouteJsonLdSchemas("/events", ticketsAliasSeo);
  assert.equal(ticketsSchemas.ticketsCollection?.["@type"], "CollectionPage");
  assert.equal(ticketsSchemas.ticketsCollection?.mainEntity?.["@type"], "ItemList");
  assert.equal(ticketsSchemas.ticketsCollection?.mainEntity?.itemListElement?.[0]?.item?.["@type"], "Event");

  const paidAliasSeo = getSeoForPath("/packages");
  assert.equal(paidAliasSeo.canonicalPath, "/paid-services");
  const paidSchemas = buildRouteJsonLdSchemas("/packages", paidAliasSeo);
  assert.equal(paidSchemas.paidServicesCatalog?.["@type"], "Service");
  assert.equal(paidSchemas.paidServicesCatalog?.hasOfferCatalog?.["@type"], "OfferCatalog");

  const colToolSeo = getSeoForPath("/career-tools/cost-of-living-calculator");
  assert.ok(colToolSeo.description.length <= 165);
  const toolSchemas = buildRouteJsonLdSchemas("/career-tools/cost-of-living-calculator", colToolSeo);
  assert.equal(toolSchemas.careerToolApp?.["@type"], "WebApplication");

  const colArticleSeo = getSeoForPath("/rwanda-career-advice/cost-of-living-rwanda-salary");
  const articleSchemas = buildRouteJsonLdSchemas(
    "/rwanda-career-advice/cost-of-living-rwanda-salary",
    colArticleSeo
  );
  assert.equal(articleSchemas.careerArticle?.["@type"], "Article");

  assert.equal(getSeoForPath("/dang-nhap").noindex, true);
  assert.equal(getSeoForPath("/bang-dieu-khien").noindex, true);
});
