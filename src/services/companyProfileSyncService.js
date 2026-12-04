import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import db, { serverTimestamp } from "../configs/firebase-config";
import { OperationType, handleFirestoreError } from "../utils/firestoreErrors";
import {
  buildFirestorePublicCompanyPayload,
  sanitizeCompanyMediaUrl,
  toCompanyFirestoreSlug,
} from "../utils/companyDirectoryUtils";

const PUBLIC_COMPANIES_COLLECTION = "publicCompanies";
const SYNCED_COMPANIES_LS_KEY = "imyanya-synced-public-companies-v1";

export const COMPANY_PROFILES_UPDATED_EVENT =
  "imyanya:company-profiles-updated";

const pendingCompanySlugs = new Set();

const dispatchCompanyUpdate = (detail = {}) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(COMPANY_PROFILES_UPDATED_EVENT, { detail })
    );
  }
};

const readSyncedList = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(SYNCED_COMPANIES_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeSyncedList = (list = []) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      SYNCED_COMPANIES_LS_KEY,
      JSON.stringify(Array.isArray(list) ? list.slice(0, 200) : [])
    );
  } catch {
    // ignore storage quota errors
  }
};

const normalizeSyncedCompany = (raw = {}) => {
  if (!raw?.companyName && !raw?.slug) return null;
  const slug = toCompanyFirestoreSlug(raw.slug || raw.companyName);
  return {
    id: raw.id ? String(raw.id) : `company-${slug}`,
    slug,
    companyName: String(raw.companyName || "").trim(),
    companyImageUrl: sanitizeCompanyMediaUrl(raw.companyImageUrl),
    companyCoverImageUrl: sanitizeCompanyMediaUrl(raw.companyCoverImageUrl),
    fieldOperation: String(raw.fieldOperation || "").trim(),
    cityName: String(raw.cityName || "").trim(),
    address: String(raw.address || raw.location?.address || "").trim(),
    websiteUrl: String(raw.websiteUrl || "").trim(),
    lat: Number.isFinite(Number(raw.lat)) ? Number(raw.lat) : -1.9441,
    lng: Number.isFinite(Number(raw.lng)) ? Number(raw.lng) : 30.0619,
    isSignedUp: true,
    isActive: true,
  };
};

const buildActivePublicCompaniesQuery = () =>
  query(
    collection(db, PUBLIC_COMPANIES_COLLECTION),
    where("isSignedUp", "==", true),
    where("isActive", "==", true)
  );

export const getSynchronizedPublicCompanies = () => {
  return readSyncedList().map(normalizeSyncedCompany).filter(Boolean);
};

const persistCompanyToFirestore = async (company) => {
  const payload = buildFirestorePublicCompanyPayload(company);
  if (!db || !payload) return null;

  const docPath = `${PUBLIC_COMPANIES_COLLECTION}/${payload.docId}`;
  pendingCompanySlugs.add(payload.docId);

  try {
    const docRef = doc(db, PUBLIC_COMPANIES_COLLECTION, payload.docId);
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
    pendingCompanySlugs.delete(payload.docId);
  }
};

export const syncSignedUpCompanyProfile = ({ company = null, allConfig = {} } = {}) => {
  if (!company || !String(company.companyName || "").trim()) return null;

  const cityId = company.location?.city ?? company.city ?? null;
  const resolvedCity =
    company.cityName ||
    company.locationDict?.cityName ||
    (cityId && allConfig?.cityDict?.[cityId]) ||
    "";

  const normalized = normalizeSyncedCompany({
    ...company,
    cityName: resolvedCity,
    address: company.location?.address || company.locationDict?.address || company.address || "",
    lat: company.location?.lat ?? company.locationDict?.latitude ?? company.lat,
    lng: company.location?.lng ?? company.locationDict?.longitude ?? company.lng,
  });

  if (!normalized) return null;

  const existing = getSynchronizedPublicCompanies().filter(
    (item) => item.slug !== normalized.slug
  );
  writeSyncedList([normalized, ...existing]);

  persistCompanyToFirestore(normalized).then((syncedSlug) => {
    if (syncedSlug) {
      dispatchCompanyUpdate({ action: "sync-firestore", slug: syncedSlug });
    }
  });

  dispatchCompanyUpdate({ action: "sync-company", slug: normalized.slug });
  return normalized;
};

export const fetchFirestorePublicCompanies = async () => {
  if (!db) return getSynchronizedPublicCompanies();
  try {
    const snap = await getDocs(buildActivePublicCompaniesQuery());
    const remote = [];
    snap.forEach((docSnap) => {
      const normalized = normalizeSyncedCompany({
        ...docSnap.data(),
        slug: docSnap.data()?.slug || docSnap.id,
      });
      if (normalized) remote.push(normalized);
    });

    const localPending = getSynchronizedPublicCompanies().filter((item) =>
      pendingCompanySlugs.has(item.slug)
    );
    const seen = new Set();
    const merged = [];
    for (const entry of [...localPending, ...remote]) {
      if (!entry?.slug || seen.has(entry.slug)) continue;
      seen.add(entry.slug);
      merged.push(entry);
    }
    writeSyncedList(merged);
    return merged;
  } catch (error) {
    try {
      handleFirestoreError(
        error,
        OperationType.LIST,
        PUBLIC_COMPANIES_COLLECTION
      );
    } catch {
      return getSynchronizedPublicCompanies();
    }
    return getSynchronizedPublicCompanies();
  }
};

export const fetchPublicCompanyBySlug = async (slug) => {
  if (!slug) return null;
  const cleanSlug = toCompanyFirestoreSlug(slug);
  const cached =
    getSynchronizedPublicCompanies().find((c) => c.slug === cleanSlug) || null;
  if (!db) return cached;

  const docPath = `${PUBLIC_COMPANIES_COLLECTION}/${cleanSlug}`;
  try {
    const snap = await getDoc(doc(db, PUBLIC_COMPANIES_COLLECTION, cleanSlug));
    if (!snap.exists()) return cached;
    return normalizeSyncedCompany({ ...snap.data(), slug: snap.id });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, docPath);
    } catch {
      return cached;
    }
    return cached;
  }
};
