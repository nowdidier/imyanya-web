import { normalizeCompanyKey } from "./companyDirectoryUtils";

export const RPPA_PDF_URL =
  "/assets/aistudio/OFFICIAL_UPDATED_LIST_OF_COMPANIES_CATEGORIZED_UNDER_CATEGORY_F_51c730e8.pdf";

export const RPPA_DATA_URL = "/data/rppa-category-f-companies.json";

export const RPPA_CATEGORY_META = [
  {
    code: "B",
    label: "Buildings (Category F)",
    short: "Buildings (Cat. F)",
  },
  {
    code: "R",
    label: "Road and Bridges (Category F)",
    short: "Road & Bridges (Cat. F)",
  },
  {
    code: "W",
    label: "Drinking Water Supply (Category F)",
    short: "Drinking Water Supply (Cat. F)",
  },
  {
    code: "M",
    label: "Marshland Development & Hillside Irrigation (Category F)",
    short: "Marshland & Irrigation (Cat. F)",
  },
  {
    code: "D",
    label: "Dams (Category E)",
    short: "Dams (Cat. E)",
  },
];

const CATEGORY_MAP = RPPA_CATEGORY_META.reduce((acc, item) => {
  acc[item.code] = item;
  return acc;
}, {});

const LEGAL_SUFFIX_REGEX =
  /(company\s+limited|company\s+ltd|co\.?\s*,?\s*ltd\.?|limited|ltd|sarl|s\.a\.r\.l|sa|inc|plc|group|rwanda\s+branch)$/i;

export const normalizeRppaNameKey = (name = "") => {
  const base = String(name || "")
    .replace(/["'""'']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!base) return "";
  const stripped = base.replace(LEGAL_SUFFIX_REGEX, "").trim();
  return normalizeCompanyKey(stripped || base) || normalizeCompanyKey(base);
};

export const expandCategoryCodes = (codeString = "") => {
  const codes = String(codeString || "")
    .toUpperCase()
    .split("")
    .filter((ch) => Boolean(CATEGORY_MAP[ch]));
  return codes;
};

export const buildRppaCompanySlug = (record = {}) => {
  const rawName = String(record.companyName || record[1] || "business")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "business";

  const tinClean = String(record.tin || record[2] || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

  return tinClean ? `${rawName}-tin-${tinClean}` : `${rawName}-no-${Number(record.no || record[0] || 0)}`;
};

export const hydrateRppaDataset = (rawPayload) => {
  if (!rawPayload || !Array.isArray(rawPayload.records)) {
    return {
      source: "Rwanda Public Procurement Authority (RPPA)",
      refNumber: "N°010/2025/2026-0380/RPPA",
      publishedDate: "2025-12-11",
      title:
        "Official Updated List of Companies Categorized Under Category F (Building & Civil Engineering Works)",
      pdfUrl: RPPA_PDF_URL,
      totalCount: 0,
      categories: RPPA_CATEGORY_META.map((c) => ({ ...c, count: 0 })),
      records: [],
      byTin: new Map(),
      bySlug: new Map(),
      byExactName: new Map(),
      byLooseName: new Map(),
    };
  }

  const counts = { B: 0, W: 0, M: 0, R: 0, D: 0 };
  const byTin = new Map();
  const bySlug = new Map();
  const byExactName = new Map();
  const byLooseName = new Map();

  const records = rawPayload.records.map((tuple) => {
    const no = Number(tuple[0] || 0);
    const companyName = String(tuple[1] || "").trim();
    const tin = String(tuple[2] || "").trim();
    const codes = expandCategoryCodes(tuple[3] || "");
    const categoryShorts = codes.map((c) => CATEGORY_MAP[c].short);
    const categoryLabels = codes.map((c) => CATEGORY_MAP[c].label);

    for (const code of codes) {
      counts[code] = (counts[code] || 0) + 1;
    }

    const exactKey = normalizeCompanyKey(companyName);
    const looseKey = normalizeRppaNameKey(companyName);
    const tinKey = tin.toLowerCase();
    const slug = buildRppaCompanySlug({ no, companyName, tin });

    const item = {
      no,
      companyName,
      tin,
      slug,
      categoryCodes: codes,
      categoryShorts,
      categoryLabels,
      exactKey,
      searchHaystack: `${no} ${companyName} ${tin}`.toLowerCase(),
    };

    if (tinKey && !byTin.has(tinKey)) byTin.set(tinKey, item);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, item);
    if (exactKey && !byExactName.has(exactKey)) byExactName.set(exactKey, item);
    if (looseKey && !byLooseName.has(looseKey)) byLooseName.set(looseKey, item);

    return item;
  });

  const categories = RPPA_CATEGORY_META.map((meta) => ({
    ...meta,
    count: counts[meta.code] || 0,
  }));

  return {
    source: rawPayload.source || "Rwanda Public Procurement Authority (RPPA)",
    refNumber: rawPayload.refNumber || "N°010/2025/2026-0380/RPPA",
    publishedDate: rawPayload.publishedDate || "2025-12-11",
    title:
      rawPayload.title ||
      "Official Updated List of Companies Categorized Under Category F (Building & Civil Engineering Works)",
    pdfUrl: rawPayload.pdfUrl || RPPA_PDF_URL,
    totalCount: records.length,
    categories,
    records,
    byTin,
    bySlug,
    byExactName,
    byLooseName,
  };
};

export const findRppaCompanyBySlug = (dataset, rawSlug = "") => {
  if (!dataset || !dataset.records || dataset.records.length === 0) {
    return null;
  }

  const slug = String(rawSlug || "").trim().toLowerCase();
  if (!slug) return null;

  if (dataset.bySlug?.has(slug)) {
    return dataset.bySlug.get(slug);
  }

  const tinMatch = slug.match(/(?:^|-)tin-([a-z0-9]+)$/i) || slug.match(/^rppa-([a-z0-9]+)$/i);
  if (tinMatch && tinMatch[1]) {
    const byTin = dataset.byTin?.get(tinMatch[1].toLowerCase());
    if (byTin) return byTin;
  }

  if (dataset.byTin?.has(slug)) {
    return dataset.byTin.get(slug);
  }

  const nameKey = normalizeCompanyKey(slug);
  if (nameKey && dataset.byExactName?.has(nameKey)) {
    return dataset.byExactName.get(nameKey);
  }

  return null;
};

export const filterRppaCompanies = (
  records = [],
  { query = "", categoryCode = "ALL" } = {}
) => {
  const list = Array.isArray(records) ? records : [];
  const rawQuery = String(query || "").trim();
  const cleanCode = String(categoryCode || "ALL").toUpperCase();
  const hasCatFilter = Boolean(CATEGORY_MAP[cleanCode]);

  const numericLookup = rawQuery.startsWith("#")
    ? rawQuery.slice(1).trim()
    : "";
  const lowerQuery = rawQuery.toLowerCase();
  const compactQuery = normalizeCompanyKey(rawQuery);

  return list.filter((item) => {
    if (hasCatFilter && !item.categoryCodes.includes(cleanCode)) {
      return false;
    }

    if (!rawQuery) return true;

    if (numericLookup && /^\d+$/.test(numericLookup)) {
      return String(item.no) === numericLookup;
    }

    if (item.searchHaystack.includes(lowerQuery)) {
      return true;
    }

    if (compactQuery && compactQuery.length >= 2 && item.exactKey.includes(compactQuery)) {
      return true;
    }

    return false;
  });
};

export const findRppaContractorMatch = (
  dataset,
  { companyName = "", taxCode = "" } = {}
) => {
  if (!dataset || !dataset.records || dataset.records.length === 0) {
    return null;
  }

  const tinClean = String(taxCode || "")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .trim()
    .toLowerCase();
  if (tinClean && dataset.byTin?.has(tinClean)) {
    const match = dataset.byTin.get(tinClean);
    return {
      ...match,
      matchedBy: "tin",
      refNumber: dataset.refNumber,
      publishedDate: dataset.publishedDate,
      pdfUrl: dataset.pdfUrl || RPPA_PDF_URL,
    };
  }

  const exactKey = normalizeCompanyKey(companyName);
  if (exactKey && exactKey.length >= 4 && dataset.byExactName?.has(exactKey)) {
    const match = dataset.byExactName.get(exactKey);
    return {
      ...match,
      matchedBy: "name",
      refNumber: dataset.refNumber,
      publishedDate: dataset.publishedDate,
      pdfUrl: dataset.pdfUrl || RPPA_PDF_URL,
    };
  }

  const looseKey = normalizeRppaNameKey(companyName);
  if (looseKey && looseKey.length >= 5 && dataset.byLooseName?.has(looseKey)) {
    const match = dataset.byLooseName.get(looseKey);
    return {
      ...match,
      matchedBy: "name",
      refNumber: dataset.refNumber,
      publishedDate: dataset.publishedDate,
      pdfUrl: dataset.pdfUrl || RPPA_PDF_URL,
    };
  }

  return null;
};

let cachedDatasetPromise = null;

export const loadRppaDirectory = async () => {
  if (typeof fetch !== "function") {
    throw new Error("Fetch API is unavailable in this environment.");
  }

  if (!cachedDatasetPromise) {
    cachedDatasetPromise = fetch(RPPA_DATA_URL)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load RPPA directory (${res.status})`);
        }
        return res.json();
      })
      .then((payload) => hydrateRppaDataset(payload))
      .catch((err) => {
        cachedDatasetPromise = null;
        throw err;
      });
  }

  return cachedDatasetPromise;
};
