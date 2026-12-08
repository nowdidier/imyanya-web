export const TICKET_EVENTS_STORAGE_KEY = "imyanya-tickets-events-v1";
export const TICKET_ORDERS_STORAGE_KEY = "imyanya-tickets-orders-v1";
export const TICKET_PASSES_STORAGE_KEY = "imyanya-tickets-passes-v1";
export const TICKETS_UPDATED_EVENT = "imyanya:tickets-updated";

export const TICKET_COMMISSION_RATE_PCT = 5;
export const TICKET_MIN_SERVICE_FEE_RWF = 500;

export const TICKET_CATEGORIES = [
  "Concerts & Music",
  "Conferences & Tech",
  "Sports & Arena",
  "Business & Real Estate Expos",
  "Comedy & Culture",
  "Workshops & Training",
];

export const TICKET_PROMO_CODES = {
  IMYANYA10: {
    code: "IMYANYA10",
    discountPct: 10,
    label: "10% off (Imyanya Member Launch)",
  },
  KIGALI20: {
    code: "KIGALI20",
    discountPct: 20,
    label: "20% off (Early Kigali Pass)",
  },
  IBIBANZA5: {
    code: "IBIBANZA5",
    discountPct: 5,
    label: "5% off (Business & Property VIP)",
  },
};

export const SEED_TICKET_EVENTS = [
  {
    id: "evt-kigali-jazz-afrobeat-night-2026",
    slug: "evt-kigali-jazz-afrobeat-night-2026",
    title: "Kigali Afrobeat & Jazz Arena Night — Live Concert",
    category: "Concerts & Music",
    city: "Kigali",
    venueName: "BK Arena, Remera",
    address: "KG 17 Ave, Remera, Gasabo, Kigali",
    lat: -1.9532,
    lng: 30.1169,
    eventDateIso: "2026-12-19T18:30:00.000Z",
    dateLabel: "Sat, Dec 19, 2026 · 6:30 PM",
    organizerName: "Kigali Live Sound Collective",
    summary:
      "Full evening concert uniting Rwanda's top live brass ensembles, Afrobeat headliners, and acoustic DJ sets inside BK Arena with instant QR gate entry.",
    commissionPct: 5,
    isFeatured: true,
    isPublic: true,
    ticketsSold: 412,
    capacityTotal: 1500,
    tiers: [
      { id: "early-bird", name: "Early Bird General", priceRwf: 10000, remaining: 140 },
      { id: "regular", name: "Regular Floor", priceRwf: 15000, remaining: 620 },
      { id: "vip", name: "VIP Lounge Table Access", priceRwf: 40000, remaining: 85 },
    ],
    createdAt: "2026-11-25T09:00:00.000Z",
    updatedAt: "2026-12-07T10:00:00.000Z",
  },
  {
    id: "evt-rwanda-tech-career-summit-2026",
    slug: "evt-rwanda-tech-career-summit-2026",
    title: "Rwanda Tech, Startups & Hiring Summit 2026",
    category: "Conferences & Tech",
    city: "Kigali",
    venueName: "Kigali Convention Centre (KCC)",
    address: "KG 2 Roundabout, Kimihurura, Kigali",
    lat: -1.9546,
    lng: 30.0938,
    eventDateIso: "2026-12-22T08:30:00.000Z",
    dateLabel: "Tue, Dec 22, 2026 · 8:30 AM",
    organizerName: "Kigali Innovation Alliance",
    summary:
      "Keynotes, startup pitch stage, fintech engineering clinics, and live recruiter hiring booths connecting East African founders, engineers, and NGO leaders.",
    commissionPct: 5,
    isFeatured: true,
    isPublic: true,
    ticketsSold: 285,
    capacityTotal: 800,
    tiers: [
      { id: "student", name: "Student / Job Seeker Pass", priceRwf: 5000, remaining: 180 },
      { id: "delegate", name: "Full Summit Delegate", priceRwf: 20000, remaining: 240 },
      { id: "executive", name: "Executive & Investor Lounge", priceRwf: 50000, remaining: 45 },
    ],
    createdAt: "2026-11-26T10:00:00.000Z",
    updatedAt: "2026-12-07T11:30:00.000Z",
  },
  {
    id: "evt-imyanya-ibibanza-property-expo",
    slug: "evt-imyanya-ibibanza-property-expo",
    title: "Imyanya y'Ibibanza — Rwanda Land, Housing & Investment Expo",
    category: "Business & Real Estate Expos",
    city: "Kigali",
    venueName: "Intare Conference Arena, Rusororo",
    address: "Rusororo Sector, Gasabo, Kigali",
    lat: -1.9762,
    lng: 30.2238,
    eventDateIso: "2026-12-26T09:00:00.000Z",
    dateLabel: "Sat, Dec 26, 2026 · 9:00 AM",
    organizerName: "Imyanya Property & Business Desk",
    summary:
      "Meet verified plot owners, Kigali real estate developers, mortgage officers, and RPPA builders in person. Explore mapped UPI plots across Bugesera, Gasabo & Kicukiro.",
    commissionPct: 5,
    isFeatured: true,
    isPublic: true,
    ticketsSold: 194,
    capacityTotal: 600,
    tiers: [
      { id: "visitor", name: "General Expo Visitor", priceRwf: 2000, remaining: 310 },
      { id: "investor", name: "Investor VIP + UPI Clinic", priceRwf: 15000, remaining: 68 },
      { id: "exhibitor", name: "Developer / Broker Pass", priceRwf: 45000, remaining: 28 },
    ],
    createdAt: "2026-11-28T08:00:00.000Z",
    updatedAt: "2026-12-07T09:00:00.000Z",
  },
  {
    id: "evt-amahoro-derby-cup-2026",
    slug: "evt-amahoro-derby-cup-2026",
    title: "Kigali Champions Cup — Evening Football Derby",
    category: "Sports & Arena",
    city: "Kigali",
    venueName: "Amahoro National Stadium, Remera",
    address: "KG 17 Ave, Remera, Kigali",
    lat: -1.9547,
    lng: 30.1149,
    eventDateIso: "2026-12-27T15:00:00.000Z",
    dateLabel: "Sun, Dec 27, 2026 · 3:00 PM",
    organizerName: "Rwanda Stadium Events",
    summary:
      "High-voltage Kigali stadium football fixture under the new roof. Skip gate queues with an instant verified Imyanya QR e-ticket.",
    commissionPct: 5,
    isFeatured: false,
    isPublic: true,
    ticketsSold: 1840,
    capacityTotal: 4000,
    tiers: [
      { id: "yellow-stand", name: "Upper Stand", priceRwf: 3000, remaining: 1450 },
      { id: "covered-tribune", name: "Covered Tribune", priceRwf: 8000, remaining: 520 },
      { id: "vip-box", name: "VIP Hospitality Tribune", priceRwf: 25000, remaining: 90 },
    ],
    createdAt: "2026-12-01T12:00:00.000Z",
    updatedAt: "2026-12-07T14:00:00.000Z",
  },
  {
    id: "evt-rebero-comedy-cinema-sunset",
    slug: "evt-rebero-comedy-cinema-sunset",
    title: "Rebero Hill Stand-Up Comedy & Acoustic Sunset",
    category: "Comedy & Culture",
    city: "Kigali",
    venueName: "Canal Olympia Rebero",
    address: "Rebero Hill, Kicukiro, Kigali",
    lat: -1.9942,
    lng: 30.0681,
    eventDateIso: "2026-12-29T17:00:00.000Z",
    dateLabel: "Tue, Dec 29, 2026 · 5:00 PM",
    organizerName: "Seka & Laugh Kigali",
    summary:
      "Bilingual Kinyarwanda, English & French stand-up comedy showcase overlooking Kigali skyline at golden hour, followed by live acoustic soul.",
    commissionPct: 5,
    isFeatured: false,
    isPublic: true,
    ticketsSold: 138,
    capacityTotal: 350,
    tiers: [
      { id: "standard", name: "Standard Amphitheatre", priceRwf: 8000, remaining: 140 },
      { id: "couple-pack", name: "Duo Pack (2 Seats)", priceRwf: 14000, remaining: 48 },
      { id: "front-row", name: "Front-Row VIP + Drink", priceRwf: 22000, remaining: 24 },
    ],
    createdAt: "2026-12-02T14:00:00.000Z",
    updatedAt: "2026-12-07T13:10:00.000Z",
  },
  {
    id: "evt-rubavu-kivu-nyama-festival",
    slug: "evt-rubavu-kivu-nyama-festival",
    title: "Lake Kivu Sunset Beach & Acoustic Grill Festival",
    category: "Concerts & Music",
    city: "Rubavu",
    venueName: "Gisenyi Public Beach & Promenade",
    address: "Lake Kivu Shoreline, Gisenyi, Rubavu",
    lat: -1.7031,
    lng: 29.2572,
    eventDateIso: "2027-01-02T14:00:00.000Z",
    dateLabel: "Sat, Jan 2, 2027 · 2:00 PM",
    organizerName: "Kivu Shore Experiences",
    summary:
      "New Year weekend lakeside music festival, boat cruise check-in, and grilled Rwandan fusion food stalls along Gisenyi sandy promenade.",
    commissionPct: 5,
    isFeatured: false,
    isPublic: true,
    ticketsSold: 215,
    capacityTotal: 700,
    tiers: [
      { id: "beach-pass", name: "Beach Festival Pass", priceRwf: 7000, remaining: 380 },
      { id: "vip-cabana", name: "VIP Lakeside Zone", priceRwf: 25000, remaining: 65 },
    ],
    createdAt: "2026-12-04T11:00:00.000Z",
    updatedAt: "2026-12-07T15:00:00.000Z",
  },
  {
    id: "evt-musanze-career-trades-clinic",
    slug: "evt-musanze-career-trades-clinic",
    title: "Musanze Hospitality, Tourism & Manpower Job Readiness Workshop",
    category: "Workshops & Training",
    city: "Musanze",
    venueName: "Musanze Youth & Business Centre",
    address: "Muhoza Sector, Musanze",
    lat: -1.5008,
    lng: 29.6339,
    eventDateIso: "2027-01-05T09:00:00.000Z",
    dateLabel: "Tue, Jan 5, 2027 · 9:00 AM",
    organizerName: "Imyanya Careers Northern Hub",
    summary:
      "Practical CV clinic, lodge hospitality interview practice, and direct employer networking for Volcanoes corridor tourism & manpower roles.",
    commissionPct: 5,
    isFeatured: false,
    isPublic: true,
    ticketsSold: 64,
    capacityTotal: 200,
    tiers: [
      { id: "free-entry", name: "Community Seat (Free RSVP)", priceRwf: 0, remaining: 96 },
      { id: "pro-cv-kit", name: "Printed CV + Recruiter Review", priceRwf: 3000, remaining: 40 },
    ],
    createdAt: "2026-12-05T09:30:00.000Z",
    updatedAt: "2026-12-07T16:00:00.000Z",
  },
];

export const formatTicketsRwf = (amount) => {
  const num = Number(amount || 0);
  if (!Number.isFinite(num) || num <= 0) return "Free";
  return `${Math.round(num).toLocaleString("en-US")} RWF`;
};

export const getLowestEventPriceRwf = (event) => {
  const tiers = Array.isArray(event?.tiers) ? event.tiers : [];
  if (tiers.length === 0) return 0;
  return Math.min(...tiers.map((t) => Math.max(0, Number(t.priceRwf || 0))));
};

export const resolvePromoCode = (rawCode = "") => {
  const clean = String(rawCode || "").trim().toUpperCase();
  if (!clean) return null;
  return TICKET_PROMO_CODES[clean] || null;
};

export const calculateTicketOrderTotals = ({
  unitPriceRwf = 0,
  quantity = 1,
  promoCode = "",
  commissionRatePct = TICKET_COMMISSION_RATE_PCT,
} = {}) => {
  const unit = Math.max(0, Math.round(Number(unitPriceRwf || 0)));
  const qty = Math.max(1, Math.min(20, Math.round(Number(quantity || 1))));
  const subtotalRwf = unit * qty;
  const promo = resolvePromoCode(promoCode);
  const discountPct = promo ? promo.discountPct : 0;
  const discountRwf = Math.round((subtotalRwf * discountPct) / 100);
  const afterDiscountRwf = Math.max(0, subtotalRwf - discountRwf);
  const ratePct = Math.max(0, Math.min(15, Number(commissionRatePct || TICKET_COMMISSION_RATE_PCT)));
  const serviceFeeRwf =
    afterDiscountRwf > 0
      ? Math.max(TICKET_MIN_SERVICE_FEE_RWF, Math.round((afterDiscountRwf * ratePct) / 100))
      : 0;
  const grandTotalRwf = afterDiscountRwf + serviceFeeRwf;
  const organizerPayoutRwf = afterDiscountRwf;

  return {
    unitPriceRwf: unit,
    quantity: qty,
    subtotalRwf,
    promoApplied: promo,
    discountPct,
    discountRwf,
    afterDiscountRwf,
    commissionRatePct: ratePct,
    serviceFeeRwf,
    grandTotalRwf,
    organizerPayoutRwf,
  };
};

export const filterTicketEvents = (
  events = [],
  { query = "", category = "All", city = "All", maxPriceRwf = 0, sortBy = "soonest" } = {}
) => {
  const q = String(query || "").trim().toLowerCase();
  const maxP = Number(maxPriceRwf || 0);

  const filtered = (Array.isArray(events) ? events : []).filter((evt) => {
    if (!evt || evt.isPublic === false) return false;
    if (category && category !== "All") {
      if (String(evt.category || "").toLowerCase() !== String(category).toLowerCase()) {
        return false;
      }
    }
    if (city && city !== "All") {
      if (String(evt.city || "").toLowerCase() !== String(city).toLowerCase()) {
        return false;
      }
    }
    if (maxP > 0 && getLowestEventPriceRwf(evt) > maxP) {
      return false;
    }
    if (q) {
      const hay = [
        evt.title,
        evt.category,
        evt.city,
        evt.venueName,
        evt.address,
        evt.organizerName,
        evt.summary,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === "price-asc") {
      return getLowestEventPriceRwf(a) - getLowestEventPriceRwf(b);
    }
    if (sortBy === "popular") {
      return Number(b.ticketsSold || 0) - Number(a.ticketsSold || 0);
    }
    if (sortBy === "featured") {
      const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      if (featDiff !== 0) return featDiff;
    }
    return new Date(a.eventDateIso || 0).getTime() - new Date(b.eventDateIso || 0).getTime();
  });

  return sorted;
};

export const extractInitials = (fullName = "") => {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "GUEST";
  return parts
    .slice(0, 2)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join("");
};

export const generateTicketCode = (now = new Date()) => {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `IMY-TKT-${yy}${mm}${dd}-${rand}${suffix}`;
};

export const slugifyEventTitle = (value = "") => {
  const clean = String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
  return clean || "imyanya-event";
};

export const validateTicketPurchase = ({
  event,
  tier,
  quantity = 1,
  attendeeName = "",
  attendeePhone = "",
  attendeeEmail = "",
  paymentTxId = "",
  totals,
} = {}) => {
  const errors = {};
  if (!event?.id) errors.event = "Select an event first.";
  if (!tier?.id) errors.tier = "Select a ticket tier.";
  const qty = Number(quantity || 0);
  if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
    errors.quantity = "Quantity must be between 1 and 20 tickets.";
  }
  if (String(attendeeName || "").trim().length < 2) {
    errors.attendeeName = "Enter ticket holder full name.";
  }
  if (String(attendeePhone || "").replace(/\D+/g, "").length < 9) {
    errors.attendeePhone = "Enter a valid Rwanda WhatsApp / phone number.";
  }
  const email = String(attendeeEmail || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.attendeeEmail = "Enter a valid email address.";
  }
  const totalPayable = Number(totals?.grandTotalRwf ?? (Number(tier?.priceRwf || 0) * qty));
  if (totalPayable > 0 && String(paymentTxId || "").trim().length < 4) {
    errors.paymentTxId =
      "Pay the total via MoMo Pay 156833 first and enter your Transaction ID.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateOrganizerEventSubmission = (draft = {}) => {
  const errors = {};
  if (String(draft.title || "").trim().length < 5) {
    errors.title = "Enter an event title (at least 5 characters).";
  }
  if (!TICKET_CATEGORIES.includes(String(draft.category || ""))) {
    errors.category = "Select an event category.";
  }
  if (String(draft.city || "").trim().length < 2) {
    errors.city = "Enter the host city (e.g. Kigali, Rubavu, Musanze).";
  }
  if (String(draft.venueName || "").trim().length < 3) {
    errors.venueName = "Enter the venue name (e.g. BK Arena, KCC).";
  }
  if (String(draft.dateLabel || "").trim().length < 5) {
    errors.dateLabel = "Specify the date and start time (e.g. Sat, Jan 10, 2027 · 6:00 PM).";
  }
  if (String(draft.organizerName || "").trim().length < 2) {
    errors.organizerName = "Enter organizer or company name.";
  }
  if (String(draft.organizerPhone || "").replace(/\D+/g, "").length < 9) {
    errors.organizerPhone = "Enter organizer WhatsApp / phone number for payouts.";
  }
  if (String(draft.summary || "").trim().length < 15) {
    errors.summary = "Describe the event program and entry info (15+ characters).";
  }
  const regularPrice = Number(draft.regularPriceRwf ?? -1);
  if (!Number.isFinite(regularPrice) || regularPrice < 0) {
    errors.regularPriceRwf = "Enter a valid ticket price in RWF (0 for free RSVP).";
  }
  if (!draft.agreedCommission) {
    errors.agreedCommission = "Confirm the 5% Imyanya Tickets payout commission agreement.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const buildTicketPurchaseRecords = ({
  event,
  tier,
  draft = {},
  now = new Date(),
} = {}) => {
  const totals = calculateTicketOrderTotals({
    unitPriceRwf: tier?.priceRwf || 0,
    quantity: draft.quantity || 1,
    promoCode: draft.promoCode || "",
    commissionRatePct: event?.commissionPct || TICKET_COMMISSION_RATE_PCT,
  });

  const ticketCode = generateTicketCode(now);
  const passId = ticketCode.toLowerCase();
  const orderId = `ord-${passId}`;
  const isoNow = now.toISOString();

  const passRecord = {
    id: passId,
    ticketCode,
    eventId: String(event.id),
    eventTitle: String(event.title).slice(0, 140),
    eventDateLabel: String(event.dateLabel || "Upcoming Event").slice(0, 80),
    venueName: String(event.venueName || "Rwanda Venue").slice(0, 120),
    city: String(event.city || "Kigali").slice(0, 60),
    tierId: String(tier.id),
    tierName: String(tier.name).slice(0, 80),
    quantity: totals.quantity,
    totalPaidRwf: totals.grandTotalRwf,
    holderInitials: extractInitials(draft.attendeeName),
    paymentStatus: totals.grandTotalRwf > 0 ? "momo_verified_pending_gate" : "free_rsvp",
    checkedIn: false,
    checkedInAtIso: "",
    isPublic: true,
    createdAtIso: isoNow,
  };

  const orderRecord = {
    id: orderId,
    ticketCode,
    eventId: String(event.id),
    eventTitle: String(event.title).slice(0, 140),
    tierId: String(tier.id),
    tierName: String(tier.name).slice(0, 80),
    quantity: totals.quantity,
    unitPriceRwf: totals.unitPriceRwf,
    discountRwf: totals.discountRwf,
    serviceFeeRwf: totals.serviceFeeRwf,
    grandTotalRwf: totals.grandTotalRwf,
    promoCodeUsed: totals.promoApplied ? totals.promoApplied.code : "",
    paymentTxId: String(draft.paymentTxId || (totals.grandTotalRwf === 0 ? "FREE-RSVP" : "")).trim().slice(0, 80),
    attendeeName: String(draft.attendeeName || "").trim().slice(0, 100),
    attendeePhone: String(draft.attendeePhone || "").trim().slice(0, 40),
    attendeeEmail: String(draft.attendeeEmail || "").trim().slice(0, 160),
    status: totals.grandTotalRwf > 0 ? "momo_proof_submitted" : "free_rsvp_confirmed",
    createdAtIso: isoNow,
  };

  return {
    totals,
    ticketCode,
    passRecord,
    orderRecord,
  };
};

export const buildOrganizerEventRecords = (draft = {}, now = new Date()) => {
  const baseSlug = slugifyEventTitle(`${draft.city || "rw"}-${draft.title || "event"}`);
  const suffix = Math.random().toString(36).slice(2, 6);
  const id = `evt-${baseSlug.slice(0, 48)}-${suffix}`;
  const regularPrice = Math.max(0, Math.round(Number(draft.regularPriceRwf || 0)));
  const vipPrice = Math.max(0, Math.round(Number(draft.vipPriceRwf || 0)));
  const cap = Math.max(20, Math.min(20000, Math.round(Number(draft.capacityTotal || 250))));

  const tiers = [
    {
      id: "regular",
      name: regularPrice > 0 ? "Standard Admission" : "Free RSVP Entry",
      priceRwf: regularPrice,
      remaining: vipPrice > 0 ? Math.round(cap * 0.8) : cap,
    },
  ];
  if (vipPrice > 0) {
    tiers.push({
      id: "vip",
      name: "VIP Priority Access",
      priceRwf: vipPrice,
      remaining: Math.max(10, Math.round(cap * 0.2)),
    });
  }

  const cityCoords = {
    Kigali: { lat: -1.9536, lng: 30.0928 },
    Rubavu: { lat: -1.7031, lng: 29.2572 },
    Musanze: { lat: -1.5008, lng: 29.6339 },
    Huye: { lat: -2.596, lng: 29.739 },
    Rwamagana: { lat: -1.949, lng: 30.435 },
  };
  const fallbackCoord = cityCoords[draft.city] || cityCoords.Kigali;

  const publicEvent = {
    id,
    slug: id,
    title: String(draft.title || "").trim().slice(0, 140),
    category: String(draft.category || "Concerts & Music").slice(0, 60),
    city: String(draft.city || "Kigali").trim().slice(0, 60),
    venueName: String(draft.venueName || "").trim().slice(0, 120),
    address: String(draft.address || `${draft.venueName}, ${draft.city}`).trim().slice(0, 180),
    lat: Number.isFinite(Number(draft.lat)) ? Number(draft.lat) : fallbackCoord.lat,
    lng: Number.isFinite(Number(draft.lng)) ? Number(draft.lng) : fallbackCoord.lng,
    eventDateIso: now.toISOString(),
    dateLabel: String(draft.dateLabel || "").trim().slice(0, 80),
    organizerName: String(draft.organizerName || "").trim().slice(0, 100),
    summary: String(draft.summary || "").trim().slice(0, 800),
    commissionPct: TICKET_COMMISSION_RATE_PCT,
    isFeatured: false,
    isPublic: true,
    ticketsSold: 0,
    capacityTotal: cap,
    tiers,
    isoCreatedAt: now.toISOString(),
  };

  return { publicEvent };
};

export const verifyAndRedeemPass = (pass, now = new Date()) => {
  if (!pass || !pass.ticketCode) {
    return { valid: false, reason: "Ticket code not found in Imyanya Tickets registry.", updatedPass: null };
  }
  if (pass.checkedIn) {
    return {
      valid: false,
      alreadyUsed: true,
      reason: `Ticket ${pass.ticketCode} was already redeemed at ${pass.checkedInAtIso || "the gate"}.`,
      updatedPass: pass,
    };
  }
  const iso = now.toISOString();
  return {
    valid: true,
    alreadyUsed: false,
    reason: `Verified valid for ${pass.quantity}x ${pass.tierName} (${pass.holderInitials}).`,
    updatedPass: {
      ...pass,
      checkedIn: true,
      checkedInAtIso: iso,
    },
  };
};

export const mergeTicketEvents = (lists = []) => {
  const byId = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const evt of list) {
      if (!evt?.id) continue;
      const prev = byId.get(evt.id);
      if (!prev) {
        byId.set(evt.id, evt);
      } else {
        byId.set(evt.id, {
          ...prev,
          ...evt,
          ticketsSold: Math.max(Number(prev.ticketsSold || 0), Number(evt.ticketsSold || 0)),
        });
      }
    }
  }
  return Array.from(byId.values());
};

export const buildTicketWhatsAppShareMessage = ({ event, pass } = {}) => {
  const lines = [
    "Imyanya Tickets — Official Digital QR Pass",
    `Ticket Code: ${pass?.ticketCode || "-"}`,
    `Event: ${pass?.eventTitle || event?.title || "-"}`,
    `When & Venue: ${pass?.eventDateLabel || event?.dateLabel || "-"} @ ${pass?.venueName || event?.venueName || "-"} (${pass?.city || "Rwanda"})`,
    `Tier & Qty: ${pass?.quantity || 1}x ${pass?.tierName || "-"} (${pass?.holderInitials || "Guest"})`,
    `Total Paid: ${formatTicketsRwf(pass?.totalPaidRwf)}`,
    "Verify at gate via https://imyanya.rw/tickets",
  ];
  return lines.join("\n");
};
