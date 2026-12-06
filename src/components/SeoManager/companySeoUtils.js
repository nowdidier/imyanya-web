import { truncateOnWordBoundary } from "./jobSeoUtils.js";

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

export const buildCompanyDetailSeo = (
  companySeoData = null,
  { pathname = "" } = {}
) => {
  if (!companySeoData || !cleanText(companySeoData.companyName)) {
    return {
      title: "Registered Business Profile in Rwanda | Imyanya",
      description:
        "View registered Rwanda business details, RRA TIN status, RPPA certification, open vacancies, and employer information on Imyanya.",
      keywords:
        "registered businesses in Rwanda, companies in Rwanda, RPPA contractors Rwanda, Rwanda employers, Imyanya",
      canonicalPath: pathname || "/companies",
    };
  }

  const companyName = cleanText(companySeoData.companyName);
  const tin = cleanText(companySeoData.tin);
  const location = cleanText(companySeoData.location) || "Rwanda";
  const categoryShorts = Array.isArray(companySeoData.categoryShorts)
    ? companySeoData.categoryShorts.map(cleanText).filter(Boolean)
    : [];
  const rawDescription = cleanText(companySeoData.description);
  const canonicalPath = companySeoData.slug
    ? `/companies/${cleanText(companySeoData.slug)}`
    : pathname || "/companies";

  const brandSuffix = " | Imyanya";
  const maxCoreLen = 68 - brandSuffix.length;

  let coreTitle;
  if (companySeoData.isRppaRegistered) {
    const withTin = tin ? `${companyName} (TIN ${tin})` : companyName;
    const full = `${withTin} — Rwanda Business`;
    if (full.length <= maxCoreLen) {
      coreTitle = full;
    } else if (withTin.length <= maxCoreLen) {
      coreTitle = withTin;
    } else {
      coreTitle = truncateOnWordBoundary(withTin, maxCoreLen).replace(/…$/, "");
    }
  } else {
    const full = `${companyName} Jobs & Profile in Rwanda`;
    if (full.length <= maxCoreLen) {
      coreTitle = full;
    } else if (`${companyName} in Rwanda`.length <= maxCoreLen) {
      coreTitle = `${companyName} in Rwanda`;
    } else {
      coreTitle = truncateOnWordBoundary(companyName, maxCoreLen).replace(/…$/, "");
    }
  }

  const title = `${coreTitle}${brandSuffix}`;

  let descriptionSource = rawDescription;
  if (!descriptionSource) {
    if (companySeoData.isRppaRegistered) {
      const catText =
        categoryShorts.length > 0
          ? ` Certified for ${categoryShorts.join(", ")}.`
          : "";
      descriptionSource = `${companyName}${tin ? ` (RRA TIN ${tin})` : ""} is an officially registered RPPA Category F/E business in Rwanda.${catText} Verify status & explore jobs on Imyanya.`;
    } else {
      descriptionSource = `Explore ${companyName} in ${location} — view verified Rwanda business details, sector profile, open job vacancies, and hiring updates on Imyanya.`;
    }
  }

  const description = truncateOnWordBoundary(descriptionSource, 160);

  const keywordSet = new Set(
    [
      companyName,
      tin ? `TIN ${tin}` : "",
      tin,
      companySeoData.isRppaRegistered ? "RPPA registered contractor Rwanda" : "",
      `${companyName} jobs`,
      `${location} businesses`,
      "registered businesses in Rwanda",
      "companies in Rwanda",
      "Imyanya",
    ]
      .map((item) => cleanText(item))
      .filter(Boolean)
  );

  return {
    title,
    description,
    keywords: Array.from(keywordSet).join(", "),
    canonicalPath,
  };
};
