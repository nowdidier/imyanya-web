export const JOB_ALERT_STORAGE_KEY = "imyanya_daily_job_alert_v1";
export const JOB_ALERT_UPDATED_EVENT = "imyanya:job-alert-updated";

export const JOB_ALERT_SOURCES = ["home_page", "jobs_page", "career_advice"];

export const JOB_ALERT_SECTORS = [
  "All Sectors",
  "Information Technology & Software",
  "Finance, Banking & Accounting",
  "NGO, Humanitarian & Development",
  "Healthcare & Medicine",
  "Engineering & Construction",
  "Education & Training",
  "Sales, Marketing & Retail",
  "Hospitality, Tourism & Transport",
  "Agriculture & Agribusiness",
  "Government, Public Sector & Legal",
  "Internships & Entry-Level",
];

export const JOB_ALERT_DISTRICTS = [
  "All Rwanda",
  "Kigali (Nyarugenge / Gasabo / Kicukiro)",
  "Musanze",
  "Rubavu",
  "Huye",
  "Muhanga",
  "Rusizi",
  "Rwamagana",
  "Nyagatare",
  "Remote / Hybrid",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeAlertEmail = (rawEmail = "") =>
  String(rawEmail || "").trim().toLowerCase();

export const isValidAlertEmail = (email = "") => {
  const normalized = normalizeAlertEmail(email);
  return (
    normalized.length >= 5 &&
    normalized.length <= 160 &&
    EMAIL_PATTERN.test(normalized)
  );
};

export const maskAlertEmail = (email = "") => {
  const normalized = normalizeAlertEmail(email);
  const atIndex = normalized.indexOf("@");
  if (atIndex <= 1) return normalized;
  const local = normalized.slice(0, atIndex);
  const domain = normalized.slice(atIndex);
  return `${local[0]}***${local.length > 2 ? local[local.length - 1] : ""}${domain}`;
};

export const hashAlertEmail = (email = "") => {
  const normalized = normalizeAlertEmail(email);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(36).padStart(6, "0");
  const part2 = (h2 >>> 0).toString(36).padStart(6, "0");
  return `${part1}${part2}`.slice(0, 64);
};

const clampString = (value, maxLength, fallback = "") => {
  const cleaned = String(value || "").trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLength);
};

export const normalizeAlertSource = (source = "home_page") =>
  JOB_ALERT_SOURCES.includes(source) ? source : "home_page";

export const validateJobAlertSubscription = (draft = {}) => {
  const email = normalizeAlertEmail(draft.email);
  const sector = clampString(draft.sector, 80, JOB_ALERT_SECTORS[0]);
  const district = clampString(draft.district, 80, JOB_ALERT_DISTRICTS[0]);
  const source = normalizeAlertSource(draft.source);

  const errors = {};
  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (email.length > 160) {
    errors.email = "Email address must be 160 characters or fewer.";
  } else if (!isValidAlertEmail(email)) {
    errors.email = "Please enter a valid email address (for example, name@example.com).";
  }

  if (sector.length < 2) {
    errors.sector = "Please choose a sector.";
  }

  if (district.length < 2) {
    errors.district = "Please choose a district or All Rwanda.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      email,
      sector,
      district,
      source,
    },
  };
};

export const buildJobAlertPayload = (draft = {}, nowMs = Date.now()) => {
  const { normalized } = validateJobAlertSubscription(draft);
  const emailHash = hashAlertEmail(normalized.email);
  const safeTs = Number.isFinite(Number(nowMs)) ? Math.max(0, Math.floor(Number(nowMs))) : Date.now();
  const id = `sub_${emailHash}_${safeTs.toString(36)}`.slice(0, 128);

  return {
    id,
    email: normalized.email.slice(0, 160),
    emailHash,
    sector: normalized.sector.slice(0, 80),
    district: normalized.district.slice(0, 80),
    frequency: "daily",
    status: "active",
    source: normalized.source,
  };
};
