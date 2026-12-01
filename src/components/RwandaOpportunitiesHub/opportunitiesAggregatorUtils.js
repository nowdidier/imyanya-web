import { resolveOpportunityLocationCoords } from "../../data/countryCapitals";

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

export const decodeHtmlEntities = (value) => {
  if (!value) return "";
  return String(value)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&#039;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');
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
  const base = String(title || "opportunity")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56) || "opportunity";
  const hash = fnv1aHash(`${id}::${title}`);
  return `opp-${base}-${hash}`;
};

const sanitizeOpportunityImageUrl = (url) => {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (/company_logo_default|default_avatar|placeholder/i.test(raw)) return "";
  return raw;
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

  return {
    id: `imyanya-${job.id || slug}`,
    title,
    organization: companyName,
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
    companyImageUrl: sanitizeOpportunityImageUrl(job?.companyDict?.companyImageUrl),
    imageUrl: sanitizeOpportunityImageUrl(job?.imageUrl),
    isUrgent: Boolean(job?.isUrgent),
    isHot: Boolean(job?.isHot),
    url: "",
    summary:
      buildOpportunityExcerpt(description, 240) ||
      `${title} opportunity with ${companyName} in ${locationLabel}.`,
    descriptionHtml: sanitizeOpportunityHtml(description),
    eligibility: "Open to candidates applying in Rwanda.",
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

  return {
    id,
    slug,
    title,
    organization: board.organization,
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

  return {
    id,
    slug,
    title,
    organization: feedConfig.name,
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
      scope === "remote"
        ? "Worldwide / Rwanda-compatible remote opportunity."
        : "Open to African / Rwandan applicants — check call criteria.",
    isOfficialPortal: false,
    priority: 2,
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

  return {
    id,
    slug,
    title,
    organization: stripOpportunityHtml(job?.companyName || "Remote Employer"),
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

  return {
    id,
    slug,
    title,
    organization: stripOpportunityHtml(job?.company_name || "Remote Team"),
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

export const normalizeOfficialPortal = (portal) => {
  const slug = buildOpportunitySlug(portal.id, portal.title);
  const geo = resolveOpportunityLocationCoords({
    locationLabel: portal.locationLabel,
    title: portal.title,
    summary: portal.summary,
    scope: portal.scope,
    isOfficialPortal: true,
  });
  return {
    id: portal.id,
    slug,
    title: portal.title,
    organization: portal.organization,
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
    `<li><strong>Verified Feed / Portal:</strong> ${escapeHtml(item.sourceName || item.organization)}</li>`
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
    views: 1,
    isHot: Boolean(item.isHot),
    isUrgent: Boolean(item.isUrgent),
    isSaved: false,
    isApplied: false,
    websiteUrl: item.url || "",
    imageUrl: item.imageUrl || "",
    companyDict: {
      slug: "",
      companyName: item.organization || item.sourceName || "Opportunity Provider",
      companyImageUrl: item.companyImageUrl || "",
      websiteUrl: item.url || "",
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
    },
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

export const filterOpportunities = (
  items = [],
  { query = "", kind = "all", scope = "all" } = {}
) => {
  const q = String(query || "").trim().toLowerCase();

  return items.filter((item) => {
    if (kind !== "all" && item.kind !== kind) return false;
    if (scope !== "all" && item.scope !== scope) return false;
    if (!q) return true;

    const haystack = [
      item.title,
      item.organization,
      item.locationLabel,
      item.sourceName,
      item.summary,
      item.eligibility,
      item.geo?.capital,
      item.geo?.country,
      KIND_LABEL_MAP[item.kind],
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
};
