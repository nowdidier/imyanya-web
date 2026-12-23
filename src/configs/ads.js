const EXCLUDED_PATH_PREFIXES = Object.freeze([
  // Auth routes
  "/dang-nhap",
  "/dang-ky",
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
  // Employer management routes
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

export const shouldLoadMonetagAds = ({
  pathname = "/",
  enabled = false,
  scriptUrl = "",
  isEmployerDomain = false,
} = {}) => {
  if (!enabled) return false;
  if (isEmployerDomain) return false;
  if (!isSafeHttpsScriptUrl(scriptUrl)) return false;
  if (isMonetagExcludedPath(pathname)) return false;
  return true;
};

export const getAdsConfig = () => {
  const env = typeof process !== "undefined" ? process.env || {} : {};
  return {
    provider: "monetag",
    enabled: String(env.REACT_APP_MONETAG_ENABLED || "").toLowerCase() === "true",
    zoneId: String(env.REACT_APP_MONETAG_ZONE_ID || "11449769").trim(),
    scriptUrl: String(env.REACT_APP_MONETAG_SCRIPT_URL || "").trim(),
    formats: {
      inPagePush: String(env.REACT_APP_MONETAG_IPP_ENABLED || "true").toLowerCase() !== "false",
      vignette: String(env.REACT_APP_MONETAG_VIGNETTE_ENABLED || "false").toLowerCase() === "true",
      // Popunder / OnClick stays disabled for job-seeker UX and AdSense compatibility.
      popunder: false,
    },
    excludedPrefixes: EXCLUDED_PATH_PREFIXES,
  };
};

export { EXCLUDED_PATH_PREFIXES };
export default getAdsConfig;
