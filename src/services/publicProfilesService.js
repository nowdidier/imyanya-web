import { ROLES_NAME } from "../configs/constants";
import resumeService from "./resumeService";
import tokenService from "./tokenService";
import {
  buildPublicProfileFromSignedUpUser,
  filterSignedUpPublicProfiles,
  isSignedUpPublicProfile,
  mapResumeApiRecordToPublicProfile,
  normalizePublicProfile,
} from "../utils/publicProfilesUtils";

const SIGNED_UP_PROFILES_LS_KEY = "imyanya-signedup-public-profiles-v2";
const TALENT_VIEWS_LS_KEY = "imyanya-talent-views-v1";
const TALENT_INQUIRIES_LS_KEY = "imyanya-talent-inquiries-v1";

export const TALENT_PROFILES_UPDATED_EVENT = "imyanya:talent-profiles-updated";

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

export const readSignedUpPublicProfiles = () => {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(SIGNED_UP_PROFILES_LS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return filterSignedUpPublicProfiles(
      parsed.map((item, idx) => normalizePublicProfile(item, idx))
    );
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

// Only users who signed up (via registration/account or verified resumes) appear publicly.
export const getSynchronizedPublicProfiles = () => {
  const signedUp = readSignedUpPublicProfiles();
  const seenSlugs = new Set();
  const combined = [];
  for (const item of signedUp) {
    if (!item?.slug || !isSignedUpPublicProfile(item) || seenSlugs.has(item.slug)) {
      continue;
    }
    seenSlugs.add(item.slug);
    combined.push(item);
  }
  return mergeDynamicCounters(combined);
};

export const syncSignedUpUserProfile = ({
  user = null,
  profile = null,
  resume = null,
  allConfig = {},
} = {}) => {
  const existingList = readSignedUpPublicProfiles();
  const targetEmail = String(user?.email || "").trim().toLowerCase();
  const targetId = user?.id || null;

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
  const updated = [nextProfile, ...filtered].slice(0, 100);
  writeJsonValue(SIGNED_UP_PROFILES_LS_KEY, updated);
  dispatchTalentUpdate({ action: "sync-signed-up", slug: nextProfile.slug });
  return nextProfile;
};

export const fetchAllPublicProfiles = async ({
  allConfig = {},
  currentUser = null,
  isAuthenticated = false,
} = {}) => {
  if (isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER) {
    syncSignedUpUserProfile({ user: currentUser, allConfig });
  }

  const base = getSynchronizedPublicProfiles();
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
      .filter((p) => p && isSignedUpPublicProfile(p) && !seenSlugs.has(p.slug));

    return mergeDynamicCounters([...base, ...apiProfiles]);
  } catch {
    return base;
  }
};

export const getPublicProfileBySlug = (slug) => {
  if (!slug) return null;
  const all = getSynchronizedPublicProfiles();
  return all.find((p) => p.slug === slug) || null;
};

export const incrementPublicProfileView = (slug) => {
  if (!slug) return 0;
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
  dispatchTalentUpdate({ action: "inquiry", slug: targetSlug });
  return entry;
};
