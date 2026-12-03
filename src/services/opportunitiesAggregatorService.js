import jobService from "./jobService";
import {
  FREE_GREENHOUSE_BOARDS,
  FREE_RSS_FEEDS,
  OFFICIAL_RWANDA_OPPORTUNITY_PORTALS,
} from "../data/rwandaOpportunitySources";
import {
  getAggregatedOrganizationProfile,
  normalizeArbeitnowJob,
  normalizeGreenhouseJob,
  normalizeImyanyaJob,
  normalizeJobicyJob,
  normalizeOfficialPortal,
  normalizeRemoteOkJob,
  normalizeRemotiveJob,
  normalizeRssOpportunity,
  reconcileUpdatedOpportunities,
} from "../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils";

export const AUTO_REFRESH_INTERVAL_MS = 60 * 1000;
const CACHE_TTL_MS = 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;
const LS_OPPS_CACHE_KEY = "imyanya-agg-opps-v2";
const LS_SAVED_OPPS_KEY = "imyanya-agg-saved-v1";
const LS_OPPS_VIEWS_KEY = "imyanya-agg-views-v1";

export const OPPS_VIEWS_UPDATED_EVENT = "imyanya:opp-views-updated";
export const OPPS_REFRESHED_EVENT = "imyanya:opps-refreshed";
export const OPPS_AUTO_REFRESH_CHANGED_EVENT = "imyanya:opps-auto-refresh-changed";

let cachedPayload = null;
let cachedAt = 0;
let inFlightPromise = null;
let autoRefreshEnabled = true;

export const getOpportunitiesAutoRefresh = () => autoRefreshEnabled;

export const getConfiguredOpenSourcesCount = () =>
  1 + 1 + FREE_GREENHOUSE_BOARDS.length + FREE_RSS_FEEDS.length + 4;

export const setOpportunitiesAutoRefresh = (
  enabled,
  { cityDict = {}, refreshImmediately = false } = {}
) => {
  const next = Boolean(enabled);
  autoRefreshEnabled = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(OPPS_AUTO_REFRESH_CHANGED_EVENT, {
        detail: { enabled: next },
      })
    );
  }
  if (next && refreshImmediately) {
    fetchAllRwandaOpportunities({ cityDict, forceRefresh: true }).catch(() => {});
  }
  return autoRefreshEnabled;
};

export const getAggregatedViewsMap = () => {
  if (typeof window === "undefined" || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(LS_OPPS_VIEWS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    return {};
  }
};

export const getAggregatedOpportunityViewCount = (slug, baseViews = 0) => {
  const base = Number(baseViews || 0);
  if (!slug) return base;
  const map = getAggregatedViewsMap();
  return Math.max(base, Number(map[slug] || 0));
};

export const attachViewsToItems = (items = []) => {
  const viewsMap = getAggregatedViewsMap();
  return items.map((item) => {
    if (!item?.slug) return item;
    const viewsCount = Math.max(
      Number(item.viewsCount || 0),
      Number(viewsMap[item.slug] || 0)
    );
    return { ...item, viewsCount };
  });
};

export const incrementAggregatedOpportunityView = (slug, baseViews = 0) => {
  if (!slug) return Number(baseViews || 0);
  const map = getAggregatedViewsMap();
  const nextCount =
    Math.max(Number(baseViews || 0), Number(map[slug] || 0)) + 1;

  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const keys = Object.keys(map);
      if (keys.length > 600) {
        const trimmed = {};
        keys.slice(-450).forEach((k) => {
          trimmed[k] = map[k];
        });
        trimmed[slug] = nextCount;
        window.localStorage.setItem(LS_OPPS_VIEWS_KEY, JSON.stringify(trimmed));
      } else {
        window.localStorage.setItem(
          LS_OPPS_VIEWS_KEY,
          JSON.stringify({ ...map, [slug]: nextCount })
        );
      }
    } catch (error) {
      // ignore quota/private mode errors
    }
  }

  if (cachedPayload?.items?.length) {
    cachedPayload = {
      ...cachedPayload,
      items: cachedPayload.items.map((item) =>
        item?.slug === slug ? { ...item, viewsCount: nextCount } : item
      ),
    };
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(OPPS_VIEWS_UPDATED_EVENT, {
        detail: { slug, count: nextCount },
      })
    );
  }

  return nextCount;
};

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
    const found = items.find((item) => item?.slug === slug);
    if (!found) return null;
    return {
      ...found,
      viewsCount: getAggregatedOpportunityViewCount(slug, found.viewsCount),
    };
  } catch (error) {
    return null;
  }
};

export const readCachedAggregatedItems = () => {
  if (cachedPayload?.items?.length) {
    return attachViewsToItems(cachedPayload.items);
  }
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(LS_OPPS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
          return attachViewsToItems(parsed.items);
        }
      }
    } catch (error) {
      // ignore storage read errors
    }
  }
  return attachViewsToItems(
    OFFICIAL_RWANDA_OPPORTUNITY_PORTALS.map(normalizeOfficialPortal)
  );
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
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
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

const fetchRemoteOkRemote = async () => {
  const data = await fetchJsonWithTimeout("https://remoteok.com/api");
  const jobs = Array.isArray(data) ? data : [];
  return jobs
    .filter((entry) => entry && entry.position)
    .map(normalizeRemoteOkJob)
    .filter(Boolean)
    .slice(0, 14);
};

const fetchArbeitnowRemote = async () => {
  const data = await fetchJsonWithTimeout(
    "https://www.arbeitnow.com/api/job-board-api"
  );
  const jobs = Array.isArray(data?.data) ? data.data : [];
  return jobs.map(normalizeArbeitnowJob).filter(Boolean).slice(0, 12);
};

export const getLastOpportunitiesFetchTime = () => cachedAt;

export const fetchAllRwandaOpportunities = async ({
  cityDict = {},
  forceRefresh = false,
} = {}) => {
  const now = Date.now();
  if (!forceRefresh && cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return {
      ...cachedPayload,
      items: attachViewsToItems(cachedPayload.items),
    };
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
      {
        name: "RemoteOK",
        promise: fetchRemoteOkRemote(),
      },
      {
        name: "Arbeitnow Remote",
        promise: fetchArbeitnowRemote(),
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

    const previousItems = cachedPayload?.items?.length
      ? cachedPayload.items
      : readCachedAggregatedItems();

    const { publishedItems, stats } = reconcileUpdatedOpportunities(
      collected,
      previousItems,
      { now: new Date() }
    );

    const items = attachViewsToItems(publishedItems);
    const configuredSourceCount = getConfiguredOpenSourcesCount();
    const payload = {
      items,
      activeSourceCount: activeSources.length,
      configuredSourceCount,
      activeSources,
      fetchedAt: stats.lastSyncAt,
      pipelineStats: {
        ...stats,
        publishedCount: items.length,
        activeSourceCount: activeSources.length,
        configuredSourceCount,
        intervalMs: AUTO_REFRESH_INTERVAL_MS,
      },
    };

    cachedPayload = payload;
    cachedAt = Date.now();
    persistOpportunitiesIndex(items);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(OPPS_REFRESHED_EVENT, { detail: payload }));
    }

    return payload;
  };

  inFlightPromise = run().finally(() => {
    inFlightPromise = null;
  });

  return inFlightPromise;
};

let autoPipelineStarted = false;
let autoPipelineTimerId = null;

export const startOpportunitiesAutoPipeline = ({ cityDict = {} } = {}) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  if (!cachedPayload) {
    fetchAllRwandaOpportunities({ cityDict }).catch(() => {});
  }

  if (autoPipelineStarted) {
    return () => {};
  }

  autoPipelineStarted = true;

  autoPipelineTimerId = window.setInterval(() => {
    if (!autoRefreshEnabled) return;
    if (typeof document !== "undefined" && document.hidden) return;
    fetchAllRwandaOpportunities({ cityDict, forceRefresh: true }).catch(() => {});
  }, AUTO_REFRESH_INTERVAL_MS);

  const handleWake = () => {
    if (!autoRefreshEnabled) return;
    if (typeof document !== "undefined" && document.hidden) return;
    if (!cachedAt || Date.now() - cachedAt >= AUTO_REFRESH_INTERVAL_MS) {
      fetchAllRwandaOpportunities({ cityDict, forceRefresh: true }).catch(() => {});
    }
  };

  window.addEventListener("focus", handleWake);
  document.addEventListener("visibilitychange", handleWake);

  return () => {
    if (autoPipelineTimerId) {
      window.clearInterval(autoPipelineTimerId);
      autoPipelineTimerId = null;
    }
    window.removeEventListener("focus", handleWake);
    document.removeEventListener("visibilitychange", handleWake);
    autoPipelineStarted = false;
  };
};

export const getAggregatedOpportunityBySlug = async (
  slug,
  { cityDict = {} } = {}
) => {
  if (!slug) return null;

  const fromMemory = cachedPayload?.items?.find((item) => item?.slug === slug);
  if (fromMemory) {
    return {
      ...fromMemory,
      viewsCount: getAggregatedOpportunityViewCount(slug, fromMemory.viewsCount),
    };
  }

  const fromStorage = readStoredOpportunityBySlug(slug);
  if (fromStorage) return fromStorage;

  const fresh = await fetchAllRwandaOpportunities({ cityDict });
  const item = fresh?.items?.find((candidate) => candidate?.slug === slug) || null;
  if (!item) return null;
  return {
    ...item,
    viewsCount: getAggregatedOpportunityViewCount(slug, item.viewsCount),
  };
};

export const getAggregatedOrganizationBySlug = async (
  orgSlug,
  { cityDict = {} } = {}
) => {
  if (!orgSlug) return null;

  const cachedItems = readCachedAggregatedItems();
  const cachedProfile = getAggregatedOrganizationProfile(orgSlug, cachedItems, {
    greenhouseBoards: FREE_GREENHOUSE_BOARDS,
    rssFeeds: FREE_RSS_FEEDS,
    officialPortals: OFFICIAL_RWANDA_OPPORTUNITY_PORTALS,
  });

  if (cachedProfile && cachedProfile.opportunities.length > 0) {
    return cachedProfile;
  }

  const fresh = await fetchAllRwandaOpportunities({ cityDict });
  return getAggregatedOrganizationProfile(orgSlug, fresh?.items || cachedItems, {
    greenhouseBoards: FREE_GREENHOUSE_BOARDS,
    rssFeeds: FREE_RSS_FEEDS,
    officialPortals: OFFICIAL_RWANDA_OPPORTUNITY_PORTALS,
  });
};
