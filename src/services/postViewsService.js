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
  POST_VIEWS_UPDATED_EVENT,
  sanitizePostViewKey,
  sanitizePostViewsMap,
} from "../utils/postViewsUtils";

const POST_VIEWS_COLLECTION = "postViews";
const POST_VIEWS_CACHE_LS_KEY = "imyanya-post-views-cache-v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

let memoryCache = { fetchedAt: 0, map: {} };
let inFlightLoad = null;
const recordQueues = new Map();

const readCacheFromStorage = () => {
  if (typeof window === "undefined" || !window.localStorage) {
    return { fetchedAt: 0, map: {} };
  }
  try {
    const raw = window.localStorage.getItem(POST_VIEWS_CACHE_LS_KEY);
    if (!raw) return { fetchedAt: 0, map: {} };
    const parsed = JSON.parse(raw);
    return {
      fetchedAt: Number(parsed?.fetchedAt || 0),
      map: sanitizePostViewsMap(parsed?.map),
    };
  } catch {
    return { fetchedAt: 0, map: {} };
  }
};

const writeCache = (map, fetchedAt = Date.now()) => {
  const cleanMap = sanitizePostViewsMap(map);
  memoryCache = { fetchedAt, map: cleanMap };
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(
        POST_VIEWS_CACHE_LS_KEY,
        JSON.stringify({ fetchedAt, map: cleanMap })
      );
    } catch {
      // Ignore private-browsing storage quota issues
    }
  }
  return cleanMap;
};

const dispatchPostViewsUpdated = (map) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(POST_VIEWS_UPDATED_EVENT, { detail: { map } })
  );
};

export const getCachedPostViewsMap = () => {
  if (memoryCache.fetchedAt > 0) {
    return memoryCache.map;
  }
  const stored = readCacheFromStorage();
  if (stored.fetchedAt > 0) {
    memoryCache = stored;
  }
  return memoryCache.map;
};

export const loadPostViewsMap = async ({ forceRefresh = false } = {}) => {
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
        collection(db, POST_VIEWS_COLLECTION),
        where("views", ">=", 1),
        limit(500)
      );
      const snap = await getDocs(q);
      const nextMap = { ...memoryCache.map };
      snap.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const key = sanitizePostViewKey(data.postKey || docSnap.id);
        if (!key) return;
        const count = Math.floor(Number(data.views || 0));
        if (Number.isFinite(count) && count > 0) {
          nextMap[key] = Math.max(nextMap[key] || 0, count);
        }
      });
      const cleanMap = writeCache(nextMap, Date.now());
      dispatchPostViewsUpdated(cleanMap);
      return cleanMap;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, POST_VIEWS_COLLECTION);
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

export const recordPostView = (rawSlug) => {
  if (typeof window === "undefined" || !db) return Promise.resolve(null);
  const postKey = sanitizePostViewKey(rawSlug);
  if (!postKey) return Promise.resolve(null);

  const prevTask = recordQueues.get(postKey) || Promise.resolve();
  const runIncrement = async () => {
    try {
      const ref = doc(db, POST_VIEWS_COLLECTION, postKey);
      const updatedCount = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) {
          tx.set(ref, {
            postKey,
            views: 1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          return 1;
        }
        const current = Math.max(0, Math.floor(Number(snap.data()?.views || 0)));
        const next = current + 1;
        tx.update(ref, {
          views: next,
          updatedAt: serverTimestamp(),
        });
        return next;
      });

      const currentMap = getCachedPostViewsMap();
      const mergedMap = writeCache(
        {
          ...currentMap,
          [postKey]: Math.max(Number(currentMap[postKey] || 0), Number(updatedCount || 1)),
        },
        memoryCache.fetchedAt > 0 ? memoryCache.fetchedAt : Date.now()
      );
      dispatchPostViewsUpdated(mergedMap);
      return updatedCount;
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `${POST_VIEWS_COLLECTION}/${postKey}`
        );
      } catch {
        // Ignore transient offline errors
      }
      return null;
    }
  };

  const task = prevTask.then(runIncrement, runIncrement);
  recordQueues.set(postKey, task.catch(() => null));
  return task;
};

export const usePostViews = () => {
  const [postViewsMap, setPostViewsMap] = React.useState(() =>
    getCachedPostViewsMap()
  );

  React.useEffect(() => {
    let active = true;

    const handleUpdated = (event) => {
      if (!active) return;
      const nextMap = event?.detail?.map;
      if (nextMap && typeof nextMap === "object") {
        setPostViewsMap(nextMap);
      } else {
        setPostViewsMap(getCachedPostViewsMap());
      }
    };

    window.addEventListener(POST_VIEWS_UPDATED_EVENT, handleUpdated);
    loadPostViewsMap().then((loaded) => {
      if (active && loaded) {
        setPostViewsMap(loaded);
      }
    });

    return () => {
      active = false;
      window.removeEventListener(POST_VIEWS_UPDATED_EVENT, handleUpdated);
    };
  }, []);

  return postViewsMap;
};
