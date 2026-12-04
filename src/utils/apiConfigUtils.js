export const DEFAULT_BACKEND_ORIGIN =
  "https://philosophical-ariel-novarwa-4fd2a870.koyeb.app";

const PROXIED_HOSTNAME_SUFFIXES = [
  "localhost",
  "127.0.0.1",
  "imyanya.rw",
  "employers.imyanya.rw",
  "run.app",
  "vercel.app",
  "pages.dev",
];

export const isProxiedFrontendHost = (hostname = "") => {
  const normalized = String(hostname || "")
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
  if (!normalized) return true;
  return PROXIED_HOSTNAME_SUFFIXES.some(
    (suffix) => normalized === suffix || normalized.endsWith(`.${suffix}`)
  );
};

export const normalizeBackendOrigin = (rawUrl = "") => {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, "").replace(/\/api$/i, "");
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return "";
  }
};

export const resolveBackendProxyTarget = (envTarget = "") => {
  return normalizeBackendOrigin(envTarget) || DEFAULT_BACKEND_ORIGIN;
};

export const resolveApiBaseUrl = ({
  envBaseUrl = "",
  hostname = "",
  forceDirect = false,
} = {}) => {
  const normalizedOrigin = normalizeBackendOrigin(envBaseUrl);
  if (!normalizedOrigin) {
    return "/api/";
  }

  if (!forceDirect && isProxiedFrontendHost(hostname)) {
    return "/api/";
  }

  return `${normalizedOrigin}/api/`;
};
