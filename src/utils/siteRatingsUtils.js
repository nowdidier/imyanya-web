export const SITE_URL = "https://imyanya.rw";
export const OPEN_FEEDBACK_EVENT = "imyanya:open-feedback";
export const SITE_RATINGS_UPDATED_EVENT = "imyanya:site-ratings-updated";
export const DEFAULT_WHATSAPP_PHONE = "250789690247";
export const DEFAULT_WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/L801wcjSyA7IJvIe38o8Pa";
export const DEFAULT_TELEGRAM_HANDLE = "@imyanya_rw";
export const DEFAULT_TELEGRAM_URL = "https://t.me/imyanya_rw";
export const DEFAULT_SUPPORT_EMAIL = "nowdidier@gmail.com";

export const RATING_ASPECTS = Object.freeze([
  "Easy Job Search",
  "Free CV Builder",
  "RPPA Business Lookup",
  "No-Degree / Manpower Jobs",
  "Opportunities Feed",
  "Mobile Experience",
]);

export const REVIEWER_ROLES = Object.freeze([
  { id: "job_seeker", label: "Job Seeker" },
  { id: "employer", label: "Employer" },
  { id: "contractor", label: "Registered Business" },
  { id: "visitor", label: "Visitor" },
]);

export const STAR_LABELS = Object.freeze({
  1: "Needs improvement",
  2: "Fair experience",
  3: "Helpful platform",
  4: "Very helpful",
  5: "Outstanding!",
});

export const VALID_ROLES = Object.freeze(REVIEWER_ROLES.map((r) => r.id));
export const VALID_CHANNELS = Object.freeze([
  "home_inline",
  "feedback_modal",
  "quick_star",
  "contact_page",
]);

export const toSafeRatingId = (rawId = "") => {
  const cleaned = String(rawId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 128);
  return cleaned || `rating-${Date.now()}`;
};

export const sanitizeRatingDraft = (draft = {}) => {
  const numericRating = Math.round(Number(draft.rating || 5));
  const rating = Math.min(5, Math.max(1, Number.isFinite(numericRating) ? numericRating : 5));

  const reviewerName = String(draft.reviewerName || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 80);

  const rawRole = String(draft.reviewerRole || "job_seeker").trim();
  const reviewerRole = VALID_ROLES.includes(rawRole) ? rawRole : "visitor";

  const comment = String(draft.comment ?? draft.content ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 500);

  const highlights = Array.isArray(draft.highlights)
    ? Array.from(
        new Set(
          draft.highlights
            .map((h) => String(h || "").trim().slice(0, 40))
            .filter(Boolean)
        )
      ).slice(0, 6)
    : [];

  const rawChannel = String(draft.channel || "home_inline").trim();
  const channel = VALID_CHANNELS.includes(rawChannel) ? rawChannel : "home_inline";

  const avatarUrl = String(draft.avatarUrl || "").trim().slice(0, 500);

  return {
    rating,
    reviewerName: reviewerName || "Imyanya Visitor",
    reviewerRole,
    comment,
    highlights,
    channel,
    avatarUrl,
  };
};

export const validateRatingDraft = (draft = {}) => {
  const clean = sanitizeRatingDraft(draft);
  const errors = {};

  if (!Number.isFinite(clean.rating) || clean.rating < 1 || clean.rating > 5) {
    errors.rating = "Please choose a star rating from 1 to 5.";
  }

  if (!clean.comment || clean.comment.length < 3) {
    errors.comment = "Please write at least 3 characters about your experience.";
  } else if (clean.comment.length > 500) {
    errors.comment = "Review must be 500 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: clean,
  };
};

export const buildFirestoreRatingPayload = (draft = {}, { id = "" } = {}) => {
  const clean = sanitizeRatingDraft(draft);
  const docId = toSafeRatingId(
    id || `rate-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  return {
    docId,
    fields: {
      id: docId,
      rating: clean.rating,
      reviewerName: clean.reviewerName,
      reviewerRole: clean.reviewerRole,
      comment: clean.comment,
      highlights: clean.highlights,
      channel: clean.channel,
      avatarUrl: clean.avatarUrl,
      helpfulCount: Math.max(0, Math.round(Number(draft.helpfulCount || 0) || 0)),
      isPublic: true,
    },
  };
};

export const normalizeRatingRecord = (raw = {}, index = 0) => {
  if (!raw || typeof raw !== "object") return null;
  const content = String(raw.comment ?? raw.content ?? "").trim();
  if (!content) return null;

  const numericRating = Number(raw.rating);
  const rating =
    Number.isFinite(numericRating) && numericRating >= 1 && numericRating <= 5
      ? Math.round(numericRating)
      : 5;

  const reviewerName = String(
    raw.reviewerName || raw.userDict?.fullName || "Imyanya Member"
  )
    .trim()
    .slice(0, 80);

  const reviewerRole = VALID_ROLES.includes(String(raw.reviewerRole || ""))
    ? String(raw.reviewerRole)
    : "job_seeker";

  const roleObj = REVIEWER_ROLES.find((r) => r.id === reviewerRole);

  return {
    id: String(raw.id || `feedback-${index}-${reviewerName.slice(0, 12)}`),
    rating,
    reviewerName: reviewerName || "Imyanya Member",
    reviewerRole,
    reviewerRoleLabel: roleObj ? roleObj.label : "Member",
    comment: content.slice(0, 500),
    highlights: Array.isArray(raw.highlights)
      ? raw.highlights.map((h) => String(h || "").trim()).filter(Boolean).slice(0, 6)
      : [],
    channel: String(raw.channel || "web"),
    avatarUrl: String(raw.avatarUrl || raw.userDict?.avatarUrl || "").trim(),
    helpfulCount: Math.max(0, Number(raw.helpfulCount || 0) || 0),
    createdAt: raw.createdAt || null,
    isFirestoreBacked: Boolean(raw.isFirestoreBacked),
  };
};

export const mergeSiteRatings = (lists = []) => {
  const map = new Map();
  lists.flat().forEach((item, idx) => {
    const normalized = normalizeRatingRecord(item, idx);
    if (!normalized) return;
    const dedupeKey = `${normalized.id}`.toLowerCase();
    const existing = map.get(dedupeKey);
    if (!existing) {
      map.set(dedupeKey, normalized);
    } else if (normalized.helpfulCount > existing.helpfulCount) {
      map.set(dedupeKey, normalized);
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return (Number.isFinite(tB) ? tB : 0) - (Number.isFinite(tA) ? tA : 0);
  });
};

export const computeRatingStats = (ratings = []) => {
  const list = Array.isArray(ratings) ? ratings : [];
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  let count = 0;

  for (const item of list) {
    const stars = Math.round(Number(item?.rating));
    if (stars >= 1 && stars <= 5) {
      breakdown[stars] += 1;
      sum += stars;
      count += 1;
    }
  }

  return {
    totalCount: count,
    averageRating: count > 0 ? Number((sum / count).toFixed(1)) : 0,
    breakdown,
  };
};

export const buildWhatsAppFeedbackUrl = ({
  rating = null,
  message = "",
  whatsappPhone = DEFAULT_WHATSAPP_PHONE,
  whatsappGroupUrl = DEFAULT_WHATSAPP_GROUP_URL,
} = {}) => {
  const phone = String(whatsappPhone || DEFAULT_WHATSAPP_PHONE).replace(/[^\d]/g, "");
  const ratingNote = rating ? `${rating}/5 stars` : "";
  const custom = String(message || "").trim();
  const text = [
    "Hello Imyanya team, here is my website feedback & rating",
    ratingNote ? `(${ratingNote})` : "",
    custom ? `— ${custom}` : "",
    `via ${SITE_URL}`,
  ]
    .filter(Boolean)
    .join(" ");

  if (!phone) return whatsappGroupUrl;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};

export const buildMailtoFeedbackUrl = ({
  rating = null,
  message = "",
  supportEmail = DEFAULT_SUPPORT_EMAIL,
} = {}) => {
  const subject = rating
    ? `Imyanya Website Feedback (${rating}/5 Stars)`
    : "Imyanya Website Feedback & Rating";
  const body = [
    "Hello Imyanya Team,",
    "",
    rating ? `My Rating: ${rating}/5` : "",
    message ? `Feedback: ${message}` : "My experience on Imyanya:",
    "",
    `Page: ${SITE_URL}`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  return `mailto:${supportEmail}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
};

export const getFeedbackChannels = ({
  rating = null,
  message = "",
  whatsappPhone = DEFAULT_WHATSAPP_PHONE,
  whatsappGroupUrl = DEFAULT_WHATSAPP_GROUP_URL,
  telegramHandle = DEFAULT_TELEGRAM_HANDLE,
  telegramUrl = DEFAULT_TELEGRAM_URL,
  supportEmail = DEFAULT_SUPPORT_EMAIL,
} = {}) => {
  const phoneRaw = String(whatsappPhone || DEFAULT_WHATSAPP_PHONE).replace(/[^\d]/g, "");
  const telPhone = phoneRaw.startsWith("250") ? `+${phoneRaw}` : `+${DEFAULT_WHATSAPP_PHONE}`;

  return [
    {
      id: "whatsapp_direct",
      label: "WhatsApp Direct",
      detail: "Send quick website rating or bug report",
      href: buildWhatsAppFeedbackUrl({ rating, message, whatsappPhone, whatsappGroupUrl }),
      external: true,
    },
    {
      id: "whatsapp_group",
      label: "WhatsApp Community",
      detail: "Discuss jobs & features with members",
      href: whatsappGroupUrl,
      external: true,
    },
    {
      id: "telegram",
      label: `Telegram ${telegramHandle}`,
      detail: "Message our community channel",
      href: telegramUrl,
      external: true,
    },
    {
      id: "email",
      label: "Email Feedback",
      detail: supportEmail,
      href: buildMailtoFeedbackUrl({ rating, message, supportEmail }),
      external: false,
    },
    {
      id: "sms_call",
      label: "SMS / Phone",
      detail: "0789 690 247",
      href: `sms:${telPhone}?body=${encodeURIComponent(
        `Imyanya Website Feedback (${rating || 5}/5): `
      )}`,
      telHref: `tel:${telPhone}`,
      external: false,
    },
  ];
};
