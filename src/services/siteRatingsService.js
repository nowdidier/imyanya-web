import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import myjobService from "./myjobService";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  OPEN_FEEDBACK_EVENT,
  SITE_RATINGS_UPDATED_EVENT,
  buildFirestoreRatingPayload,
  mergeSiteRatings,
  validateRatingDraft,
} from "../utils/siteRatingsUtils";

const SITE_RATINGS_COLLECTION = "siteRatings";
const SITE_RATINGS_LS_KEY = "imyanya-site-ratings-v1";
const VOTED_RATINGS_LS_KEY = "imyanya-voted-ratings-v1";

const readJsonSafe = (key, fallback) => {
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJsonSafe = (key, value) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors in private browsing
  }
};

const coerceIso = (val) => {
  if (!val) return new Date().toISOString();
  if (typeof val?.toDate === "function") return val.toDate().toISOString();
  return String(val);
};

export const getCachedSiteRatings = () => {
  const list = readJsonSafe(SITE_RATINGS_LS_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const getVotedHelpfulIds = () => {
  const list = readJsonSafe(VOTED_RATINGS_LS_KEY, []);
  return Array.isArray(list) ? list : [];
};

export const dispatchRatingsUpdated = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(SITE_RATINGS_UPDATED_EVENT, { detail })
    );
  }
};

export const openFeedbackDialog = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_EVENT, { detail }));
  }
};

export const fetchSiteRatings = async () => {
  const cached = getCachedSiteRatings();

  const firestorePromise = (async () => {
    if (!db) return [];
    try {
      const q = query(
        collection(db, SITE_RATINGS_COLLECTION),
        where("isPublic", "==", true),
        limit(50)
      );
      const snap = await getDocs(q);
      const list = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() || {};
        list.push({
          ...data,
          id: data.id || docSnap.id,
          createdAt: coerceIso(data.createdAt),
          updatedAt: coerceIso(data.updatedAt),
          isFirestoreBacked: true,
        });
      });
      return list;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, SITE_RATINGS_COLLECTION);
      } catch {
        return [];
      }
      return [];
    }
  })();

  const backendPromise = myjobService
    .getFeedbacks()
    .then((res) => (Array.isArray(res?.data) ? res.data : []))
    .catch(() => []);

  const [firestoreList, backendList] = await Promise.all([
    firestorePromise,
    backendPromise,
  ]);

  const merged = mergeSiteRatings([firestoreList, backendList, cached]);
  writeJsonSafe(SITE_RATINGS_LS_KEY, merged.slice(0, 60));
  return merged;
};

export const submitSiteRating = async (
  draft = {},
  { isAuthenticated = false } = {}
) => {
  const { valid, errors, cleaned } = validateRatingDraft(draft);
  if (!valid) {
    const firstMsg =
      Object.values(errors)[0] || "Please select a rating and write feedback.";
    const validationErr = new Error(firstMsg);
    validationErr.fieldErrors = errors;
    throw validationErr;
  }

  const { docId, fields } = buildFirestoreRatingPayload(cleaned);
  const optimisticRecord = {
    ...fields,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isFirestoreBacked: Boolean(db),
  };

  const nextCached = mergeSiteRatings([[optimisticRecord], getCachedSiteRatings()]);
  writeJsonSafe(SITE_RATINGS_LS_KEY, nextCached.slice(0, 60));
  dispatchRatingsUpdated({ action: "create", record: optimisticRecord });

  if (db) {
    const docPath = `${SITE_RATINGS_COLLECTION}/${docId}`;
    try {
      await setDoc(doc(db, SITE_RATINGS_COLLECTION, docId), {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      } catch {
        // Keep optimistic local submission intact while diagnostic logs capture context
      }
    }
  }

  if (isAuthenticated) {
    myjobService
      .createFeedback({
        rating: cleaned.rating,
        content: cleaned.comment,
      })
      .catch(() => {});
  }

  return optimisticRecord;
};

export const markSiteRatingHelpful = async (ratingItem) => {
  const ratingId = String(ratingItem?.id || "").trim();
  if (!ratingId) return null;

  const voted = getVotedHelpfulIds();
  if (voted.includes(ratingId)) {
    return { alreadyVoted: true };
  }

  const nextVoted = [ratingId, ...voted].slice(0, 200);
  writeJsonSafe(VOTED_RATINGS_LS_KEY, nextVoted);

  const nextCached = getCachedSiteRatings().map((item) =>
    String(item.id) === ratingId
      ? { ...item, helpfulCount: Number(item.helpfulCount || 0) + 1 }
      : item
  );
  writeJsonSafe(SITE_RATINGS_LS_KEY, nextCached);
  dispatchRatingsUpdated({ action: "helpful", id: ratingId });

  if (db && ratingItem?.isFirestoreBacked) {
    const docPath = `${SITE_RATINGS_COLLECTION}/${ratingId}`;
    try {
      await updateDoc(doc(db, SITE_RATINGS_COLLECTION, ratingId), {
        helpfulCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      } catch {
        // Already updated locally
      }
    }
  }

  return { alreadyVoted: false };
};
