const GENERIC_COMPANY_NAMES = new Set([
  "imyanya",
  "imyanya opportunities",
  "employer",
  "company",
]);

const cleanText = (value = "") =>
  String(value || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

export const truncateOnWordBoundary = (text = "", maxLength = 160) => {
  const clean = cleanText(text);
  if (!clean) return "";
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, Math.max(20, maxLength - 1));
  const lastSpace = sliced.lastIndexOf(" ");
  const base =
    lastSpace > Math.floor(maxLength * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[.,;:!?-]+$/, "")}…`;
};

const isMeaningfulCompany = (companyName = "") => {
  const clean = cleanText(companyName);
  if (!clean) return false;
  return !GENERIC_COMPANY_NAMES.has(clean.toLowerCase());
};

const isMeaningfulSalary = (salaryLabel = "") => {
  const clean = cleanText(salaryLabel);
  if (!clean) return false;
  if (/^(negotiable|see official|open|tbd|unspecified)$/i.test(clean)) {
    return false;
  }
  return true;
};

export const isJobExpired = (jobSeoData = null, nowMs = Date.now()) => {
  if (!jobSeoData) return false;
  if (jobSeoData.isExpired === true) return true;
  if (!jobSeoData.deadline) return false;
  const parsed = new Date(jobSeoData.deadline);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() < nowMs;
};

export const buildJobDetailSeo = (
  jobSeoData = null,
  { pathname = "" } = {}
) => {
  if (!jobSeoData || !cleanText(jobSeoData.jobName)) {
    return {
      title: "Job Details in Rwanda | Imyanya",
      description:
        "View job requirements, salary details, employer profile, application deadline, and apply directly for open vacancies in Rwanda on Imyanya.",
      ogDescription:
        "View job requirements, salary details, employer profile, application deadline, and apply directly for open vacancies in Rwanda on Imyanya.",
      keywords: "jobs in Rwanda, Kigali jobs, Rwanda vacancies, Imyanya",
      canonicalPath: pathname || "/jobs-in-rwanda",
    };
  }

  const jobName = cleanText(jobSeoData.jobName);
  const companyName = isMeaningfulCompany(jobSeoData.companyName)
    ? cleanText(jobSeoData.companyName)
    : "";
  const location = cleanText(jobSeoData.location) || "Rwanda";
  const jobType = cleanText(jobSeoData.jobType);
  const career = cleanText(jobSeoData.career);
  const salaryLabel = isMeaningfulSalary(jobSeoData.salaryLabel)
    ? cleanText(jobSeoData.salaryLabel)
    : "";
  const deadline = cleanText(jobSeoData.deadline);
  const bodyExcerpt = cleanText(jobSeoData.description);

  const brandSuffix = " | Imyanya";
  const maxCoreLen = 68 - brandSuffix.length;

  const stripTrailingPreposition = (value = "") =>
    String(value || "")
      .replace(/\s+(?:in|at|for|of|and|or|to|with|on|by|-|–|—)$/i, "")
      .trim();

  let coreTitle = companyName
    ? `${jobName} at ${companyName}`
    : `${jobName} in ${location}`;

  if (
    companyName &&
    location &&
    `${coreTitle} (${location})`.length <= maxCoreLen
  ) {
    coreTitle = `${coreTitle} (${location})`;
  } else if (coreTitle.length > maxCoreLen) {
    if (jobName.length <= maxCoreLen) {
      coreTitle = jobName;
    } else {
      coreTitle = stripTrailingPreposition(
        truncateOnWordBoundary(jobName, maxCoreLen).replace(/…$/, "")
      );
    }
  }

  const title = `${coreTitle}${brandSuffix}`;

  const introParts = [
    `Apply for ${jobName}${companyName ? ` at ${companyName}` : ""} in ${location}.`,
  ];
  const metaHighlights = [
    jobType,
    career && career.toLowerCase() !== location.toLowerCase() ? career : "",
    salaryLabel ? `Compensation: ${salaryLabel}` : "",
    deadline && /^\d{4}-\d{2}-\d{2}/.test(deadline)
      ? `Deadline: ${deadline.slice(0, 10)}`
      : "",
  ].filter(Boolean);

  if (metaHighlights.length > 0) {
    introParts.push(`${metaHighlights.join(" · ")}.`);
  }
  if (bodyExcerpt) {
    introParts.push(bodyExcerpt);
  }

  const combinedDesc = introParts.join(" ");
  const description = truncateOnWordBoundary(combinedDesc, 160);
  const ogDescription = truncateOnWordBoundary(combinedDesc, 200);

  const keywordSet = new Set(
    [
      jobName,
      companyName,
      career,
      jobType,
      location ? `${location} jobs` : "",
      "jobs in Rwanda",
      "Imyanya",
    ]
      .map((item) => cleanText(item))
      .filter(Boolean)
  );

  let canonicalPath = pathname || "/jobs-in-rwanda";
  if (jobSeoData.slug) {
    canonicalPath = `/viec-lam/${cleanText(jobSeoData.slug)}`;
  } else if (canonicalPath.startsWith("/jobs/")) {
    canonicalPath = canonicalPath.replace(/^\/jobs\//, "/viec-lam/");
  }

  return {
    title,
    description,
    ogDescription,
    keywords: Array.from(keywordSet).join(", "),
    canonicalPath,
  };
};
