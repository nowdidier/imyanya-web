export const OPPORTUNITY_PUBLISH_THRESHOLD = 65;

const FEE_SCAM_PATTERN =
  /\b(registration\s+fee\s+required|pay\s+to\s+apply|application\s+fee\s+via\s+(momo|whatsapp)|wire\s+transfer\s+before\s+interview|guaranteed\s+visa\s+for\s+fee|send\s+money\s+to\s+apply|non[-\s]?refundable\s+processing\s+fee)\b/i;

const GENERIC_TITLES = new Set([
  "verified opportunity",
  "opportunity",
  "untitled",
  "job",
  "jobs",
  "vacancy",
  "test",
  "n/a",
]);

const GENERIC_ORGS = new Set([
  "open source partner",
  "unknown",
  "unknown organization",
  "n/a",
  "none",
  "test",
]);

const ONGOING_DEADLINE_PATTERN =
  /\b(rolling|ongoing|open\s*now|open\s*year|updated\s*daily|continuous|check\s*active|active\s*(portal|opening|cohorts?)|annual|seasonal|in[-\s]?progress)\b/i;

export const stripHtmlPlain = (value = "") =>
  String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

export const isValidHttpUrl = (value = "") => {
  const raw = String(value || "").trim();
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export const extractUrlHost = (value = "") => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return parsed.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
};

export const isOpportunityExpired = (item = {}, now = new Date()) => {
  if (!item || typeof item !== "object") return false;
  const nowMs =
    now instanceof Date && !Number.isNaN(now.getTime()) ? now.getTime() : Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const explicitDate = item.deadlineDate || item.deadline || item.validThrough || "";
  if (explicitDate) {
    const parsed = new Date(String(explicitDate).trim());
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime() < nowMs - oneDayMs;
    }
  }

  const label = String(item.deadlineLabel || "").trim();
  if (!label || ONGOING_DEADLINE_PATTERN.test(label)) {
    return false;
  }

  if (/^\d{4}-\d{2}-\d{2}/.test(label)) {
    const parsed = new Date(label);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime() < nowMs - oneDayMs;
    }
  }

  const textualDateMatch = label.match(
    /\b(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/
  );
  if (textualDateMatch?.[1]) {
    const parsed = new Date(textualDateMatch[1]);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime() < nowMs - oneDayMs;
    }
  }

  return false;
};

const normalizeToken = (value = "") =>
  stripHtmlPlain(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export const buildOpportunityFingerprint = (item = {}) => {
  const titleKey = normalizeToken(item.title || "");
  const orgKey = normalizeToken(item.organization || item.sourceName || "");
  const hostKey = normalizeToken(
    item.organizationDomain || extractUrlHost(item.url || "") || ""
  );
  return `${titleKey}::${orgKey || hostKey || "unknown"}`;
};

export const scoreOpportunityQuality = (item = {}, { now = new Date() } = {}) => {
  if (!item || typeof item !== "object") {
    return {
      score: 0,
      reasons: ["invalid-record"],
      hasScamRedFlag: false,
      descriptionLength: 0,
    };
  }

  const title = stripHtmlPlain(item.title || "");
  const organization = stripHtmlPlain(item.organization || "");
  const bodyPlain = stripHtmlPlain(item.descriptionHtml || item.description || "");
  const summaryPlain = stripHtmlPlain(item.summary || "");
  const eligibilityPlain = stripHtmlPlain(item.eligibility || "");
  const locationPlain = stripHtmlPlain(item.locationLabel || "");
  const combinedCopy = `${title} ${summaryPlain} ${bodyPlain}`;

  if (FEE_SCAM_PATTERN.test(combinedCopy)) {
    return {
      score: 0,
      reasons: ["suspicious-fee-pattern"],
      hasScamRedFlag: true,
      descriptionLength: Math.max(bodyPlain.length, summaryPlain.length),
    };
  }

  const reasons = [];
  let score = 0;

  // 1. Title quality (max 15)
  if (title.length >= 4 && !GENERIC_TITLES.has(title.toLowerCase())) {
    if (title.length >= 15) score += 15;
    else score += 10;
  } else {
    reasons.push("weak-or-missing-title");
  }

  // 2. Organization credibility (max 15)
  const hasRealOrg =
    organization.length >= 2 && !GENERIC_ORGS.has(organization.toLowerCase());
  if (hasRealOrg) {
    score += 10;
    if (
      item.isOfficialPortal ||
      Boolean(item.organizationDomain) ||
      Boolean(item.sourceName)
    ) {
      score += 5;
    }
  } else {
    reasons.push("missing-organization");
  }

  // 3. Description & contextual substance (max 30)
  const substantiveLength = Math.max(bodyPlain.length, summaryPlain.length);
  const contextualLength =
    substantiveLength +
    (item.isOfficialPortal ? stripHtmlPlain(item.organizationAbout || "").length : 0);

  if (substantiveLength >= 400) {
    score += 30;
  } else if (substantiveLength >= 200) {
    score += 24;
  } else if (substantiveLength >= 140 || (item.isOfficialPortal && contextualLength >= 200)) {
    score += 22;
  } else if (substantiveLength >= 80) {
    score += 10;
    reasons.push("short-description");
  } else {
    reasons.push("thin-description");
  }

  // 4. Verifiable destination URL or internal job record (max 15)
  const hasInternalRoute = Boolean(
    item.internalPath && String(item.id || "").startsWith("imyanya-")
  );
  if (hasInternalRoute || isValidHttpUrl(item.url)) {
    score += 15;
  } else {
    reasons.push("invalid-url");
  }

  // 5. Location & eligibility clarity (max 15)
  if (locationPlain.length >= 3) {
    score += 8;
  } else {
    reasons.push("missing-location");
  }

  if (eligibilityPlain.length >= 10) {
    score += 7;
  } else {
    reasons.push("missing-eligibility");
  }

  // 6. Deadline / freshness signal (max 10)
  const expired = isOpportunityExpired(item, now);
  if (expired) {
    reasons.push("expired");
  } else if (
    String(item.deadlineLabel || "").trim() ||
    item.deadline ||
    item.publishedAt
  ) {
    score += 10;
  } else {
    reasons.push("missing-freshness");
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    reasons,
    hasScamRedFlag: false,
    descriptionLength: substantiveLength,
  };
};

export const classifyOpportunityStage = (
  item = {},
  {
    now = new Date(),
    seenFingerprints = null,
    publishThreshold = OPPORTUNITY_PUBLISH_THRESHOLD,
  } = {}
) => {
  if (!item || typeof item !== "object") {
    return {
      stage: "REJECT",
      score: 0,
      reasons: ["invalid-record"],
      fingerprint: "",
      expired: false,
    };
  }

  const title = stripHtmlPlain(item.title || "");
  const organization = stripHtmlPlain(item.organization || "");
  const hasInternalRoute = Boolean(
    item.internalPath && String(item.id || "").startsWith("imyanya-")
  );

  if (title.length < 4) {
    return {
      stage: "REJECT",
      score: 0,
      reasons: ["missing-title"],
      fingerprint: "",
      expired: false,
    };
  }

  if (organization.length < 2) {
    return {
      stage: "REJECT",
      score: 0,
      reasons: ["missing-organization"],
      fingerprint: "",
      expired: false,
    };
  }

  if (!hasInternalRoute && !isValidHttpUrl(item.url)) {
    return {
      stage: "REJECT",
      score: 0,
      reasons: ["invalid-url"],
      fingerprint: "",
      expired: false,
    };
  }

  const expired = isOpportunityExpired(item, now);
  const fingerprint = buildOpportunityFingerprint(item);
  const quality = scoreOpportunityQuality(item, { now });

  if (quality.hasScamRedFlag) {
    return {
      stage: "REJECT",
      score: 0,
      reasons: ["suspicious-fee-pattern"],
      fingerprint,
      expired,
    };
  }

  if (expired) {
    return {
      stage: "REJECT",
      score: quality.score,
      reasons: ["expired"],
      fingerprint,
      expired: true,
    };
  }

  if (seenFingerprints instanceof Set && fingerprint) {
    if (seenFingerprints.has(fingerprint)) {
      return {
        stage: "REJECT",
        score: quality.score,
        reasons: ["duplicate"],
        fingerprint,
        expired: false,
      };
    }
    seenFingerprints.add(fingerprint);
  }

  if (quality.score >= publishThreshold) {
    return {
      stage: "PUBLISH",
      score: quality.score,
      reasons: quality.reasons,
      fingerprint,
      expired: false,
    };
  }

  return {
    stage: "REVIEW",
    score: quality.score,
    reasons: quality.reasons,
    fingerprint,
    expired: false,
  };
};
