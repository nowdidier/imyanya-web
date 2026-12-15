/* global process, console */
import fs from "node:fs";
import path from "node:path";
import careerArticles from "../src/data/rwandaCareerArticles.js";
import { getAllTools } from "../src/data/content/tools/index.js";
import { evaluateArticleQuality } from "../src/utils/articleQualityUtils.js";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const SITE_ORIGIN = "https://imyanya.rw";
const CORE_LASTMOD = "2026-12-13";
const TOOLS_LASTMOD = "2026-11-28";
const POLICY_LASTMOD = "2026-10-15";

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const formatUrlNode = ({ loc, lastmod, changefreq, priority }) => {
  const lines = ["  <url>", `    <loc>${escapeXml(loc)}</loc>`];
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

const normalizeIsoDateOnly = (raw, fallback = "2026-11-18") => {
  if (!raw) return fallback;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toISOString().slice(0, 10);
};

const tools = getAllTools();
const allArticles = Array.isArray(careerArticles)
  ? careerArticles
  : careerArticles.default || [];

// Gate career articles so thin (< 350 raw word) stub guides stay noindex & out of sitemap.xml
const indexableArticles = allArticles.filter(
  (article) => evaluateArticleQuality(article).indexable
);

const rawStaticUrls = [
  { loc: `${SITE_ORIGIN}/`, lastmod: CORE_LASTMOD, changefreq: "daily", priority: "1.0" },
  { loc: `${SITE_ORIGIN}/jobs-in-rwanda`, lastmod: CORE_LASTMOD, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/companies`, lastmod: CORE_LASTMOD, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/opportunities`, lastmod: CORE_LASTMOD, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/talent`, lastmod: CORE_LASTMOD, changefreq: "daily", priority: "0.8" },
  { loc: `${SITE_ORIGIN}/paid-services`, lastmod: CORE_LASTMOD, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/rwanda-career-advice`, lastmod: CORE_LASTMOD, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/career-tools`, lastmod: TOOLS_LASTMOD, changefreq: "weekly", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/career-tools/cv-builder`, lastmod: TOOLS_LASTMOD, changefreq: "monthly", priority: "0.9" },
  { loc: `${SITE_ORIGIN}/career-tools/cover-letter-builder`, lastmod: TOOLS_LASTMOD, changefreq: "monthly", priority: "0.8" },
  ...tools
    .filter(
      (tool) =>
        tool?.slug &&
        tool.slug !== "cv-builder" &&
        tool.slug !== "cover-letter-builder"
    )
    .map((tool) => ({
      loc: `${SITE_ORIGIN}/career-tools/${tool.slug}`,
      lastmod: TOOLS_LASTMOD,
      changefreq: "monthly",
      priority:
        tool.slug === "cost-of-living-calculator" ||
        tool.slug === "salary-calculator"
          ? "0.8"
          : "0.7",
    })),
  { loc: `${SITE_ORIGIN}/jobs-by-career`, lastmod: CORE_LASTMOD, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/jobs-by-location`, lastmod: CORE_LASTMOD, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/jobs-by-type`, lastmod: CORE_LASTMOD, changefreq: "weekly", priority: "0.7" },
  { loc: `${SITE_ORIGIN}/about-us`, lastmod: POLICY_LASTMOD, changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/contact`, lastmod: POLICY_LASTMOD, changefreq: "monthly", priority: "0.5" },
  { loc: `${SITE_ORIGIN}/faq`, lastmod: CORE_LASTMOD, changefreq: "monthly", priority: "0.6" },
  { loc: `${SITE_ORIGIN}/editorial-policy`, lastmod: POLICY_LASTMOD, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/correction-policy`, lastmod: POLICY_LASTMOD, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/verification-policy`, lastmod: POLICY_LASTMOD, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/privacy-policy`, lastmod: POLICY_LASTMOD, changefreq: "yearly", priority: "0.4" },
  { loc: `${SITE_ORIGIN}/terms-of-use`, lastmod: POLICY_LASTMOD, changefreq: "yearly", priority: "0.4" },
  ...indexableArticles.map((article) => ({
    loc: `${SITE_ORIGIN}/rwanda-career-advice/${article.slug}`,
    lastmod: normalizeIsoDateOnly(
      article.updatedAt || article.publishedAt,
      "2026-11-18"
    ),
    changefreq: "monthly",
    priority:
      article.slug === "cost-of-living-rwanda-salary" ||
      article.slug === "tax-calculations-rwanda-salary"
        ? "0.9"
        : "0.8",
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

// Primary sitemap index submits core public hubs, quality career guides, jobs, and active employers only
// (unclaimed raw RPPA TIN stubs remain searchable in-app with noindex metadata).
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Same-host only: submit high-value indexable routes, verified jobs, active employers, and deep career guides. -->
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap.xml</loc>
    <lastmod>${CORE_LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap-jobs.xml</loc>
    <lastmod>${CORE_LASTMOD}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_ORIGIN}/sitemap-companies.xml</loc>
    <lastmod>${CORE_LASTMOD}</lastmod>
  </sitemap>
</sitemapindex>
`;

fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap-index.xml"), indexXml, "utf8");

console.log(
  `Generated sitemaps: sitemap.xml (${staticUrls.length} quality-gated URLs; ${indexableArticles.length}/${allArticles.length} career articles indexed), sitemap-index.xml (3 core sitemaps)`
);
