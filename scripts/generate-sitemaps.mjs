/* global process, console */
import fs from "node:fs";
import path from "node:path";
import careerArticles from "../src/data/rwandaCareerArticles.js";
import { getAllTools } from "../src/data/content/tools/index.js";
import { buildRppaCompanySlug, hydrateRppaDataset } from "../src/utils/rppaDirectoryUtils.js";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SITE_ORIGIN = "https://imyanya.rw";
const TODAY = "2026-12-08";

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const formatUrlNode = ({ loc, lastmod, changefreq, priority }) => {
  const lines = [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
  ];
  if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  if (changefreq) lines.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
  if (priority) lines.push(`    <priority>${escapeXml(priority)}</priority>`);
  lines.push("  </url>");
  return lines.join("\n");
};

const deduplicateUrls = (entries) => {
  const seen = new Set();
  const unique = [];
  for (const entry of entries) {
    if (!entry?.loc || seen.has(entry.loc)) continue;
    seen.add(entry.loc);
    unique.push(entry);
  }
  return unique;
};

const rppaRaw = JSON.parse(
  fs.readFileSync(path.join(PUBLIC_DIR, "data", "rppa-category-f-companies.json"), "utf8")
);
const rppaDataset = hydrateRppaDataset(rppaRaw);
const rppaLastMod = rppaDataset.publishedDate || "2025-12-11";

// 1. Write /public/sitemap-registered-businesses.xml (all 4,839 official RPPA businesses)
const rppaEntries = deduplicateUrls(
  rppaDataset.records.map((rec) => ({
    loc: `${SITE_ORIGIN}/companies/${buildRppaCompanySlug(rec)}`,
    lastmod: rppaLastMod,
    changefreq: "monthly",
    priority: "0.7",
  }))
);

const rppaNodes = rppaEntries.map(formatUrlNode);

const rppaXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  `<!-- All ${rppaNodes.length.toLocaleString()} RPPA Registered & Operating Businesses in Rwanda (Ref ${rppaDataset.refNumber}) -->`,
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...rppaNodes,
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-registered-businesses.xml"), rppaXml, "utf8");

// 2. Write /public/sitemap.xml (core routes + ibibanza + paid-services + opportunities + talent + career tools + articles)
const tools = getAllTools();
const articles = Array.isArray(careerArticles) ? careerArticles : careerArticles.default || [];

const rawStaticUrls = [
  { loc: `${SITE_ORIGIN}/`, lastmod: TODAY, changefreq: "daily", priority: "1.0" },
  { loc: `${SITE_ORIGIN}/jobs-in-rwanda`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/companies`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/ibibanza`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/tickets`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/opportunities`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/paid-services`, lastmod: TODAY, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/talent`, lastmod: TODAY, changefreq: "daily", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/places-for-sale`, lastmod: TODAY, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/rwanda-career-advice`, lastmod: TODAY, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/career-tools`, lastmod: TODAY, changefreq: "weekly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/career-tools/cv-builder`, lastmod: TODAY, changefreq: "monthly", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/career-tools/cover-letter-builder`, lastmod: TODAY, changefreq: "monthly", priority: "0.8" },
  ...tools
    .filter((tool) => tool?.slug && tool.slug !== "cv-builder" && tool.slug !== "cover-letter-builder")
    .map((tool) => ({
      loc: `${SITE_ORIGIN}/career-tools/${tool.slug}`,
      lastmod: TODAY,
      changefreq: "monthly",
      priority: tool.slug === "cost-of-living-calculator" ? "0.8" : "0.7",
    })),
  { loc: `${SITE_ORIGIN}/jobs-by-career`, lastmod: TODAY, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/jobs-by-location`, lastmod: TODAY, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/jobs-by-type`, lastmod: TODAY, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/about-us`, lastmod: TODAY, changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/contact`, lastmod: TODAY, changefreq: "monthly", priority: "0.5" },
  { loc: `${SITE_ORIGIN}/faq`, lastmod: TODAY, changefreq: "monthly", priority: "0.5" },
  { loc: `${SITE_ORIGIN}/editorial-policy`, lastmod: TODAY, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/correction-policy`, lastmod: TODAY, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/verification-policy`, lastmod: TODAY, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/privacy-policy`, lastmod: TODAY, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/terms-of-use`, lastmod: TODAY, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/youtube-videos`, lastmod: TODAY, changefreq: "monthly", priority: "0.3" },
  ...articles.map((article) => ({
    loc: `${SITE_ORIGIN}/rwanda-career-advice/${article.slug}`,
    lastmod: TODAY,
    changefreq: "monthly",
    priority: article.slug === "cost-of-living-rwanda-salary" ? "0.8" : "0.7",
  })),
];

const staticUrls = deduplicateUrls(rawStaticUrls);

const mainXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...staticUrls.map(formatUrlNode),
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), mainXml, "utf8");

// 3. Write /public/sitemap-index.xml referencing all sitemaps including registered businesses
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Same-host only: a sitemap index MUST NOT reference other hostnames.
     employers.imyanya.rw has its own Search Console property and submits
     sitemap-employers.xml there. Including it here made Google reject this
     entire index as "Invalid sitemap address". -->
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap-jobs.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap-companies.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap-registered-businesses.xml</loc>
    <lastmod>${rppaLastMod}</lastmod>
  </sitemap>
</sitemapindex>
`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-index.xml"), indexXml, "utf8");

console.log(
  `Generated sitemaps: sitemap.xml (${staticUrls.length} URLs), sitemap-registered-businesses.xml (${rppaNodes.length} URLs), sitemap-index.xml (4 sitemaps)`
);
