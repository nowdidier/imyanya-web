export const LAND_PLOTS_STORAGE_KEY = "imyanya-ibibanza-plots-v1";
export const PLOT_INQUIRIES_STORAGE_KEY = "imyanya-ibibanza-inquiries-v1";
export const IBIBANZA_SAVED_IDS_KEY = "imyanya-ibibanza-saved-v1";
export const IBIBANZA_ALERTS_STORAGE_KEY = "imyanya-ibibanza-alerts-v1";
export const IBIBANZA_UPDATED_EVENT = "imyanya:ibibanza-updated";

export const IBIBANZA_SLOGAN = "Imyanya y'ibibanza";
export const IBIBANZA_SLOGAN_SUB =
  "Aho ubona ikibanza cyiza, isoko ry'ubucuruzi n'amahirwe yo gushora imari mu Rwanda.";

export const RWANDA_FX_RWF_PER_USD = 1400;

export const RWANDA_ZONING_CODES = [
  {
    code: "R1A / R1B",
    label: "Low Density Residential",
    plotType: "Residential Plot",
    typicalUse: "Single-family villas, quiet residential estates (Kinyinya, Nyarutarama, Kibagabaga).",
  },
  {
    code: "R2 / R3",
    label: "Medium / Multi-Family Residential",
    plotType: "Mixed-Use / House+Plot",
    typicalUse: "Duplexes, annexes, townhouses & residential apartments.",
  },
  {
    code: "C1 / CBD",
    label: "Commercial & Retail Spot",
    plotType: "Commercial Spot",
    typicalUse: "Shopfronts, clinics, offices, restaurants & hospitality corners.",
  },
  {
    code: "I1 / SEZ",
    label: "Industrial & Warehousing",
    plotType: "Industrial / Warehouse",
    typicalUse: "Depots, cold-rooms, logistics yards near Masoro SEZ.",
  },
  {
    code: "A1 / Rural",
    label: "Upcountry & Agricultural",
    plotType: "Agricultural / Upcountry",
    typicalUse: "Peri-urban estates, lakeshore villas & farming parcels.",
  },
];

export const RWANDA_DISTRICT_SQM_BENCHMARKS = {
  Gasabo: { minSqmRwf: 55000, maxSqmRwf: 165000, medianSqmRwf: 95000, growthLabel: "+12% YoY" },
  Kicukiro: { minSqmRwf: 40000, maxSqmRwf: 145000, medianSqmRwf: 78000, growthLabel: "+11% YoY" },
  Nyarugenge: { minSqmRwf: 70000, maxSqmRwf: 210000, medianSqmRwf: 120000, growthLabel: "+9% YoY" },
  Bugesera: { minSqmRwf: 16000, maxSqmRwf: 45000, medianSqmRwf: 26000, growthLabel: "+18% YoY" },
  Rwamagana: { minSqmRwf: 18000, maxSqmRwf: 48000, medianSqmRwf: 28000, growthLabel: "+14% YoY" },
  Musanze: { minSqmRwf: 35000, maxSqmRwf: 110000, medianSqmRwf: 65000, growthLabel: "+13% YoY" },
  Rubavu: { minSqmRwf: 42000, maxSqmRwf: 125000, medianSqmRwf: 74000, growthLabel: "+12% YoY" },
  Kamonyi: { minSqmRwf: 20000, maxSqmRwf: 52000, medianSqmRwf: 32000, growthLabel: "+15% YoY" },
};

export const PLOT_ZONING_OPTIONS = [
  "Residential Plot",
  "Commercial Spot",
  "Mixed-Use / House+Plot",
  "Industrial / Warehouse",
  "Agricultural / Upcountry",
];

export const PLOT_LISTING_PACKAGES = [
  {
    id: "commission-only",
    label: "Commission-Only Listing",
    upfrontFeeRwf: 0,
    commissionPct: 4,
    commissionRangeLabel: "3% – 5% on closing",
    summary:
      "Pay 0 RWF upfront. Imyanya verifies your UPI location, lists your plot on the interactive map, qualifies buyers, and earns an agreed 3%–5% commission only when sold.",
  },
  {
    id: "map-spotlight",
    label: "Map Spotlight + Priority Channels",
    upfrontFeeRwf: 10000,
    commissionPct: 2.5,
    commissionRangeLabel: "10,000 RWF + 2.5% closing",
    summary:
      "Featured gold pin on the Ibibanza Map, WhatsApp/Telegram broadcast to active Rwanda buyers, and reduced 2.5% closing commission.",
  },
  {
    id: "video-showcase",
    label: "Property Video Shoot & Map Feature",
    upfrontFeeRwf: 35000,
    commissionPct: 3,
    commissionRangeLabel: "35,000 RWF + 3% closing",
    summary:
      "On-site filmed walkthrough published on Imyanya YouTube (@imyanyarw), pinned on the Ibibanza map, and promoted across social channels.",
  },
];

export const PLOT_UTILITIES_OPTIONS = [
  "Tarmac Road",
  "All-Weather Murram",
  "REG Electricity",
  "WASAC Water",
  "UPI Digital Title",
  "Fenced / Cleared",
];

export const RWANDA_PLOT_DISTRICTS = [
  "Gasabo",
  "Kicukiro",
  "Nyarugenge",
  "Bugesera",
  "Rwamagana",
  "Musanze",
  "Rubavu",
  "Kamonyi",
  "Muhanga",
  "Huye",
  "Kayonza",
  "Nyagatare",
  "Rusizi",
  "Karongi",
];

export const DISTRICT_COORDS_LOOKUP = {
  Gasabo: { lat: -1.915, lng: 30.105 },
  Kicukiro: { lat: -1.976, lng: 30.125 },
  Nyarugenge: { lat: -1.948, lng: 30.056 },
  Bugesera: { lat: -2.205, lng: 30.095 },
  Rwamagana: { lat: -1.949, lng: 30.435 },
  Musanze: { lat: -1.499, lng: 29.635 },
  Rubavu: { lat: -1.682, lng: 29.276 },
  Kamonyi: { lat: -2.003, lng: 29.884 },
  Muhanga: { lat: -2.083, lng: 29.742 },
  Huye: { lat: -2.596, lng: 29.739 },
  Kayonza: { lat: -1.872, lng: 30.651 },
  Nyagatare: { lat: -1.298, lng: 30.327 },
  Rusizi: { lat: -2.484, lng: 28.908 },
  Karongi: { lat: -2.062, lng: 29.348 },
};

export const CURRENCY_FORMAT_RWF = (amount) => {
  const num = Number(amount || 0);
  if (!Number.isFinite(num) || num <= 0) return "0 RWF";
  return `${Math.round(num).toLocaleString("en-US")} RWF`;
};

export const CURRENCY_FORMAT_USD = (amountRwf, fxRate = RWANDA_FX_RWF_PER_USD) => {
  const num = Number(amountRwf || 0);
  const rate = Number(fxRate || RWANDA_FX_RWF_PER_USD);
  if (!Number.isFinite(num) || num <= 0 || rate <= 0) return "$0";
  return `~$${Math.round(num / rate).toLocaleString("en-US")}`;
};

export const formatCompactRwf = (amount) => {
  const n = Number(amount || 0);
  if (!Number.isFinite(n) || n <= 0) return "0 RWF";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace(/\.00$/, "")}B RWF`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M RWF`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K RWF`;
  return `${Math.round(n)} RWF`;
};

export const slugifyPlotTitle = (value = "") => {
  const base = String(value || "")
    .replace(/²/g, "2")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || "ikibanza-rwanda";
};

export const maskUpiNumber = (rawUpi = "") => {
  const clean = String(rawUpi || "").trim();
  if (!clean) return "UPI Verified at Viewing";
  const parts = clean.split("/");
  if (parts.length >= 4) {
    return `${parts[0]}/${parts[1]}/${parts[2]}/***`;
  }
  return clean.length > 6 ? `${clean.slice(0, 6)}***` : clean;
};

export const SEED_LAND_PLOTS = [
  {
    id: "plot-kinyinya-kigali-view-520",
    slug: "plot-kinyinya-kigali-view-520",
    title: "520 m² Residential Plot Overlooking Kagugu — Kinyinya",
    district: "Gasabo",
    sectorAddress: "Kinyinya, Murama Cell (Near Kagugu tarmac)",
    lat: -1.9082,
    lng: 30.1014,
    plotSizeSqm: 520,
    priceRwf: 38000000,
    pricePerSqmRwf: 73077,
    zoningType: "Residential Plot",
    upiMasked: "1/02/09/03/***",
    upiVerified: true,
    roadAccess: "Paved / Tarmac Access",
    utilities: ["Tarmac Road", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 4,
    listingPackage: "map-spotlight",
    listingStatus: "Available",
    summary:
      "Flat rectangular residential parcel zoned R1A with panoramic Kigali skyline view, 180m off Kagugu-Kinyinya feeder road. Clean single-owner UPI ready for RDB Irembo transfer.",
    isFeatured: true,
    isPublic: true,
    viewsCount: 214,
    inquiriesCount: 7,
    createdAt: "2026-11-28T09:00:00.000Z",
    updatedAt: "2026-12-06T12:00:00.000Z",
  },
  {
    id: "plot-kibagabaga-corner-680",
    slug: "plot-kibagabaga-corner-680",
    title: "680 m² Corner Residential / Apartment Plot — Kibagabaga",
    district: "Gasabo",
    sectorAddress: "Kibagabaga, Kimironko Sector (2 min to Hospital)",
    lat: -1.9265,
    lng: 30.1168,
    plotSizeSqm: 680,
    priceRwf: 95000000,
    pricePerSqmRwf: 139706,
    zoningType: "Mixed-Use / House+Plot",
    upiMasked: "1/02/08/01/***",
    upiVerified: true,
    roadAccess: "Tarmac Double Frontage",
    utilities: [
      "Tarmac Road",
      "REG Electricity",
      "WASAC Water",
      "UPI Digital Title",
      "Fenced / Cleared",
    ],
    commissionPct: 3,
    listingPackage: "video-showcase",
    listingStatus: "Available",
    summary:
      "Corner plot on dual tarmac roads zoned for multi-family duplexes or boutique residential apartments. Existing perimeter wall and water meter installed.",
    isFeatured: true,
    isPublic: true,
    viewsCount: 342,
    inquiriesCount: 11,
    createdAt: "2026-11-29T10:30:00.000Z",
    updatedAt: "2026-12-07T08:15:00.000Z",
  },
  {
    id: "plot-kanombe-commercial-spot-450",
    slug: "plot-kanombe-commercial-spot-450",
    title: "450 m² Roadside Commercial Spot (C1) — Kanombe Airport Rd",
    district: "Kicukiro",
    sectorAddress: "Kanombe, Karama Cell (Along Kigali Airport Corridor)",
    lat: -1.9748,
    lng: 30.1512,
    plotSizeSqm: 450,
    priceRwf: 62000000,
    pricePerSqmRwf: 137778,
    zoningType: "Commercial Spot",
    upiMasked: "1/03/03/02/***",
    upiVerified: true,
    roadAccess: "Main Commercial Tarmac",
    utilities: ["Tarmac Road", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 4,
    listingPackage: "map-spotlight",
    listingStatus: "Available",
    summary:
      "High-footfall commercial spot ideal for retail shopfronts, clinic, pharmacy, or mixed commercial-office block 5 minutes from Kigali International Airport.",
    isFeatured: true,
    isPublic: true,
    viewsCount: 189,
    inquiriesCount: 9,
    createdAt: "2026-11-30T14:00:00.000Z",
    updatedAt: "2026-12-06T16:40:00.000Z",
  },
  {
    id: "plot-gahanga-starter-plot-360",
    slug: "plot-gahanga-starter-plot-360",
    title: "360 m² Starter Residential Plot — Gahanga (Nunga)",
    district: "Kicukiro",
    sectorAddress: "Gahanga, Nunga Cell (Behind Gahanga Cricket Stadium)",
    lat: -2.0124,
    lng: 30.1142,
    plotSizeSqm: 360,
    priceRwf: 16500000,
    pricePerSqmRwf: 45833,
    zoningType: "Residential Plot",
    upiMasked: "1/03/02/05/***",
    upiVerified: true,
    roadAccess: "All-Weather Murram (400m to Tarmac)",
    utilities: ["All-Weather Murram", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 5,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Accessible Kigali starter home plot in fast-growing Gahanga residential estate with power poles on boundary and clear neighboring builds.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 276,
    inquiriesCount: 14,
    createdAt: "2026-12-01T11:20:00.000Z",
    updatedAt: "2026-12-07T09:00:00.000Z",
  },
  {
    id: "plot-bugesera-nyamata-airport-600",
    slug: "plot-bugesera-nyamata-airport-600",
    title: "600 m² Investment Plot — Nyamata (Bugesera Airport Zone)",
    district: "Bugesera",
    sectorAddress: "Nyamata, Kanazi Cell (12 min to New Bugesera Airport)",
    lat: -2.1895,
    lng: 30.1095,
    plotSizeSqm: 600,
    priceRwf: 14500000,
    pricePerSqmRwf: 24167,
    zoningType: "Residential Plot",
    upiMasked: "5/07/12/04/***",
    upiVerified: true,
    roadAccess: "Wide Estate Feeder Road",
    utilities: ["All-Weather Murram", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 5,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Prime long-term capital growth parcel near the Bugesera International Airport & Kigali expressway corridor. Ideal for diaspora buyers or build-to-rent.",
    isFeatured: true,
    isPublic: true,
    viewsCount: 318,
    inquiriesCount: 16,
    createdAt: "2026-12-02T08:45:00.000Z",
    updatedAt: "2026-12-07T11:30:00.000Z",
  },
  {
    id: "plot-nyamirambo-nyarugenge-410",
    slug: "plot-nyamirambo-nyarugenge-410",
    title: "410 m² Existing Annex + Build Plot — Nyamirambo (Rwezamenyo)",
    district: "Nyarugenge",
    sectorAddress: "Rwezamenyo / Nyamirambo (Near Regional Stadium road)",
    lat: -1.9735,
    lng: 30.0442,
    plotSizeSqm: 410,
    priceRwf: 48000000,
    pricePerSqmRwf: 117073,
    zoningType: "Mixed-Use / House+Plot",
    upiMasked: "1/01/09/02/***",
    upiVerified: true,
    roadAccess: "Cobblestone / Paved Street",
    utilities: [
      "Tarmac Road",
      "REG Electricity",
      "WASAC Water",
      "UPI Digital Title",
      "Fenced / Cleared",
    ],
    commissionPct: 4,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Central Kigali urban parcel with an active 3-unit rental annex generating monthly cashflow while zoned for redevelopment.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 145,
    inquiriesCount: 6,
    createdAt: "2026-12-03T13:15:00.000Z",
    updatedAt: "2026-12-06T15:20:00.000Z",
  },
  {
    id: "plot-masoro-ndera-warehouse-1800",
    slug: "plot-masoro-ndera-warehouse-1800",
    title: "1,800 m² Industrial / Logistics Yard — Masoro Special Economic Zone Edge",
    district: "Gasabo",
    sectorAddress: "Ndera, Masoro Cell (Next to Kigali SEZ Phase II)",
    lat: -1.9462,
    lng: 30.1785,
    plotSizeSqm: 1800,
    priceRwf: 135000000,
    pricePerSqmRwf: 75000,
    zoningType: "Industrial / Warehouse",
    upiMasked: "1/02/11/04/***",
    upiVerified: true,
    roadAccess: "Heavy Truck Tarmac Access",
    utilities: ["Tarmac Road", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 3,
    listingPackage: "map-spotlight",
    listingStatus: "Available",
    summary:
      "Commercial-industrial plot adjacent to Masoro Special Economic Zone suited for warehousing, light manufacturing, depot, or logistics yard.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 112,
    inquiriesCount: 4,
    createdAt: "2026-12-04T09:10:00.000Z",
    updatedAt: "2026-12-07T07:50:00.000Z",
  },
  {
    id: "plot-rwamagana-lakeside-950",
    slug: "plot-rwamagana-lakeside-950",
    title: "950 m² Muhazi Horizon Plot — Rwamagana (Gishari)",
    district: "Rwamagana",
    sectorAddress: "Gishari, Rwamagana (Overlooking Lake Muhazi bay)",
    lat: -1.9112,
    lng: 30.4498,
    plotSizeSqm: 950,
    priceRwf: 24000000,
    pricePerSqmRwf: 25263,
    zoningType: "Residential Plot",
    upiMasked: "5/01/04/07/***",
    upiVerified: true,
    roadAccess: "All-Weather Lake Corridor",
    utilities: ["All-Weather Murram", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 4,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Gentle sloping Lake Muhazi viewpoint plot ideal for weekend villa, hospitality cottage, or serene retirement residence 50 minutes east of Kigali.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 164,
    inquiriesCount: 5,
    createdAt: "2026-12-05T10:00:00.000Z",
    updatedAt: "2026-12-07T10:20:00.000Z",
  },
  {
    id: "plot-musanze-muhoza-commercial-500",
    slug: "plot-musanze-muhoza-commercial-500",
    title: "500 m² Tourism & Retail Corner Spot — Musanze (Muhoza)",
    district: "Musanze",
    sectorAddress: "Muhoza Sector, Musanze Town (500m from Main Market)",
    lat: -1.5018,
    lng: 29.6345,
    plotSizeSqm: 500,
    priceRwf: 42000000,
    pricePerSqmRwf: 84000,
    zoningType: "Commercial Spot",
    upiMasked: "4/03/08/02/***",
    upiVerified: true,
    roadAccess: "Town Paved Road",
    utilities: ["Tarmac Road", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 4,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Prime secondary-city commercial plot in Musanze tourism hub — ideal for lodge, restaurant, shopfront plaza, or NGO office building.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 129,
    inquiriesCount: 5,
    createdAt: "2026-12-05T15:40:00.000Z",
    updatedAt: "2026-12-07T12:10:00.000Z",
  },
  {
    id: "plot-rubavu-gisenyi-kivu-620",
    slug: "plot-rubavu-gisenyi-kivu-620",
    title: "620 m² Gisenyi Hospitality / Residence Plot — Rubavu",
    district: "Rubavu",
    sectorAddress: "Gisenyi Sector (4 min walk toward Lake Kivu Boulevard)",
    lat: -1.6924,
    lng: 29.2618,
    plotSizeSqm: 620,
    priceRwf: 56000000,
    pricePerSqmRwf: 90323,
    zoningType: "Mixed-Use / House+Plot",
    upiMasked: "3/03/04/03/***",
    upiVerified: true,
    roadAccess: "Paved Urban Avenue",
    utilities: [
      "Tarmac Road",
      "REG Electricity",
      "WASAC Water",
      "UPI Digital Title",
      "Fenced / Cleared",
    ],
    commissionPct: 4,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Walled Gisenyi plot walking distance from Lake Kivu public beach — ready for boutique guesthouse, serviced apartments, or family home.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 171,
    inquiriesCount: 8,
    createdAt: "2026-12-06T09:30:00.000Z",
    updatedAt: "2026-12-07T14:00:00.000Z",
  },
  {
    id: "plot-kamonyi-bishenyi-estate-400",
    slug: "plot-kamonyi-bishenyi-estate-400",
    title: "400 m² Affordable Commuter Plot — Kamonyi (Ruyenzi / Bishenyi)",
    district: "Kamonyi",
    sectorAddress: "Runda Sector, Ruyenzi (18 min from Nyabugogo)",
    lat: -1.9642,
    lng: 29.9635,
    plotSizeSqm: 400,
    priceRwf: 12000000,
    pricePerSqmRwf: 30000,
    zoningType: "Residential Plot",
    upiMasked: "2/08/10/01/***",
    upiVerified: true,
    roadAccess: "Graded Murram Street",
    utilities: ["All-Weather Murram", "REG Electricity", "WASAC Water", "UPI Digital Title"],
    commissionPct: 5,
    listingPackage: "commission-only",
    listingStatus: "Available",
    summary:
      "Budget-friendly Kigali commuter residential plot in Ruyenzi with power, piped water nearby, and fast bus access into Nyabugogo & CBD.",
    isFeatured: false,
    isPublic: true,
    viewsCount: 248,
    inquiriesCount: 12,
    createdAt: "2026-12-06T16:00:00.000Z",
    updatedAt: "2026-12-07T16:10:00.000Z",
  },
];

export const filterPlots = (
  plots = [],
  {
    query = "",
    district = "All",
    zoningType = "All",
    maxPriceRwf = 0,
    minSizeSqm = 0,
    sortBy = "featured",
  } = {}
) => {
  const q = String(query || "").trim().toLowerCase();
  const maxP = Number(maxPriceRwf || 0);
  const minS = Number(minSizeSqm || 0);

  const filtered = (Array.isArray(plots) ? plots : []).filter((item) => {
    if (!item || item.isPublic === false) return false;
    if (district && district !== "All") {
      if (String(item.district || "").toLowerCase() !== String(district).toLowerCase()) {
        return false;
      }
    }
    if (zoningType && zoningType !== "All") {
      if (
        String(item.zoningType || "").toLowerCase() !==
        String(zoningType).toLowerCase()
      ) {
        return false;
      }
    }
    if (maxP > 0 && Number(item.priceRwf || 0) > maxP) {
      return false;
    }
    if (minS > 0 && Number(item.plotSizeSqm || 0) < minS) {
      return false;
    }
    if (q) {
      const haystack = [
        item.title,
        item.district,
        item.sectorAddress,
        item.zoningType,
        item.summary,
        item.roadAccess,
        ...(Array.isArray(item.utilities) ? item.utilities : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === "price-asc") return Number(a.priceRwf || 0) - Number(b.priceRwf || 0);
    if (sortBy === "price-desc") return Number(b.priceRwf || 0) - Number(a.priceRwf || 0);
    if (sortBy === "size-desc") return Number(b.plotSizeSqm || 0) - Number(a.plotSizeSqm || 0);
    if (sortBy === "sqm-asc") return Number(a.pricePerSqmRwf || 0) - Number(b.pricePerSqmRwf || 0);
    if (sortBy === "newest") {
      return (
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    // default "featured": spotlight/featured first, then newest
    const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    if (featDiff !== 0) return featDiff;
    return (
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  });

  return sorted;
};

export const calculatePlotCommissionEconomics = ({
  askingPriceRwf = 0,
  commissionPct = 4,
  upfrontFeeRwf = 0,
  plotSizeSqm = 0,
  fxRate = RWANDA_FX_RWF_PER_USD,
} = {}) => {
  const price = Math.max(0, Math.round(Number(askingPriceRwf || 0)));
  const pct = Math.max(0, Math.min(15, Number(commissionPct || 0)));
  const upfront = Math.max(0, Math.round(Number(upfrontFeeRwf || 0)));
  const size = Math.max(0, Number(plotSizeSqm || 0));

  const commissionEarnedRwf = Math.round((price * pct) / 100);
  const netToSellerRwf = Math.max(0, price - commissionEarnedRwf);
  const pricePerSqmRwf = size > 0 ? Math.round(price / size) : 0;
  // Rwanda NLA / Irembo land transfer administrative fee benchmark (~30,000 - 50,000 RWF statutory guidelines)
  const estimatedRdbTitleTransferFeeRwf = price > 0 ? 30000 : 0;
  const totalImyanyaRevenueRwf = commissionEarnedRwf + upfront;

  return {
    askingPriceRwf: price,
    askingPriceUsdApprox: Math.round(price / (fxRate || RWANDA_FX_RWF_PER_USD)),
    commissionPct: pct,
    upfrontFeeRwf: upfront,
    commissionEarnedRwf,
    commissionEarnedUsdApprox: Math.round(
      commissionEarnedRwf / (fxRate || RWANDA_FX_RWF_PER_USD)
    ),
    totalImyanyaRevenueRwf,
    netToSellerRwf,
    pricePerSqmRwf,
    estimatedRdbTitleTransferFeeRwf,
  };
};

export const validatePlotSubmission = (draft = {}) => {
  const errors = {};
  const title = String(draft.title || "").trim();
  const district = String(draft.district || "").trim();
  const sectorAddress = String(draft.sectorAddress || "").trim();
  const zoningType = String(draft.zoningType || "").trim();
  const summary = String(draft.summary || "").trim();
  const sellerName = String(draft.sellerName || "").trim();
  const sellerPhone = String(draft.sellerPhone || "").trim();
  const sellerEmail = String(draft.sellerEmail || "").trim();
  const plotSizeSqm = Number(draft.plotSizeSqm || 0);
  const priceRwf = Number(draft.priceRwf || 0);
  const lat = Number(draft.lat);
  const lng = Number(draft.lng);
  const commissionPct = Number(draft.commissionPct || 0);

  if (title.length < 5 || title.length > 140) {
    errors.title = "Enter a clear plot headline (5–140 characters).";
  }
  if (!district) {
    errors.district = "Select the district where the plot is located.";
  }
  if (sectorAddress.length < 3) {
    errors.sectorAddress = "Specify the sector / neighborhood / cell.";
  }
  if (!PLOT_ZONING_OPTIONS.includes(zoningType)) {
    errors.zoningType = "Choose a valid zoning / property type.";
  }
  if (!Number.isFinite(plotSizeSqm) || plotSizeSqm < 20 || plotSizeSqm > 5000000) {
    errors.plotSizeSqm = "Enter valid plot size in m² (at least 20 m²).";
  }
  if (!Number.isFinite(priceRwf) || priceRwf < 500000) {
    errors.priceRwf = "Enter a realistic asking price in RWF (min 500,000 RWF).";
  }
  if (!Number.isFinite(lat) || lat < -3.2 || lat > -0.9) {
    errors.coordinates = "Pin the plot location inside Rwanda on the map.";
  }
  if (!Number.isFinite(lng) || lng < 28.6 || lng > 31.1) {
    errors.coordinates = "Pin the plot location inside Rwanda on the map.";
  }
  if (summary.length < 15) {
    errors.summary = "Add at least 15 characters describing road access, surroundings, and title.";
  }
  if (sellerName.length < 2) {
    errors.sellerName = "Enter the owner or authorized mandate holder name.";
  }
  if (sellerPhone.replace(/\D+/g, "").length < 9) {
    errors.sellerPhone = "Enter a valid phone / WhatsApp number for Imyanya verification.";
  }
  if (sellerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sellerEmail)) {
    errors.sellerEmail = "Enter a valid email address.";
  }
  if (!Number.isFinite(commissionPct) || commissionPct < 2 || commissionPct > 10) {
    errors.commissionPct = "Commission rate must be between 2% and 10%.";
  }
  if (!draft.agreedCommission) {
    errors.agreedCommission =
      "You must agree to the Imyanya Commission Mandate before listing.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validatePlotInquiry = (draft = {}) => {
  const errors = {};
  const buyerName = String(draft.buyerName || "").trim();
  const buyerPhone = String(draft.buyerPhone || "").trim();
  const buyerEmail = String(draft.buyerEmail || "").trim();
  const inquiryType = String(draft.inquiryType || "buyer_viewing");

  if (buyerName.length < 2) {
    errors.buyerName = "Enter your full name to register for site viewing.";
  }
  if (buyerPhone.replace(/\D+/g, "").length < 9) {
    errors.buyerPhone = "Enter a valid WhatsApp or phone number.";
  }
  if (buyerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    errors.buyerEmail = "Enter a valid email address.";
  }
  if (inquiryType === "buyer_offer") {
    const offer = Number(draft.offerPriceRwf || 0);
    if (!Number.isFinite(offer) || offer < 500000) {
      errors.offerPriceRwf = "Enter a realistic counter-offer price in RWF (min 500,000 RWF).";
    }
  }
  if (!draft.agreedCommissionIntro) {
    errors.agreedCommissionIntro =
      "Confirm you are requesting an Imyanya-brokered introduction (protected commission).";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const buildPlotSubmissionRecord = (draft = {}, now = new Date()) => {
  const pkg =
    PLOT_LISTING_PACKAGES.find((p) => p.id === draft.listingPackage) ||
    PLOT_LISTING_PACKAGES[0];
  const baseSlug = slugifyPlotTitle(`${draft.district || "rw"}-${draft.title || "plot"}`);
  const suffix = Math.random().toString(36).slice(2, 6);
  const id = `${baseSlug.slice(0, 50)}-${suffix}`;
  const priceRwf = Math.round(Number(draft.priceRwf || 0));
  const plotSizeSqm = Math.round(Number(draft.plotSizeSqm || 0));
  const pricePerSqmRwf = plotSizeSqm > 0 ? Math.round(priceRwf / plotSizeSqm) : 0;

  const utilities = Array.isArray(draft.utilities)
    ? draft.utilities.map((u) => String(u).trim()).filter(Boolean).slice(0, 8)
    : [];

  return {
    publicPlot: {
      id,
      slug: id,
      title: String(draft.title || "").trim().slice(0, 140),
      district: String(draft.district || "").trim().slice(0, 80),
      sectorAddress: String(draft.sectorAddress || "").trim().slice(0, 200),
      lat: Number(Number(draft.lat).toFixed(5)),
      lng: Number(Number(draft.lng).toFixed(5)),
      plotSizeSqm,
      priceRwf,
      pricePerSqmRwf,
      zoningType: String(draft.zoningType || "Residential Plot").slice(0, 80),
      upiMasked: maskUpiNumber(draft.upiNumber),
      upiVerified: Boolean(String(draft.upiNumber || "").trim()),
      roadAccess: String(draft.roadAccess || utilities[0] || "Confirmed at Viewing").slice(0, 100),
      utilities,
      commissionPct: Number(draft.commissionPct || pkg.commissionPct || 4),
      listingPackage: pkg.id,
      listingStatus: "Available",
      summary: String(draft.summary || "").trim().slice(0, 800),
      isFeatured: pkg.id !== "commission-only",
      isPublic: true,
      viewsCount: 0,
      inquiriesCount: 0,
      isoCreatedAt: now.toISOString(),
    },
    sellerRegistration: {
      id: `inq-${id}`,
      plotId: id,
      plotTitle: String(draft.title || "").trim().slice(0, 140),
      inquiryType: "seller_listing",
      contactName: String(draft.sellerName || "").trim().slice(0, 100),
      contactPhone: String(draft.sellerPhone || "").trim().slice(0, 40),
      contactEmail: String(draft.sellerEmail || "").trim().slice(0, 160),
      preferredPackage: pkg.id,
      paymentTxId: String(draft.paymentTxId || "").trim().slice(0, 80),
      agreedCommissionPct: Number(draft.commissionPct || pkg.commissionPct || 4),
      message: `UPI: ${String(draft.upiNumber || "N/A").trim()} | ${String(draft.summary || "").trim()}`.slice(0, 600),
    },
  };
};

export const generatePlotRef = (prefix = "IMY-PLOT", now = new Date()) => {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${yy}${mm}${dd}-${rand}`;
};

export const buildPlotBuyerWhatsAppMessage = ({
  plot,
  buyerName = "",
  buyerPhone = "",
  visitOption = "Site Viewing + Commission Intro",
  notes = "",
  refCode = "",
} = {}) => {
  const economics = calculatePlotCommissionEconomics({
    askingPriceRwf: plot?.priceRwf,
    commissionPct: plot?.commissionPct || 4,
    plotSizeSqm: plot?.plotSizeSqm,
  });

  const lines = [
    "Muraho Imyanya (Ibibanza / Land Commission Desk),",
    refCode ? `Reference: ${refCode}` : null,
    `Plot: ${plot?.title || "-"}`,
    `Location: ${plot?.sectorAddress || ""}, ${plot?.district || "Rwanda"}`,
    `Size & Price: ${Number(plot?.plotSizeSqm || 0).toLocaleString("en-US")} m² · ${CURRENCY_FORMAT_RWF(plot?.priceRwf)} (${CURRENCY_FORMAT_USD(plot?.priceRwf)})`,
    `Request: ${visitOption}`,
    `Protected Commission Rate: ${economics.commissionPct}% (${CURRENCY_FORMAT_RWF(economics.commissionEarnedRwf)} upon successful closing)`,
    buyerName ? `Buyer Name: ${buyerName}` : null,
    buyerPhone ? `Buyer Phone: ${buyerPhone}` : null,
    notes ? `Notes: ${notes}` : null,
  ].filter(Boolean);

  return lines.join("\n");
};

export const mergeLandPlots = (lists = []) => {
  const byId = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item?.id) continue;
      const prev = byId.get(item.id);
      if (!prev) {
        byId.set(item.id, item);
      } else {
        byId.set(item.id, {
          ...prev,
          ...item,
          viewsCount: Math.max(Number(prev.viewsCount || 0), Number(item.viewsCount || 0)),
          inquiriesCount: Math.max(
            Number(prev.inquiriesCount || 0),
            Number(item.inquiriesCount || 0)
          ),
        });
      }
    }
  }
  return Array.from(byId.values());
};

export const evaluatePlotValueScore = (plot = {}) => {
  const benchmark = RWANDA_DISTRICT_SQM_BENCHMARKS[plot?.district] || {
    minSqmRwf: 25000,
    maxSqmRwf: 90000,
    medianSqmRwf: 50000,
    growthLabel: "+10% YoY",
  };
  const sqmPrice = Number(
    plot?.pricePerSqmRwf ||
      (Number(plot?.plotSizeSqm || 0) > 0
        ? Math.round(Number(plot?.priceRwf || 0) / Number(plot?.plotSizeSqm || 1))
        : 0)
  );
  const ratio = benchmark.medianSqmRwf > 0 ? sqmPrice / benchmark.medianSqmRwf : 1;

  let badgeLabel = "At District Median";
  let tone = "info";
  if (ratio <= 0.85) {
    badgeLabel = "Great Value vs District";
    tone = "success";
  } else if (ratio >= 1.25) {
    badgeLabel = "Prime Corner / Commercial Tier";
    tone = "warning";
  }

  return {
    sqmPriceRwf: sqmPrice,
    districtMedianSqmRwf: benchmark.medianSqmRwf,
    districtRangeLabel: `${formatCompactRwf(benchmark.minSqmRwf)} – ${formatCompactRwf(benchmark.maxSqmRwf)} / m²`,
    growthLabel: benchmark.growthLabel,
    badgeLabel,
    tone,
  };
};

export const calculateMortgageComparison = ({
  priceRwf = 45000000,
  downPaymentPct = 20,
  annualRatePct = 16.5,
  years = 10,
} = {}) => {
  const price = Math.max(0, Math.round(Number(priceRwf || 0)));
  const downPct = Math.max(5, Math.min(90, Number(downPaymentPct || 20)));
  const apr = Math.max(1, Math.min(35, Number(annualRatePct || 16.5)));
  const termYears = Math.max(1, Math.min(25, Math.round(Number(years || 10))));

  const downPaymentRwf = Math.round((price * downPct) / 100);
  const loanPrincipalRwf = Math.max(0, price - downPaymentRwf);
  const monthlyRate = apr / 100 / 12;
  const nMonths = termYears * 12;

  let monthlyPaymentRwf = 0;
  if (loanPrincipalRwf > 0 && monthlyRate > 0) {
    const factor = Math.pow(1 + monthlyRate, nMonths);
    monthlyPaymentRwf = Math.round((loanPrincipalRwf * (monthlyRate * factor)) / (factor - 1));
  } else if (loanPrincipalRwf > 0) {
    monthlyPaymentRwf = Math.round(loanPrincipalRwf / nMonths);
  }

  const totalPaidMortgageRwf = downPaymentRwf + monthlyPaymentRwf * nMonths;
  const totalInterestRwf = Math.max(0, totalPaidMortgageRwf - price);
  const nlaTransferFeeRwf = price > 0 ? 30000 : 0;

  return {
    priceRwf: price,
    downPaymentPct: downPct,
    downPaymentRwf,
    loanPrincipalRwf,
    annualRatePct: apr,
    years: termYears,
    monthlyPaymentRwf,
    totalInterestRwf,
    totalPaidMortgageRwf,
    nlaTransferFeeRwf,
    upfrontCashNeededRwf: downPaymentRwf + nlaTransferFeeRwf,
  };
};

export const validateDistrictPlotAlert = (draft = {}) => {
  const errors = {};
  if (!String(draft.district || "").trim()) {
    errors.district = "Choose a target district.";
  }
  if (String(draft.buyerName || "").trim().length < 2) {
    errors.buyerName = "Enter your name.";
  }
  if (String(draft.buyerPhone || "").replace(/\D+/g, "").length < 9) {
    errors.buyerPhone = "Enter your WhatsApp or mobile number.";
  }
  const budget = Number(draft.maxBudgetRwf || 0);
  if (!Number.isFinite(budget) || budget < 1000000) {
    errors.maxBudgetRwf = "Set a target budget in RWF (min 1,000,000 RWF).";
  }
  return { valid: Object.keys(errors).length === 0, errors };
};

export const buildComparisonCsv = (plots = []) => {
  const headers = [
    "Title",
    "District",
    "Sector Address",
    "Zoning Type",
    "Size (m2)",
    "Price (RWF)",
    "Approx USD",
    "Price per m2 (RWF)",
    "Protected Commission (%)",
    "UPI Status",
    "Road Access",
  ];
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = (Array.isArray(plots) ? plots : []).map((p) =>
    [
      p.title,
      p.district,
      p.sectorAddress,
      p.zoningType,
      p.plotSizeSqm,
      p.priceRwf,
      CURRENCY_FORMAT_USD(p.priceRwf),
      p.pricePerSqmRwf,
      p.commissionPct,
      p.upiMasked || "Verified at Viewing",
      p.roadAccess,
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
};

