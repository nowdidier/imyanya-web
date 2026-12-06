import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import { ROLES_NAME } from "../configs/constants";
import resumeService from "./resumeService";
import tokenService from "./tokenService";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  buildFirestorePublicProfilePayload,
  buildManpowerQuickProfileDraft,
  buildPublicProfileFromSignedUpUser,
  filterSignedUpPublicProfiles,
  isSignedUpPublicProfile,
  mapResumeApiRecordToPublicProfile,
  normalizePublicProfile,
  toFirestoreSlug,
  validatePublicProfileDraft,
} from "../utils/publicProfilesUtils";

const PUBLIC_PROFILES_COLLECTION = "publicProfiles";
const SIGNED_UP_PROFILES_LS_KEY = "imyanya-signedup-public-profiles-v2";
const DELETED_ACCOUNTS_LS_KEY = "imyanya-deleted-public-profiles-v1";
const TALENT_VIEWS_LS_KEY = "imyanya-talent-views-v1";
const TALENT_INQUIRIES_LS_KEY = "imyanya-talent-inquiries-v1";

export const TALENT_PROFILES_UPDATED_EVENT = "imyanya:talent-profiles-updated";

const pendingSyncSlugs = new Set();

const dispatchTalentUpdate = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(TALENT_PROFILES_UPDATED_EVENT, { detail })
    );
  }
};

const readJsonMap = (key) => {
  if (typeof window === "undefined" || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeJsonValue = (key, value) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy errors
  }
};

const coerceTimestampIso = (value) => {
  if (!value) return undefined;
  if (typeof value?.toDate === "function") {
    return value.toDate().toISOString();
  }
  return value;
};

const buildActivePublicProfilesQuery = () =>
  query(
    collection(db, PUBLIC_PROFILES_COLLECTION),
    where("isSignedUpUser", "==", true),
    where("isDeleted", "==", false),
    where("isActive", "==", true)
  );

const mapFirestoreDocToProfile = (docSnap, idx = 0) => {
  if (!docSnap?.exists?.()) return null;
  const data = docSnap.data() || {};
  return normalizePublicProfile(
    {
      ...data,
      slug: data.slug || docSnap.id,
      createdAt: coerceTimestampIso(data.createdAt),
      updatedAt: coerceTimestampIso(data.updatedAt),
    },
    idx
  );
};

export const readDeletedPublicAccounts = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(DELETED_ACCOUNTS_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const isDeletedPublicProfileAccount = (
  { userId = null, email = "", slug = "" } = {},
  deletedList = null
) => {
  const entries = Array.isArray(deletedList)
    ? deletedList
    : readDeletedPublicAccounts();
  const cleanId = userId ? String(userId).trim() : "";
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanSlug = String(slug || "").trim().toLowerCase();

  return entries.some((entry) => {
    if (!entry) return false;
    if (cleanId && entry.userId && String(entry.userId) === cleanId) return true;
    if (cleanEmail && entry.email && entry.email.toLowerCase() === cleanEmail) return true;
    if (cleanSlug && entry.slug && entry.slug.toLowerCase() === cleanSlug) return true;
    return false;
  });
};

export const readSignedUpPublicProfiles = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(SIGNED_UP_PROFILES_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const deletedList = readDeletedPublicAccounts();
    return filterSignedUpPublicProfiles(
      parsed.map((item, idx) => normalizePublicProfile(item, idx))
    ).filter((item) => !isDeletedPublicProfileAccount(item, deletedList));
  } catch {
    return [];
  }
};

export const readTalentViewsMap = () => readJsonMap(TALENT_VIEWS_LS_KEY);

export const readTalentInquiries = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(TALENT_INQUIRIES_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const mergeDynamicCounters = (profiles = []) => {
  if (db) {
    return profiles;
  }
  const viewsMap = readTalentViewsMap();
  const inquiries = readTalentInquiries();
  const inquiriesBySlug = inquiries.reduce((acc, item) => {
    if (item?.targetSlug) {
      acc[item.targetSlug] = (acc[item.targetSlug] || 0) + 1;
    }
    return acc;
  }, {});

  return profiles.map((p) => ({
    ...p,
    viewsCount: Math.max(0, Number(p.viewsCount || 0) + Number(viewsMap[p.slug] || 0)),
    inquiriesCount: Math.max(
      0,
      Number(p.inquiriesCount || 0) + Number(inquiriesBySlug[p.slug] || 0)
    ),
  }));
};

const deduplicateProfiles = (profiles = []) => {
  const deletedList = readDeletedPublicAccounts();
  const seenSlugs = new Set();
  const combined = [];
  for (const item of profiles) {
    if (
      !item?.slug ||
      !isSignedUpPublicProfile(item) ||
      isDeletedPublicProfileAccount(item, deletedList) ||
      seenSlugs.has(item.slug)
    ) {
      continue;
    }
    seenSlugs.add(item.slug);
    combined.push(item);
  }
  return combined;
};

const syncLocalCacheFromRemote = (remoteProfiles = []) => {
  const localPending = readSignedUpPublicProfiles().filter((item) =>
    pendingSyncSlugs.has(item.slug)
  );
  const merged = deduplicateProfiles([...localPending, ...remoteProfiles]).slice(0, 200);
  writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, merged);
  return merged;
};

// All signed-up user profiles appear publicly on the Give Directly tab
// unless the user deletes their account.
export const getSynchronizedPublicProfiles = () => {
  return mergeDynamicCounters(deduplicateProfiles(readSignedUpPublicProfiles()));
};

const persistPublicProfileToFirestore = async (profile) => {
  const payload = buildFirestorePublicProfilePayload(profile);
  if (!db || !payload) return null;

  const docPath = `${PUBLIC_PROFILES_COLLECTION}/${payload.docId}`;
  pendingSyncSlugs.add(payload.docId);

  try {
    const docRef = doc(db, PUBLIC_PROFILES_COLLECTION, payload.docId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, {
        ...payload.createFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        ...payload.updatableFields,
        updatedAt: serverTimestamp(),
      });
    }
    return payload.docId;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    } catch {
      return null;
    }
    return null;
  } finally {
    pendingSyncSlugs.delete(payload.docId);
  }
};

const deletePublicProfileFromFirestore = async ({
  userId = null,
  email = "",
  slug = "",
} = {}) => {
  if (!db) return;

  const cleanId = userId ? String(userId).trim() : "";
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanSlug = slug ? toFirestoreSlug(slug) : "";

  const targetsToDelete = new Set();
  if (cleanSlug) targetsToDelete.add(cleanSlug);

  try {
    const snap = await getDocs(buildActivePublicProfilesQuery());
    snap.forEach((docSnap) => {
      const data = docSnap.data() || {};
      const docSlug = String(data.slug || docSnap.id || "").toLowerCase();
      if (
        (cleanId && data.userId && String(data.userId) === cleanId) ||
        (cleanEmail && String(data.email || "").toLowerCase() === cleanEmail) ||
        (cleanSlug && docSlug === cleanSlug)
      ) {
        targetsToDelete.add(docSnap.id);
      }
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, PUBLIC_PROFILES_COLLECTION);
    } catch {
      // continue to direct slug deletion if list fails
    }
  }

  await Promise.allSettled(
    Array.from(targetsToDelete).map(async (docId) => {
      try {
        await deleteDoc(doc(db, PUBLIC_PROFILES_COLLECTION, docId));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `${PUBLIC_PROFILES_COLLECTION}/${docId}`
        );
      }
    })
  );
};

export const removeSignedUpUserProfile = async ({
  userId = null,
  email = "",
  slug = "",
} = {}) => {
  const cleanId = userId ? String(userId).trim() : "";
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanSlug = String(slug || "").trim().toLowerCase();

  if (!cleanId && !cleanEmail && !cleanSlug) {
    return [];
  }

  const currentList = readSignedUpPublicProfiles();
  const removedItems = currentList.filter((item) => {
    if (cleanId && item.userId && String(item.userId) === cleanId) return true;
    if (cleanEmail && String(item.email || "").toLowerCase() === cleanEmail) return true;
    if (cleanSlug && String(item.slug || "").toLowerCase() === cleanSlug) return true;
    return false;
  });

  const remaining = currentList.filter((item) => !removedItems.includes(item));
  writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, remaining);

  const tombstones = readDeletedPublicAccounts();
  const newTombstone = {
    userId: cleanId || removedItems[0]?.userId || null,
    email: cleanEmail || removedItems[0]?.email || "",
    slug: cleanSlug || removedItems[0]?.slug || "",
    deletedAt: new Date().toISOString(),
  };
  writeJsonValue(
    DELETED_ACCOUNTS_LS_KEY,
    [newTombstone, ...tombstones].slice(0, 200)
  );

  await deletePublicProfileFromFirestore({
    userId: newTombstone.userId,
    email: newTombstone.email,
    slug: newTombstone.slug,
  }).catch(() => {});

  dispatchTalentUpdate({ action: "delete-account", ...newTombstone });
  return remaining;
};

export const syncSignedUpUserProfile = ({
  user = null,
  profile = null,
  resume = null,
  allConfig = {},
} = {}) => {
  if (!user || user.isDeleted === true || user.isActive === false) {
    if (user?.id || user?.email) {
      removeSignedUpUserProfile({ userId: user.id, email: user.email });
    }
    return null;
  }

  const targetEmail = String(user?.email || "").trim().toLowerCase();
  const targetId = user?.id || null;
  if (isDeletedPublicProfileAccount({ userId: targetId, email: targetEmail })) {
    return null;
  }

  const existingList = readSignedUpPublicProfiles();
  const existing = existingList.find(
    (item) =>
      (targetId && item.userId && String(item.userId) === String(targetId)) ||
      (targetEmail && String(item.email || "").toLowerCase() === targetEmail)
  );

  const nextProfile = buildPublicProfileFromSignedUpUser({
    user,
    profile,
    resume,
    allConfig,
    existing,
    existingSlugs: existingList.map((item) => item.slug),
    spreadIndex: existingList.length,
  });

  if (!nextProfile) return null;

  const filtered = existingList.filter((item) => item.slug !== nextProfile.slug);
  const updated = [nextProfile, ...filtered].slice(0, 200);
  writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, updated);

  persistPublicProfileToFirestore(nextProfile).then((syncedSlug) => {
    if (syncedSlug) {
      dispatchTalentUpdate({ action: "sync-firestore", slug: syncedSlug });
    }
  });

  dispatchTalentUpdate({ action: "sync-signed-up", slug: nextProfile.slug });
  return nextProfile;
};

export const saveWorkerPublicProfile = async (
  rawDraft = {},
  { currentUser = null } = {}
) => {
  const validation = validatePublicProfileDraft(rawDraft);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const existingList = readSignedUpPublicProfiles();
  const nextProfile = buildManpowerQuickProfileDraft(rawDraft, {
    currentUser,
    existingSlugs: existingList.map((item) => item.slug),
    spreadIndex: existingList.length,
  });

  if (!nextProfile) {
    return {
      ok: false,
      errors: { submit: "Unable to create worker profile. Please check your details." },
    };
  }

  const filtered = existingList.filter((item) => item.slug !== nextProfile.slug);
  const updated = [nextProfile, ...filtered].slice(0, 200);
  writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, updated);
  dispatchTalentUpdate({ action: "save-worker-profile", slug: nextProfile.slug });

  persistPublicProfileToFirestore(nextProfile)
    .then((syncedSlug) => {
      if (syncedSlug) {
        dispatchTalentUpdate({ action: "sync-firestore", slug: syncedSlug });
      }
    })
    .catch(() => {});

  return { ok: true, profile: nextProfile };
};

export const fetchFirestorePublicProfiles = async () => {
  if (!db) return null;
  try {
    const snap = await getDocs(buildActivePublicProfilesQuery());
    const profiles = [];
    snap.forEach((docSnap) => {
      const mapped = mapFirestoreDocToProfile(docSnap, profiles.length);
      if (mapped && isSignedUpPublicProfile(mapped)) {
        profiles.push(mapped);
      }
    });
    const merged = syncLocalCacheFromRemote(profiles);
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.LIST, PUBLIC_PROFILES_COLLECTION);
    } catch {
      return null;
    }
    return null;
  }
};

export const subscribePublicProfiles = (onUpdate) => {
  if (!db || typeof onUpdate !== "function") {
    return () => {};
  }

  return onSnapshot(
    buildActivePublicProfilesQuery(),
    (snapshot) => {
      const profiles = [];
      snapshot.forEach((docSnap) => {
        const mapped = mapFirestoreDocToProfile(docSnap, profiles.length);
        if (mapped && isSignedUpPublicProfile(mapped)) {
          profiles.push(mapped);
        }
      });
      const merged = syncLocalCacheFromRemote(profiles);
      onUpdate(mergeDynamicCounters(merged));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PUBLIC_PROFILES_COLLECTION);
      } catch {
        // Keep cached profiles if live listener encounters an error
      }
    }
  );
};

export const fetchAllPublicProfiles = async ({
  allConfig = {},
  currentUser = null,
  isAuthenticated = false,
} = {}) => {
  if (isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER) {
    syncSignedUpUserProfile({ user: currentUser, allConfig });
  }

  const remoteProfiles = await fetchFirestorePublicProfiles();
  const base =
    remoteProfiles !== null
      ? mergeDynamicCounters(remoteProfiles)
      : getSynchronizedPublicProfiles();
  const deletedList = readDeletedPublicAccounts();
  const canQueryEmployerResumes =
    Boolean(isAuthenticated) &&
    currentUser?.roleName === ROLES_NAME.EMPLOYER &&
    Boolean(tokenService.getAccessTokenFromCookie());

  if (!canQueryEmployerResumes) {
    return base;
  }

  try {
    const res = await resumeService.getResumes({ page: 1, pageSize: 20 });
    const results = res?.data?.results || [];
    const seenSlugs = new Set(base.map((p) => p.slug));
    const apiProfiles = results
      .map((item, idx) => mapResumeApiRecordToPublicProfile(item, allConfig, idx))
      .filter(
        (p) =>
          p &&
          isSignedUpPublicProfile(p) &&
          !isDeletedPublicProfileAccount(p, deletedList) &&
          !seenSlugs.has(p.slug)
      );

    if (apiProfiles.length > 0 && db) {
      Promise.allSettled(
        apiProfiles.map((profile) => persistPublicProfileToFirestore(profile))
      );
    }

    return mergeDynamicCounters(deduplicateProfiles([...base, ...apiProfiles]));
  } catch {
    return base;
  }
};

export const getPublicProfileBySlug = (slug) => {
  if (!slug) return null;
  const cleanSlug = toFirestoreSlug(slug);
  const all = getSynchronizedPublicProfiles();
  return all.find((p) => p.slug === slug || p.slug === cleanSlug) || null;
};

export const fetchPublicProfileBySlug = async (slug) => {
  if (!slug) return null;
  const cleanSlug = toFirestoreSlug(slug);
  const cached = getPublicProfileBySlug(slug);

  if (!db) {
    return cached;
  }

  const docPath = `${PUBLIC_PROFILES_COLLECTION}/${cleanSlug}`;
  try {
    const docSnap = await getDoc(doc(db, PUBLIC_PROFILES_COLLECTION, cleanSlug));
    if (!docSnap.exists()) {
      return cached;
    }
    const mapped = mapFirestoreDocToProfile(docSnap, 0);
    if (
      !mapped ||
      !isSignedUpPublicProfile(mapped) ||
      isDeletedPublicProfileAccount(mapped)
    ) {
      return null;
    }

    const existing = readSignedUpPublicProfiles().filter(
      (item) => item.slug !== mapped.slug
    );
    writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, [mapped, ...existing].slice(0, 200));
    return mergeDynamicCounters([mapped])[0];
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, docPath);
    } catch {
      return cached;
    }
    return cached;
  }
};

export const incrementPublicProfileView = (slug) => {
  if (!slug) return 0;
  const cleanSlug = toFirestoreSlug(slug);

  if (db) {
    const docPath = `${PUBLIC_PROFILES_COLLECTION}/${cleanSlug}`;
    updateDoc(doc(db, PUBLIC_PROFILES_COLLECTION, cleanSlug), {
      viewsCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      } catch {
        // Ignore non-fatal counter update error
      }
    });
    const cached = getPublicProfileBySlug(cleanSlug);
    return Number(cached?.viewsCount || 0) + 1;
  }

  const map = readTalentViewsMap();
  const next = Number(map[slug] || 0) + 1;
  map[slug] = next;
  writeJsonValue(TALENT_VIEWS_LS_KEY, map);
  dispatchTalentUpdate({ action: "view", slug });
  return next;
};

export const recordTalentContactInquiry = ({
  targetSlug,
  targetName,
  senderName,
  companyName,
  roleTitle,
  senderContact,
  message,
  channel = "direct",
} = {}) => {
  if (!targetSlug) return null;
  const entry = {
    id: `INQ-${Date.now().toString(36).toUpperCase()}`,
    targetSlug,
    targetName: String(targetName || "").trim(),
    senderName: String(senderName || "").trim(),
    companyName: String(companyName || "").trim(),
    roleTitle: String(roleTitle || "").trim(),
    senderContact: String(senderContact || "").trim(),
    message: String(message || "").trim(),
    channel,
    createdAt: new Date().toISOString(),
  };

  const list = [entry, ...readTalentInquiries()].slice(0, 100);
  writeJsonValue(TALENT_INQUIRIES_LS_KEY, list);

  if (db) {
    const cleanSlug = toFirestoreSlug(targetSlug);
    const docPath = `${PUBLIC_PROFILES_COLLECTION}/${cleanSlug}`;
    updateDoc(doc(db, PUBLIC_PROFILES_COLLECTION, cleanSlug), {
      inquiriesCount: increment(1),
      updatedAt: serverTimestamp(),
    }).catch((error) => {
      try {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      } catch {
        // Ignore non-fatal counter update error
      }
    });
  }

  dispatchTalentUpdate({ action: "inquiry", slug: targetSlug });
  return entry;
};
