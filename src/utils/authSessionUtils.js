export const normalizeAuthEmail = (email = "") =>
  String(email || "").trim().toLowerCase();

export const extractApiErrorMessages = (payloadOrError) => {
  const data =
    payloadOrError?.response?.data ??
    payloadOrError?.data ??
    payloadOrError ??
    null;
  if (!data) return [];

  if (typeof data === "string") {
    if (/<html[\s>]/i.test(data) || /<!doctype html/i.test(data)) {
      return ["Server error received from authentication backend."];
    }
    return data.trim() ? [data.trim()] : [];
  }

  const out = [];
  const errors = data?.errors;
  if (typeof errors === "string" && errors.trim()) {
    out.push(errors.trim());
  } else if (errors && typeof errors === "object") {
    Object.values(errors)
      .flat()
      .forEach((msg) => {
        if (typeof msg === "string" && msg.trim()) out.push(msg.trim());
      });
  }

  if (typeof data?.detail === "string" && data.detail.trim()) {
    out.push(data.detail.trim());
  }

  if (typeof data?.message === "string" && data.message.trim() && data?.errors) {
    out.push(data.message.trim());
  }

  return Array.from(new Set(out));
};

export const shouldFallbackAuthOnError = (
  error,
  { clientIdConfigured = false } = {}
) => {
  if (!clientIdConfigured) return true;
  if (!error) return false;

  const status = error?.response?.status;
  if (!error?.response) return true; // Network timeout / offline / CORS / refused
  if (status >= 500) return true; // 500 OAuth schema crash, 502/503 proxy down
  if (status === 404) return true;

  const rawBody =
    typeof error?.response?.data === "string" ? error.response.data : "";
  if (/<html[\s>]/i.test(rawBody) || /<!doctype html/i.test(rawBody)) {
    return true;
  }

  return false;
};

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const fallbackDigestHex = (input = "") => {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0)
    .toString(16)
    .padStart(8, "0")}`;
};

const generateRandomSaltHex = () => {
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(12);
    globalThis.crypto.getRandomValues(bytes);
    return toHex(bytes);
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
};

export const hashPasswordWithSalt = async (password = "", existingSalt = "") => {
  const pwd = String(password || "");
  const salt = String(existingSalt || generateRandomSaltHex());
  const payload = `${salt}::${pwd}`;

  if (globalThis.crypto?.subtle && typeof TextEncoder !== "undefined") {
    const encoded = new TextEncoder().encode(payload);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return `s256:${salt}:${toHex(digest)}`;
  }

  return `f64:${salt}:${fallbackDigestHex(payload)}`;
};

export const verifyPasswordHash = async (password = "", storedHash = "") => {
  const raw = String(storedHash || "");
  const parts = raw.split(":");
  if (parts.length !== 3) return false;
  const [scheme, salt] = parts;
  if (!salt || (scheme !== "s256" && scheme !== "f64")) return false;

  const candidate = await hashPasswordWithSalt(password, salt);
  if (candidate.length !== raw.length) return false;

  let diff = 0;
  for (let i = 0; i < candidate.length; i += 1) {
    diff |= candidate.charCodeAt(i) ^ raw.charCodeAt(i);
  }
  return diff === 0;
};

export const makeStableAccountId = (email = "") => {
  const normalized = normalizeAuthEmail(email);
  return `imy_${fallbackDigestHex(normalized)}`;
};

export const buildUnifiedCurrentUser = (raw = {}) => {
  const email = normalizeAuthEmail(raw.email);
  const defaultName = email ? email.split("@")[0].replace(/[._-]+/g, " ") : "Imyanya Member";
  const fullName = String(raw.fullName || raw.displayName || raw.name || defaultName).trim();
  const phone = String(
    raw.phone || raw.phoneNumber || raw.company?.companyPhone || ""
  ).trim();
  const roleName =
    String(raw.roleName || "").toUpperCase() === "EMPLOYER"
      ? "EMPLOYER"
      : "JOB_SEEKER";

  return {
    id: String(raw.id || raw.uid || makeStableAccountId(email || fullName)),
    fullName,
    email,
    phone,
    roleName,
    avatarUrl: raw.avatarUrl || raw.photoURL || null,
    jobSeekerProfileId: raw.jobSeekerProfileId || null,
    company: raw.company || null,
    authProvider: raw.authProvider || "imyanya-email",
    isEmailVerified: raw.isEmailVerified !== false,
    unifiedAccess: true,
  };
};

export const extractPrefillFromUser = (user) => {
  if (!user || typeof user !== "object") {
    return {
      fullName: "",
      email: "",
      phone: "",
      companyName: "",
      isEmployer: false,
      isSignedIn: false,
    };
  }
  return {
    fullName: String(user.fullName || user.name || "").trim(),
    email: normalizeAuthEmail(user.email),
    phone: String(user.phone || user.company?.companyPhone || "").trim(),
    companyName: String(user.company?.companyName || "").trim(),
    isEmployer: user.roleName === "EMPLOYER",
    isSignedIn: Boolean(user.email || user.fullName || user.id),
  };
};

export const toFirestoreSafeAccountPayload = (user) => {
  const normalized = buildUnifiedCurrentUser(user);
  return {
    userId: normalized.id,
    name: normalized.fullName.slice(0, 120) || "Imyanya Member",
    email: normalized.email.slice(0, 160),
    avatarUrl: String(normalized.avatarUrl || "").slice(0, 480),
    company: normalized.company
      ? {
          companyName: String(normalized.company.companyName || "").slice(0, 120),
          companyPhone: String(normalized.company.companyPhone || normalized.phone || "").slice(0, 40),
          roleName: normalized.roleName,
        }
      : {
          roleName: normalized.roleName,
          phone: normalized.phone,
        },
    createdAt: Date.now(),
  };
};
