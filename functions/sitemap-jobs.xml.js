const DEFAULT_BACKEND = "https://philosophical-ariel-novarwa-4fd2a870.koyeb.app";
const SITE_ORIGIN = "https://imyanya.rw";
const PAGE_SIZE = 100;
const MAX_PAGES = 50;

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const toIsoDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

const fetchJobUrls = async (backend, request) => {
  const urls = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const target = new URL(
      `/api/job/web/job-posts/?page=${page}&pageSize=${PAGE_SIZE}`,
      backend
    );

    const upstream = await fetch(target, {
      headers: {
        accept: "application/json",
        "user-agent": request.headers.get("user-agent") || "Imyanya-Sitemap",
      },
    });

    if (!upstream.ok) break;

    const data = await upstream.json();
    // Tolerate both {results,count} and {data:{results,count}} shapes.
    const payload = data?.results ? data : data?.data || {};
    const results = Array.isArray(payload?.results) ? payload.results : [];

    for (const job of results) {
      if (!job?.slug) continue;

      const lastmod =
        toIsoDate(job.updateAt || job.update_at) ||
        toIsoDate(job.createAt || job.create_at) ||
        toIsoDate(job.deadline);

      urls.push({ slug: job.slug, lastmod });
    }

    const count = Number(payload?.count) || 0;
    if (results.length === 0 || page * PAGE_SIZE >= count) break;
  }

  return urls;
};

const FALLBACK_JOB_HUB_PATHS = [
  { path: "/jobs-in-rwanda", changefreq: "daily", priority: "0.9" },
  { path: "/opportunities", changefreq: "daily", priority: "0.9" },
  { path: "/jobs-by-career", changefreq: "weekly", priority: "0.7" },
  { path: "/jobs-by-location", changefreq: "weekly", priority: "0.7" },
  { path: "/jobs-by-type", changefreq: "weekly", priority: "0.7" },
];

export const buildSitemapJobsXml = (jobUrls = []) => {
  const header = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
  const footer = `</urlset>`;

  const entries =
    Array.isArray(jobUrls) && jobUrls.length > 0
      ? jobUrls
          .map(({ slug, lastmod }) => {
            const loc = escapeXml(`${SITE_ORIGIN}/viec-lam/${slug}`);
            const last = lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : "";
            return `  <url>\n    <loc>${loc}</loc>${last}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
          })
          .join("\n")
      : FALLBACK_JOB_HUB_PATHS.map(({ path, changefreq, priority }) => {
          const loc = escapeXml(`${SITE_ORIGIN}${path}`);
          return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
        }).join("\n");

  return `${header}\n${entries}\n${footer}`;
};

export async function onRequestGet({ request, env = {} }) {
  const backend = env.BACKEND_URL || DEFAULT_BACKEND;

  try {
    const jobUrls = await fetchJobUrls(backend, request);
    const body = buildSitemapJobsXml(jobUrls);

    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return new Response(buildSitemapJobsXml([]), {
      status: 200,
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=600",
      },
    });
  }
}
