import jobService from "./jobService";
import {
  FREE_GREENHOUSE_BOARDS,
  FREE_RSS_FEEDS,
  OFFICIAL_RWANDA_OPPORTUNITY_PORTALS,
} from "../data/rwandaOpportunitySources";
import {
  dedupeAndSortOpportunities,
  normalizeGreenhouseJob,
  normalizeImyanyaJob,
  normalizeJobicyJob,
  normalizeOfficialPortal,
  normalizeRemotiveJob,
  normalizeRssOpportunity,
} from "../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils";

const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 7500;
const LS_OPPS_CACHE_KEY = "imyanya-agg-opps-v1";
const LS_SAVED_OPPS_KEY = "imyanya-agg-saved-v1";

let cachedPayload = null;
let cachedAt = 0;
let inFlightPromise = null;

const persistOpportunitiesIndex = (items = []) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    const slim = items
      .filter((item) => item?.slug)
      .slice(0, 260)
      .map((item) => ({
        ...item,
        descriptionHtml: String(item.descriptionHtml || "").slice(0, 4500),
      }));
    window.localStorage.setItem(
      LS_OPPS_CACHE_KEY,
      JSON.stringify({ ts: Date.now(), items: slim })
    );
  } catch (error) {
    // Ignore storage quota/privacy mode errors
  }
};

const readStoredOpportunityBySlug = (slug) => {
  if (!slug || typeof window === "undefined" || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(LS_OPPS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed?.items) ? parsed.items : [];
    return items.find((item) => item?.slug === slug) || null;
  } catch (error) {
    return null;
  }
};

export const readCachedAggregatedItems = () => {
  if (cachedPayload?.items?.length) {
    return cachedPayload.items;
  }
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(LS_OPPS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
          return parsed.items;
        }
      }
    } catch (error) {
      // ignore storage read errors
    }
  }
  return OFFICIAL_RWANDA_OPPORTUNITY_PORTALS.map(normalizeOfficialPortal);
};

export const isAggregatedOpportunitySaved = (slug) => {
  if (!slug || typeof window === "undefined" || !window.localStorage) return false;
  try {
    const raw = window.localStorage.getItem(LS_SAVED_OPPS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.includes(slug);
  } catch (error) {
    return false;
  }
};

export const toggleSavedAggregatedOpportunity = (slug) => {
  if (!slug || typeof window === "undefined" || !window.localStorage) return false;
  try {
    const raw = window.localStorage.getItem(LS_SAVED_OPPS_KEY);
    const current = Array.isArray(raw ? JSON.parse(raw) : null)
      ? JSON.parse(raw)
      : [];
    const exists = current.includes(slug);
    const next = exists
      ? current.filter((s) => s !== slug)
      : [...current.slice(-199), slug];
    window.localStorage.setItem(LS_SAVED_OPPS_KEY, JSON.stringify(next));
    return !exists;
  } catch (error) {
    return false;
  }
};

const fetchJsonWithTimeout = async (url, timeoutMs = FETCH_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    window.clearTimeout(timerId);
  }
};

const fetchImyanyaOpportunities = async (cityDict) => {
  const res = await jobService.getJobPosts({ page: 1, pageSize: 25 });
  const list = res?.data?.results || res?.data || [];
  if (!Array.isArray(list)) return [];
  return list.map((job) => normalizeImyanyaJob(job, cityDict)).filter(Boolean);
};

const fetchGreenhouseBoard = async (board) => {
  const data = await fetchJsonWithTimeout(
    `https://boards-api.greenhouse.io/v1/boards/${board.slug}/jobs?content=true`
  );
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const normalized = jobs
    .map((job) => normalizeGreenhouseJob(job, board))
    .filter(Boolean);
  return typeof board.maxItems === "number"
    ? normalized.slice(0, board.maxItems)
    : normalized;
};

const fetchRssFeed = async (feedConfig) => {
  const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    feedConfig.rssUrl
  )}`;
  const data = await fetchJsonWithTimeout(endpoint);
  if (data?.status && data.status !== "ok") {
    return [];
  }
  const items = Array.isArray(data?.items) ? data.items : [];
  const normalized = items
    .map((item) => normalizeRssOpportunity(item, feedConfig))
    .filter(Boolean);
  return typeof feedConfig.maxItems === "number"
    ? normalized.slice(0, feedConfig.maxItems)
    : normalized;
};

const fetchJobicyRemote = async () => {
  const data = await fetchJsonWithTimeout(
    "https://jobicy.com/api/v2/remote-jobs?count=16&geo=anywhere"
  );
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map(normalizeJobicyJob).filter(Boolean).slice(0, 12);
};

const fetchRemotiveRemote = async () => {
  const data = await fetchJsonWithTimeout(
    "https://remotive.com/api/remote-jobs?limit=80"
  );
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map(normalizeRemotiveJob).filter(Boolean).slice(0, 14);
};

export const fetchAllRwandaOpportunities = async ({
  cityDict = {},
  forceRefresh = false,
} = {}) => {
  const now = Date.now();
  if (!forceRefresh && cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return cachedPayload;
  }

  if (!forceRefresh && inFlightPromise) {
    return inFlightPromise;
  }

  const run = async () => {
    const officialPortals = OFFICIAL_RWANDA_OPPORTUNITY_PORTALS.map(
      normalizeOfficialPortal
    );

    const tasks = [
      {
        name: "Imyanya Rwanda Jobs",
        promise: fetchImyanyaOpportunities(cityDict),
      },
      ...FREE_GREENHOUSE_BOARDS.map((board) => ({
        name: `${board.organization} ATS`,
        promise: fetchGreenhouseBoard(board),
      })),
      ...FREE_RSS_FEEDS.map((feed) => ({
        name: feed.name,
        promise: fetchRssFeed(feed),
      })),
      {
        name: "Jobicy Remote",
        promise: fetchJobicyRemote(),
      },
      {
        name: "Remotive Remote",
        promise: fetchRemotiveRemote(),
      },
    ];

    const settled = await Promise.allSettled(tasks.map((t) => t.promise));
    const collected = [...officialPortals];
    const activeSources = ["Rwanda National Portals"];

    settled.forEach((result, idx) => {
      if (result.status === "fulfilled" && Array.isArray(result.value)) {
        if (result.value.length > 0) {
          activeSources.push(tasks[idx].name);
          collected.push(...result.value);
        }
      }
    });

    const items = dedupeAndSortOpportunities(collected);
    const payload = {
      items,
      activeSourceCount: activeSources.length,
      activeSources,
      fetchedAt: new Date().toISOString(),
    };

    cachedPayload = payload;
    cachedAt = Date.now();
    persistOpportunitiesIndex(items);
    return payload;
  };

  inFlightPromise = run().finally(() => {
    inFlightPromise = null;
  });

  return inFlightPromise;
};

export const getAggregatedOpportunityBySlug = async (
  slug,
  { cityDict = {} } = {}
) => {
  if (!slug) return null;

  const fromMemory = cachedPayload?.items?.find((item) => item?.slug === slug);
  if (fromMemory) return fromMemory;

  const fromStorage = readStoredOpportunityBySlug(slug);
  if (fromStorage) return fromStorage;

  const fresh = await fetchAllRwandaOpportunities({ cityDict });
  return fresh?.items?.find((item) => item?.slug === slug) || null;
};
