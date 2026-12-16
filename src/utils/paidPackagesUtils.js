export const SERVICE_ORDERS_STORAGE_KEY = "imyanya-paid-service-orders-v1";
export const SERVICE_ORDERS_UPDATED_EVENT = "imyanya:service-orders-updated";

export const CURRENCY_FORMAT_RWF = (amount = 0) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return "0 RWF";
  return `${Math.round(n).toLocaleString("en-US")} RWF`;
};

export const SERVICE_PILLARS = [
  { id: "all", label: "All Paid Packages" },
  { id: "job-seekers", label: "Job Seekers (Help to Apply)" },
  { id: "employers", label: "Employers & Recruitment" },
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
  category = "recruitment",
  dealValueRwf = 800000,
  tier = "standard",
} = {}) => {
  const val = Math.max(0, Number(dealValueRwf || 0));

  if (category === "executive") {
    const commissionPct = 12;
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
      note: "12% executive / specialist search (50% mandate retainer, 50% on candidate start).",
    };
  }

  const rateMap = {
    standard: { pct: 10, depositRatio: 0.5, label: "Standard Full Recruitment (10% of 1st-Month Salary)" },
    volume: { pct: 8, depositRatio: 0.5, label: "Multi-Hire Volume Mandate (8% per hire)" },
  };
  const selected = rateMap[tier] || rateMap.standard;
  const totalCommissionRwf = Math.round((val * selected.pct) / 100);
  const depositRwf = Math.round(totalCommissionRwf * selected.depositRatio);

  return {
    category,
    dealValueRwf: val,
    commissionPct: selected.pct,
    upfrontFeeRwf: depositRwf,
    closingBalanceRwf: totalCommissionRwf - depositRwf,
    totalImyanyaFeeRwf: totalCommissionRwf,
    clientNetRwf: Math.max(0, val - totalCommissionRwf),
    note: `${selected.label} — 50% deposit on mandate start, 50% on hire confirmation.`,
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
      "Enter your MoMo Merchant 156833 Transaction ID after payment so our desk can verify and process your package.";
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
