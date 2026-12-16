import { resolveOpportunityLocationCoords } from "../../data/countryCapitals";
import { classifyOpportunityStage } from "../../utils/opportunityQualityUtils";

export const OPPORTUNITY_KINDS = [
  { id: "all", label: "All Opportunities" },
  { id: "jobs", label: "Jobs in Rwanda" },
  { id: "scholarships", label: "Scholarships" },
  { id: "fellowships", label: "Fellowships" },
  { id: "grants", label: "Grants & Funding" },
  { id: "tenders", label: "Tenders & Consultancies" },
  { id: "internships", label: "Internships" },
  { id: "remote", label: "Remote Worldwide" },
];

export const OPPORTUNITY_SCOPES = [
  { id: "all", label: "All Locations" },
  { id: "rwanda", label: "In Rwanda" },
  { id: "remote", label: "Remote from Rwanda" },
  { id: "global", label: "Abroad / Global" },
];

export const OPPORTUNITY_JOB_TYPES = [
  { id: "all", label: "All Job Types" },
  { id: "full-time", label: "Full-time" },
  { id: "part-time", label: "Part-time" },
  { id: "contract", label: "Contract" },
  { id: "internship", label: "Internship" },
];

export const OPPORTUNITY_INDUSTRIES = [
  { id: "all", label: "All Industries" },
  { id: "technology", label: "Technology & Engineering" },
  { id: "ngo", label: "NGO & Development" },
  { id: "finance", label: "Finance & Accounting" },
  { id: "health", label: "Health & Life Sciences" },
  { id: "education", label: "Education & Research" },
  { id: "operations", label: "Operations & Management" },
];

export const KIND_LABEL_MAP = OPPORTUNITY_KINDS.reduce((acc, item) => {
  acc[item.id] = item.label;
  return acc;
}, {});

export const SCOPE_LABEL_MAP = OPPORTUNITY_SCOPES.reduce((acc, item) => {
  acc[item.id] = item.label;
  return acc;
}, {});

const NON_ENGLISH_RESTRICTION_REGEX =
  /(german|japanese|korean|spanish|italian|dutch|polish|portuguese|mandarin|arabic)-speaking|\bnative\s+(german|spanish|japanese|italian|dutch|korean)\b/i;

const RWANDA_LOCAL_REGEX =
  /\b(rwanda|kigali|huye|musanze|rubavu|rusizi|nyagatare|muhanga|rwamagana|bugesera|nyanza|gisenyi|karongi|kirehe|nyamasheke|gicumbi|kamonyi|rubengera|rulindo|ngoma|kayonza|gatsibo|burera|ngororero|nyabihu|nyamagabe|gisagara|ruhango|kicukiro|gasabo|nyarugenge)\b/i;

const GLOBAL_REMOTE_ELIGIBLE_REGEX =
  /\b(worldwide|anywhere|global|all countries|everywhere|international|africa|east africa|sub-saharan|emea|remote\s*-\s*global)\b/i;

const AGGREGATOR_HOSTS = new Set([
  "greenhouse.io",
  "boards.greenhouse.io",
  "boards-api.greenhouse.io",
  "job-boards.greenhouse.io",
  "lever.co",
  "jobs.lever.co",
  "api.lever.co",
  "ashbyhq.com",
  "jobs.ashbyhq.com",
  "api.ashbyhq.com",
  "himalayas.app",
  "api.rss2json.com",
  "rss2json.com",
  "remotive.com",
  "jobicy.com",
  "weworkremotely.com",
  "remoteok.com",
  "remoteok.io",
  "arbeitnow.com",
  "reliefweb.int",
]);

const KNOWN_ORG_DOMAIN_MAP = [
  [/one acre fund/i, "oneacrefund.org"],
  [/givedirectly/i, "givedirectly.org"],
  [/zipline/i, "zipline.com"],
  [/\bunhcr\b/i, "unhcr.org"],
  [/\bunicef\b/i, "unicef.org"],
  [/\bundp\b/i, "undp.org"],
  [/\bwho\b|world health organization/i, "who.int"],
  [/\bwfp\b|world food programme/i, "wfp.org"],
  [/\bfao\b|food and agriculture organization/i, "fao.org"],
  [/\bunfpa\b/i, "unfpa.org"],
  [/save the children/i, "savethechildren.net"],
  [/international rescue committee|\birc\b/i, "rescue.org"],
  [/world vision/i, "wvi.org"],
  [/\bcare\b/i, "care.org"],
  [/\boxfam\b/i, "oxfam.org"],
  [/plan international/i, "plan-international.org"],
  [/mercy corps/i, "mercycorps.org"],
  [/african union/i, "au.int"],
  [/african development bank/i, "afdb.org"],
  [/mozilla/i, "mozilla.org"],
];

export const resolveKnownOrganizationDomain = (orgName = "") => {
  const clean = String(orgName || "").trim();
  if (!clean) return "";
  for (const [pattern, domain] of KNOWN_ORG_DOMAIN_MAP) {
    if (pattern.test(clean)) return domain;
  }
  return "";
};

export const decodeHtmlEntities = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&#039;|&apos;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/gi, '"')
    .replace(/&ndash;/gi, "-")
    .replace(/&mdash;/gi, "—")
    .replace(/&hellip;/gi, "...");
};

export const sanitizeOpportunityHtml = (html, maxLen = 12000) => {
  if (!html) return "";
  const decoded = decodeHtmlEntities(html);
  const clean = decoded
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "#")
    .trim();
  return clean.slice(0, maxLen);
};

export const stripOpportunityHtml = (html) => {
  if (!html) return "";
  const decoded = decodeHtmlEntities(html);
  return decoded
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

export const buildOpportunityExcerpt = (rawText, maxLen = 220) => {
  const clean = stripOpportunityHtml(rawText);
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).replace(/\s+\S*$/, "")}…`;
};

const escapeHtml = (value = "") =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fnv1aHash = (input = "") => {
  let hash = 2166136261;
  const str = String(input || "");
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(36).padStart(6, "0").slice(0, 7);
};

export const buildOpportunitySlug = (id = "", title = "") => {
  const base =
    String(title || "opportunity")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 56) || "opportunity";
  const hash = fnv1aHash(`${id}::${title}`);
  return `opp-${base}-${hash}`;
};

export const buildOrganizationSlug = (organizationName = "") => {
  const raw = String(organizationName || "").trim();
  const base = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 54);
  if (!base) {
    return `org-${fnv1aHash(raw || "organisation")}`;
  }
  return `org-${base}`;
};

export const extractDomainFromUrl = (
  url,
  { ignoreAggregatorHosts = false } = {}
) => {
  const raw = String(url || "").trim();
  if (!raw) return "";
  try {
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const host = new URL(withProto).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || !host.includes(".")) return "";
    if (ignoreAggregatorHosts) {
      if (
        AGGREGATOR_HOSTS.has(host) ||
        Array.from(AGGREGATOR_HOSTS).some((agg) => host.endsWith(`.${agg}`))
      ) {
        return "";
      }
    }
    return host;
  } catch (error) {
    return "";
  }
};

export const buildFaviconLogoUrl = (domain, size = 128) => {
  const clean = extractDomainFromUrl(domain);
  if (!clean) return "";
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(clean)}&sz=${Number(size) || 128}`;
};

export const buildFallbackFaviconUrl = (domain) => {
  const clean = extractDomainFromUrl(domain);
  if (!clean) return "";
  return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(clean)}.ico`;
};

const sanitizeOpportunityImageUrl = (url) => {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/company_logo_default|default_avatar|placeholder/i.test(raw)) return "";
  if (!/^https?:\/\//i.test(raw) && !raw.startsWith("data:image/")) return "";
  return raw;
};

export const resolveOrganizationLogoUrls = ({
  explicitLogo = "",
  homepageUrl = "",
  jobUrl = "",
  fallbackDomain = "",
  organizationName = "",
} = {}) => {
  const cleanExplicit = sanitizeOpportunityImageUrl(explicitLogo);
  const knownDomain = resolveKnownOrganizationDomain(organizationName);
  const domain =
    knownDomain ||
    extractDomainFromUrl(homepageUrl, { ignoreAggregatorHosts: false }) ||
    extractDomainFromUrl(jobUrl, { ignoreAggregatorHosts: true }) ||
    extractDomainFromUrl(fallbackDomain);

  const googleLogo = domain ? buildFaviconLogoUrl(domain, 128) : "";
  const ddgLogo = domain ? buildFallbackFaviconUrl(domain) : "";

  if (cleanExplicit) {
    return {
      companyImageUrl: cleanExplicit,
      fallbackLogoUrl: googleLogo || ddgLogo || "",
      organizationDomain: domain,
    };
  }

  return {
    companyImageUrl: googleLogo || ddgLogo || "",
    fallbackLogoUrl: ddgLogo && googleLogo ? ddgLogo : "",
    organizationDomain: domain,
  };
};

export const isRwandaEligibleLocation = (location = "", title = "") => {
  const titleText = String(title || "");
  if (NON_ENGLISH_RESTRICTION_REGEX.test(titleText)) {
    return false;
  }
  const locText = String(location || "").trim();
  if (!locText) return false;
  return RWANDA_LOCAL_REGEX.test(locText) || GLOBAL_REMOTE_ELIGIBLE_REGEX.test(locText);
};

export const classifyOpportunityKind = ({
  title = "",
  category = "",
  description = "",
  tags = [],
  defaultKind = "jobs",
}) => {
  const primaryText = `${title} ${category} ${Array.isArray(tags) ? tags.join(" ") : ""}`.toLowerCase();
  const useDescriptionInMatching = defaultKind !== "jobs" && defaultKind !== "remote";
  const combined = useDescriptionInMatching
    ? `${primaryText} ${stripOpportunityHtml(description).slice(0, 320)}`.toLowerCase()
    : primaryText;

  if (/\b(tender|rfp|request for proposal|procurement|bid|consulting services|consultancy|individual consultant|expression of interest|eoi)\b/i.test(combined)) {
    return "tenders";
  }
  if (/\b(scholarship|bursary|tuition|masters degree|master's|phd|undergraduate|study in|chevening|erasmus|daad|mext|fulbright)\b/i.test(combined)) {
    return "scholarships";
  }
  if (/\b(grant|seed fund|funding|accelerator|incubator|startup competition|pitch competition|hackathon|innovation challenge|venture fund|prize|award)\b/i.test(combined)) {
    return "grants";
  }
  if (/\b(fellowship|residency|leadership program|leadership programme|young professionals|exchange program|summit|conference|training program)\b/i.test(combined)) {
    return "fellowships";
  }
  if (/\b(intern|internship|trainee|graduate trainee|apprenticeship|attachment)\b/i.test(combined)) {
    return "internships";
  }
  if (defaultKind === "remote" || /\b(remote|work from anywhere|worldwide)\b/i.test(title)) {
    return "remote";
  }
  return defaultKind || "jobs";
};

export const classifyOpportunityScope = ({
  location = "",
  title = "",
  kind = "jobs",
  defaultScope = "rwanda",
}) => {
  const combined = `${location} ${title}`;
  if (RWANDA_LOCAL_REGEX.test(combined)) {
    return "rwanda";
  }
  if (kind === "remote" || GLOBAL_REMOTE_ELIGIBLE_REGEX.test(combined)) {
    return defaultScope === "global" ? "global" : "remote";
  }
  return defaultScope;
};

export const extractDeadlineText = (text = "", explicitDeadline = "") => {
  if (explicitDeadline) {
    const parsed = new Date(explicitDeadline);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return String(explicitDeadline).trim();
  }

  const clean = stripOpportunityHtml(text);
  const match = clean.match(
    /(?:deadline|closing date|apply by|close(?:s)?\s+on|due)\s*[:\-–]?\s*([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4})/i
  );
  return match?.[1] ? match[1].trim() : "";
};

export const normalizeImyanyaJob = (job, cityDict = {}) => {
  const title = String(job?.jobName || "").trim();
  const slug = String(job?.slug || "").trim();
  if (!title || !slug) return null;

  const companyName = String(job?.companyDict?.companyName || "Rwanda Employer").trim();
  const cityId = job?.locationDict?.city ?? job?.location?.city;
  const rawCity =
    job?.locationDict?.cityName ||
    (cityId !== undefined && cityId !== null ? cityDict[cityId] : "") ||
    "";
  const cityText = rawCity && !/^\d+$/.test(String(rawCity).trim()) ? String(rawCity).trim() : "Kigali / Rwanda";
  const locationLabel = /rwanda/i.test(cityText) ? cityText : `${cityText}, Rwanda`;
  const description = String(job?.jobDescription || "");

  const kind = classifyOpportunityKind({
    title,
    category: job?.careerDict?.name || "",
    description,
    defaultKind: "jobs",
  });

  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    address: job?.location?.address || "",
    cityName: cityText,
    title,
    scope: "rwanda",
  });

  const orgWebsite = String(job?.companyDict?.websiteUrl || job?.websiteUrl || "").trim();
  const cleanCompanyImg = sanitizeOpportunityImageUrl(job?.companyDict?.companyImageUrl);
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: cleanCompanyImg,
    homepageUrl: orgWebsite,
  });

  return {
    id: `imyanya-${job.id || slug}`,
    title,
    organization: companyName,
    organizationSlug: job?.companyDict?.slug || buildOrganizationSlug(companyName),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: orgWebsite,
    organizationSector: job?.companyDict?.fieldOperation || job?.careerDict?.name || "Employer in Rwanda",
    organizationAbout: stripOpportunityHtml(job?.companyDict?.description || "").slice(0, 420),
    kind,
    scope: "rwanda",
    locationLabel,
    sourceName: "Imyanya",
    publishedAt: job?.createAt || job?.updateAt || new Date().toISOString(),
    deadlineLabel: extractDeadlineText("", job?.deadline) || "Open now",
    salaryLabel:
      job?.salaryMin && job?.salaryMax
        ? `${Number(job.salaryMin).toLocaleString()} - ${Number(job.salaryMax).toLocaleString()} RWF`
        : "",
    internalPath: `/viec-lam/${slug}`,
    slug,
    companyImageUrl: cleanCompanyImg,
    fallbackLogoUrl: cleanCompanyImg ? logos.fallbackLogoUrl : "",
    imageUrl: sanitizeOpportunityImageUrl(job?.imageUrl),
    isUrgent: Boolean(job?.isUrgent),
    isHot: Boolean(job?.isHot),
    viewsCount: Number(job?.views || 0),
    url: "",
    summary:
      buildOpportunityExcerpt(description, 240) ||
      `${title} opportunity with ${companyName} in ${locationLabel}.`,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: "Open to candidates applying in Rwanda.",
    employmentType: job?.jobTypeDict?.name || "",
    category: job?.careerDict?.name || "",
    isOfficialPortal: false,
    priority: 3,
    geo,
  };
};

export const normalizeGreenhouseJob = (job, board) => {
  const title = String(job?.title || "").trim();
  const url = String(job?.absolute_url || "").trim();
  const location = String(job?.location?.name || "").trim();
  if (!title || !url) return null;

  const isLocalRwanda = RWANDA_LOCAL_REGEX.test(`${location} ${title}`);
  if (board.rwandaOnly && !isLocalRwanda) {
    return null;
  }
  if (!board.rwandaOnly && !isRwandaEligibleLocation(location, title)) {
    return null;
  }

  const decodedContent = sanitizeOpportunityHtml(job?.content || "");
  const summary =
    buildOpportunityExcerpt(decodedContent, 240) ||
    `${title} at ${board.organization} (${location || "Rwanda / Remote"}).`;
  const kind = classifyOpportunityKind({
    title,
    category: board.defaultKind,
    description: decodedContent,
    defaultKind: isLocalRwanda ? "jobs" : board.defaultKind,
  });
  const id = `gh-${board.slug}-${job.id || title}`;
  const slug = buildOpportunitySlug(id, title);
  const scope = isLocalRwanda ? "rwanda" : "remote";
  const locationLabel =
    location || (isLocalRwanda ? "Kigali, Rwanda" : "Remote (EMEA / Global)");
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary,
    scope,
  });

  const logos = resolveOrganizationLogoUrls({
    explicitLogo: board.logoUrl || "",
    homepageUrl: board.homepageUrl || "",
    jobUrl: url,
    fallbackDomain: board.domain || "",
  });

  return {
    id,
    slug,
    title,
    organization: board.organization,
    organizationSlug: buildOrganizationSlug(board.organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: board.homepageUrl || url,
    organizationSector: board.sector || (isLocalRwanda ? "Hiring Organisation in Rwanda" : "Remote Employer"),
    organizationAbout: board.about || "",
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind,
    scope,
    locationLabel,
    sourceName: `${board.organization} Direct ATS`,
    publishedAt: job?.updated_at || new Date().toISOString(),
    deadlineLabel: extractDeadlineText(decodedContent) || "Active opening",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary,
    descriptionHtml: decodedContent,
    eligibility: isLocalRwanda
      ? "Based in Rwanda — direct employer application."
      : "Remote role open to Rwanda / EMEA or worldwide applicants.",
    isOfficialPortal: false,
    priority: isLocalRwanda ? 3 : 2,
    geo,
  };
};

export const normalizeRssOpportunity = (item, feedConfig) => {
  const title = stripOpportunityHtml(item?.title || "");
  const url = String(item?.link || item?.guid || "").trim();
  if (!title || !url) return null;

  const rawBody = String(item?.content || item?.description || "");
  const cleanSummary = buildOpportunityExcerpt(rawBody, 240);

  if (feedConfig.filterRwandaEligible) {
    if (!isRwandaEligibleLocation(`${title} ${cleanSummary}`, title)) {
      return null;
    }
  }

  const kind = classifyOpportunityKind({
    title,
    category: (item?.categories || []).join(" "),
    description: cleanSummary,
    tags: item?.categories || [],
    defaultKind: feedConfig.defaultKind,
  });

  const scope = classifyOpportunityScope({
    location: `${title} ${cleanSummary}`,
    title,
    kind,
    defaultScope: feedConfig.defaultScope,
  });

  const baseLocationLabel =
    scope === "rwanda"
      ? "Rwanda"
      : scope === "remote"
        ? "Remote Worldwide"
        : "Global / Africa Eligible";

  const geo = resolveOpportunityLocationCoords({
    locationLabel: baseLocationLabel,
    title,
    summary: cleanSummary,
    scope,
  });

  const locationLabel =
    geo?.precision === "capital" && geo?.country
      ? `${geo.country} (${geo.capital})`
      : baseLocationLabel;

  const id = `rss-${feedConfig.id}-${url}`;
  const slug = buildOpportunitySlug(id, title);

  const authorOrg = stripOpportunityHtml(item?.author || "");
  const organizationName =
    feedConfig.useAuthorAsOrg && authorOrg ? authorOrg : feedConfig.name;
  const knownOrgDomain = resolveKnownOrganizationDomain(organizationName);

  const logos = resolveOrganizationLogoUrls({
    explicitLogo: item?.thumbnail || item?.enclosure?.link || feedConfig.logoUrl || "",
    homepageUrl:
      feedConfig.useAuthorAsOrg && knownOrgDomain
        ? `https://${knownOrgDomain}`
        : feedConfig.homepageUrl || "",
    jobUrl: url,
    fallbackDomain: knownOrgDomain || feedConfig.domain || "",
    organizationName,
  });

  return {
    id,
    slug,
    title,
    organization: organizationName,
    organizationSlug: buildOrganizationSlug(organizationName),
    organizationDomain: logos.organizationDomain,
    organizationHomepage:
      feedConfig.useAuthorAsOrg && knownOrgDomain
        ? `https://${knownOrgDomain}`
        : feedConfig.homepageUrl || url,
    organizationSector:
      feedConfig.sector || KIND_LABEL_MAP[kind] || "Public Opportunity Feed",
    organizationAbout:
      feedConfig.useAuthorAsOrg && organizationName !== feedConfig.name
        ? `${organizationName} posts live openings for Rwanda and humanitarian programmes via ${feedConfig.name}.`
        : feedConfig.about || "",
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind,
    scope,
    locationLabel,
    sourceName: feedConfig.name,
    publishedAt: item?.pubDate || new Date().toISOString(),
    deadlineLabel: extractDeadlineText(`${title} ${cleanSummary}`) || "See official call",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary: cleanSummary || title,
    descriptionHtml: sanitizeOpportunityHtml(rawBody),
    eligibility:
      scope === "rwanda"
        ? "Open to qualified applicants in Rwanda — review official notice criteria."
        : scope === "remote"
          ? "Worldwide / Rwanda-compatible remote opportunity."
          : "Open to African / Rwandan applicants — check call criteria.",
    isOfficialPortal: false,
    priority: scope === "rwanda" ? 3 : 2,
    geo,
  };
};

export const normalizeJobicyJob = (job) => {
  const title = stripOpportunityHtml(job?.jobTitle || "");
  const url = String(job?.url || "").trim();
  const geoLabel = String(job?.jobGeo || "Anywhere").trim();
  if (!title || !url || !isRwandaEligibleLocation(geoLabel, title)) return null;

  const description = String(job?.jobDescription || job?.jobExcerpt || "");
  const summary = buildOpportunityExcerpt(description, 240) || `${title} — remote role open worldwide.`;
  const kind = classifyOpportunityKind({
    title,
    category: Array.isArray(job?.jobIndustry) ? job.jobIndustry.join(" ") : "",
    description,
    defaultKind: "remote",
  });
  const id = `jobicy-${job.id || url}`;
  const slug = buildOpportunitySlug(id, title);
  const locationLabel = `Remote (${geoLabel})`;
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary,
    scope: "remote",
  });

  const organization = stripOpportunityHtml(job?.companyName || "Remote Employer");
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: job?.companyLogo || "",
    homepageUrl: job?.companyUrl || "",
    jobUrl: url,
  });

  return {
    id,
    slug,
    title,
    organization,
    organizationSlug: buildOrganizationSlug(organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: job?.companyUrl || url,
    organizationSector:
      Array.isArray(job?.jobIndustry) && job.jobIndustry.length > 0
        ? job.jobIndustry.slice(0, 2).join(" · ")
        : "Remote Employer",
    organizationAbout: `${organization} hires distributed team members remotely via Jobicy's open listings.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: kind === "jobs" ? "remote" : kind,
    scope: "remote",
    locationLabel,
    sourceName: "Jobicy Remote",
    publishedAt: job?.pubDate || new Date().toISOString(),
    deadlineLabel: "Open now",
    salaryLabel:
      job?.annualSalaryMin && job?.annualSalaryMax
        ? `${job.salaryCurrency || "$"}${job.annualSalaryMin} - ${job.annualSalaryMax}/yr`
        : "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: "Worldwide remote role accessible from Rwanda.",
    isOfficialPortal: false,
    priority: 1,
    geo,
  };
};

export const normalizeRemotiveJob = (job) => {
  const title = stripOpportunityHtml(job?.title || "");
  const url = String(job?.url || "").trim();
  const loc = String(job?.candidate_required_location || "").trim();
  if (!title || !url || !isRwandaEligibleLocation(loc, title)) return null;

  const description = String(job?.description || "");
  const summary = buildOpportunityExcerpt(description, 240) || `${title} — remote opportunity.`;
  const kind = classifyOpportunityKind({
    title,
    category: job?.category || "",
    description,
    tags: job?.tags || [],
    defaultKind: "remote",
  });
  const scope = RWANDA_LOCAL_REGEX.test(loc) ? "rwanda" : "remote";
  const id = `remotive-${job.id || url}`;
  const slug = buildOpportunitySlug(id, title);
  const locationLabel = `Remote (${loc})`;
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary,
    scope,
  });

  const organization = stripOpportunityHtml(job?.company_name || "Remote Team");
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: job?.company_logo || job?.company_logo_url || "",
    homepageUrl: "",
    jobUrl: url,
  });

  return {
    id,
    slug,
    title,
    organization,
    organizationSlug: buildOrganizationSlug(organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: url,
    organizationSector: job?.category || "Remote Team",
    organizationAbout: `${organization} publishes remote-friendly openings open to qualified candidates in ${loc || "Africa & Worldwide"}.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: kind === "jobs" ? "remote" : kind,
    scope,
    locationLabel,
    sourceName: "Remotive Remote",
    publishedAt: job?.publication_date || new Date().toISOString(),
    deadlineLabel: "Open now",
    salaryLabel: String(job?.salary || "").trim(),
    internalPath: `/viec-lam/${slug}`,
    url,
    summary,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: `Eligible region: ${loc}`,
    isOfficialPortal: false,
    priority: 1,
    geo,
  };
};

export const normalizeRemoteOkJob = (job) => {
  const title = stripOpportunityHtml(job?.position || "");
  const url = String(job?.apply_url || job?.url || "").trim();
  const loc = String(job?.location || "Worldwide").trim();
  if (!title || !url || !isRwandaEligibleLocation(loc || "Worldwide", title)) {
    return null;
  }

  const description = String(job?.description || "");
  const summary =
    buildOpportunityExcerpt(description, 240) || `${title} — worldwide remote role.`;
  const kind = classifyOpportunityKind({
    title,
    tags: Array.isArray(job?.tags) ? job.tags : [],
    description,
    defaultKind: "remote",
  });
  const id = `remoteok-${job?.id || url}`;
  const slug = buildOpportunitySlug(id, title);
  const scope = RWANDA_LOCAL_REGEX.test(loc) ? "rwanda" : "remote";
  const locationLabel = `Remote (${loc || "Worldwide"})`;
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary,
    scope,
  });

  const organization = stripOpportunityHtml(job?.company || "Remote Company");
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: job?.company_logo || job?.logo || "",
    homepageUrl: "",
    jobUrl: url,
    organizationName: organization,
  });

  const minSal = Number(job?.salary_min || 0);
  const maxSal = Number(job?.salary_max || 0);
  const salaryLabel =
    minSal > 0 && maxSal > 0
      ? `$${minSal.toLocaleString()} - $${maxSal.toLocaleString()}/yr`
      : minSal > 0
        ? `From $${minSal.toLocaleString()}/yr`
        : "";

  return {
    id,
    slug,
    title,
    organization,
    organizationSlug: buildOrganizationSlug(organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: url,
    organizationSector:
      Array.isArray(job?.tags) && job.tags.length > 0
        ? job.tags.slice(0, 2).join(" · ")
        : "Remote Tech & Operations",
    organizationAbout: `${organization} publishes remote-friendly openings open to distributed talent via RemoteOK.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: kind === "jobs" ? "remote" : kind,
    scope,
    locationLabel,
    sourceName: "RemoteOK",
    publishedAt: job?.date || new Date().toISOString(),
    deadlineLabel: "Open now",
    salaryLabel,
    internalPath: `/viec-lam/${slug}`,
    url,
    summary,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: `Remote eligible region: ${loc || "Worldwide"}`,
    isOfficialPortal: false,
    priority: 1,
    geo,
  };
};

export const normalizeArbeitnowJob = (job) => {
  const title = stripOpportunityHtml(job?.title || "");
  const url = String(job?.url || "").trim();
  const loc = String(job?.location || "").trim();
  if (!title || !url || !job?.remote) return null;
  if (/\((?:m\/w\/d|f\/m\/d|d\/m\/w|w\/m\/d|all genders?)\)/i.test(title)) {
    return null;
  }

  const description = String(job?.description || "");
  const cleanSummary = buildOpportunityExcerpt(description, 240);
  const combinedLoc = `${loc} ${title} ${cleanSummary.slice(0, 160)}`;
  const isWorldwide =
    /\b(worldwide|anywhere|global|all countries|rwanda|kigali|africa|emea)\b/i.test(
      combinedLoc
    );
  if (!isWorldwide) return null;

  const kind = classifyOpportunityKind({
    title,
    tags: Array.isArray(job?.tags) ? job.tags : [],
    description,
    defaultKind: "remote",
  });
  const id = `arbeitnow-${job?.slug || url}`;
  const slug = buildOpportunitySlug(id, title);
  const scope = RWANDA_LOCAL_REGEX.test(loc) ? "rwanda" : "remote";
  const locationLabel = loc ? `Remote (${loc})` : "Remote (EMEA / Worldwide)";
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary: cleanSummary,
    scope,
  });

  const organization = stripOpportunityHtml(
    job?.company_name || "Remote Employer"
  );
  const logos = resolveOrganizationLogoUrls({
    homepageUrl: "",
    jobUrl: url,
    organizationName: organization,
  });

  const createdIso = job?.created_at
    ? new Date(Number(job.created_at) * 1000).toISOString()
    : new Date().toISOString();

  return {
    id,
    slug,
    title,
    organization,
    organizationSlug: buildOrganizationSlug(organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: url,
    organizationSector:
      Array.isArray(job?.tags) && job.tags.length > 0
        ? job.tags.slice(0, 2).join(" · ")
        : "Remote / EMEA",
    organizationAbout: `${organization} shares remote-compatible openings indexed via Arbeitnow.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: kind === "jobs" ? "remote" : kind,
    scope,
    locationLabel,
    sourceName: "Arbeitnow Remote",
    publishedAt: createdIso,
    deadlineLabel: "Open now",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary: cleanSummary || `${title} at ${organization}.`,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: "Remote EMEA / Worldwide compatible opportunity.",
    isOfficialPortal: false,
    priority: 1,
    geo,
  };
};

export const normalizeOfficialPortal = (portal) => {
  const slug = buildOpportunitySlug(portal.id, portal.title);
  const geo = resolveOpportunityLocationCoords({
    locationLabel: portal.locationLabel,
    title: portal.title,
    summary: portal.summary,
    scope: portal.scope,
    isOfficialPortal: true,
  });

  const logos = resolveOrganizationLogoUrls({
    explicitLogo: portal.logoUrl || "",
    homepageUrl: portal.url || "",
    fallbackDomain: portal.domain || "",
  });

  return {
    id: portal.id,
    slug,
    title: portal.title,
    organization: portal.organization,
    organizationSlug: buildOrganizationSlug(portal.organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: portal.url,
    organizationSector: portal.sector || KIND_LABEL_MAP[portal.kind] || "Official Portal",
    organizationAbout: portal.about || portal.summary,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: portal.kind,
    scope: portal.scope,
    locationLabel: portal.locationLabel,
    sourceName: portal.sourceName,
    publishedAt: portal.publishedAt || "2026-12-01T00:00:00Z",
    deadlineLabel: portal.deadlineLabel || "Active portal",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url: portal.url,
    summary: portal.summary,
    descriptionHtml: `<p>${escapeHtml(portal.summary)}</p>`,
    eligibility: portal.eligibility,
    isOfficialPortal: true,
    priority: 2,
    geo,
  };
};

export const ensureNonBlankOpportunityFields = (item) => {
  if (!item || typeof item !== "object") return item;
  const title = stripOpportunityHtml(item.title || "") || "Verified Opportunity";
  const organization =
    stripOpportunityHtml(item.organization || item.sourceName || "") ||
    "Open Source Partner";
  const locationLabel =
    String(item.locationLabel || "").trim() ||
    (item.scope === "rwanda"
      ? "Kigali, Rwanda"
      : item.scope === "remote"
        ? "Remote Worldwide"
        : "Rwanda / International");
  const sourceName = String(item.sourceName || organization).trim() || "Hiring Organisation";
  const kindLabel = KIND_LABEL_MAP[item.kind] || "Opportunity";

  const cleanSummary =
    String(item.summary || "").trim() ||
    buildOpportunityExcerpt(item.descriptionHtml || "", 240) ||
    `${title} — ${kindLabel} offered by ${organization} (${locationLabel}).`;

  const hasDescriptionText = stripOpportunityHtml(item.descriptionHtml || "").length > 0;
  const descriptionHtml = hasDescriptionText
    ? item.descriptionHtml
    : [
        `<p><strong>${escapeHtml(title)}</strong> is offered by <strong>${escapeHtml(
          organization
        )}</strong> (${escapeHtml(locationLabel)}).</p>`,
        `<p>${escapeHtml(cleanSummary)}</p>`,
        item.organizationAbout
          ? `<p><strong>About ${escapeHtml(organization)}:</strong> ${escapeHtml(
              item.organizationAbout
            )}</p>`
          : "",
        item.url
          ? `<p>Review full requirements, deadlines, and instructions before submitting your application.</p>`
          : "",
      ]
        .filter(Boolean)
        .join("");

  return {
    ...item,
    title,
    organization,
    locationLabel,
    sourceName,
    summary: cleanSummary,
    descriptionHtml,
    deadlineLabel: String(item.deadlineLabel || "").trim() || "Active opening",
    eligibility:
      String(item.eligibility || "").trim() ||
      `Open to qualified candidates (${locationLabel}).`,
  };
};

const stripCdata = (raw = "") =>
  String(raw || "")
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1")
    .trim();

const extractXmlTagValue = (block = "", tagNames = []) => {
  for (const tag of tagNames) {
    const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(
      `<${escapedTag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTag}>`,
      "i"
    );
    const match = block.match(regex);
    if (match?.[1]) {
      return stripCdata(match[1]);
    }
  }
  return "";
};

const extractAtomLinkHref = (block = "") => {
  const linkMatch = block.match(
    /<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i
  );
  if (linkMatch?.[1]) return decodeHtmlEntities(linkMatch[1].trim());
  const anyLinkMatch = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (anyLinkMatch?.[1]) return decodeHtmlEntities(anyLinkMatch[1].trim());
  return "";
};

export const parseRssXmlToItems = (xmlText = "") => {
  const text = String(xmlText || "");
  if (!text.trim()) return [];
  const items = [];

  const rssItemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = rssItemRegex.exec(text)) !== null) {
    const block = match[1];
    const title = decodeHtmlEntities(extractXmlTagValue(block, ["title"]));
    const link = decodeHtmlEntities(extractXmlTagValue(block, ["link", "guid"]));
    const description = extractXmlTagValue(block, [
      "content:encoded",
      "description",
      "summary",
    ]);
    const author = decodeHtmlEntities(
      extractXmlTagValue(block, ["dc:creator", "author", "source"])
    );
    const pubDate = extractXmlTagValue(block, ["pubDate", "dc:date", "published"]);
    const categories = [];
    const catRegex = /<category\b[^>]*>([\s\S]*?)<\/category>/gi;
    let catMatch;
    while ((catMatch = catRegex.exec(block)) !== null) {
      const cat = stripOpportunityHtml(stripCdata(catMatch[1]));
      if (cat) categories.push(cat);
    }
    if (title && link) {
      items.push({ title, link, description, content: description, author, pubDate, categories });
    }
  }

  if (items.length > 0) return items;

  const atomEntryRegex = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
  while ((match = atomEntryRegex.exec(text)) !== null) {
    const block = match[1];
    const title = decodeHtmlEntities(extractXmlTagValue(block, ["title"]));
    const link =
      extractAtomLinkHref(block) ||
      decodeHtmlEntities(extractXmlTagValue(block, ["id"]));
    const description = extractXmlTagValue(block, ["content", "summary"]);
    const author = decodeHtmlEntities(
      extractXmlTagValue(block, ["name", "author"])
    );
    const pubDate = extractXmlTagValue(block, ["updated", "published"]);
    if (title && link) {
      items.push({ title, link, description, content: description, author, pubDate, categories: [] });
    }
  }

  return items;
};

export const normalizeWordpressPost = (post, feedConfig) => {
  const title = stripOpportunityHtml(post?.title?.rendered || post?.title || "");
  const url = String(post?.link || "").trim();
  if (!title || !url) return null;
  return normalizeRssOpportunity(
    {
      title,
      link: url,
      description: post?.content?.rendered || post?.excerpt?.rendered || "",
      pubDate: post?.date_gmt || post?.date || new Date().toISOString(),
      categories: [],
    },
    feedConfig
  );
};

export const normalizeHimalayasJob = (job) => {
  const title = stripOpportunityHtml(job?.title || "");
  const url = String(job?.applicationLink || job?.guid || "").trim();
  const restrictions = Array.isArray(job?.locationRestrictions)
    ? job.locationRestrictions.join(", ")
    : "Worldwide";
  const locText = restrictions || "Worldwide";
  if (!title || !url || !isRwandaEligibleLocation(locText, title)) return null;

  const rawBody = String(job?.description || job?.excerpt || "");
  const summary =
    buildOpportunityExcerpt(rawBody, 240) ||
    `${title} at ${job?.companyName || "Remote Team"} (${locText}).`;
  const kind = classifyOpportunityKind({
    title,
    category: Array.isArray(job?.categories) ? job.categories.join(" ") : "",
    description: rawBody,
    defaultKind: "remote",
  });
  const scope = RWANDA_LOCAL_REGEX.test(locText) ? "rwanda" : "remote";
  const id = `himalayas-${job?.guid || url}`;
  const slug = buildOpportunitySlug(id, title);
  const organization = stripOpportunityHtml(job?.companyName || "Remote Employer");
  const locationLabel = `Remote (${locText})`;
  const geo = resolveOpportunityLocationCoords({
    locationLabel,
    title,
    summary,
    scope,
  });
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: job?.companyLogo || "",
    jobUrl: url,
    organizationName: organization,
  });

  const minSal = Number(job?.minSalary || 0);
  const maxSal = Number(job?.maxSalary || 0);
  const cur = job?.currency || "USD";
  const salaryLabel =
    minSal > 0 && maxSal > 0
      ? `${cur} ${minSal.toLocaleString()} - ${maxSal.toLocaleString()}/yr`
      : minSal > 0
        ? `From ${cur} ${minSal.toLocaleString()}/yr`
        : "";

  return ensureNonBlankOpportunityFields({
    id,
    slug,
    title,
    organization,
    organizationSlug: buildOrganizationSlug(organization),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: url,
    organizationSector:
      Array.isArray(job?.categories) && job.categories.length > 0
        ? job.categories.slice(0, 2).join(" · ")
        : "Remote Worldwide",
    organizationAbout: `${organization} publishes remote openings via Himalayas open feed.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind: kind === "jobs" ? "remote" : kind,
    scope,
    locationLabel,
    sourceName: "Himalayas Remote",
    publishedAt: job?.pubDate
      ? new Date(Number(job.pubDate) * 1000).toISOString()
      : new Date().toISOString(),
    deadlineLabel: "Open now",
    salaryLabel,
    internalPath: `/viec-lam/${slug}`,
    url,
    summary,
    descriptionHtml: sanitizeOpportunityHtml(rawBody),
    eligibility: `Eligible region: ${locText}`,
    isOfficialPortal: false,
    priority: 1,
    geo,
  });
};

export const normalizeLeverJob = (job, board) => {
  const title = stripOpportunityHtml(job?.text || job?.title || "");
  const url = String(job?.hostedUrl || job?.applyUrl || "").trim();
  const location = String(
    job?.categories?.location ||
      (Array.isArray(job?.categories?.allLocations)
        ? job.categories.allLocations.join(", ")
        : "") ||
      "Remote / Global"
  ).trim();
  if (!title || !url) return null;
  if (!isRwandaEligibleLocation(location, title) && board?.rwandaOnly) {
    return null;
  }

  const rawBody = String(
    job?.description || job?.descriptionPlain || job?.additional || ""
  );
  const scope = RWANDA_LOCAL_REGEX.test(`${location} ${title}`) ? "rwanda" : "remote";
  const kind = classifyOpportunityKind({
    title,
    category: job?.categories?.team || job?.categories?.department || "",
    description: rawBody,
    defaultKind: scope === "rwanda" ? "jobs" : board?.defaultKind || "remote",
  });
  const id = `lever-${board?.slug || "custom"}-${job?.id || url}`;
  const slug = buildOpportunitySlug(id, title);
  const orgName = board?.organization || "Hiring Organisation";
  const logos = resolveOrganizationLogoUrls({
    explicitLogo: board?.logoUrl || "",
    homepageUrl: board?.homepageUrl || url,
    jobUrl: url,
    fallbackDomain: board?.domain || "",
    organizationName: orgName,
  });
  const geo = resolveOpportunityLocationCoords({
    locationLabel: location,
    title,
    summary: buildOpportunityExcerpt(rawBody, 180),
    scope,
  });

  return ensureNonBlankOpportunityFields({
    id,
    slug,
    title,
    organization: orgName,
    organizationSlug: buildOrganizationSlug(orgName),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: board?.homepageUrl || url,
    organizationSector:
      job?.categories?.department || board?.sector || "Direct Employer",
    organizationAbout: board?.about || `${orgName} open positions synced via Lever ATS.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind,
    scope,
    locationLabel: location,
    sourceName: `${orgName} (Lever ATS)`,
    publishedAt: job?.createdAt
      ? new Date(Number(job.createdAt)).toISOString()
      : new Date().toISOString(),
    deadlineLabel: extractDeadlineText(rawBody) || "Active opening",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary: buildOpportunityExcerpt(rawBody, 240),
    descriptionHtml: sanitizeOpportunityHtml(rawBody),
    eligibility:
      scope === "rwanda"
        ? "Open to candidates applying in Rwanda."
        : `Location: ${location}`,
    isOfficialPortal: false,
    priority: scope === "rwanda" ? 3 : 2,
    geo,
  });
};

export const normalizeAshbyJob = (job, board) => {
  const title = stripOpportunityHtml(job?.title || "");
  const url = String(job?.jobUrl || job?.applyUrl || "").trim();
  const location = String(job?.location || "Remote / Global").trim();
  if (!title || !url) return null;
  if (board?.rwandaOnly && !RWANDA_LOCAL_REGEX.test(`${location} ${title}`)) {
    return null;
  }
  const rawBody = String(job?.descriptionHtml || job?.descriptionPlain || "");
  const scope = RWANDA_LOCAL_REGEX.test(`${location} ${title}`) ? "rwanda" : "remote";
  const kind = classifyOpportunityKind({
    title,
    category: job?.department || "",
    description: rawBody,
    defaultKind: scope === "rwanda" ? "jobs" : board?.defaultKind || "remote",
  });
  const id = `ashby-${board?.slug || "custom"}-${job?.id || url}`;
  const slug = buildOpportunitySlug(id, title);
  const orgName = board?.organization || "Hiring Organisation";
  const logos = resolveOrganizationLogoUrls({
    homepageUrl: board?.homepageUrl || url,
    jobUrl: url,
    fallbackDomain: board?.domain || "",
    organizationName: orgName,
  });
  const geo = resolveOpportunityLocationCoords({
    locationLabel: location,
    title,
    summary: buildOpportunityExcerpt(rawBody, 180),
    scope,
  });

  return ensureNonBlankOpportunityFields({
    id,
    slug,
    title,
    organization: orgName,
    organizationSlug: buildOrganizationSlug(orgName),
    organizationDomain: logos.organizationDomain,
    organizationHomepage: board?.homepageUrl || url,
    organizationSector: job?.department || board?.sector || "Direct Employer",
    organizationAbout: board?.about || `${orgName} open positions synced via Ashby ATS.`,
    companyImageUrl: logos.companyImageUrl,
    fallbackLogoUrl: logos.fallbackLogoUrl,
    viewsCount: 0,
    kind,
    scope,
    locationLabel: location,
    sourceName: `${orgName} (Ashby ATS)`,
    publishedAt: job?.publishedAt || new Date().toISOString(),
    deadlineLabel: extractDeadlineText(rawBody) || "Active opening",
    salaryLabel: "",
    internalPath: `/viec-lam/${slug}`,
    url,
    summary: buildOpportunityExcerpt(rawBody, 240),
    descriptionHtml: sanitizeOpportunityHtml(rawBody),
    eligibility:
      scope === "rwanda"
        ? "Open to candidates applying in Rwanda."
        : `Location: ${location}`,
    isOfficialPortal: false,
    priority: scope === "rwanda" ? 3 : 2,
    geo,
  });
};

export const detectOpenSourceFeedConfig = (rawUrl = "", customName = "") => {
  const input = String(rawUrl || "").trim();
  if (!input) {
    return { valid: false, error: "Enter a public http/https open-source URL." };
  }
  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return { valid: false, error: "Invalid URL format." };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, error: "Only http:// or https:// URLs are supported." };
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|0\.|::1$|fc00:|fd)/i.test(host)
  ) {
    return { valid: false, error: "Private or local network URLs are not allowed." };
  }

  const cleanDomain = host.replace(/^www\./, "");
  const pathParts = parsed.pathname.split("/").filter(Boolean);
  const derivedName =
    String(customName || "").trim() ||
    cleanDomain.split(".")[0].replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  if (
    cleanDomain === "boards.greenhouse.io" ||
    cleanDomain === "job-boards.greenhouse.io" ||
    cleanDomain === "boards-api.greenhouse.io"
  ) {
    const slug =
      pathParts[0] === "v1" && pathParts[1] === "boards"
        ? pathParts[2]
        : pathParts[0];
    if (!slug) {
      return { valid: false, error: "Greenhouse URL must include the board slug." };
    }
    return {
      valid: true,
      config: {
        id: `custom-gh-${slug}`,
        type: "greenhouse",
        slug,
        name: customName || slug,
        organization: customName || slug,
        url: input,
        domain: cleanDomain,
        homepageUrl: parsed.origin,
        defaultScope: "remote",
        defaultKind: "jobs",
        rwandaOnly: false,
      },
    };
  }

  if (cleanDomain === "jobs.lever.co" || cleanDomain === "api.lever.co") {
    const slug =
      pathParts[0] === "v0" && pathParts[1] === "postings"
        ? pathParts[2]
        : pathParts[0];
    if (!slug) {
      return { valid: false, error: "Lever URL must include the company slug." };
    }
    return {
      valid: true,
      config: {
        id: `custom-lever-${slug}`,
        type: "lever",
        slug,
        name: customName || slug,
        organization: customName || slug,
        url: input,
        domain: cleanDomain,
        homepageUrl: parsed.origin,
        defaultScope: "remote",
        defaultKind: "jobs",
        rwandaOnly: false,
      },
    };
  }

  if (cleanDomain === "jobs.ashbyhq.com" || cleanDomain === "api.ashbyhq.com") {
    const slug = pathParts[pathParts.length - 1] || pathParts[0];
    if (!slug) {
      return { valid: false, error: "Ashby URL must include the board slug." };
    }
    return {
      valid: true,
      config: {
        id: `custom-ashby-${slug}`,
        type: "ashby",
        slug,
        name: customName || slug,
        organization: customName || slug,
        url: input,
        domain: cleanDomain,
        homepageUrl: parsed.origin,
        defaultScope: "remote",
        defaultKind: "jobs",
        rwandaOnly: false,
      },
    };
  }

  if (parsed.pathname.includes("/wp-json/")) {
    return {
      valid: true,
      config: {
        id: `custom-wp-${fnv1aHash(input)}`,
        type: "wordpress",
        name: derivedName,
        url: input,
        wpApiUrl: input,
        domain: cleanDomain,
        homepageUrl: parsed.origin,
        defaultScope: "global",
        defaultKind: "jobs",
      },
    };
  }

  if (/\.json$/i.test(parsed.pathname)) {
    return {
      valid: true,
      config: {
        id: `custom-json-${fnv1aHash(input)}`,
        type: "json-feed",
        name: derivedName,
        url: input,
        domain: cleanDomain,
        homepageUrl: parsed.origin,
        defaultScope: "global",
        defaultKind: "jobs",
      },
    };
  }

  return {
    valid: true,
    config: {
      id: `custom-rss-${fnv1aHash(input)}`,
      type: "rss",
      name: derivedName,
      url: input,
      rssUrl: input,
      wpApiUrl: `${parsed.origin}/wp-json/wp/v2/posts?per_page=100`,
      domain: cleanDomain,
      homepageUrl: parsed.origin,
      defaultScope: "global",
      defaultKind: "jobs",
    },
  };
};

// Map any aggregated opportunity onto JobDetailPage's native jobPostDetail schema so
// every aggregated card & map pin opens directly in the website's own native template.
export const opportunityToJobDetail = (item) => {
  if (!item) return null;

  const parsedExplicitDate = item.deadlineLabel ? new Date(item.deadlineLabel) : null;
  const hasIsoDeadline =
    parsedExplicitDate && !Number.isNaN(parsedExplicitDate.getTime());

  const geo = item.geo || resolveOpportunityLocationCoords(item);
  const displayAddress =
    geo?.precision === "capital" && geo?.capital && geo?.country
      ? `${geo.capital}, ${geo.country} (Capital)`
      : item.locationLabel || geo?.label || "Rwanda";

  const kindLabel = KIND_LABEL_MAP[item.kind] || "Opportunity";
  const scopeLabel = SCOPE_LABEL_MAP[item.scope] || "Open";
  const orgName = item.organization || item.sourceName || "Opportunity Provider";
  const orgSlug = item.organizationSlug || buildOrganizationSlug(orgName);

  const overviewHtml =
    item.descriptionHtml && item.descriptionHtml.trim()
      ? item.descriptionHtml
      : `<p>${escapeHtml(item.summary || item.title)}</p>`;

  const requirementHtml = [
    item.eligibility
      ? `<p><strong>Eligibility:</strong> ${escapeHtml(item.eligibility)}</p>`
      : "",
    `<p><strong>Opportunity scope:</strong> ${escapeHtml(scopeLabel)} (${escapeHtml(displayAddress)})</p>`,
  ]
    .filter(Boolean)
    .join("");

  const benefitParts = [];
  if (item.salaryLabel) {
    benefitParts.push(
      `<li><strong>Compensation / Award:</strong> ${escapeHtml(item.salaryLabel)}</li>`
    );
  }
  benefitParts.push(
    `<li><strong>Schedule / Deadline:</strong> ${escapeHtml(item.deadlineLabel || "Active call")}</li>`
  );
  benefitParts.push(
    `<li><strong>Hiring Organisation:</strong> ${escapeHtml(orgName)}</li>`
  );
  const benefitsHtml = `<ul>${benefitParts.join("")}</ul>`;

  return {
    id: null,
    isAggregated: true,
    slug: item.slug,
    jobName: item.title,
    createAt: item.publishedAt || new Date().toISOString(),
    deadline: hasIsoDeadline ? parsedExplicitDate.toISOString() : null,
    deadlineLabel: item.deadlineLabel || "See official call",
    salaryLabel: item.salaryLabel || "",
    views: Number(item.viewsCount ?? 0),
    isHot: Boolean(item.isHot),
    isUrgent: Boolean(item.isUrgent),
    isSaved: false,
    isApplied: false,
    websiteUrl: item.url || "",
    imageUrl: item.imageUrl || "",
    companyDict: {
      slug: orgSlug,
      companyName: orgName,
      companyImageUrl: item.companyImageUrl || "",
      fallbackLogoUrl: item.fallbackLogoUrl || "",
      websiteUrl: item.organizationHomepage || item.url || "",
      domain: item.organizationDomain || "",
      sector: item.organizationSector || "",
      description: item.organizationAbout || "",
    },
    location: {
      address: displayAddress,
      district: geo?.cityName || "",
      country: geo?.country || "Rwanda",
      capital: geo?.capital || "Kigali",
      precision: geo?.precision || "",
      lat: geo?.lat ?? null,
      lng: geo?.lng ?? null,
    },
    jobDescription: overviewHtml,
    jobRequirement: requirementHtml,
    benefitsEnjoyed: benefitsHtml,
    opportunityMeta: {
      kind: item.kind,
      kindLabel,
      scope: item.scope,
      scopeLabel,
      sourceName: item.sourceName || "",
      eligibility: item.eligibility || "",
      locationLabel: item.locationLabel || displayAddress,
      deadlineLabel: item.deadlineLabel || "Active call",
      salaryLabel: item.salaryLabel || "",
      isOfficialPortal: Boolean(item.isOfficialPortal),
      organizationDomain: item.organizationDomain || "",
      organizationSector: item.organizationSector || "",
      organizationAbout: item.organizationAbout || "",
    },
  };
};

export const getAggregatedOrganizationProfile = (
  orgSlug,
  items = [],
  { greenhouseBoards = [], rssFeeds = [], officialPortals = [] } = {}
) => {
  const needle = String(orgSlug || "").trim().toLowerCase();
  if (!needle) return null;

  const matchedItems = (Array.isArray(items) ? items : []).filter((item) => {
    const slug =
      item?.organizationSlug || buildOrganizationSlug(item?.organization || "");
    return slug.toLowerCase() === needle;
  });

  const matchingBoard = greenhouseBoards.find(
    (b) => buildOrganizationSlug(b.organization).toLowerCase() === needle
  );
  const matchingFeed = rssFeeds.find(
    (f) => buildOrganizationSlug(f.name).toLowerCase() === needle
  );
  const matchingPortal = officialPortals.find(
    (p) => buildOrganizationSlug(p.organization).toLowerCase() === needle
  );

  if (
    matchedItems.length === 0 &&
    !matchingBoard &&
    !matchingFeed &&
    !matchingPortal
  ) {
    return null;
  }

  const primary = matchedItems[0] || null;
  const companyName =
    primary?.organization ||
    matchingBoard?.organization ||
    matchingFeed?.name ||
    matchingPortal?.organization ||
    "Hiring Organisation";

  const homepageUrl =
    primary?.organizationHomepage ||
    matchingBoard?.homepageUrl ||
    matchingFeed?.homepageUrl ||
    matchingPortal?.url ||
    primary?.url ||
    "";

  const fallbackDomain =
    primary?.organizationDomain ||
    matchingBoard?.domain ||
    matchingFeed?.domain ||
    matchingPortal?.domain ||
    "";

  const logos = resolveOrganizationLogoUrls({
    explicitLogo: primary?.companyImageUrl || "",
    homepageUrl,
    jobUrl: primary?.url || "",
    fallbackDomain,
  });

  const totalViews = matchedItems.reduce(
    (sum, item) => sum + Number(item?.viewsCount || 0),
    0
  );

  const primaryGeo = primary?.geo || {};

  return {
    slug: needle,
    companyName,
    domain: logos.organizationDomain,
    homepageUrl,
    logoUrl: logos.companyImageUrl,
    fallbackLogoUrl: primary?.fallbackLogoUrl || logos.fallbackLogoUrl,
    sector:
      primary?.organizationSector ||
      matchingBoard?.sector ||
      matchingFeed?.sector ||
      matchingPortal?.sector ||
      "Opportunity Provider",
    headquarters:
      matchingBoard?.headquarters ||
      matchingFeed?.headquarters ||
      matchingPortal?.headquarters ||
      primary?.locationLabel ||
      "Rwanda / Global",
    description:
      primary?.organizationAbout ||
      matchingBoard?.about ||
      matchingFeed?.about ||
      matchingPortal?.about ||
      matchingPortal?.summary ||
      `${companyName} shares live opportunities accessible to candidates in Rwanda.`,
    sourceName:
      primary?.sourceName ||
      matchingFeed?.name ||
      matchingPortal?.sourceName ||
      (matchingBoard ? `${matchingBoard.organization} Direct ATS` : "Open Feed"),
    isOfficialPortal: Boolean(matchingPortal || primary?.isOfficialPortal),
    lat: primaryGeo?.lat ?? null,
    lng: primaryGeo?.lng ?? null,
    openOpportunitiesCount: matchedItems.length,
    totalViews,
    opportunities: matchedItems,
  };
};

export const dedupeAndSortOpportunities = (items = []) => {
  const seen = new Set();
  const unique = [];

  for (const item of items) {
    if (!item || !item.title) continue;
    const key = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "")}::${String(
      item.organization || ""
    )
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  return unique.sort((a, b) => {
    const scopeScore = (s) => (s === "rwanda" ? 2 : s === "global" ? 1 : 0);
    const priorityDiff = (b.priority || 0) - (a.priority || 0);
    if (priorityDiff !== 0) return priorityDiff;
    const scopeDiff = scopeScore(b.scope) - scopeScore(a.scope);
    if (scopeDiff !== 0) return scopeDiff;
    const dateA = new Date(a.publishedAt || 0).getTime() || 0;
    const dateB = new Date(b.publishedAt || 0).getTime() || 0;
    return dateB - dateA;
  });
};

export const mixJobsAndOpportunities = (items = []) => {
  if (!Array.isArray(items) || items.length <= 1) {
    return Array.isArray(items) ? items : [];
  }

  const sortBucket = (list) =>
    [...list].sort((a, b) => {
      const aUrgent = a?.isUrgent ? 1 : 0;
      const bUrgent = b?.isUrgent ? 1 : 0;
      if (bUrgent !== aUrgent) return bUrgent - aUrgent;
      const aDirect = a?.sourceName === "Imyanya" || (!a?.url && a?.internalPath) ? 1 : 0;
      const bDirect = b?.sourceName === "Imyanya" || (!b?.url && b?.internalPath) ? 1 : 0;
      if (bDirect !== aDirect) return bDirect - aDirect;
      const dateA = new Date(a?.publishedAt || 0).getTime() || 0;
      const dateB = new Date(b?.publishedAt || 0).getTime() || 0;
      return dateB - dateA;
    });

  const liveItems = items.filter((item) => item && !item.isOfficialPortal);
  const portals = items.filter((item) => item && item.isOfficialPortal);

  const rwandaVacancies = sortBucket(
    liveItems.filter(
      (item) =>
        (item.kind === "jobs" || item.kind === "internships") &&
        (item.scope === "rwanda" || item.sourceName === "Imyanya")
    )
  );

  const vacancyIds = new Set(rwandaVacancies.map((item) => item.id || item.slug));
  const otherItems = liveItems.filter(
    (item) => !vacancyIds.has(item.id || item.slug)
  );

  if (rwandaVacancies.length === 0 || otherItems.length === 0) {
    return [...sortBucket(liveItems), ...portals];
  }

  // Group remaining opportunities by kind so scholarships, fellowships, grants, tenders, and remote rotate cleanly
  const kindOrder = [
    "scholarships",
    "fellowships",
    "grants",
    "tenders",
    "internships",
    "remote",
    "jobs",
  ];
  const queuesByKind = new Map();
  for (const kind of kindOrder) {
    queuesByKind.set(kind, []);
  }
  for (const item of otherItems) {
    const bucketKey = queuesByKind.has(item.kind) ? item.kind : "jobs";
    queuesByKind.get(bucketKey).push(item);
  }
  for (const [k, list] of queuesByKind.entries()) {
    queuesByKind.set(k, sortBucket(list));
  }

  const rotatedOpportunities = [];
  let remainingOther = true;
  while (remainingOther) {
    remainingOther = false;
    for (const kind of kindOrder) {
      const q = queuesByKind.get(kind);
      if (q && q.length > 0) {
        rotatedOpportunities.push(q.shift());
        if (q.length > 0) remainingOther = true;
      }
    }
  }

  // Interleave local Rwanda Jobs & Vacancies with rotating Opportunities so every page shows both together
  const mixed = [];
  let vi = 0;
  let oi = 0;
  while (vi < rwandaVacancies.length || oi < rotatedOpportunities.length) {
    if (vi < rwandaVacancies.length) {
      mixed.push(rwandaVacancies[vi++]);
    }
    if (oi < rotatedOpportunities.length) {
      mixed.push(rotatedOpportunities[oi++]);
    }
  }

  return [...mixed, ...portals];
};

export const countOpportunitiesByKind = (items = []) => {
  const counts = { all: items.length };
  for (const kind of OPPORTUNITY_KINDS) {
    if (kind.id !== "all") counts[kind.id] = 0;
  }
  for (const item of items) {
    if (item?.kind && counts[item.kind] !== undefined) {
      counts[item.kind] += 1;
    }
  }
  return counts;
};

export const classifyOpportunityJobType = (item = {}) => {
  if (!item || typeof item !== "object") return "full-time";
  const text = [
    item.employmentType,
    item.jobTypeLabel,
    item.title,
    item.summary,
    item.kind,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/\b(part[-\s]?time)\b/.test(text)) return "part-time";
  if (
    item.kind === "internships" ||
    /\b(intern|internship|trainee|graduate\s+program|apprentice)\b/.test(text)
  ) {
    return "internship";
  }
  if (
    item.kind === "tenders" ||
    /\b(contract|consultant|consultancy|fixed[-\s]?term|tender|rfp|freelance)\b/.test(
      text
    )
  ) {
    return "contract";
  }
  return "full-time";
};

export const classifyOpportunityIndustry = (item = {}) => {
  if (!item || typeof item !== "object") return "operations";
  const text = [
    item.organizationSector,
    item.category,
    item.title,
    item.organization,
    item.summary,
    item.sourceName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    /\b(software|engineer|developer|devops|data|cloud|ai|cyber|it|tech|product|frontend|backend|fullstack)\b/.test(
      text
    )
  ) {
    return "technology";
  }
  if (
    /\b(health|medical|clinical|doctor|nurse|hospital|pharma|epidemiology|public health|who|chai|zipline)\b/.test(
      text
    )
  ) {
    return "health";
  }
  if (
    /\b(finance|accounting|accountant|audit|tax|bank|fintech|investment|grant|budget|economist)\b/.test(
      text
    )
  ) {
    return "finance";
  }
  if (
    /\b(education|teacher|lecturer|university|academic|scholarship|fellowship|research|school|stem)\b/.test(
      text
    )
  ) {
    return "education";
  }
  if (
    /\b(ngo|humanitarian|unhcr|unicef|undp|reliefweb|development|advocacy|givedirectly|one acre fund|climate|community)\b/.test(
      text
    )
  ) {
    return "ngo";
  }
  return "operations";
};

export const filterOpportunities = (
  items = [],
  {
    query = "",
    kind = "all",
    scope = "all",
    jobType = "all",
    industry = "all",
  } = {}
) => {
  const q = String(query || "").trim().toLowerCase();

  return items.filter((item) => {
    if (kind !== "all" && item.kind !== kind) return false;
    if (scope !== "all" && item.scope !== scope) return false;
    if (jobType !== "all" && classifyOpportunityJobType(item) !== jobType) {
      return false;
    }
    if (industry !== "all" && classifyOpportunityIndustry(item) !== industry) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      item.title,
      item.organization,
      item.locationLabel,
      item.sourceName,
      item.summary,
      item.eligibility,
      item.category,
      item.employmentType,
      item.geo?.capital,
      item.geo?.country,
      item.organizationSector,
      KIND_LABEL_MAP[item.kind],
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (haystack.includes(q)) return true;
    const tokens = q.split(/\s+/).filter(Boolean);
    return tokens.length > 1 && tokens.every((token) => haystack.includes(token));
  });
};

export const verifyOpportunityRecord = (item, { now = new Date() } = {}) => {
  const decision = classifyOpportunityStage(item, { now });
  if (decision.stage === "REJECT") {
    return {
      verified: false,
      stage: "REJECT",
      score: decision.score,
      reason: decision.reasons[0] || "rejected",
      reasons: decision.reasons,
      item: null,
    };
  }

  const title = stripOpportunityHtml(item.title || "");
  const organization = stripOpportunityHtml(item.organization || "");
  const currentMs =
    now instanceof Date && !Number.isNaN(now.getTime()) ? now.getTime() : Date.now();
  const trustedSourceDomain =
    item.organizationDomain || extractDomainFromUrl(item.url) || "imyanya.rw";

  const enriched = {
    ...item,
    title,
    organization,
    qualityScore: decision.score,
    qualityReasons: decision.reasons,
    opportunityFingerprint: decision.fingerprint,
    verificationStatus: decision.stage === "PUBLISH" ? "verified" : "needs-review",
    pipelineStage: decision.stage === "PUBLISH" ? "published" : "review",
    verifiedAt: new Date(currentMs).toISOString(),
    trustedSourceDomain,
  };

  return {
    verified: decision.stage === "PUBLISH",
    stage: decision.stage,
    score: decision.score,
    reason: decision.stage === "PUBLISH" ? "ok" : decision.reasons[0] || "needs-review",
    reasons: decision.reasons,
    item: enriched,
  };
};

export const reconcileUpdatedOpportunities = (
  discoveredItems = [],
  previousItems = [],
  { now = new Date(), succeededSourceNames = null } = {}
) => {
  const prevByKey = new Map();
  for (const prev of Array.isArray(previousItems) ? previousItems : []) {
    if (!prev) continue;
    const key = prev.id || prev.slug;
    if (key) prevByKey.set(key, prev);
  }

  const verifiedItems = [];
  const reviewItems = [];
  const seenKeys = new Set();
  const seenFingerprints = new Set();
  let rejectedCount = 0;
  let duplicateCount = 0;
  let expiredCount = 0;
  let newCount = 0;
  let updatedCount = 0;
  let preservedCount = 0;

  for (const rawItem of Array.isArray(discoveredItems) ? discoveredItems : []) {
    if (!rawItem || typeof rawItem !== "object") {
      rejectedCount += 1;
      continue;
    }

    const decision = classifyOpportunityStage(rawItem, { now, seenFingerprints });
    if (decision.stage === "REJECT") {
      rejectedCount += 1;
      if (decision.reasons.includes("duplicate")) duplicateCount += 1;
      if (decision.expired || decision.reasons.includes("expired")) expiredCount += 1;
      continue;
    }

    const currentMs =
      now instanceof Date && !Number.isNaN(now.getTime()) ? now.getTime() : Date.now();
    const trustedSourceDomain =
      rawItem.organizationDomain || extractDomainFromUrl(rawItem.url) || "imyanya.rw";

    const clean = ensureNonBlankOpportunityFields({
      ...rawItem,
      qualityScore: decision.score,
      qualityReasons: decision.reasons,
      opportunityFingerprint: decision.fingerprint,
      verificationStatus: decision.stage === "PUBLISH" ? "verified" : "needs-review",
      pipelineStage: decision.stage === "PUBLISH" ? "published" : "review",
      verifiedAt: new Date(currentMs).toISOString(),
      trustedSourceDomain,
    });

    const key = clean.id || clean.slug;
    if (key) seenKeys.add(key);
    const prev = key ? prevByKey.get(key) : null;

    if (decision.stage === "REVIEW") {
      reviewItems.push(clean);
      continue;
    }

    if (!prev) {
      newCount += 1;
    } else if (
      prev.title !== clean.title ||
      prev.deadlineLabel !== clean.deadlineLabel ||
      prev.companyImageUrl !== clean.companyImageUrl ||
      prev.summary !== clean.summary
    ) {
      updatedCount += 1;
    }

    verifiedItems.push({
      ...clean,
      viewsCount: Math.max(
        Number(clean.viewsCount || 0),
        Number(prev?.viewsCount || 0)
      ),
    });
  }

  // Zero-blank safeguard: if a source temporarily failed or timed out during this cycle,
  // retain verified non-expired opportunities from previousItems instead of blanking out listings.
  if (succeededSourceNames) {
    const succeededSet =
      succeededSourceNames instanceof Set
        ? succeededSourceNames
        : new Set(Array.isArray(succeededSourceNames) ? succeededSourceNames : []);
    for (const prev of Array.isArray(previousItems) ? previousItems : []) {
      if (!prev) continue;
      const key = prev.id || prev.slug;
      if (key && seenKeys.has(key)) continue;
      if (prev.sourceName && succeededSet.has(prev.sourceName)) continue;
      const decision = classifyOpportunityStage(prev, { now, seenFingerprints });
      if (decision.stage === "PUBLISH") {
        if (key) seenKeys.add(key);
        verifiedItems.push(
          ensureNonBlankOpportunityFields({
            ...prev,
            qualityScore: decision.score,
            qualityReasons: decision.reasons,
            verificationStatus: "verified",
            pipelineStage: "published",
          })
        );
        preservedCount += 1;
      }
    }
  }

  const publishedItems = dedupeAndSortOpportunities(verifiedItems);
  const sortedReviewItems = dedupeAndSortOpportunities(reviewItems);

  return {
    publishedItems,
    reviewItems: sortedReviewItems,
    stats: {
      discoveredCount: Array.isArray(discoveredItems) ? discoveredItems.length : 0,
      verifiedCount: publishedItems.length,
      reviewCount: sortedReviewItems.length,
      preservedCount,
      rejectedCount,
      duplicateCount,
      expiredCount,
      newCount,
      updatedCount,
      publishedCount: publishedItems.length,
      lastSyncAt:
        now instanceof Date && !Number.isNaN(now.getTime())
          ? now.toISOString()
          : new Date().toISOString(),
    },
  };
};


