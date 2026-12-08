// Pure Rwanda Cost of Living, RRA PAYE, RSSB (2025/2026), REG Utility, FX, and Export Utilities
// Zero browser-only or asset imports so this module runs identically in Node tests and React UI.

export const DEFAULT_FX_RATES_PER_RWF = {
  RWF: 1,
  USD: 1 / 1480,
  EUR: 1 / 1605,
  GBP: 1 / 1875,
  KES: 1 / 11.4,
  UGX: 2.5,
};

export const SUPPORTED_CURRENCIES = [
  { code: "RWF", symbol: "RWF", label: "Rwandan Franc (RWF)", decimals: 0 },
  { code: "USD", symbol: "$", label: "US Dollar (USD)", decimals: 0 },
  { code: "EUR", symbol: "€", label: "Euro (EUR)", decimals: 0 },
  { code: "GBP", symbol: "£", label: "British Pound (GBP)", decimals: 0 },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling (KES)", decimals: 0 },
];

export const DEFAULT_RWANDA_CPI = {
  year: "2024",
  ratePct: 4.8,
  source: "World Bank Open Data (FP.CPI.TOTL.ZG) · NISR baseline",
};

// Law No. 027/2022 monthly RRA PAYE brackets
export const RRA_PAYE_BRACKETS = [
  { min: 0, max: 60000, rate: 0, label: "0 – 60,000 RWF (0%)" },
  { min: 60001, max: 100000, rate: 10, label: "60,001 – 100,000 RWF (10%)" },
  { min: 100001, max: 200000, rate: 20, label: "100,001 – 200,000 RWF (20%)" },
  { min: 200001, max: Infinity, rate: 30, label: "Above 200,000 RWF (30%)" },
];

// Presidential Order No. 086/01 (effective January 2025):
// Pension doubled from 3%+3% to 6% employee + 6% employer = 12% combined.
export const RSSB_RATES_2026 = {
  pensionEmployeePct: 6.0,
  pensionEmployerPct: 6.0,
  maternityEmployeePct: 0.3,
  maternityEmployerPct: 0.3,
  ramaEmployeePct: 7.5,
  ramaEmployerPct: 7.5,
  cbhiNetPct: 0.5,
  occupationalHazardsEmployerPct: 2.0,
};

// RURA / REG residential CashPower progressive tariff (RWF/kWh)
export const REG_RESIDENTIAL_TIERS = [
  { upToKwh: 20, rateRwf: 89, label: "0 – 20 kWh (Lifeline)" },
  { upToKwh: 50, rateRwf: 310, label: "21 – 50 kWh (Standard)" },
  { upToKwh: Infinity, rateRwf: 369, label: "Above 50 kWh (High Usage)" },
];

export const RWANDA_LOCATIONS = [
  {
    id: "kigali-prime",
    name: "Kigali — Prime Hubs",
    shortName: "Kigali Prime",
    province: "Kigali City",
    neighborhoods: "Kimihurura, Nyarutarama, Kiyovu, Kacyiru",
    rentByTier: {
      shared: [160000, 220000, 300000],
      studio: [400000, 580000, 850000],
      "2-bed": [750000, 1100000, 1650000],
      "3-bed": [1250000, 1750000, 2600000],
      "4-plus-bed": [1900000, 2600000, 4200000],
    },
    foodMultiplier: 1.22,
    utilitiesBaseRwf: 65000,
    transportBaseRwf: 52000,
    diningBaseRwf: 110000,
    upfrontMonths: 3,
    marketNote: "Many leases quoted in USD or high-deposit RWF; closest to embassies, NGOs, and tech offices.",
  },
  {
    id: "kigali-mid",
    name: "Kigali — Mid-Range Suburbs",
    shortName: "Kigali Mid",
    province: "Kigali City",
    neighborhoods: "Remera, Kimironko, Kicukiro, Kibagabaga, Kanombe",
    rentByTier: {
      shared: [110000, 150000, 210000],
      studio: [220000, 320000, 460000],
      "2-bed": [420000, 620000, 880000],
      "3-bed": [680000, 950000, 1400000],
      "4-plus-bed": [1100000, 1500000, 2200000],
    },
    foodMultiplier: 1.0,
    utilitiesBaseRwf: 48000,
    transportBaseRwf: 45000,
    diningBaseRwf: 70000,
    upfrontMonths: 2,
    marketNote: "Best balance of Kimironko market prices, Tap&Go corridors, and modern compound apartments.",
  },
  {
    id: "kigali-standard",
    name: "Kigali — Value & Growing Zones",
    shortName: "Kigali Value",
    province: "Kigali City",
    neighborhoods: "Gisozi, Nyamirambo, Kinyinya, Kimisagara, Masaka",
    rentByTier: {
      shared: [75000, 105000, 145000],
      studio: [140000, 200000, 280000],
      "2-bed": [260000, 380000, 520000],
      "3-bed": [420000, 580000, 800000],
      "4-plus-bed": [650000, 900000, 1300000],
    },
    foodMultiplier: 0.9,
    utilitiesBaseRwf: 38000,
    transportBaseRwf: 42000,
    diningBaseRwf: 45000,
    upfrontMonths: 2,
    marketNote: "Popular with young professionals and students using Nyabugogo/Kimisagara markets and Tap&Go lines.",
  },
  {
    id: "musanze",
    name: "Musanze (Northern Hub)",
    shortName: "Musanze",
    province: "Northern Province",
    neighborhoods: "Muhoza, Cyuve, Kinigi Road",
    rentByTier: {
      shared: [55000, 80000, 110000],
      studio: [110000, 160000, 230000],
      "2-bed": [200000, 290000, 420000],
      "3-bed": [340000, 480000, 700000],
      "4-plus-bed": [520000, 750000, 1100000],
    },
    foodMultiplier: 0.78,
    utilitiesBaseRwf: 32000,
    transportBaseRwf: 30000,
    diningBaseRwf: 38000,
    upfrontMonths: 1,
    marketNote: "Fresh produce costs 20–30% less than Kigali; tourism raises premium villas near Kinigi.",
  },
  {
    id: "rubavu",
    name: "Rubavu / Gisenyi",
    shortName: "Rubavu",
    province: "Western Province",
    neighborhoods: "Gisenyi, Brasserie, Lake Kivu Belt",
    rentByTier: {
      shared: [60000, 85000, 120000],
      studio: [120000, 175000, 250000],
      "2-bed": [220000, 320000, 480000],
      "3-bed": [360000, 520000, 760000],
      "4-plus-bed": [560000, 820000, 1200000],
    },
    foodMultiplier: 0.84,
    utilitiesBaseRwf: 34000,
    transportBaseRwf: 32000,
    diningBaseRwf: 42000,
    upfrontMonths: 1,
    marketNote: "Strong cross-border trade and hospitality economy; lakeside flats command a 25% premium.",
  },
  {
    id: "huye",
    name: "Huye / Butare",
    shortName: "Huye",
    province: "Southern Province",
    neighborhoods: "Ngoma, Tumba, University Corridor",
    rentByTier: {
      shared: [45000, 65000, 95000],
      studio: [90000, 135000, 195000],
      "2-bed": [170000, 250000, 360000],
      "3-bed": [280000, 410000, 580000],
      "4-plus-bed": [450000, 640000, 950000],
    },
    foodMultiplier: 0.76,
    utilitiesBaseRwf: 28000,
    transportBaseRwf: 26000,
    diningBaseRwf: 32000,
    upfrontMonths: 1,
    marketNote: "Walkable academic city with the lowest rent-to-quality ratio in Rwanda.",
  },
  {
    id: "muhanga",
    name: "Muhanga",
    shortName: "Muhanga",
    province: "Southern Province",
    neighborhoods: "Nyamabuye, Shyogwe, Town Centre",
    rentByTier: {
      shared: [45000, 60000, 85000],
      studio: [85000, 125000, 180000],
      "2-bed": [160000, 230000, 330000],
      "3-bed": [260000, 380000, 540000],
      "4-plus-bed": [420000, 590000, 880000],
    },
    foodMultiplier: 0.74,
    utilitiesBaseRwf: 27000,
    transportBaseRwf: 25000,
    diningBaseRwf: 30000,
    upfrontMonths: 1,
    marketNote: "Only ~45–60 minutes from Kigali via RN1; attractive for hybrid workers seeking half-price rent.",
  },
  {
    id: "rwamagana",
    name: "Rwamagana / Eastern Corridor",
    shortName: "Rwamagana",
    province: "Eastern Province",
    neighborhoods: "Kigabiro, Muhazi Shores, Industrial Zone",
    rentByTier: {
      shared: [50000, 70000, 100000],
      studio: [100000, 145000, 210000],
      "2-bed": [180000, 260000, 380000],
      "3-bed": [300000, 440000, 640000],
      "4-plus-bed": [480000, 680000, 980000],
    },
    foodMultiplier: 0.78,
    utilitiesBaseRwf: 30000,
    transportBaseRwf: 30000,
    diningBaseRwf: 34000,
    upfrontMonths: 1,
    marketNote: "Fast-growing agro-processing and industrial park hub 1 hour east of Kigali.",
  },
];

export const RWANDA_LOCATION_MAP = Object.fromEntries(
  RWANDA_LOCATIONS.map((loc) => [loc.id, loc])
);

export const RWANDA_FINANCE_RESOURCES = {
  books: [
    {
      title: "The Psychology of Money",
      author: "Morgan Housel (2020)",
      focus: "Behavior, savings margin, and wealth mindset",
      whyRwanda:
        "Explains why keeping lifestyle inflation flat when moving from a 400k to 1.2M RWF salary builds real freedom faster than chasing status.",
      url: "https://www.goodreads.com/book/show/41881472-the-psychology-of-money",
    },
    {
      title: "I Will Teach You to Be Rich",
      author: "Ramit Sethi",
      focus: "Conscious spending plan & automated salary buckets",
      whyRwanda:
        "Teaches the 50-60% Fixed Costs / 10-20% Investments / Guilt-Free Spending split adaptable directly to BK, I&M, Equity, and MTN MoMo automated transfers.",
      url: "https://www.iwillteachyoutoberich.com/book/",
    },
    {
      title: "The Richest Man in Babylon",
      author: "George S. Clason",
      focus: "10% pay-yourself-first rule & capital protection",
      whyRwanda:
        "Short foundational parables on setting aside at least 10% of every paycheck before rent, dining, or social obligations.",
      url: "https://en.wikipedia.org/wiki/The_Richest_Man_in_Babylon",
    },
    {
      title: "Rwanda, Inc.",
      author: "Patricia Crisafulli & Andrea Redmond",
      focus: "Rwanda economic transformation & private-sector career context",
      whyRwanda:
        "Context on Rwanda's shift toward services, tech, tourism, and institutional governance — useful when pricing long-term career bets in Kigali vs regional hubs.",
      url: "https://books.google.com/books/about/Rwanda_Inc.html?id=sA7BAAAAQBAJ",
    },
  ],
  apps: [
    {
      name: "MTN MoMo & BK App",
      platform: "Android / iOS / USSD (*182#)",
      purpose: "Daily cashless utilities, rent & MoMo Pay",
      detail:
        "Track REG CashPower (*182#), WASAC water, Tap&Go top-ups (*532#), and merchant MoMo Pay receipts so nothing leaks untracked.",
      url: "https://www.mtn.co.rw/momo/",
    },
    {
      name: "Tap&Go Rwanda (AC Group)",
      platform: "Android / Smart Card",
      purpose: "Kigali bus fare card & route top-up",
      detail:
        "Mandatory distance-based transit card (1,000 RWF card, ~230–600 RWF per trip) replacing cash fares across Kigali public buses.",
      url: "https://acgroup.rw/",
    },
    {
      name: "Actual Budget",
      platform: "Web / Desktop / Self-hosted",
      purpose: "Envelope budgeting & RWF cashflow forecasting",
      detail:
        "Zero-cost open-source local-first budgeting app ideal for assigning every RWF of net salary to Rent, Market, CashPower, RSSB top-ups, and EjoHeza savings.",
      url: "https://actualbudget.org/",
    },
    {
      name: "EjoHeza (RSSB LTSS)",
      platform: "USSD (*506#) / Portal",
      purpose: "Long-term voluntary savings scheme",
      detail:
        "National defined-contribution savings platform accessible to formal and informal workers across Rwanda via mobile money.",
      url: "https://ejoheza.gov.rw/",
    },
  ],
  openSource: [
    {
      name: "Actual Budget (actualbudget/actual)",
      license: "MIT Open Source · TypeScript",
      description:
        "Privacy-first envelope budgeting engine with CSV import, multi-account reconciliation, and scheduled bill tracking.",
      url: "https://github.com/actualbudget/actual",
    },
    {
      name: "Firefly III (firefly-iii/firefly-iii)",
      license: "AGPL-3.0 Open Source · PHP/JSON API",
      description:
        "Self-hosted double-entry personal finance ledger with native multi-currency support (RWF, USD, EUR, KES) and REST webhooks.",
      url: "https://github.com/firefly-iii/firefly-iii",
    },
    {
      name: "Open Exchange Rates / World Bank WDI",
      license: "Open Macroeconomic Datasets",
      description:
        "Programmatic CPI inflation series (FP.CPI.TOTL.ZG) and daily central currency references used live by this calculator.",
      url: "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=RW",
    },
  ],
  apis: [
    {
      name: "ExchangeRate-API Open Endpoint",
      endpoint: "https://open.er-api.com/v6/latest/RWF",
      auth: "Open CORS · No API key required",
      usage: "Supplies live RWF to USD, EUR, GBP, KES, and UGX conversion rates in the calculator.",
    },
    {
      name: "World Bank Open Data v2 API",
      endpoint: "https://api.worldbank.org/v2/country/RWA/indicator/FP.CPI.TOTL.ZG?format=json&per_page=5",
      auth: "Open CORS · No API key required",
      usage: "Supplies official annual Rwanda Consumer Price Index (CPI) inflation history for 1–3 year salary erosion modeling.",
    },
    {
      name: "RRA / RSSB / RURA Official Schedules",
      endpoint: "https://www.rra.gov.rw · https://www.rssb.rw · https://rura.rw",
      auth: "Official Public Tariff & Law Docs",
      usage: "Monthly PAYE bands (Law No. 027/2022), RSSB 6%+6% pension reform (2025/2026), and REG/Tap&Go regulated utility tariffs.",
    },
  ],
};

export function clampNumber(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function roundRwf(value, step = 1000) {
  const n = Number(value) || 0;
  return Math.round(n / step) * step;
}

export function formatCurrency(rwfAmount, currencyCode = "RWF", fxRates = DEFAULT_FX_RATES_PER_RWF) {
  const rate = Number(fxRates?.[currencyCode]) || (currencyCode === "RWF" ? 1 : DEFAULT_FX_RATES_PER_RWF[currencyCode] || 1);
  const converted = (Number(rwfAmount) || 0) * rate;
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode) || SUPPORTED_CURRENCIES[0];
  const formattedNumber = Math.round(converted).toLocaleString("en-US");
  if (currencyCode === "RWF") return `${formattedNumber} RWF`;
  return `${meta.symbol}${formattedNumber}`;
}

export function estimateRegElectricityCost(monthlyKwh = 75) {
  const kwh = Math.max(0, Number(monthlyKwh) || 0);
  const tier1 = Math.min(kwh, 20);
  const tier2 = Math.max(0, Math.min(kwh, 50) - 20);
  const tier3 = Math.max(0, kwh - 50);
  const totalRwf = tier1 * 89 + tier2 * 310 + tier3 * 369;
  return {
    kwh,
    totalRwf: Math.round(totalRwf),
    breakdown: [
      { label: "0 – 20 kWh @ 89 RWF", kwh: tier1, costRwf: Math.round(tier1 * 89) },
      { label: "21 – 50 kWh @ 310 RWF", kwh: tier2, costRwf: Math.round(tier2 * 310) },
      { label: "> 50 kWh @ 369 RWF", kwh: tier3, costRwf: Math.round(tier3 * 369) },
    ],
  };
}

// Computes exact monthly Rwanda PAYE + 2025/2026 RSSB deductions from gross salary.
export function calculateRwandaPayrollFromGross(grossMonthlyRwf, medicalScheme = "cbhi") {
  const gross = Math.max(0, Number(grossMonthlyRwf) || 0);

  // RRA PAYE on monthly taxable gross (Law No. 027/2022)
  const b1 = Math.min(gross, 60000);
  const b2 = Math.max(0, Math.min(gross, 100000) - 60000);
  const b3 = Math.max(0, Math.min(gross, 200000) - 100000);
  const b4 = Math.max(0, gross - 200000);

  const paye = b1 * 0 + b2 * 0.1 + b3 * 0.2 + b4 * 0.3;

  // RSSB mandatory employee shares (2025/2026 reform)
  const rssbPensionEmployee = gross * (RSSB_RATES_2026.pensionEmployeePct / 100);
  const rssbPensionEmployer = gross * (RSSB_RATES_2026.pensionEmployerPct / 100);
  const maternityEmployee = gross * (RSSB_RATES_2026.maternityEmployeePct / 100);
  const maternityEmployer = gross * (RSSB_RATES_2026.maternityEmployerPct / 100);

  let medicalEmployee = 0;
  let medicalEmployer = 0;
  const preMedicalNet = Math.max(0, gross - paye - rssbPensionEmployee - maternityEmployee);

  if (medicalScheme === "rama") {
    medicalEmployee = gross * (RSSB_RATES_2026.ramaEmployeePct / 100);
    medicalEmployer = gross * (RSSB_RATES_2026.ramaEmployerPct / 100);
  } else if (medicalScheme === "cbhi") {
    medicalEmployee = preMedicalNet * (RSSB_RATES_2026.cbhiNetPct / 100);
  }

  const totalEmployeeDeductions = paye + rssbPensionEmployee + maternityEmployee + medicalEmployee;
  const netTakeHome = Math.max(0, gross - totalEmployeeDeductions);
  const employerOccupationalHazards = gross * (RSSB_RATES_2026.occupationalHazardsEmployerPct / 100);
  const totalEmployerCost = gross + rssbPensionEmployer + maternityEmployer + medicalEmployer + employerOccupationalHazards;

  return {
    grossMonthly: Math.round(gross),
    paye: Math.round(paye),
    rssbPensionEmployee: Math.round(rssbPensionEmployee),
    maternityEmployee: Math.round(maternityEmployee),
    medicalEmployee: Math.round(medicalEmployee),
    totalEmployeeDeductions: Math.round(totalEmployeeDeductions),
    netTakeHome: Math.round(netTakeHome),
    effectiveDeductionPct: gross > 0 ? Number(((totalEmployeeDeductions / gross) * 100).toFixed(1)) : 0,
    effectivePayePct: gross > 0 ? Number(((paye / gross) * 100).toFixed(1)) : 0,
    employerContributions: {
      pension: Math.round(rssbPensionEmployer),
      maternity: Math.round(maternityEmployer),
      medical: Math.round(medicalEmployer),
      occupationalHazards: Math.round(employerOccupationalHazards),
      totalEmployerCost: Math.round(totalEmployerCost),
    },
    brackets: [
      { label: "0 – 60,000 RWF (0%)", taxable: Math.round(b1), tax: 0 },
      { label: "60,001 – 100,000 RWF (10%)", taxable: Math.round(b2), tax: Math.round(b2 * 0.1) },
      { label: "100,001 – 200,000 RWF (20%)", taxable: Math.round(b3), tax: Math.round(b3 * 0.2) },
      { label: "Above 200,000 RWF (30%)", taxable: Math.round(b4), tax: Math.round(b4 * 0.3) },
    ],
  };
}

// Monotonic binary search to solve exact Gross Salary (RWF) yielding a target Net Take-Home (RWF)
export function solveRequiredGrossForNet(targetNetRwf, medicalScheme = "cbhi") {
  const target = Math.max(0, Number(targetNetRwf) || 0);
  if (target === 0) return calculateRwandaPayrollFromGross(0, medicalScheme);

  let low = target;
  let high = target * 2.5 + 100000;
  for (let i = 0; i < 42; i += 1) {
    const mid = (low + high) / 2;
    const res = calculateRwandaPayrollFromGross(mid, medicalScheme);
    if (res.netTakeHome < target) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const solvedGross = roundRwf(high, 500);
  return calculateRwandaPayrollFromGross(solvedGross, medicalScheme);
}

export function computeInflationProjection(monthlyRwf, annualCpiPct = DEFAULT_RWANDA_CPI.ratePct, years = 3) {
  const base = Math.max(0, Number(monthlyRwf) || 0);
  const rate = clampNumber(annualCpiPct, 0, 40) / 100;
  const rows = [];
  for (let yr = 0; yr <= years; yr += 1) {
    rows.push({
      yearOffset: yr,
      label: yr === 0 ? "Today (2026)" : `+${yr} Year${yr > 1 ? "s" : ""}`,
      monthlyRwf: roundRwf(base * Math.pow(1 + rate, yr), 1000),
    });
  }
  return rows;
}

export function computeRwandaLivingCost(params = {}) {
  const locationId = RWANDA_LOCATION_MAP[params.location] ? params.location : "kigali-mid";
  const loc = RWANDA_LOCATION_MAP[locationId];

  const householdSize = Number(params.householdSize ?? params["household-size"]) || 1;
  const accType = params.accommodationType ?? params["accommodation-type"] ?? "studio";
  const transportMode = params.transportMode ?? params["transport-mode"] ?? "mixed";
  const diningHabits = params.diningHabits ?? params["dining-habits"] ?? "occasional";
  const healthcareMode = params.healthcareMode ?? "cbhi";
  const educationMode = params.educationMode ?? "none";
  const internetTier = params.internetTier ?? "home-fiber";
  const savingsRatePct = clampNumber(params.savingsRatePct ?? 15, 0, 50);
  const customOverrides = params.customOverrides || {};

  // Household scaling factors
  const hhFoodScale = { 1: 1.0, 2: 1.72, 3: 2.35, 5: 3.1 }[householdSize] || 1.0;
  const hhUtilScale = { 1: 1.0, 2: 1.25, 3: 1.48, 5: 1.75 }[householdSize] || 1.0;
  const hhTransportScale = { 1: 1.0, 2: 1.55, 3: 1.85, 5: 2.25 }[householdSize] || 1.0;
  const hhHealthScale = { 1: 1.0, 2: 1.7, 3: 2.3, 5: 3.0 }[householdSize] || 1.0;
  const hhMiscScale = { 1: 1.0, 2: 1.45, 3: 1.8, 5: 2.3 }[householdSize] || 1.0;

  // Base itemized estimates
  const rentRange = loc.rentByTier[accType] || loc.rentByTier.studio;
  const baseRent = rentRange[1];

  const kwhEstimate = Math.round(55 * hhUtilScale + (accType === "3-bed" || accType === "4-plus-bed" ? 45 : 0));
  const regPower = estimateRegElectricityCost(kwhEstimate);
  const waterAndGas = Math.round(loc.utilitiesBaseRwf * 0.65 * hhUtilScale);
  const baseUtilities = roundRwf(regPower.totalRwf + waterAndGas, 1000);

  const internetMap = {
    mobile: 15000,
    "home-fiber": 30000,
    "premium-fiber": 55000,
  };
  const baseConnectivity = (internetMap[internetTier] || 30000) + Math.round(8000 * hhMiscScale);

  const baseGroceries = roundRwf(125000 * loc.foodMultiplier * hhFoodScale, 1000);

  const transportMultMap = {
    walk: 0.25,
    bus: 0.72,
    mixed: 1.0,
    motorbike: 1.42,
    car: 4.1,
  };
  const baseTransport = roundRwf(
    loc.transportBaseRwf * (transportMultMap[transportMode] ?? 1) * (transportMode === "car" ? 1 : hhTransportScale),
    1000
  );

  const diningMultMap = {
    rarely: 0.35,
    occasional: 0.85,
    frequent: 1.45,
    often: 2.25,
  };
  const baseDining = roundRwf(loc.diningBaseRwf * (diningMultMap[diningHabits] ?? 0.85) * (householdSize >= 2 ? 1.35 : 1), 1000);

  const healthPerPersonMap = {
    cbhi: 8000, // out-of-pocket copays & pharmacy beyond Mutuelle/CBHI
    rama: 15000, // clinic copays & dental/optical beyond RAMA
    private: 52000, // private medical top-up / self-funded insurance
  };
  const baseHealthcare = roundRwf((healthPerPersonMap[healthcareMode] || 10000) * hhHealthScale, 1000);

  const eduMap = {
    none: 12000, // books, online courses, upskilling
    public: 38000, // school materials, uniforms, feeding & transport
    "private-local": 165000, // Rwandan private primary/secondary per term amortized monthly
    international: 550000, // Kigali international curriculum amortized monthly
  };
  const baseEducation = roundRwf((eduMap[educationMode] ?? 12000) * (householdSize >= 5 && educationMode !== "none" ? 1.65 : 1), 1000);

  const baseOther = roundRwf(32000 * hhMiscScale, 1000);

  const rawCategories = [
    {
      id: "rent",
      name: "Housing & Rent",
      amount: customOverrides.rent !== undefined ? Math.max(0, Number(customOverrides.rent) || 0) : baseRent,
      notes: `${loc.shortName} · ${accType.replace("-", " ")} (Range: ${rentRange[0].toLocaleString("en-US")}–${rentRange[2].toLocaleString("en-US")} RWF)`,
    },
    {
      id: "food",
      name: "Groceries & Home Cooking",
      amount: customOverrides.food !== undefined ? Math.max(0, Number(customOverrides.food) || 0) : baseGroceries,
      notes: "Local markets (Kimironko/Nyabugogo/regional) + cooking essentials",
    },
    {
      id: "transport",
      name: "Transportation",
      amount: customOverrides.transport !== undefined ? Math.max(0, Number(customOverrides.transport) || 0) : baseTransport,
      notes:
        transportMode === "car"
          ? "Personal car fuel, servicing & third-party insurance"
          : transportMode === "bus"
          ? "Tap&Go distance fares (~230–600 RWF/trip)"
          : "Tap&Go city buses + short-hop taxi-motos",
    },
    {
      id: "utilities",
      name: "Utilities (REG Power, Water, LPG)",
      amount: customOverrides.utilities !== undefined ? Math.max(0, Number(customOverrides.utilities) || 0) : baseUtilities,
      notes: `Est. ${regPower.kwh} kWh CashPower (~${regPower.totalRwf.toLocaleString("en-US")} RWF) + WASAC water & gas`,
    },
    {
      id: "connectivity",
      name: "Home Fibre & Mobile Airtime",
      amount: customOverrides.connectivity !== undefined ? Math.max(0, Number(customOverrides.connectivity) || 0) : baseConnectivity,
      notes: "MTN/Airtel/Liquid fibre + voice/data bundles",
    },
    {
      id: "dining",
      name: "Dining Out & Social Life",
      amount: customOverrides.dining !== undefined ? Math.max(0, Number(customOverrides.dining) || 0) : baseDining,
      notes: "Cafes, restaurants, weekend outings",
    },
    {
      id: "healthcare",
      name: "Healthcare & Insurance Buffer",
      amount: customOverrides.healthcare !== undefined ? Math.max(0, Number(customOverrides.healthcare) || 0) : baseHealthcare,
      notes:
        healthcareMode === "private"
          ? "Private medical policy + out-of-pocket pharmacy"
          : "Out-of-pocket co-pays & uncovered medication",
    },
    {
      id: "education",
      name: "Schooling / Professional Upskilling",
      amount: customOverrides.education !== undefined ? Math.max(0, Number(customOverrides.education) || 0) : baseEducation,
      notes: educationMode === "none" ? "Books, courses & certifications" : "Tuition amortized monthly + uniforms/books",
    },
    {
      id: "other",
      name: "Personal Care, Laundry & Misc",
      amount: customOverrides.other !== undefined ? Math.max(0, Number(customOverrides.other) || 0) : baseOther,
      notes: "Clothing, hygiene, family support & contingencies",
    },
  ];

  const totalLivingExpenses = rawCategories.reduce((sum, item) => sum + item.amount, 0);
  const savingsFraction = savingsRatePct / 100;
  const targetMonthlySavings =
    savingsFraction > 0 && savingsFraction < 0.85
      ? roundRwf((totalLivingExpenses * savingsFraction) / (1 - savingsFraction), 1000)
      : 0;
  const targetNetIncome = totalLivingExpenses + targetMonthlySavings;

  const minimumPayroll = solveRequiredGrossForNet(totalLivingExpenses, healthcareMode);
  const comfortablePayroll = solveRequiredGrossForNet(targetNetIncome, healthcareMode);

  const lineItems = rawCategories.map((item) => ({
    ...item,
    sharePct: totalLivingExpenses > 0 ? Number(((item.amount / totalLivingExpenses) * 100).toFixed(1)) : 0,
  }));

  const upfrontMoveInCash = baseRent * (loc.upfrontMonths + 1); // advance rent + 1 month security deposit
  const rentToNetRatio = targetNetIncome > 0 ? Number(((lineItems[0].amount / targetNetIncome) * 100).toFixed(1)) : 0;

  // Cross-city comparison with identical household/lifestyle choices (no custom rent overrides)
  const cityComparisons = RWANDA_LOCATIONS.map((city) => {
    if (city.id === locationId) {
      return {
        id: city.id,
        shortName: city.shortName,
        province: city.province,
        totalLivingExpenses,
        comfortableGross: comfortablePayroll.grossMonthly,
        typicalRent: baseRent,
        deltaPct: 0,
      };
    }
    const cityRent = (city.rentByTier[accType] || city.rentByTier.studio)[1];
    const cityGroceries = roundRwf(125000 * city.foodMultiplier * hhFoodScale, 1000);
    const cityUtils = roundRwf(regPower.totalRwf + city.utilitiesBaseRwf * 0.65 * hhUtilScale, 1000);
    const cityTransport = roundRwf(
      city.transportBaseRwf * (transportMultMap[transportMode] ?? 1) * (transportMode === "car" ? 1 : hhTransportScale),
      1000
    );
    const cityDining = roundRwf(city.diningBaseRwf * (diningMultMap[diningHabits] ?? 0.85) * (householdSize >= 2 ? 1.35 : 1), 1000);
    const cityExpenses =
      cityRent + cityGroceries + cityUtils + baseConnectivity + cityTransport + cityDining + baseHealthcare + baseEducation + baseOther;
    const citySav =
      savingsFraction > 0 && savingsFraction < 0.85
        ? roundRwf((cityExpenses * savingsFraction) / (1 - savingsFraction), 1000)
        : 0;
    const cityPayroll = solveRequiredGrossForNet(cityExpenses + citySav, healthcareMode);
    const deltaPct =
      totalLivingExpenses > 0 ? Number((((cityExpenses - totalLivingExpenses) / totalLivingExpenses) * 100).toFixed(1)) : 0;
    return {
      id: city.id,
      shortName: city.shortName,
      province: city.province,
      totalLivingExpenses: cityExpenses,
      comfortableGross: cityPayroll.grossMonthly,
      typicalRent: cityRent,
      deltaPct,
    };
  });

  return {
    location: loc,
    lineItems,
    totalLivingExpenses,
    targetMonthlySavings,
    savingsRatePct,
    targetNetIncome,
    rentToNetRatio,
    upfrontMoveInCash,
    regPower,
    minimumPayroll,
    comfortablePayroll,
    cityComparisons,
  };
}

export function buildBudgetCsv(result, currencyCode = "USD", fxRates = DEFAULT_FX_RATES_PER_RWF) {
  const escapeCell = (val) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rate = Number(fxRates?.[currencyCode]) || DEFAULT_FX_RATES_PER_RWF.USD;
  const rows = [
    ["Imyanya.rw — Rwanda Cost of Living & Salary Budget"],
    ["Location", `${result.location.name} (${result.location.neighborhoods})`],
    ["Currency Benchmark", currencyCode],
    [],
    ["Category", "Share (%)", "Monthly (RWF)", `Monthly (${currencyCode})`, "Notes"],
    ...result.lineItems.map((item) => [
      item.name,
      `${item.sharePct}%`,
      item.amount,
      Math.round(item.amount * rate),
      item.notes,
    ]),
    [],
    ["SUMMARY METRIC", "", "Monthly (RWF)", `Monthly (${currencyCode})`, "Payroll Context"],
    ["Total Monthly Living Expenses", "", result.totalLivingExpenses, Math.round(result.totalLivingExpenses * rate), "Net cash expenses"],
    [
      `Target Monthly Savings (${result.savingsRatePct}%)`,
      `${result.savingsRatePct}%`,
      result.targetMonthlySavings,
      Math.round(result.targetMonthlySavings * rate),
      "EjoHeza / Emergency / Investment",
    ],
    ["Required Net Take-Home Pay", "", result.targetNetIncome, Math.round(result.targetNetIncome * rate), "Expenses + Savings"],
    [
      "Break-Even Gross Salary (No Savings)",
      "",
      result.minimumPayroll.grossMonthly,
      Math.round(result.minimumPayroll.grossMonthly * rate),
      `PAYE ${result.minimumPayroll.paye.toLocaleString("en-US")} + RSSB Pension ${result.minimumPayroll.rssbPensionEmployee.toLocaleString("en-US")}`,
    ],
    [
      "Target Gross Salary (With Savings)",
      "",
      result.comfortablePayroll.grossMonthly,
      Math.round(result.comfortablePayroll.grossMonthly * rate),
      `Effective statutory deduction ${result.comfortablePayroll.effectiveDeductionPct}%`,
    ],
  ];

  return rows.map((row) => row.map(escapeCell).join(",")).join("\n");
}
