import { getRwandaCoords } from "../data/rwandaDistricts";

export const AVAILABILITY_OPTIONS = [
  "Immediate",
  "Daily Casual / Manpower",
  "Part-Time / Shift Work",
  "2 weeks notice",
  "Open to remote / full-time",
  "Open to contract / full-time",
  "Internship / Entry-Level",
];

export const NO_DEGREE_CATEGORIES = [
  "Manpower & General Labor",
  "Construction & Masonry",
  "Driving & Delivery",
  "Domestic, Cleaning & Care",
  "Security & Guard Services",
  "Hospitality, Kitchen & Waitstaff",
  "Mechanics, Electrical & Plumbing",
  "Agriculture & Farming",
  "Retail, Warehouse & Errands",
];

export const TALENT_CATEGORY_OPTIONS = [
  ...NO_DEGREE_CATEGORIES,
  "Technology",
  "Finance & Banking",
  "Healthcare",
  "NGO",
  "Education",
  "Engineering & Mining",
  "Government",
  "Internship",
];

export const NO_DEGREE_EDUCATION_OPTIONS = [
  "No Degree Required (Hands-On / Manpower)",
  "Primary / Basic School",
  "Secondary / O-Level",
  "TVET / Vocational Trade",
  "Driving Permit (Cat. A / B / C / D / E)",
  "Experience-Based (On-the-Job)",
];

export const MANPOWER_ROLE_PRESETS = [
  {
    id: "manpower",
    label: "Manpower / General Helper",
    headline: "Manpower & General Laborer",
    category: "Manpower & General Labor",
    skills: ["Loading & Offloading", "Site Helper", "Cleaning", "Heavy Lifting"],
  },
  {
    id: "mason",
    label: "Mason / Builder",
    headline: "Mason & Construction Worker",
    category: "Construction & Masonry",
    skills: ["Bricklaying", "Plastering", "Concrete Mixing", "Tiling"],
  },
  {
    id: "driver",
    label: "Driver / Delivery Rider",
    headline: "Driver & Delivery Rider",
    category: "Driving & Delivery",
    skills: ["Safe Driving", "Parcel Delivery", "City Navigation", "Vehicle Care"],
  },
  {
    id: "cleaner",
    label: "Cleaner / Housekeeping",
    headline: "Cleaner & Domestic Worker",
    category: "Domestic, Cleaning & Care",
    skills: ["Office Cleaning", "Laundry & Ironing", "Housekeeping", "Sanitation"],
  },
  {
    id: "guard",
    label: "Security Guard",
    headline: "Night & Day Security Guard",
    category: "Security & Guard Services",
    skills: ["Gate Control", "Patrols", "Visitor Screening", "Incident Reporting"],
  },
  {
    id: "hospitality",
    label: "Waiter / Cook / Kitchen",
    headline: "Waitstaff & Kitchen Helper",
    category: "Hospitality, Kitchen & Waitstaff",
    skills: ["Customer Service", "Food Prep", "Dishwashing", "Housekeeping"],
  },
  {
    id: "trades",
    label: "Plumber / Electrician / Mechanic",
    headline: "Hands-On Technician / Tradesperson",
    category: "Mechanics, Electrical & Plumbing",
    skills: ["Repairs", "Pipe & Wiring Maintenance", "Welding", "Troubleshooting"],
  },
  {
    id: "farm-warehouse",
    label: "Farm / Warehouse / Shop",
    headline: "Warehouse, Shop & Farm Worker",
    category: "Retail, Warehouse & Errands",
    skills: ["Stock Counting", "Packing", "Customer Assistance", "Field Work"],
  },
];

export const TALENT_AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
  "linear-gradient(135deg, #0d9488 0%, #059669 100%)",
  "linear-gradient(135deg, #441da0 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #d97706 0%, #ea580c 100%)",
  "linear-gradient(135deg, #db2777 0%, #9333ea 100%)",
];

export const getInitials = (name = "") => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "RW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const pickGradientForName = (name = "") => {
  const str = String(name || "");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return TALENT_AVATAR_GRADIENTS[Math.abs(hash) % TALENT_AVATAR_GRADIENTS.length];
};

export const sanitizeProfileMediaUrl = (url = "", maxLen = 500) => {
  const trimmed = String(url || "").trim();
  if (!trimmed || trimmed.length > maxLen) return "";
  if (!/^https?:\/\/\S+$/i.test(trimmed)) return "";
  if (
    /(default[_-]?avatar|avatar[_-]?default|company_logo_default|company_cover_image_default|no[_-]?avatar|placeholder)/i.test(
      trimmed
    )
  ) {
    return "";
  }
  return trimmed;
};

export const parseSkillsList = (rawSkills) => {
  if (Array.isArray(rawSkills)) {
    return rawSkills.map((s) => String(s || "").trim()).filter(Boolean);
  }
  return String(rawSkills || "")
    .split(/[,;•|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

export const parseLanguagesList = (rawLanguages) => {
  if (Array.isArray(rawLanguages)) {
    const cleaned = rawLanguages.map((l) => String(l || "").trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : ["English", "Kinyarwanda"];
  }
  const cleaned = String(rawLanguages || "")
    .split(/[,;•|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : ["English", "Kinyarwanda"];
};

export const normalizeDistrictLocation = (districtInput = "Kigali", spreadIndex = 0) => {
  const raw = String(districtInput || "").trim() || "Kigali";
  const matched = getRwandaCoords(raw);
  const base = matched || { lat: -1.9441, lng: 30.0619 };
  const angle = spreadIndex * 1.15;
  const radius = spreadIndex > 0 ? 0.008 * Math.ceil(spreadIndex / 4) : 0;

  return {
    district: raw,
    cityName:
      /gasabo|kicukiro|nyarugenge|kigali/i.test(raw) ? "Kigali" : raw,
    lat: Number((base.lat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((base.lng + Math.cos(angle) * radius).toFixed(5)),
  };
};

export const slugifyProfileName = (fullName = "", existingSlugs = []) => {
  const base = String(fullName || "candidate")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "candidate";

  const candidateSlug = `talent-${base}`;
  const taken = new Set(existingSlugs || []);
  if (!taken.has(candidateSlug)) return candidateSlug;

  let suffix = 2;
  while (taken.has(`${candidateSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${candidateSlug}-${suffix}`;
};

export const toFirestoreSlug = (rawSlug = "") => {
  const cleaned = String(rawSlug || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 128);
  return cleaned || "talent-member";
};

export const formatRwandaWhatsappDigits = (phone = "") => {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("07") && digits.length === 10) {
    return `250${digits.slice(1)}`;
  }
  if (digits.startsWith("7") && digits.length === 9) {
    return `250${digits}`;
  }
  return digits;
};

export const buildCandidateWhatsAppUrl = (
  profile,
  { senderName = "", companyName = "", roleTitle = "", customMessage = "" } = {}
) => {
  const digits = formatRwandaWhatsappDigits(profile?.whatsappPhone || profile?.phone);
  if (!digits) return "";

  const message =
    String(customMessage || "").trim() ||
    [
      `Hello ${profile?.fullName || "there"},`,
      `I saw your public profile on Imyanya (${profile?.headline || "Candidate"}).`,
      companyName || senderName
        ? `From ${[senderName, companyName].filter(Boolean).join(" at ")}.`
        : null,
      roleTitle ? `We would like to discuss an opportunity: ${roleTitle}.` : "We would like to connect regarding a job opportunity.",
    ]
      .filter(Boolean)
      .join(" ");

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const buildCandidateTelegramUrl = (profile) => {
  const raw = String(profile?.telegramHandle || "").trim();
  if (!raw) return "";
  if (/^https?:\/\/(t\.me|telegram\.me)\//i.test(raw)) {
    return raw;
  }
  const handle = raw.replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "");
  return handle ? `https://t.me/${handle}` : "";
};

export const buildCandidateMailtoUrl = (
  profile,
  { senderName = "", companyName = "", roleTitle = "", customMessage = "" } = {}
) => {
  const email = String(profile?.email || "").trim();
  if (!email) return "";

  const subject = roleTitle
    ? `Job opportunity: ${roleTitle} (via Imyanya)`
    : `Connecting via your public profile on Imyanya`;

  const body =
    String(customMessage || "").trim() ||
    [
      `Hello ${profile?.fullName || ""},`,
      "",
      `I found your public profile on Imyanya (${profile?.headline || ""}) and would love to discuss an opportunity with you.`,
      companyName ? `Organisation: ${companyName}` : null,
      senderName ? `Sender: ${senderName}` : null,
      roleTitle ? `Opportunity: ${roleTitle}` : null,
      "",
      "Please let us know when you are available to chat.",
    ]
      .filter((line) => line !== null)
      .join("\n");

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body
  )}`;
};

export const validatePublicProfileDraft = (draft = {}) => {
  const errors = {};
  if (!String(draft.fullName || "").trim()) {
    errors.fullName = "Please enter your full name.";
  }
  if (!String(draft.headline || "").trim()) {
    errors.headline = "Please enter your job title or profession.";
  }
  if (!String(draft.district || "").trim()) {
    errors.district = "Please choose your district in Rwanda.";
  }
  if (parseSkillsList(draft.skills).length === 0) {
    errors.skills = "Add at least one key skill (separated by commas).";
  }
  const hasContact =
    Boolean(formatRwandaWhatsappDigits(draft.whatsappPhone)) ||
    Boolean(String(draft.email || "").trim()) ||
    Boolean(buildCandidateTelegramUrl({ telegramHandle: draft.telegramHandle }));

  if (!hasContact) {
    errors.contact =
      "Provide at least one contact method (WhatsApp phone, email, or Telegram username) so interested employers can reach you.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

const NO_DEGREE_TEXT_RE =
  /no degree|manpower|casual|helper|mason|bricklayer|builder|driver|moto|rider|delivery|cleaner|housekeep|housemaid|nanny|guard|watchman|security|waiter|waitress|cook|kitchen|plumber|electrician|mechanic|welder|carpenter|tailor|farmer|farming|loader|porter|warehouse|shop attendant|errand|tvet|vocational|primary|on-the-job|hands-on|permit/i;

export const isNoDegreeProfile = (profile = {}) => {
  if (!profile || typeof profile !== "object") return false;
  if (NO_DEGREE_CATEGORIES.includes(profile.category)) return true;
  if (NO_DEGREE_TEXT_RE.test(String(profile.education || ""))) return true;
  if (NO_DEGREE_TEXT_RE.test(String(profile.headline || ""))) return true;
  if (
    Array.isArray(profile.skills) &&
    profile.skills.some((s) => NO_DEGREE_TEXT_RE.test(String(s || "")))
  ) {
    return true;
  }
  return false;
};

export const buildManpowerQuickProfileDraft = (
  input = {},
  { currentUser = null, existingSlugs = [], spreadIndex = 0 } = {}
) => {
  const fullName = String(input.fullName || currentUser?.fullName || "").trim();
  const headline = String(input.headline || "").trim();
  const district = String(input.district || "").trim() || "Kigali";
  const sectorAddress = String(input.sectorAddress || "").trim();
  const category = NO_DEGREE_CATEGORIES.includes(input.category)
    ? input.category
    : TALENT_CATEGORY_OPTIONS.includes(input.category)
      ? input.category
      : "Manpower & General Labor";
  const education =
    String(input.education || "").trim() ||
    "No Degree Required (Hands-On / Manpower)";
  const availability =
    String(input.availability || "").trim() || "Daily Casual / Manpower";
  const skills = parseSkillsList(input.skills);
  const whatsappPhone = String(input.whatsappPhone || "").trim();
  const email = String(input.email || currentUser?.email || "").trim().toLowerCase();
  const userId = currentUser?.id ? String(currentUser.id) : `manpower-${Date.now()}`;
  const slug = slugifyProfileName(fullName || "worker", existingSlugs);

  return normalizePublicProfile(
    {
      id: `manpower-${slug}`,
      userId,
      slug,
      fullName,
      headline: headline || category,
      category,
      experienceLabel:
        String(input.experienceLabel || "").trim() ||
        "Hands-on & ready to work (No degree needed)",
      experienceYears: Number(input.experienceYears || 0),
      availability,
      district,
      sectorAddress: sectorAddress || `${district}, Rwanda`,
      skills: skills.length > 0 ? skills : ["Manpower", "Hands-On Work"],
      languages: parseLanguagesList(input.languages || "Kinyarwanda, English"),
      education,
      salaryExpectation: String(input.salaryExpectation || "").trim(),
      bio:
        String(input.bio || "").trim() ||
        `${fullName || "Worker"} is available in ${district} for ${
          headline || category
        } work. No formal degree required — ready for hands-on tasks.`,
      whatsappPhone,
      email,
      telegramHandle: String(input.telegramHandle || "").trim(),
      avatarUrl: sanitizeProfileMediaUrl(currentUser?.avatarUrl || ""),
      logoUrl: sanitizeProfileMediaUrl(currentUser?.logoUrl || ""),
      verified: Boolean(currentUser?.id),
      isSignedUpUser: true,
      isDeleted: false,
      isActive: true,
      source: "signed-up",
    },
    spreadIndex
  );
};

export const normalizePublicProfile = (raw = {}, spreadIndex = 0) => {
  const fullName = String(raw.fullName || "Rwandan Candidate").trim();
  const hasRawLatLng =
    raw.lat !== null &&
    raw.lat !== undefined &&
    raw.lat !== "" &&
    raw.lng !== null &&
    raw.lng !== undefined &&
    raw.lng !== "";
  const hasExplicitLatLng =
    hasRawLatLng &&
    Number.isFinite(Number(raw.lat)) &&
    Number.isFinite(Number(raw.lng)) &&
    !(Number(raw.lat) === 0 && Number(raw.lng) === 0);

  const loc = normalizeDistrictLocation(raw.district || raw.cityName || "Kigali", spreadIndex);
  const lat = hasExplicitLatLng ? Number(raw.lat) : loc.lat;
  const lng = hasExplicitLatLng ? Number(raw.lng) : loc.lng;

  return {
    id: raw.id || `talent-${Date.now()}-${spreadIndex}`,
    slug: raw.slug || slugifyProfileName(fullName),
    fullName,
    headline: String(raw.headline || "Open to Work").trim(),
    category: String(raw.category || "Technology").trim(),
    experienceLabel:
      String(raw.experienceLabel || "").trim() ||
      (Number(raw.experienceYears) > 0
        ? `${Number(raw.experienceYears)} years experience`
        : "Available for work"),
    experienceYears: Number(raw.experienceYears || 0),
    availability: String(raw.availability || "Immediate").trim(),
    district: loc.district,
    cityName: String(raw.cityName || loc.cityName).trim(),
    sectorAddress:
      String(raw.sectorAddress || "").trim() ||
      `${loc.district}${loc.cityName && loc.cityName !== loc.district ? `, ${loc.cityName}` : ""}, Rwanda`,
    lat,
    lng,
    skills: parseSkillsList(raw.skills),
    languages: parseLanguagesList(raw.languages),
    education: String(raw.education || "").trim(),
    salaryExpectation: String(raw.salaryExpectation || "").trim(),
    bio: String(raw.bio || "").trim(),
    whatsappPhone: String(raw.whatsappPhone || raw.phone || "").trim(),
    email: String(raw.email || "").trim(),
    telegramHandle: String(raw.telegramHandle || "").trim(),
    avatarUrl: sanitizeProfileMediaUrl(raw.avatarUrl || raw.photoUrl || ""),
    logoUrl: sanitizeProfileMediaUrl(
      raw.logoUrl || raw.companyLogoUrl || raw.organizationLogoUrl || ""
    ),
    verified: Boolean(raw.verified),
    isSignedUpUser: Boolean(
      raw.isSignedUpUser ||
        raw.isSignedUp ||
        raw.source === "imyanya-resume" ||
        raw.source === "signed-up"
    ),
    isDeleted: Boolean(raw.isDeleted),
    isActive: raw.isActive !== false,
    userId: raw.userId || null,
    source:
      raw.source ||
      (raw.isSignedUpUser || raw.isSignedUp ? "signed-up" : "unknown"),
    viewsCount: Math.max(0, Number(raw.viewsCount || 0)),
    inquiriesCount: Math.max(0, Number(raw.inquiriesCount || 0)),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
};

export const isSignedUpPublicProfile = (profile) =>
  Boolean(
    profile &&
      profile.isDeleted !== true &&
      profile.isActive !== false &&
      (profile.isSignedUpUser === true ||
        profile.source === "signed-up" ||
        profile.source === "imyanya-resume")
  );

export const filterSignedUpPublicProfiles = (profiles = []) =>
  (profiles || []).filter(isSignedUpPublicProfile);

export const buildPublicProfileFromSignedUpUser = ({
  user = null,
  profile = null,
  resume = null,
  allConfig = {},
  existing = null,
  existingSlugs = [],
  spreadIndex = 0,
} = {}) => {
  const roleName = String(user?.roleName || existing?.roleName || "").toUpperCase();
  if (roleName === "EMPLOYER" || roleName === "ADMIN") {
    return null;
  }

  const fullName = String(
    profile?.user?.fullName ||
      resume?.user?.fullName ||
      user?.fullName ||
      existing?.fullName ||
      ""
  ).trim();
  const email = String(user?.email || existing?.email || "").trim().toLowerCase();
  const userId = user?.id || existing?.userId || null;

  if (!fullName && !email && !userId) {
    return null;
  }

  const loc = profile?.location || {};
  const cityName = String(
    allConfig?.cityDict?.[loc.city] ||
      allConfig?.cityDict?.[resume?.city] ||
      existing?.cityName ||
      "Kigali"
  ).trim();
  const district = String(
    loc?.districtDict?.name ||
      allConfig?.cityDict?.[loc.city] ||
      allConfig?.cityDict?.[resume?.city] ||
      existing?.district ||
      cityName ||
      "Kigali"
  ).trim();

  const careerName = String(allConfig?.careerDict?.[resume?.career] || "").trim();
  const positionName = String(allConfig?.positionDict?.[resume?.position] || "").trim();
  const expLabel = String(
    allConfig?.experienceDict?.[resume?.experience] ||
      existing?.experienceLabel ||
      "Registered Member"
  ).trim();

  const derivedCategory =
    TALENT_CATEGORY_OPTIONS.find((cat) =>
      careerName.toLowerCase().includes(cat.split(" ")[0].toLowerCase())
    ) ||
    existing?.category ||
    "Technology";

  const derivedSkills = [careerName, positionName, district]
    .map((s) => String(s || "").trim())
    .filter(Boolean);
  const skills =
    derivedSkills.length > 0
      ? Array.from(new Set(derivedSkills))
      : existing?.skills?.length
        ? existing.skills
        : ["Registered Job Seeker", district];

  const resolvedName = fullName || email.split("@")[0] || "Imyanya Member";
  const slug = existing?.slug || slugifyProfileName(resolvedName, existingSlugs);

  const hasExplicitAvatar =
    user !== null &&
    typeof user === "object" &&
    Object.prototype.hasOwnProperty.call(user, "avatarUrl");
  const rawAvatar = hasExplicitAvatar
    ? user.avatarUrl
    : profile?.user?.avatarUrl ??
      resume?.user?.avatarUrl ??
      existing?.avatarUrl ??
      "";
  const avatarUrl = sanitizeProfileMediaUrl(rawAvatar);

  const hasExplicitLogo =
    (user !== null &&
      typeof user === "object" &&
      Object.prototype.hasOwnProperty.call(user, "logoUrl")) ||
    Boolean(profile?.logoUrl || resume?.companyLogoUrl || resume?.logoUrl);
  const rawLogo = hasExplicitLogo
    ? user?.logoUrl || profile?.logoUrl || resume?.companyLogoUrl || resume?.logoUrl
    : existing?.logoUrl || "";
  const logoUrl = sanitizeProfileMediaUrl(rawLogo);

  return normalizePublicProfile(
    {
      ...existing,
      id: existing?.id || `signedup-${userId || slug}`,
      userId,
      slug,
      fullName: resolvedName,
      headline:
        String(resume?.title || "").trim() ||
        careerName ||
        existing?.headline ||
        "Registered Job Seeker on Imyanya",
      category: derivedCategory,
      experienceLabel: expLabel,
      availability: existing?.availability || "Immediate",
      district,
      cityName,
      sectorAddress:
        String(loc.address || "").trim() ||
        existing?.sectorAddress ||
        `${district}, Rwanda`,
      skills,
      languages: existing?.languages || ["English", "Kinyarwanda"],
      bio:
        String(resume?.description || "").trim() ||
        existing?.bio ||
        `Registered Imyanya job seeker based in ${district}, Rwanda.`,
      whatsappPhone: String(profile?.phone || existing?.whatsappPhone || "").trim(),
      email,
      telegramHandle: existing?.telegramHandle || "",
      avatarUrl,
      logoUrl,
      verified: Boolean(user?.isVerifyEmail ?? user?.emailVerified ?? existing?.verified ?? true),
      isSignedUpUser: true,
      source: "signed-up",
      viewsCount: Number(existing?.viewsCount || 0),
      inquiriesCount: Number(existing?.inquiriesCount || 0),
      updatedAt: new Date().toISOString(),
    },
    spreadIndex
  );
};

export const mapResumeApiRecordToPublicProfile = (resume, allConfig = {}, index = 0) => {
  if (!resume?.slug) return null;
  const user = resume.userDict || resume.user || {};
  const profile = resume.jobSeekerProfileDict || resume.jobSeekerProfile || {};
  const loc = profile.location || {};
  const cityName =
    allConfig?.cityDict?.[resume.city] ||
    allConfig?.cityDict?.[loc.city] ||
    "Kigali";
  const districtName =
    loc?.districtDict?.name || cityName || "Kigali";
  const careerName =
    allConfig?.careerDict?.[resume.career] || "Technology";
  const expLabel =
    allConfig?.experienceDict?.[resume.experience] || "Experienced";

  return normalizePublicProfile(
    {
      id: `resume-${resume.id || resume.slug}`,
      userId: user.id || null,
      slug: toFirestoreSlug(`talent-${resume.slug}`),
      fullName: user.fullName || "Imyanya Candidate",
      headline: resume.title || careerName,
      category: TALENT_CATEGORY_OPTIONS.find((cat) =>
        careerName.toLowerCase().includes(cat.split(" ")[0].toLowerCase())
      ) || "Technology",
      experienceLabel: expLabel,
      availability: "Immediate",
      district: districtName,
      cityName,
      sectorAddress: loc.address || `${districtName}, Rwanda`,
      skills: [careerName, expLabel, cityName].filter(Boolean),
      bio: resume.description || `Active candidate registered on Imyanya in ${districtName}.`,
      whatsappPhone: profile.phone || "",
      email: user.email || "",
      avatarUrl: user.avatarUrl || resume.avatarUrl || "",
      logoUrl: resume.logoUrl || resume.companyLogoUrl || user.logoUrl || "",
      verified: true,
      isSignedUpUser: true,
      viewsCount: Number(resume.viewEmployerNumber || 0),
      source: "imyanya-resume",
      updatedAt: resume.updateAt,
    },
    index
  );
};

export const buildFirestorePublicProfilePayload = (rawProfile = {}) => {
  const normalized = normalizePublicProfile(rawProfile);
  if (!isSignedUpPublicProfile(normalized)) {
    return null;
  }

  const clampNum = (val, min, max, fallback) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  const truncate = (val, maxLen, fallback = "") => {
    const str = String(val ?? "").trim();
    return (str || fallback).slice(0, maxLen);
  };

  const docId = toFirestoreSlug(normalized.slug);
  const source =
    normalized.source === "imyanya-resume" ? "imyanya-resume" : "signed-up";
  const skills = (Array.isArray(normalized.skills) ? normalized.skills : [])
    .map((s) => truncate(s, 60))
    .filter(Boolean)
    .slice(0, 20);
  const languages = (Array.isArray(normalized.languages) ? normalized.languages : [])
    .map((l) => truncate(l, 40))
    .filter(Boolean)
    .slice(0, 15);

  const updatableFields = {
    userId: truncate(normalized.userId || "", 128),
    fullName: truncate(normalized.fullName, 120, "Imyanya Member"),
    headline: truncate(normalized.headline, 160, "Open to Work"),
    category: truncate(normalized.category, 80, "Technology"),
    experienceLabel: truncate(normalized.experienceLabel, 80, "Available for work"),
    experienceYears: clampNum(normalized.experienceYears, 0, 80, 0),
    availability: truncate(normalized.availability, 80, "Immediate"),
    district: truncate(normalized.district, 80, "Kigali"),
    cityName: truncate(normalized.cityName, 80, "Kigali"),
    sectorAddress: truncate(normalized.sectorAddress, 200, "Kigali, Rwanda"),
    lat: clampNum(normalized.lat, -90, 90, -1.9441),
    lng: clampNum(normalized.lng, -180, 180, 30.0619),
    skills,
    languages,
    education: truncate(normalized.education, 200),
    salaryExpectation: truncate(normalized.salaryExpectation, 80),
    bio: truncate(normalized.bio, 1000),
    whatsappPhone: truncate(normalized.whatsappPhone, 40),
    email: truncate(normalized.email, 160),
    telegramHandle: truncate(normalized.telegramHandle, 80),
    avatarUrl: sanitizeProfileMediaUrl(normalized.avatarUrl, 500),
    logoUrl: sanitizeProfileMediaUrl(normalized.logoUrl, 500),
    verified: Boolean(normalized.verified),
    source,
  };

  const createFields = {
    id: truncate(normalized.id || `signedup-${docId}`, 128),
    slug: docId,
    ...updatableFields,
    isSignedUpUser: true,
    isDeleted: false,
    isActive: true,
    viewsCount: Math.max(0, Number(normalized.viewsCount || 0) || 0),
    inquiriesCount: Math.max(0, Number(normalized.inquiriesCount || 0) || 0),
  };

  return {
    docId,
    createFields,
    updatableFields,
  };
};

export const filterPublicProfiles = (
  profiles = [],
  {
    query = "",
    category = "All",
    district = "All",
    availability = "All",
    noDegreeOnly = false,
  } = {}
) => {
  const q = String(query || "").trim().toLowerCase();

  return (profiles || []).filter((p) => {
    if (noDegreeOnly && !isNoDegreeProfile(p)) {
      return false;
    }
    if (category && category !== "All" && p.category !== category) {
      return false;
    }
    if (
      district &&
      district !== "All" &&
      String(p.district || "").toLowerCase() !== String(district).toLowerCase() &&
      String(p.cityName || "").toLowerCase() !== String(district).toLowerCase()
    ) {
      return false;
    }
    if (
      availability &&
      availability !== "All" &&
      String(p.availability || "").toLowerCase() !== String(availability).toLowerCase()
    ) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      p.fullName,
      p.headline,
      p.category,
      p.district,
      p.cityName,
      p.sectorAddress,
      p.education,
      p.bio,
      ...(p.skills || []),
      ...(p.languages || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
};

export const toTalentMapPin = (profile) => {
  if (!profile?.slug) return null;
  return {
    key: `talent-${profile.slug}`,
    kind: "talent",
    id: profile.id,
    slug: profile.slug,
    fullName: profile.fullName,
    headline: profile.headline,
    category: profile.category,
    experienceLabel: profile.experienceLabel,
    availability: profile.availability,
    district: profile.district,
    cityName: profile.cityName,
    sectorAddress: profile.sectorAddress,
    lat: Number(profile.lat),
    lng: Number(profile.lng),
    skills: profile.skills || [],
    verified: Boolean(profile.verified),
    isSignedUpUser: isSignedUpPublicProfile(profile),
    viewsCount: Number(profile.viewsCount || 0),
    whatsappUrl: buildCandidateWhatsAppUrl(profile),
    telegramUrl: buildCandidateTelegramUrl(profile),
    mailtoUrl: buildCandidateMailtoUrl(profile),
    whatsappPhone: profile.whatsappPhone || "",
    email: profile.email || "",
    avatarUrl: sanitizeProfileMediaUrl(profile.avatarUrl),
    logoUrl: sanitizeProfileMediaUrl(profile.logoUrl),
  };
};
