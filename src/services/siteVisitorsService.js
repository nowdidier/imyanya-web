import React from "react";
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  SITE_VISITORS_UPDATED_EVENT,
  getTodayKigaliDayKey,
  isValidDayKey,
  sanitizeDailyVisitorsMap,
} from "../utils/siteVisitorUtils";

const DAILY_VISITORS_COLLECTION = "dailySiteVisitors";
const VISITORS_CACHE_LS_KEY = "imyanya-daily-visitors-cache-v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

let memoryCache = { fetchedAt: 0, map: {} };
let inFlightLoad = null;
let recordQueue = Promise.resolve();

const readCacheFromStorage = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return { fetchedAt: 0, map: {} };
  }
  try {
    const raw = window.localStorage.getItem(VISITORS_CACHE_LS_KEY);
    if (!raw) return { fetchedAt: 0, map: {} };
    const parsed = JSON.parse(raw);
    return {
      fetchedAt: Number(parsed?.fetchedAt || 0),
      map: sanitizeDailyVisitorsMap(parsed?.map),
    };
  } catch {
    return { fetchedAt: 0, map: {} };
  }
};

const writeCache = (map, fetchedAt = Date.now()) => {
  const cleanMap = sanitizeDailyVisitorsMap(map);
  memoryCache = { fetchedAt, map: cleanMap };
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(
        VISITORS_CACHE_LS_KEY,
        JSON.stringify({ fetchedAt, map: cleanMap })
      );
    } catch {
      // Ignore private-browsing storage quota issues
    }
  }
  return cleanMap;
};

const dispatchVisitorsUpdated = (map) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(SITE_VISITORS_UPDATED_EVENT, { detail: { map } })
  );
};

export const getCachedDailyVisitorsMap = () => {
  if (memoryCache.fetchedAt > 0) {
    return memoryCache.map;
  }
  const stored = readCacheFromStorage();
  if (stored.fetchedAt > 0) {
    memoryCache = stored;
  }
  return memoryCache.map;
};

export const loadDailyVisitorsMap = async ({ forceRefresh = false } = {}) => {
  const stored = memoryCache.fetchedAt > 0 ? memoryCache : readCacheFromStorage();
  if (stored.fetchedAt > 0) {
    memoryCache = stored;
  }

  if (
    !forceRefresh &&
    memoryCache.fetchedAt > 0 &&
    Date.now() - memoryCache.fetchedAt < CACHE_TTL_MS
  ) {
    return memoryCache.map;
  }

  if (inFlightLoad) {
    return inFlightLoad;
  }

  if (!db) {
    return memoryCache.map;
  }

  inFlightLoad = (async () => {
    try {
      const q = query(
        collection(db, DAILY_VISITORS_COLLECTION),
        where("visitors", ">=", 1),
        limit(400)
      );
      const snap = await getDocs(q);
      const nextMap = {};
      snap.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const key = String(data.dateKey || docSnap.id || "").trim();
        if (!isValidDayKey(key)) return;
        const count = Math.floor(Number(data.visitors || 0));
        if (Number.isFinite(count) && count > 0) {
          nextMap[key] = count;
        }
      });
      const cleanMap = writeCache(nextMap, Date.now());
      dispatchVisitorsUpdated(cleanMap);
      return cleanMap;
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.LIST,
          DAILY_VISITORS_COLLECTION
        );
      } catch {
        // Keep last real cached counts when offline or unavailable
      }
      return memoryCache.map;
    } finally {
      inFlightLoad = null;
    }
  })();

  return inFlightLoad;
};

export const recordDailySiteVisit = ({ now = new Date() } = {}) => {
  if (typeof window === "undefined") return Promise.resolve(null);

  const dayKey = getTodayKigaliDayKey(now);
  if (!isValidDayKey(dayKey) || !db) return Promise.resolve(null);

  const runIncrement = async () => {
    try {
      const ref = doc(db, DAILY_VISITORS_COLLECTION, dayKey);
      const updatedCount = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) {
          tx.set(ref, {
            dateKey: dayKey,
            visitors: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return 1;
        }
        const current = Math.max(
          0,
          Math.floor(Number(snap.data()?.visitors || 0))
        );
        const next = current + 1;
        tx.update(ref, {
          visitors: next,
          updatedAt: serverTimestamp(),
        });
        return next;
      });

      const currentMap = getCachedDailyVisitorsMap();
      const mergedMap = writeCache(
        {
          ...currentMap,
          [dayKey]: Math.max(
            Number(currentMap[dayKey] || 0),
            Number(updatedCount || 1)
          ),
        },
        memoryCache.fetchedAt > 0 ? memoryCache.fetchedAt : Date.now()
      );
      dispatchVisitorsUpdated(mergedMap);
      // Warm historical recorded days once per TTL window for active post ranges
      loadDailyVisitorsMap();
      return updatedCount;
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${DAILY_VISITORS_COLLECTION}/${dayKey}`
        );
      } catch {
        // Ignore transient offline errors
      }
      return null;
    }
  };

  const task = recordQueue.then(runIncrement, runIncrement);
  recordQueue = task.catch(() => null);
  return task;
};

export const useDailySiteVisitors = () => {
  const [visitorsMap, setVisitorsMap] = React.useState(() =>
    getCachedDailyVisitorsMap()
  );

  React.useEffect(() => {
    let active = true;

    const handleUpdated = (event) => {
      if (!active) return;
      const nextMap = event?.detail?.map;
      if (nextMap && typeof nextMap === "object") {
        setVisitorsMap(nextMap);
      } else {
        setVisitorsMap(getCachedDailyVisitorsMap());
      }
    };

    window.addEventListener(SITE_VISITORS_UPDATED_EVENT, handleUpdated);
    loadDailyVisitorsMap().then((loaded) => {
      if (active && loaded) {
        setVisitorsMap(loaded);
      }
    });

    return () => {
      active = false;
      window.removeEventListener(SITE_VISITORS_UPDATED_EVENT, handleUpdated);
    };
  }, []);

  return visitorsMap;
};
