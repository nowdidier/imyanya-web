export const MOMO_PAY_ID = "156833";
export const MOMO_PAY_OWNER = "imyanya (Didier iradukunda)";
export const SUPPORT_INBOX_EMAIL = "nowdidier@gmail.com";

export const OFFICIAL_COMMUNITY_PLATFORMS = Object.freeze([
  {
    id: "whatsapp",
    label: "WhatsApp Group",
    actionLabel: "Join",
    url: "https://chat.whatsapp.com/L801wcjSyA7IJvIe38o8Pa",
    color: "#16a34a",
    hoverColor: "#15803d",
  },
  {
    id: "telegram",
    label: "Telegram Channel",
    actionLabel: "Subscribe",
    url: "https://t.me/imyanya_rw",
    color: "#0284c7",
    hoverColor: "#0369a1",
  },
  {
    id: "youtube",
    label: "YouTube (@imyanyarw)",
    actionLabel: "Subscribe",
    url: "https://www.youtube.com/@imyanyarw",
    color: "#dc2626",
    hoverColor: "#b91c1c",
  },
  {
    id: "instagram",
    label: "Instagram (@imyanya.rw)",
    actionLabel: "Follow",
    url: "https://www.instagram.com/imyanya.rw/",
    color: "#c026d3",
    hoverColor: "#a21caf",
  },
  {
    id: "facebook",
    label: "Facebook (Imyanya)",
    actionLabel: "Follow",
    url: "https://www.facebook.com/profile.php?id=61560204704738",
    color: "#2563eb",
    hoverColor: "#1d4ed8",
  },
  {
    id: "linkedin",
    label: "LinkedIn (Imyanya)",
    actionLabel: "Follow",
    url: "https://www.linkedin.com/company/imyanya/",
    color: "#0a66c2",
    hoverColor: "#004182",
  },
  {
    id: "twitter",
    label: "X / Twitter (@imyanya_rw)",
    actionLabel: "Follow",
    url: "https://x.com/imyanya_rw",
    color: "#111827",
    hoverColor: "#030712",
  },
]);

export const COMMUNITY_PLATFORMS = Object.freeze({
  whatsapp: {
    id: "whatsapp",
    label: "WhatsApp Group",
    continueLabel: "I Understand — Join WhatsApp Group",
    color: "#16a34a",
    hoverColor: "#15803d",
  },
  telegram: {
    id: "telegram",
    label: "Telegram Channel",
    continueLabel: "I Understand — Subscribe on Telegram",
    color: "#0284c7",
    hoverColor: "#0369a1",
  },
  youtube: {
    id: "youtube",
    label: "YouTube Channel",
    continueLabel: "I Understand — Subscribe on YouTube",
    color: "#dc2626",
    hoverColor: "#b91c1c",
  },
  instagram: {
    id: "instagram",
    label: "Instagram",
    continueLabel: "I Understand — Follow on Instagram",
    color: "#c026d3",
    hoverColor: "#a21caf",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    continueLabel: "I Understand — Follow on Facebook",
    color: "#2563eb",
    hoverColor: "#1d4ed8",
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    continueLabel: "I Understand — Follow on LinkedIn",
    color: "#0a66c2",
    hoverColor: "#004182",
  },
  twitter: {
    id: "twitter",
    label: "X / Twitter",
    continueLabel: "I Understand — Follow on X",
    color: "#111827",
    hoverColor: "#030712",
  },
});

export const COMMUNITY_PRE_JOIN_DISCLOSURES = Object.freeze([
  {
    id: "user-choice",
    title: "Your Choice: Subscribe, Follow, or Pay",
    body: "You choose how to stay updated or get support: subscribe/follow any of Imyanya's free official platforms above, apply directly for free, or optionally pay for hands-on admin services.",
  },
  {
    id: "free-vs-paid",
    title: "What Is Free on Imyanya",
    body: "Browsing jobs, applying directly on official links, free Word (.docx) CV & cover letter tools, RRA PAYE calculator, and general email reports (nowdidier@gmail.com) are 100% free.",
  },
  {
    id: "pay-first",
    title: "Pay BEFORE Reaching Out to Admin",
    body: "All hands-on admin services require payment FIRST before contacting admin: Submit only (1,000 RWF), Letter + submit (2,000 RWF), CV + letter + submit (3,000 RWF), Employer posting (5,000–25,000 RWF), or Paid Packages. Keep your Transaction ID or receipt screenshot ready.",
  },
  {
    id: "momo-only",
    title: "MoMo Pay 156833 Only — No Personal Phone Number",
    body: `Pay exclusively via MTN MoMo Pay Merchant ID ${MOMO_PAY_ID} (${MOMO_PAY_OWNER}) using *182*8*1*${MOMO_PAY_ID}*amount#. No personal phone number, phone calls, or SMS line is used.`,
  },
  {
    id: "group-rules",
    title: "Group Rules & Respect",
    body: "No spam, chain messages, fake vacancies, harassment, or unrelated ads. Do not DM admin asking for unpaid hands-on writing, submissions, or job posting.",
  },
  {
    id: "verification-legal",
    title: "Sources, Verification & Hiring Disclaimer",
    body: "Listings combine direct employer submissions with curated public Rwanda opportunities. Always verify employers via RDB/RPPA and never pay any third party to apply for a job. Service fees cover preparation support only and never guarantee hiring.",
  },
]);

export const formatCommunityUssdCode = (amount = 1000) => {
  const num = Math.max(0, Math.round(Number(amount || 0)));
  return num > 0 ? `*182*8*1*${MOMO_PAY_ID}*${num}#` : `*182*8*1*${MOMO_PAY_ID}#`;
};

export const resolveCommunityPlatformFromUrl = (rawUrl = "") => {
  const url = String(rawUrl || "").trim().toLowerCase();
  if (!url) return null;
  if (url.includes("chat.whatsapp.com/")) return "whatsapp";
  if (url.includes("t.me/imyanya")) return "telegram";
  if (url.includes("youtube.com/@imyanyarw")) return "youtube";
  if (url.includes("instagram.com/imyanya.rw")) return "instagram";
  if (url.includes("facebook.com/profile.php?id=61560204704738")) return "facebook";
  if (url.includes("linkedin.com/company/imyanya")) return "linkedin";
  if (url.includes("x.com/imyanya_rw") || url.includes("twitter.com/imyanya_rw")) return "twitter";
  return null;
};

export const getCommunityPlatformMeta = (platform = "whatsapp") => {
  return COMMUNITY_PLATFORMS[platform] || COMMUNITY_PLATFORMS.whatsapp;
};

export const validateCommunityJoinRequest = ({
  platform = "whatsapp",
  url = "",
  acknowledged = false,
} = {}) => {
  const cleanUrl = String(url || "").trim();
  const resolved = COMMUNITY_PLATFORMS[platform]
    ? platform
    : resolveCommunityPlatformFromUrl(cleanUrl) || "whatsapp";
  const isSafeUrl = /^https:\/\//i.test(cleanUrl);

  if (!isSafeUrl) {
    return {
      valid: false,
      platform: resolved,
      error: "Community invite link is missing or invalid.",
    };
  }
  if (!acknowledged) {
    return {
      valid: false,
      platform: resolved,
      error:
        "Please tick the checkbox confirming you read the group rules and MoMo Pay 156833 payment-first policy.",
    };
  }
  return {
    valid: true,
    platform: resolved,
    error: "",
  };
};
