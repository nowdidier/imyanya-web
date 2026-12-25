const EXCLUDED_PATH_PREFIXES = Object.freeze([
  // Auth routes (Vietnamese & English aliases)
  "/dang-nhap",
  "/dang-ky",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/employer/login",
  "/employer/register",
  "/quen-mat-khau",
  "/cap-nhat-mat-khau",
  "/email-verification-required",
  "/forbidden",
  // Job seeker private / dashboard / application / chat routes
  "/bang-dieu-khien",
  "/ho-so",
  "/ho-so-tung-buoc",
  "/ho-so-dinh-kem",
  "/viec-lam-cua-toi",
  "/cong-ty-cua-toi",
  "/thong-bao",
  "/tai-khoan",
  "/ket-noi-voi-nha-tuyen-dung",
  "/apply",
  "/applications",
  // Employer management routes
  "/employer",
  "/tin-tuyen-dung",
  "/ho-so-ung-tuyen",
  "/ho-so-da-luu",
  "/danh-sach-ung-vien",
  "/chi-tiet-ung-vien",
  "/cai-dat",
  "/ket-noi-voi-ung-vien",
  // Paid checkout & legal/policy flows stay distraction-free
  "/paid-services",
  "/privacy-policy",
  "/quy-dinh-bao-mat",
  "/terms-of-use",
  "/thoa-thuan-su-dung",
  "/admin",
  "/dashboard",
]);

const HIGH_TRAFFIC_PATH_PREFIXES = Object.freeze([
  "/",
  "/viec-lam",
  "/jobs-in-rwanda",
  "/opportunities",
  "/rwanda-career-advice",
  "/news",
  "/companies",
  "/cong-ty",
  "/talent",
  "/public-profiles",
  "/career-tools",
  "/jobs-by-career",
  "/jobs-by-location",
  "/jobs-by-type",
  "/viec-lam-theo-nganh-nghe",
  "/viec-lam-theo-tinh-thanh",
  "/viec-lam-theo-hinh-thuc-lam-viec",
]);

export const isSafeHttpsScriptUrl = (rawUrl = "") => {
  const value = String(rawUrl || "").trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
};

export const normalizePathname = (pathname = "/") => {
  const raw = String(pathname || "/").trim().toLowerCase();
  if (!raw) return "/";
  return raw.startsWith("/") ? raw : `/${raw}`;
};

export const isMonetagExcludedPath = (pathname = "/") => {
  const path = normalizePathname(pathname);
  return EXCLUDED_PATH_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
};

export const isMonetagHighTrafficPath = (pathname = "/") => {
  const path = normalizePathname(pathname);
  if (isMonetagExcludedPath(path)) return false;
  if (path === "/") return true;
  return HIGH_TRAFFIC_PATH_PREFIXES.some(
    (prefix) => prefix !== "/" && (path === prefix || path.startsWith(`${prefix}/`))
  );
};

const JOB_DETAIL_PREFIXES = Object.freeze([
  "/viec-lam",
  "/jobs-in-rwanda",
  "/opportunities",
]);

const EDITORIAL_PREFIXES = Object.freeze([
  "/rwanda-career-advice",
  "/news",
]);

const hasSlugSegment = (path = "", prefix = "") => {
  if (!path.startsWith(`${prefix}/`)) return false;
  const rest = path.slice(prefix.length + 1).replace(/\/+$/, "");
  return Boolean(rest);
};

export const isMonetagVignettePath = (pathname = "/") => {
  const path = normalizePathname(pathname);
  if (isMonetagExcludedPath(path)) return false;
  if (
    EDITORIAL_PREFIXES.some(
      (prefix) => path === prefix || hasSlugSegment(path, prefix)
    )
  ) {
    return true;
  }
  return JOB_DETAIL_PREFIXES.some((prefix) => hasSlugSegment(path, prefix));
};

export const isMonetagPushPath = (pathname = "/") => {
  const path = normalizePathname(pathname);
  if (isMonetagExcludedPath(path)) return false;
  return EDITORIAL_PREFIXES.some(
    (prefix) => path === prefix || hasSlugSegment(path, prefix)
  );
};

export const shouldLoadMonetagAds = ({
  pathname = "/",
  enabled = false,
  scriptUrl = "",
  isEmployerDomain = false,
  highTrafficOnly = false,
} = {}) => {
  if (!enabled) return false;
  if (isEmployerDomain) return false;
  if (!isSafeHttpsScriptUrl(scriptUrl)) return false;
  if (isMonetagExcludedPath(pathname)) return false;
  if (highTrafficOnly && !isMonetagHighTrafficPath(pathname)) return false;
  return true;
};

export const DEFAULT_MONETAG_MULTITAG_URL = "https://quge5.com/88/tag.min.js";
export const DEFAULT_MONETAG_MULTITAG_ZONE_ID = "326894";
export const DEFAULT_MONETAG_IPP_URL = "https://nap5k.com/tag.min.js";
export const DEFAULT_MONETAG_IPP_ZONE_ID = "12553969";
export const DEFAULT_MONETAG_VIGNETTE_URL = "https://n6wxm.com/vignette.min.js";
export const DEFAULT_MONETAG_VIGNETTE_ZONE_ID = "12553971";
export const DEFAULT_MONETAG_PUSH_ZONE_ID = "12553967";
export const DEFAULT_MONETAG_DIRECT_LINK_URL = "https://uplcm.com/4/12553973";

export const getAdsConfig = () => {
  const env = typeof process !== "undefined" ? process.env || {} : {};
  const enabledEnv = String(env.REACT_APP_MONETAG_ENABLED ?? "").trim().toLowerCase();
  const isEnabled = enabledEnv ? enabledEnv === "true" : true;
  // Separate-zone jobseeker-friendly Monetag strategy:
  // - In-Page Push (12553969): enabled on high-traffic public pages.
  // - Vignette (12553971): enabled only on job detail & news/article pages.
  // - Direct Link (12553973): enabled as an optional, clearly labeled sponsored link.
  // - Push Notifications (12553967): config-ready, opt-in once exact tag URL & sw.js are provided.
  // - Multitag (326894) and OnClick/Popunder (12553897/12553883/12553882): disabled to avoid duplicate stacks/popunders.
  const ippEnabled =
    isEnabled &&
    String(env.REACT_APP_MONETAG_IPP_ENABLED ?? "true").trim().toLowerCase() !== "false";
  const vignetteEnabled =
    isEnabled &&
    String(env.REACT_APP_MONETAG_VIGNETTE_ENABLED ?? "true").trim().toLowerCase() !== "false";
  const pushScriptUrl = String(env.REACT_APP_MONETAG_PUSH_SCRIPT_URL || "").trim();
  const pushEnabled =
    isEnabled &&
    isSafeHttpsScriptUrl(pushScriptUrl) &&
    String(env.REACT_APP_MONETAG_PUSH_ENABLED ?? "false").trim().toLowerCase() === "true";
  const multitagEnabled =
    isEnabled &&
    String(env.REACT_APP_MONETAG_MULTITAG_ENABLED ?? "false").trim().toLowerCase() === "true";
  const popunderEnabled =
    isEnabled &&
    String(env.REACT_APP_MONETAG_POPUNDER_ENABLED ?? "false").trim().toLowerCase() === "true";
  const directLinkUrl = String(
    env.REACT_APP_MONETAG_DIRECT_LINK_URL || DEFAULT_MONETAG_DIRECT_LINK_URL
  ).trim();
  const directLinkEnabled =
    isEnabled &&
    isSafeHttpsScriptUrl(directLinkUrl) &&
    String(env.REACT_APP_MONETAG_DIRECT_LINK_ENABLED ?? "true").trim().toLowerCase() !== "false";

  const ippZoneId = String(
    env.REACT_APP_MONETAG_IPP_ZONE_ID ||
      env.REACT_APP_MONETAG_ZONE_ID ||
      DEFAULT_MONETAG_IPP_ZONE_ID
  ).trim();
  const ippScriptUrl = String(
    env.REACT_APP_MONETAG_IPP_URL ||
      env.REACT_APP_MONETAG_SCRIPT_URL ||
      DEFAULT_MONETAG_IPP_URL
  ).trim();

  return {
    provider: "monetag",
    format: "separate-zones",
    enabled: isEnabled,
    zoneId: ippZoneId,
    scriptUrl: ippScriptUrl,
    zones: {
      inPagePush: {
        zoneId: ippZoneId,
        scriptUrl: ippScriptUrl,
        enabled: ippEnabled,
      },
      vignette: {
        zoneId: String(
          env.REACT_APP_MONETAG_VIGNETTE_ZONE_ID || DEFAULT_MONETAG_VIGNETTE_ZONE_ID
        ).trim(),
        scriptUrl: String(
          env.REACT_APP_MONETAG_VIGNETTE_URL || DEFAULT_MONETAG_VIGNETTE_URL
        ).trim(),
        enabled: vignetteEnabled,
      },
      pushNotifications: {
        zoneId: String(
          env.REACT_APP_MONETAG_PUSH_ZONE_ID || DEFAULT_MONETAG_PUSH_ZONE_ID
        ).trim(),
        scriptUrl: pushScriptUrl,
        enabled: pushEnabled,
      },
      multitag: {
        zoneId: String(
          env.REACT_APP_MONETAG_MULTITAG_ZONE_ID || DEFAULT_MONETAG_MULTITAG_ZONE_ID
        ).trim(),
        scriptUrl: String(
          env.REACT_APP_MONETAG_MULTITAG_URL || DEFAULT_MONETAG_MULTITAG_URL
        ).trim(),
        enabled: multitagEnabled,
      },
      directLink: {
        url: directLinkUrl,
        enabled: directLinkEnabled,
      },
    },
    formats: {
      inPagePush: ippEnabled,
      vignette: vignetteEnabled,
      pushNotifications: pushEnabled,
      multitag: multitagEnabled,
      popunder: popunderEnabled,
      directLink: directLinkEnabled,
    },
    highTrafficPrefixes: HIGH_TRAFFIC_PATH_PREFIXES,
    excludedPrefixes: EXCLUDED_PATH_PREFIXES,
    vignetteJobDetailPrefixes: JOB_DETAIL_PREFIXES,
    editorialPrefixes: EDITORIAL_PREFIXES,
  };
};

export const getMonetagZonesForPath = ({
  pathname = "/",
  config = getAdsConfig(),
  isEmployerDomain = false,
  highTrafficOnly = true,
} = {}) => {
  if (!config?.enabled || isEmployerDomain) return [];
  const path = normalizePathname(pathname);
  if (isMonetagExcludedPath(path)) return [];
  if (highTrafficOnly && !isMonetagHighTrafficPath(path)) return [];

  const active = [];
  const ipp = config.zones?.inPagePush;
  if (ipp?.enabled && isSafeHttpsScriptUrl(ipp.scriptUrl)) {
    active.push({ ...ipp, key: "inPagePush" });
  }
  const vignette = config.zones?.vignette;
  if (
    vignette?.enabled &&
    isSafeHttpsScriptUrl(vignette.scriptUrl) &&
    isMonetagVignettePath(path)
  ) {
    active.push({ ...vignette, key: "vignette" });
  }
  const push = config.zones?.pushNotifications;
  if (
    push?.enabled &&
    isSafeHttpsScriptUrl(push.scriptUrl) &&
    isMonetagPushPath(path)
  ) {
    active.push({ ...push, key: "pushNotifications" });
  }
  const multitag = config.zones?.multitag;
  if (multitag?.enabled && isSafeHttpsScriptUrl(multitag.scriptUrl)) {
    active.push({ ...multitag, key: "multitag" });
  }
  return active;
};

export const getMonetagDirectLinkUrl = () => {
  const cfg = getAdsConfig();
  if (!cfg.zones?.directLink?.enabled) return "";
  return isSafeHttpsScriptUrl(cfg.zones.directLink.url) ? cfg.zones.directLink.url : "";
};

export {
  EDITORIAL_PREFIXES,
  EXCLUDED_PATH_PREFIXES,
  HIGH_TRAFFIC_PATH_PREFIXES,
  JOB_DETAIL_PREFIXES,
};
export default getAdsConfig;
