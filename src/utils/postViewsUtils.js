export const POST_VIEWS_UPDATED_EVENT = "imyanya:post-views-updated";
export const MAX_POST_VIEW_KEY_LENGTH = 128;

const SAFE_KEY_REGEX = /^[a-zA-Z0-9_-]+$/;

const fnv1aHex = (input = "") => {
  let hash = 0x811c9dc5;
  const str = String(input || "");
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
};

/**
 * Produces a deterministic, Firestore-safe document ID (^[a-zA-Z0-9_-]+$, <=128 chars)
 * unique to each post slug so distinct posts never collapse onto the same counter.
 */
export const sanitizePostViewKey = (rawSlug) => {
  const original = String(rawSlug || "").trim();
  if (!original) return "";

  if (original.length <= MAX_POST_VIEW_KEY_LENGTH && SAFE_KEY_REGEX.test(original)) {
    return original;
  }

  const hash = fnv1aHex(original);
  const cleaned = original
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const maxPrefixLen = MAX_POST_VIEW_KEY_LENGTH - hash.length - 1;
  const prefix = (cleaned || "post").slice(0, maxPrefixLen).replace(/-+$/g, "") || "post";
  return `${prefix}-${hash}`;
};

export const sanitizePostViewsMap = (rawMap) => {
  if (!rawMap || typeof rawMap !== "object") return {};
  const clean = {};
  for (const [rawKey, rawVal] of Object.entries(rawMap)) {
    const key = sanitizePostViewKey(rawKey);
    if (!key) continue;
    const count = Math.floor(Number(rawVal));
    if (Number.isFinite(count) && count > 0) {
      clean[key] = Math.max(clean[key] || 0, count);
    }
  }
  return clean;
};

/**
 * Resolves the real view count for a single post only (never using site-wide traffic totals).
 */
export const resolvePerPostViewCount = ({
  slug = "",
  itemViewsCount = 0,
  postViewsMap = {},
} = {}) => {
  const baseViews = Math.max(0, Math.floor(Number(itemViewsCount) || 0));
  const key = sanitizePostViewKey(slug);
  if (!key || !postViewsMap || typeof postViewsMap !== "object") {
    return baseViews;
  }
  const trackedViews = Math.max(0, Math.floor(Number(postViewsMap[key] || 0)));
  return Math.max(baseViews, trackedViews);
};

export const buildPerPostViewsTooltip = (viewsCount = 0) => {
  const count = Math.max(0, Math.floor(Number(viewsCount) || 0));
  if (count === 1) {
    return "1 view recorded for this post on Imyanya";
  }
  if (count > 1) {
    return `${count.toLocaleString()} views recorded for this post on Imyanya`;
  }
  return "Views recorded for this post on Imyanya";
};
