export const CONSENT_STORAGE_KEY = "imyanya-privacy-consent-v1";
export const CONSENT_VERSION = 1;
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000; // 180 days
export const PRIVACY_CONSENT_UPDATED_EVENT = "imyanya:privacy-consent-updated";
export const OPEN_PRIVACY_SETTINGS_EVENT = "imyanya:open-privacy-settings";

export const buildConsentPreferences = (
  { analytics = false, advertising = false } = {},
  now = new Date()
) => ({
  necessary: true,
  analytics: Boolean(analytics),
  advertising: Boolean(advertising),
  version: CONSENT_VERSION,
  updatedAt: now instanceof Date ? now.toISOString() : new Date(now).toISOString(),
});

export const parseStoredConsent = (rawValue, now = new Date()) => {
  if (!rawValue) return null;
  let parsed = rawValue;
  if (typeof rawValue === "string") {
    try {
      parsed = JSON.parse(rawValue);
    } catch {
      return null;
    }
  }
  if (!parsed || typeof parsed !== "object") return null;
  if (Number(parsed.version) !== CONSENT_VERSION) return null;
  if (typeof parsed.analytics !== "boolean" || typeof parsed.advertising !== "boolean") {
    return null;
  }

  const updatedMs = Date.parse(String(parsed.updatedAt || ""));
  const nowMs = now instanceof Date ? now.getTime() : Number(now);
  if (!Number.isFinite(updatedMs) || !Number.isFinite(nowMs)) return null;
  if (updatedMs > nowMs + 60 * 1000) return null;
  if (nowMs - updatedMs > CONSENT_MAX_AGE_MS) return null;

  return {
    necessary: true,
    analytics: parsed.analytics,
    advertising: parsed.advertising,
    version: CONSENT_VERSION,
    updatedAt: new Date(updatedMs).toISOString(),
  };
};

export const hasAdvertisingConsent = (prefs) =>
  Boolean(prefs && prefs.advertising === true);

export const hasAnalyticsConsent = (prefs) =>
  Boolean(prefs && prefs.analytics === true);

export const buildGoogleConsentModePayload = (prefs) => {
  const adGranted = hasAdvertisingConsent(prefs) ? "granted" : "denied";
  const analyticsGranted = hasAnalyticsConsent(prefs) ? "granted" : "denied";
  return {
    ad_storage: adGranted,
    ad_user_data: adGranted,
    ad_personalization: adGranted,
    analytics_storage: analyticsGranted,
    functionality_storage: "granted",
    security_storage: "granted",
  };
};

export const readStoredConsent = () => {
  if (typeof window === "undefined" || !window.localStorage) return null;
  try {
    return parseStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
};

export const applyGoogleConsentMode = (prefs) => {
  if (typeof window === "undefined") return;
  const payload = buildGoogleConsentModePayload(prefs);
  try {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", payload);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(["consent", "update", payload]);
    }
  } catch {
    // ignore third-party consent bridge failures
  }
};

export const saveStoredConsent = (choices = {}, now = new Date()) => {
  const prefs = buildConsentPreferences(choices, now);
  if (typeof window !== "undefined") {
    try {
      window.localStorage?.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore private browsing quota issues
    }
    applyGoogleConsentMode(prefs);
    window.dispatchEvent(
      new CustomEvent(PRIVACY_CONSENT_UPDATED_EVENT, { detail: prefs })
    );
  }
  return prefs;
};

export const openPrivacyPreferences = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_PRIVACY_SETTINGS_EVENT));
};
