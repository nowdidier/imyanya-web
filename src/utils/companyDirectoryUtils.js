import {
  buildOrganizationSlug,
  resolveOrganizationLogoUrls,
} from "../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils";
import { sanitizeEmployerLogoUrl } from "../components/JobsInRwandaExplorer/jobsExplorerUtils";
import {
  classifyOrgCategories,
  matchesJobCategories,
} from "../components/OrganisationsMap/categoryFilterUtils";

const GENERIC_ORG_NAMES = new Set([
  "",
  "imyanya",
  "imyanya opportunities",
  "employer",
  "opportunity provider",
  "hiring organisation",
]);

export const normalizeCompanyKey = (name = "") =>
  String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");

export const toCompanyFirestoreSlug = (rawSlug = "") => {
  const cleaned = String(rawSlug || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 128);
  return cleaned || "company-profile";
};

export const sanitizeCompanyMediaUrl = (url = "", maxLen = 500) => {
  const trimmed = String(url || "").trim();
  if (!trimmed || trimmed.length > maxLen) return "";
  if (!/^https?:\/\/\S+$/i.test(trimmed)) return "";
  if (
    /(company_logo_default|company_cover_image_default|cover-image-default|coverImageDefault|default[_-]?avatar|placeholder)/i.test(
      trimmed
    )
  ) {
    return "";
  }
  return trimmed;
};

export const isEligibleDirectoryCompany = (company) => {
  if (!company || typeof company !== "object") return false;
  if (!String(company.companyName || "").trim()) return false;
  return Boolean(company.isSignedUp) || Number(company.jobPostNumber || 0) > 0;
};

export const buildFirestorePublicCompanyPayload = (company = {}) => {
  if (!company || !String(company.companyName || "").trim()) {
    return null;
  }

  const truncate = (val, maxLen, fallback = "") => {
    const str = String(val ?? "").trim();
    return (str || fallback).slice(0, maxLen);
  };

  const clampNum = (val, min, max, fallback) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  const docId = toCompanyFirestoreSlug(company.slug || company.companyName);
  const loc = company.location || {};
  const locDict = company.locationDict || {};
  const resolvedLat = clampNum(
    loc.lat ?? loc.latitude ?? locDict.latitude ?? company.lat,
    -90,
    90,
    -1.9441
  );
  const resolvedLng = clampNum(
    loc.lng ?? loc.longitude ?? locDict.longitude ?? company.lng,
    -180,
    180,
    30.0619
  );

  const updatableFields = {
    companyName: truncate(company.companyName, 160, "Employer"),
    companyImageUrl: sanitizeCompanyMediaUrl(company.companyImageUrl, 500),
    companyCoverImageUrl: sanitizeCompanyMediaUrl(
      company.companyCoverImageUrl,
      500
    ),
    fieldOperation: truncate(company.fieldOperation, 120),
    cityName: truncate(company.cityName || locDict.cityName, 80),
    address: truncate(loc.address || locDict.address || company.address, 200),
    websiteUrl: truncate(company.websiteUrl, 300),
    lat: resolvedLat,
    lng: resolvedLng,
  };

  const createFields = {
    id: truncate(company.id ? String(company.id) : `company-${docId}`, 128),
    slug: docId,
    ...updatableFields,
    isSignedUp: true,
    isActive: true,
  };

  return {
    docId,
    createFields,
    updatableFields,
  };
};

export const mergeSyncedCompanyMedia = ({
  baseCompanies = [],
  syncedCompanies = [],
} = {}) => {
  const baseList = Array.isArray(baseCompanies) ? baseCompanies : [];
  const syncedList = Array.isArray(syncedCompanies) ? syncedCompanies : [];
  if (syncedList.length === 0) return baseList;

  const bySlug = new Map();
  const byKey = new Map();
  for (const s of syncedList) {
    if (!s) continue;
    if (s.slug) bySlug.set(toCompanyFirestoreSlug(s.slug), s);
    const k = normalizeCompanyKey(s.companyName || s.slug || "");
    if (k) byKey.set(k, s);
  }

  const matchedSlugs = new Set();
  const merged = baseList.map((company) => {
    if (!company) return company;
    const slugKey = company.slug ? toCompanyFirestoreSlug(company.slug) : "";
    const nameKey = normalizeCompanyKey(company.companyName || "");
    const synced = (slugKey && bySlug.get(slugKey)) || (nameKey && byKey.get(nameKey));
    if (!synced) return company;
    if (synced.slug) matchedSlugs.add(toCompanyFirestoreSlug(synced.slug));

    const cleanLogo = sanitizeCompanyMediaUrl(synced.companyImageUrl);
    const cleanCover = sanitizeCompanyMediaUrl(synced.companyCoverImageUrl);

    return {
      ...company,
      companyName: synced.companyName || company.companyName,
      companyImageUrl: cleanLogo || company.companyImageUrl,
      companyCoverImageUrl: cleanCover || company.companyCoverImageUrl,
      fieldOperation: synced.fieldOperation || company.fieldOperation,
      cityName: synced.cityName || company.cityName,
      websiteUrl: synced.websiteUrl || company.websiteUrl,
    };
  });

  for (const synced of syncedList) {
    if (!synced?.companyName || !synced?.slug) continue;
    const slugKey = toCompanyFirestoreSlug(synced.slug);
    if (matchedSlugs.has(slugKey)) continue;
    merged.push({
      id: synced.id || null,
      slug: synced.slug,
      companyName: synced.companyName,
      companyImageUrl: sanitizeCompanyMediaUrl(synced.companyImageUrl) || null,
      companyCoverImageUrl:
        sanitizeCompanyMediaUrl(synced.companyCoverImageUrl) || null,
      fieldOperation: synced.fieldOperation || "",
      cityName: synced.cityName || "",
      locationDict: synced.address ? { address: synced.address } : undefined,
      location: {
        address: synced.address || "",
        lat: synced.lat ?? null,
        lng: synced.lng ?? null,
      },
      websiteUrl: synced.websiteUrl || "",
      isSignedUp: true,
      jobPostNumber: Number(synced.jobPostNumber || 0),
      followNumber: Number(synced.followNumber || 0),
    });
  }

  return merged;
};

export const buildVerifiedCompanyDirectory = ({
  signedUpCompanies = [],
  topCompanySlugs = [],
  nativeJobs = [],
  aggregatedOpportunities = [],
  cityDict = {},
} = {}) => {
  const topSet = new Set(
    (Array.isArray(topCompanySlugs) ? topCompanySlugs : []).filter(Boolean)
  );

  const entriesByKey = new Map();

  const ensureLogo = ({
    explicitLogo = "",
    homepageUrl = "",
    jobUrl = "",
    fallbackDomain = "",
    organizationName = "",
  }) => {
    const cleanedExplicit = sanitizeEmployerLogoUrl(explicitLogo) || "";
    return resolveOrganizationLogoUrls({
      explicitLogo: cleanedExplicit,
      homepageUrl,
      jobUrl,
      fallbackDomain,
      organizationName,
    });
  };

  // 1. Seed all companies that already signed up on Imyanya
  for (const c of Array.isArray(signedUpCompanies) ? signedUpCompanies : []) {
    if (!c || !c.companyName || !c.slug) continue;
    const key = normalizeCompanyKey(c.companyName) || normalizeCompanyKey(c.slug);
    if (!key) continue;

    const logos = ensureLogo({
      explicitLogo: c.companyImageUrl || "",
      homepageUrl: c.websiteUrl || "",
      organizationName: c.companyName,
    });

    const cityId = c.locationDict?.city ?? c.city ?? null;
    const resolvedCityName =
      (cityId && cityDict?.[cityId]) ||
      c.locationDict?.address ||
      c.cityName ||
      "";

    const apiJobCount = Math.max(0, Number(c.jobPostNumber || 0));

    entriesByKey.set(key, {
      key: c.id ? `signed-${c.id}` : `signed-${c.slug}`,
      id: c.id || null,
      slug: c.slug,
      companyName: String(c.companyName).trim(),
      companyImageUrl: logos.companyImageUrl || null,
      fallbackLogoUrl: logos.fallbackLogoUrl || null,
      companyCoverImageUrl:
        sanitizeCompanyMediaUrl(c.companyCoverImageUrl) || null,
      employeeSize: c.employeeSize ?? null,
      sizeName: c.sizeName || null,
      fieldOperation: c.fieldOperation || null,
      city: cityId,
      cityName: resolvedCityName,
      followNumber: Math.max(0, Number(c.followNumber || 0)),
      apiJobPostNumber: apiJobCount,
      jobPostNumber: apiJobCount,
      isFollowed: Boolean(c.isFollowed),
      isSignedUp: true,
      isOpenSourceSynced: false,
      isTopEmployer: topSet.has(c.slug),
      sourceName: "Signed up on Imyanya",
      websiteUrl: c.websiteUrl || "",
      totalViews: 0,
      nativeJobIds: new Set(),
      openSourceOppIds: new Set(),
    });
  }

  // 2. Sync companies from native Imyanya job posts
  for (const job of Array.isArray(nativeJobs) ? nativeJobs : []) {
    const comp = job?.companyDict;
    if (!comp || !comp.companyName) continue;
    const rawName = String(comp.companyName).trim();
    if (GENERIC_ORG_NAMES.has(rawName.toLowerCase())) continue;

    const key = normalizeCompanyKey(rawName) || normalizeCompanyKey(comp.slug);
    if (!key) continue;

    const jobId = String(job.id || job.slug || job.jobName || "");
    const existing = entriesByKey.get(key);

    if (existing) {
      if (jobId) existing.nativeJobIds.add(jobId);
      if (!existing.companyImageUrl) {
        const logos = ensureLogo({
          explicitLogo: comp.companyImageUrl || "",
          homepageUrl: comp.websiteUrl || "",
          organizationName: rawName,
        });
        existing.companyImageUrl = logos.companyImageUrl || null;
        existing.fallbackLogoUrl = logos.fallbackLogoUrl || existing.fallbackLogoUrl;
      }
      if (!existing.cityName && job?.locationDict?.city) {
        existing.city = existing.city ?? job.locationDict.city;
        existing.cityName = cityDict?.[job.locationDict.city] || "";
      }
      existing.jobPostNumber =
        Math.max(existing.apiJobPostNumber, existing.nativeJobIds.size) +
        existing.openSourceOppIds.size;
      continue;
    }

    if (!comp.slug) continue;

    const logos = ensureLogo({
      explicitLogo: comp.companyImageUrl || "",
      homepageUrl: comp.websiteUrl || "",
      organizationName: rawName,
    });
    const nativeIds = new Set(jobId ? [jobId] : []);
    const cityId = comp.locationDict?.city ?? job?.locationDict?.city ?? null;

    entriesByKey.set(key, {
      key: `native-${comp.slug}`,
      id: comp.id || null,
      slug: comp.slug,
      companyName: rawName,
      companyImageUrl: logos.companyImageUrl || null,
      fallbackLogoUrl: logos.fallbackLogoUrl || null,
      companyCoverImageUrl: comp.companyCoverImageUrl || null,
      employeeSize: comp.employeeSize ?? null,
      sizeName: null,
      fieldOperation: comp.fieldOperation || null,
      city: cityId,
      cityName: (cityId && cityDict?.[cityId]) || "",
      followNumber: Math.max(0, Number(comp.followNumber || 0)),
      apiJobPostNumber: nativeIds.size,
      jobPostNumber: nativeIds.size,
      isFollowed: Boolean(comp.isFollowed),
      isSignedUp: true,
      isOpenSourceSynced: false,
      isTopEmployer: topSet.has(comp.slug),
      sourceName: "Posted on Imyanya",
      websiteUrl: comp.websiteUrl || "",
      totalViews: 0,
      nativeJobIds: nativeIds,
      openSourceOppIds: new Set(),
    });
  }

  // 3. Sync organisations that post verified jobs / opportunities from open sources
  for (const item of Array.isArray(aggregatedOpportunities) ? aggregatedOpportunities : []) {
    if (!item || typeof item !== "object") continue;
    if (item.verificationStatus === "rejected") continue;

    const orgName = String(item.organization || "").trim();
    if (!orgName || GENERIC_ORG_NAMES.has(orgName.toLowerCase())) continue;

    const key = normalizeCompanyKey(orgName);
    if (!key) continue;

    const isImyanyaItem =
      String(item.id || "").startsWith("imyanya-") ||
      String(item.sourceName || "").trim().toLowerCase() === "imyanya";
    const oppKey = String(item.id || item.slug || item.title || "");

    const existing = entriesByKey.get(key);
    if (existing) {
      if (isImyanyaItem) {
        if (oppKey) existing.nativeJobIds.add(oppKey);
      } else {
        existing.isOpenSourceSynced = true;
        if (oppKey) existing.openSourceOppIds.add(oppKey);
      }
      existing.totalViews += Math.max(0, Number(item.viewsCount || 0));

      if (!existing.companyImageUrl) {
        const logos = ensureLogo({
          explicitLogo: item.companyImageUrl || "",
          homepageUrl: item.organizationHomepage || item.url || "",
          jobUrl: item.url || "",
          fallbackDomain: item.organizationDomain || "",
          organizationName: orgName,
        });
        existing.companyImageUrl = logos.companyImageUrl || null;
        existing.fallbackLogoUrl =
          logos.fallbackLogoUrl || item.fallbackLogoUrl || existing.fallbackLogoUrl;
      }

      if (!existing.fieldOperation && item.organizationSector) {
        existing.fieldOperation = item.organizationSector;
      }
      if (!existing.cityName && (item.geo?.cityName || item.locationLabel)) {
        existing.cityName = item.geo?.cityName || item.locationLabel;
      }

      existing.jobPostNumber =
        Math.max(existing.apiJobPostNumber, existing.nativeJobIds.size) +
        existing.openSourceOppIds.size;
      continue;
    }

    // Ignore orphan imyanya-prefixed items without a company slug unless they have an org slug
    const orgSlug = item.organizationSlug || buildOrganizationSlug(orgName);
    const logos = ensureLogo({
      explicitLogo: item.companyImageUrl || "",
      homepageUrl: item.organizationHomepage || item.url || "",
      jobUrl: item.url || "",
      fallbackDomain: item.organizationDomain || "",
      organizationName: orgName,
    });

    const nativeIds = new Set(isImyanyaItem && oppKey ? [oppKey] : []);
    const openSourceIds = new Set(!isImyanyaItem && oppKey ? [oppKey] : []);
    const jobCount = Math.max(1, nativeIds.size + openSourceIds.size);

    entriesByKey.set(key, {
      key: `synced-${orgSlug}`,
      id: null,
      slug: orgSlug,
      companyName: orgName,
      companyImageUrl: logos.companyImageUrl || null,
      fallbackLogoUrl: item.fallbackLogoUrl || logos.fallbackLogoUrl || null,
      companyCoverImageUrl: null,
      employeeSize: null,
      sizeName: item.scope === "rwanda" ? "Rwanda & Region" : "Open Source Sync",
      fieldOperation: item.organizationSector || "Hiring Organisation",
      city: null,
      cityName: item.geo?.cityName || item.locationLabel || "Rwanda",
      followNumber: 0,
      apiJobPostNumber: 0,
      jobPostNumber: jobCount,
      isFollowed: false,
      isSignedUp: false,
      isOpenSourceSynced: !isImyanyaItem,
      isTopEmployer: false,
      sourceName: item.sourceName || "Verified Open Source",
      websiteUrl: item.organizationHomepage || item.url || "",
      totalViews: Math.max(0, Number(item.viewsCount || 0)),
      nativeJobIds: nativeIds,
      openSourceOppIds: openSourceIds,
    });
  }

  // 4. Filter strictly to signed-up companies OR companies actively posting jobs
  // and return clean serializable objects sorted by priority
  return Array.from(entriesByKey.values())
    .map((entry) => {
      const copy = { ...entry };
      delete copy.nativeJobIds;
      delete copy.openSourceOppIds;
      delete copy.apiJobPostNumber;
      return copy;
    })
    .filter(isEligibleDirectoryCompany)
    .sort((a, b) => {
      const tierOf = (item) => {
        if (item.isTopEmployer) return 0;
        if (item.isSignedUp && item.jobPostNumber > 0) return 1;
        if (item.isOpenSourceSynced && item.jobPostNumber > 0) return 2;
        return 3; // signed up on Imyanya with 0 open jobs right now
      };
      const tierDiff = tierOf(a) - tierOf(b);
      if (tierDiff !== 0) return tierDiff;

      const logoDiff =
        Number(Boolean(b.companyImageUrl)) - Number(Boolean(a.companyImageUrl));
      if (logoDiff !== 0) return logoDiff;

      if (b.jobPostNumber !== a.jobPostNumber) {
        return b.jobPostNumber - a.jobPostNumber;
      }

      return String(a.companyName).localeCompare(String(b.companyName));
    });
};

export const filterVerifiedCompanies = (
  companies = [],
  {
    kw = "",
    cityId = "",
    cityDict = {},
    sharedSector = "All",
    sharedDistrict = "All",
    sharedHiringOnly = false,
    sharedCategories = [],
  } = {}
) => {
  const query = String(kw || "").trim().toLowerCase();
  const targetCityName = cityId ? String(cityDict?.[cityId] || "").trim().toLowerCase() : "";

  return (Array.isArray(companies) ? companies : []).filter((c) => {
    if (!isEligibleDirectoryCompany(c)) return false;

    if (sharedHiringOnly && Number(c.jobPostNumber || 0) <= 0) {
      return false;
    }

    if (cityId) {
      const matchesCityId =
        c.city !== null && c.city !== undefined && String(c.city) === String(cityId);
      const matchesCityName =
        targetCityName &&
        String(c.cityName || "").toLowerCase().includes(targetCityName);
      if (!matchesCityId && !matchesCityName) return false;
    }

    if (sharedDistrict && sharedDistrict !== "All") {
      if (
        !String(c.cityName || "")
          .toLowerCase()
          .includes(String(sharedDistrict).toLowerCase())
      ) {
        return false;
      }
    }

    if (sharedSector && sharedSector !== "All") {
      const sector = String(c.fieldOperation || "").toLowerCase();
      if (!sector.includes(String(sharedSector).toLowerCase())) {
        return false;
      }
    }

    if (Array.isArray(sharedCategories) && sharedCategories.length > 0) {
      const orgCats = classifyOrgCategories({
        companyName: c.companyName,
        sector: c.fieldOperation || "",
      });
      if (!matchesJobCategories(orgCats, sharedCategories)) {
        return false;
      }
    }

    if (!query) return true;

    const haystack = [
      c.companyName,
      c.fieldOperation,
      c.cityName,
      c.sourceName,
      c.websiteUrl,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });
};
