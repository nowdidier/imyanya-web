export const SERVICE_ORDERS_STORAGE_KEY = "imyanya-paid-service-orders-v1";
export const SERVICE_ORDERS_UPDATED_EVENT = "imyanya:service-orders-updated";

export const SERVICE_PILLARS = [
  { id: "all", label: "All Paid Packages" },
  { id: "job-seekers", label: "Job Seekers (Help to Apply)" },
  { id: "employers", label: "Employers & Recruitment" },
  { id: "ibibanza", label: "Ibibanza & Land Commission" },
  { id: "spotlight", label: "Manpower & Visibility Boosts" },
];

export const ALL_PAID_PACKAGES = [
  {
    id: "js-submit-only",
    pillar: "job-seekers",
    badge: "Fastest Application",
    title: "Help to Apply — Submit Only",
    kinyarwandaSubtitle: "Nkeneye ubufasha bwo kohereza dosiye",
    priceRwf: 1000,
    priceLabel: "1,000 RWF",
    commissionModel: "Fixed service fee (100% upfront)",
    turnaround: "Same day (within 4 business hours)",
    popular: false,
    deliverables: [
      "We submit your ready CV, cover letter, certificates & ID cleanly",
      "Email/portal formatting check so attachments never bounce",
      "Confirmation proof sent back via WhatsApp / email",
    ],
    ctaLabel: "Pay 1,000 RWF & Start",
  },
  {
    id: "js-letter-submit",
    pillar: "job-seekers",
    badge: "Most Practical",
    title: "Application Letter + Submit",
    kinyarwandaSubtitle: "Andika ibaruwa isaba + kohereza",
    priceRwf: 2000,
    priceLabel: "2,000 RWF",
    commissionModel: "Fixed service fee (100% upfront)",
    turnaround: "Same day (within 6 hours)",
    popular: false,
    deliverables: [
      "Custom role-matched application letter written in English or French",
      "Full submission with your existing CV & supporting PDFs",
      "1 free revision round included",
    ],
    ctaLabel: "Pay 2,000 RWF & Start",
  },
  {
    id: "js-cv-letter-submit",
    pillar: "job-seekers",
    badge: "Most Popular — Seekers",
    title: "Pro CV + Application Letter + Submit",
    kinyarwandaSubtitle: "Gukora CV yemewe + Ibaruwa + Kohereza",
    priceRwf: 3000,
    priceLabel: "3,000 RWF",
    commissionModel: "Fixed service fee (100% upfront)",
    turnaround: "Same day / under 12 hours",
    popular: true,
    deliverables: [
      "ATS-clean professional CV + tailored motivation letter in Word & PDF",
      "Direct submission on your behalf to employer email or portal",
      "1 free update round for future applications included",
    ],
    ctaLabel: "Pay 3,000 RWF & Start",
  },
  {
    id: "emp-post-job",
    pillar: "employers",
    badge: "Quick Employer Desk",
    title: "Assisted Job Posting",
    kinyarwandaSubtitle: "Mutugirire gushyira akazi kuri Imyanya",
    priceRwf: 5000,
    priceLabel: "5,000 RWF",
    commissionModel: "Fixed per vacancy",
    turnaround: "Published within 2 hours of payment",
    popular: false,
    deliverables: [
      "You share details via WhatsApp — our editors publish & verify the listing",
      "SEO schema & Rwanda district tagging for Google Jobs indexing",
      "Shared directly in Imyanya WhatsApp & Telegram job channels",
    ],
    ctaLabel: "Pay 5,000 RWF & Post",
  },
  {
    id: "emp-write-and-post",
    pillar: "employers",
    badge: "Recommended for SMEs",
    title: "Write Job Description + Publish",
    kinyarwandaSubtitle: "Mutwandikire ibisobanuro by'akazi + mushyireho",
    priceRwf: 10000,
    priceLabel: "10,000 RWF",
    commissionModel: "Fixed per vacancy",
    turnaround: "Within 4 business hours",
    popular: false,
    deliverables: [
      "Structured Rwanda labor-law-compliant JD written from your brief",
      "Published as Featured Vacancy + shared across Imyanya social channels",
      "Direct application routing to your HR inbox or WhatsApp",
    ],
    ctaLabel: "Pay 10,000 RWF & Start",
  },
  {
    id: "emp-shortlist-5",
    pillar: "employers",
    badge: "Best Value Hiring",
    title: "Job Post + Pre-Screened 5 Top CVs",
    kinyarwandaSubtitle: "Gushyiraho akazi + gutoranya abakandida 5 beza",
    priceRwf: 25000,
    priceLabel: "25,000 RWF",
    commissionModel: "Fixed screening package",
    turnaround: "48–72 hours for full shortlist",
    popular: true,
    deliverables: [
      "Full vacancy copywriting + prominent 14-day Imyanya placement",
      "Hands-on screening & phone availability check of applicants",
      "Clean pack of up to 5 interview-ready candidate CVs",
    ],
    ctaLabel: "Pay 25,000 RWF & Hire",
  },
  {
    id: "emp-full-recruitment",
    pillar: "employers",
    badge: "Retained Success Desk",
    title: "Full End-to-End Recruitment",
    kinyarwandaSubtitle: "Recruitment yuzuye (10% ya salaire ya mbere)",
    priceRwf: null,
    priceLabel: "10% of 1st-Month Salary (50% Deposit)",
    commissionModel: "Retainer + placement commission",
    turnaround: "Dedicated recruiter starts same day",
    popular: false,
    deliverables: [
      "Sourcing, reference verification, shortlist & interview scheduling",
      "Agreed retainer/deposit before sourcing; balance paid on candidate hire",
      "30-day replacement guarantee on placed staff",
    ],
    ctaLabel: "Request Retainer Quote",
  },
  {
    id: "land-commission-only",
    pillar: "ibibanza",
    badge: "Zero Upfront Risk",
    title: "Ibibanza Plot Listing (Commission Mandate)",
    kinyarwandaSubtitle: "Gushyira Ikibanza ku Ikarita (Komisiyo 3%–5% gusa)",
    priceRwf: 0,
    priceLabel: "0 RWF Upfront · 3%–5% Sale Commission",
    commissionModel: "Commission earned upon closing",
    turnaround: "Live on map within 12 hours of UPI check",
    popular: false,
    deliverables: [
      "Interactive pin on Imyanya Ibibanza Map with masked UPI safety",
      "Commission-protected buyer qualification (buyers contact via Imyanya)",
      "Imyanya coordinates site visit & Irembo land transfer introduction",
    ],
    ctaLabel: "List Plot on Commission",
  },
  {
    id: "land-map-spotlight",
    pillar: "ibibanza",
    badge: "High-Intent Land Boost",
    title: "Ibibanza Map Spotlight + Reduced 2.5% Commission",
    kinyarwandaSubtitle: "Kwamamaza Ikibanza ku Ikarita + WhatsApp/Telegram",
    priceRwf: 10000,
    priceLabel: "10,000 RWF + 2.5% Sale Commission",
    commissionModel: "10,000 RWF listing boost + 2.5% on sale",
    turnaround: "Featured pin & channel blast same day",
    popular: true,
    deliverables: [
      "Featured gold map pin at the top of the Ibibanza marketplace for 30 days",
      "Direct broadcast to Imyanya diaspora & Kigali buyer WhatsApp/Telegram lists",
      "Reduced 2.5% closing commission rate locked in writing",
    ],
    ctaLabel: "Pay 10,000 RWF & Feature Plot",
  },
  {
    id: "land-upi-escort",
    pillar: "ibibanza",
    badge: "Buyer Protection Escort",
    title: "Buyer Site Visit & UPI Verification Escort",
    kinyarwandaSubtitle: "Gusura ikibanza no kugenzura ibyangombwa (UPI)",
    priceRwf: 15000,
    priceLabel: "15,000 RWF Flat Fee",
    commissionModel: "Credited 100% toward commission if bought",
    turnaround: "Scheduled within 24 hours",
    popular: false,
    deliverables: [
      "Accompanied inspection in Kigali / Bugesera / Rwamagana corridor",
      "Zoning, road reserve, encumbrance & UPI boundary verification walkthrough",
      "100% credited if transaction closes through Imyanya",
    ],
    ctaLabel: "Pay 15,000 RWF & Book Visit",
  },
  {
    id: "land-video-youtube",
    pillar: "ibibanza",
    badge: "Fastest Closing Tier",
    title: "Plot / House Video Production + YouTube Feature",
    kinyarwandaSubtitle: "Gufata Video y'Ikibanza / Inzu + YouTube (@imyanyarw)",
    priceRwf: 35000,
    priceLabel: "35,000 RWF + 3% Sale Commission",
    commissionModel: "Production package + 3% closing commission",
    turnaround: "Shoot scheduled within 48h; live within 72h",
    popular: false,
    deliverables: [
      "Edited property tour published on Imyanya YouTube (@imyanyarw) & Places for Sale",
      "Pinned GPS listing on interactive Ibibanza Map with social distribution",
      "Dedicated Imyanya deal coordinator protecting seller & buyer terms",
    ],
    ctaLabel: "Pay 35,000 RWF & Book Shoot",
  },
  {
    id: "spotlight-priority-talent",
    pillar: "spotlight",
    badge: "Manpower / Trades Boost",
    title: "30-Day Priority Give Directly / Manpower Spotlight",
    kinyarwandaSubtitle: "Kwihutisha Umwirondoro wa Manpower ku Bakoresha",
    priceRwf: 2000,
    priceLabel: "2,000 RWF / 30 Days",
    commissionModel: "Fixed 30-day profile boost",
    turnaround: "Activated within 2 hours of MoMo proof",
    popular: false,
    deliverables: [
      "Top placement on Give Directly directory & map for drivers, artisans & crew",
      "Verified Phone Check mark displayed to Rwanda employers",
      "Direct WhatsApp & Call button priority for urgent contracts",
    ],
    ctaLabel: "Pay 2,000 RWF & Boost Profile",
  },
];

export const filterPaidPackages = (pillar = "all") => {
  if (!pillar || pillar === "all") return ALL_PAID_PACKAGES;
  return ALL_PAID_PACKAGES.filter((pkg) => pkg.pillar === pillar);
};

export const calculateCommissionEstimate = ({
  category = "ibibanza",
  dealValueRwf = 35000000,
  tier = "standard",
} = {}) => {
  const val = Math.max(0, Number(dealValueRwf || 0));
  if (category === "recruitment") {
    const commissionPct = 10;
    const totalCommissionRwf = Math.round((val * commissionPct) / 100);
    const depositRwf = Math.round(totalCommissionRwf * 0.5);
    return {
      category,
      dealValueRwf: val,
      commissionPct,
      upfrontFeeRwf: depositRwf,
      closingBalanceRwf: totalCommissionRwf - depositRwf,
      totalImyanyaFeeRwf: totalCommissionRwf,
      clientNetRwf: Math.max(0, val - totalCommissionRwf),
      note: "10% of 1st month gross salary (50% paid on mandate start, 50% on candidate start).",
    };
  }

  // ibibanza land brokerage commission tiers
  const rateMap = {
    spotlight: { pct: 2.5, upfront: 10000, label: "Map Spotlight Boost (10,000 RWF + 2.5%)" },
    video: { pct: 3.0, upfront: 35000, label: "Video Shoot + YouTube (35,000 RWF + 3.0%)" },
    standard: { pct: 4.0, upfront: 0, label: "Commission-Only Mandate (0 RWF + 4.0%)" },
  };
  const selected = rateMap[tier] || rateMap.standard;
  const closingCommissionRwf = Math.round((val * selected.pct) / 100);
  const totalImyanyaFeeRwf = selected.upfront + closingCommissionRwf;

  return {
    category,
    dealValueRwf: val,
    commissionPct: selected.pct,
    upfrontFeeRwf: selected.upfront,
    closingBalanceRwf: closingCommissionRwf,
    totalImyanyaFeeRwf,
    clientNetRwf: Math.max(0, val - closingCommissionRwf),
    note: selected.label,
  };
};

export const validateServiceOrder = (draft = {}) => {
  const errors = {};
  const pkg = ALL_PAID_PACKAGES.find((item) => item.id === draft.packageId);
  if (!pkg) {
    errors.packageId = "Please select a valid paid service package.";
  }

  const customerName = String(draft.customerName || "").trim();
  const customerPhone = String(draft.customerPhone || "").trim();
  const customerEmail = String(draft.customerEmail || "").trim();
  const txId = String(draft.txId || "").trim();
  const requiresUpfrontPayment =
    pkg && Number(pkg.priceRwf || 0) > 0 && draft.paymentMethod !== "payment-link";

  if (customerName.length < 2) {
    errors.customerName = "Enter your full name or company name.";
  }
  if (!customerPhone && !customerEmail) {
    errors.contact = "Enter a phone/WhatsApp number or email so we can deliver your order.";
  } else if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    errors.customerEmail = "Enter a valid email address.";
  }

  if (requiresUpfrontPayment && txId.length < 4 && !draft.proofFileName) {
    errors.txId =
      "Do NOT submit unpaid requests to our inbox. Pay MoMo Merchant 156833 first and enter your Transaction ID.";
  }

  if (!draft.confirmedPolicy) {
    errors.confirmedPolicy =
      "Confirm the pay-first / commission agreement box before submitting.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    pkg,
  };
};

export const buildServiceOrderPayload = (draft = {}, now = new Date()) => {
  const pkg = ALL_PAID_PACKAGES.find((item) => item.id === draft.packageId) || ALL_PAID_PACKAGES[0];
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const id = `ORD-${yy}${mm}${dd}-${suffix}`;

  return {
    id,
    packageId: pkg.id,
    packageTitle: pkg.title,
    pillar: pkg.pillar,
    amountRwf: Number(pkg.priceRwf || 0),
    paymentMethod: String(draft.paymentMethod || "mtn-momo").slice(0, 40),
    transactionId: String(draft.txId || (pkg.priceRwf === 0 ? "COMMISSION-MANDATE" : "QUOTE-REQUEST")).trim().slice(0, 80),
    customerName: String(draft.customerName || "").trim().slice(0, 100),
    customerPhone: String(draft.customerPhone || "").trim().slice(0, 40),
    customerEmail: String(draft.customerEmail || "").trim().slice(0, 160),
    briefNotes: String(draft.notes || "").trim().slice(0, 600),
    status: Number(pkg.priceRwf || 0) > 0 ? "proof_submitted" : "mandate_registered",
    isoCreatedAt: now.toISOString(),
  };
};
