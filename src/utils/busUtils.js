export const BUS_TRIPS_STORAGE_KEY = "imyanya-bus-trips-v2";
export const BUS_ALERTS_STORAGE_KEY = "imyanya-bus-alerts-v2";
export const BUS_PASSES_STORAGE_KEY = "imyanya-bus-passes-v2";
export const BUS_ORDERS_STORAGE_KEY = "imyanya-bus-orders-v2";
export const BUS_UPDATED_EVENT = "imyanya:bus-updated";

export const EVENTS_PORTAL_URL = "https://tickets.imyanya.rw/";
export const BUS_DEFAULT_WHATSAPP_DISPATCH = "250789690247";
export const BUS_SITE_FEE_RWF = 0;

export const BUS_AMENITIES_CATALOG = [
  "5G Wi-Fi",
  "USB-C Charging",
  "Air Conditioning",
  "GPS Live Track",
  "20kg Luggage Included",
  "Speed Governor",
  "Onboard WC",
  "EV Silent Coach",
  "Priority Window",
];

export const SEED_BUS_TRIPS = [
  {
    id: "bus-kgl-hye-101",
    slug: "bus-kgl-hye-101",
    routeCode: "KGL-HYE-101",
    operatorName: "Volcano Express",
    plateNumber: "RAE 418 B",
    coachModel: "Yutong ZK6122H9 Highway Coach",
    originCity: "Kigali",
    originStop: "Nyabugogo Bus Park",
    destinationCity: "Huye",
    destinationStop: "Huye Town Terminal",
    corridorSummary:
      "Southern Express Corridor via Kamonyi, Muhanga, Ruhango & Nyanza. AC coach with direct conductor/stage contact.",
    distanceKm: 132,
    durationMinutes: 165,
    departureTimeLabel: "Today · Every 30 min (Next 09:30)",
    fareRwf: 3650,
    capacityTotal: 40,
    seatsRemaining: 11,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B", "5C", "5D", "6A", "6B", "6C", "6D",
      "7A", "7B", "7C", "8A", "8B",
    ],
    statusBadge: "available",
    currentStopName: "Muhanga Junction",
    nextStopName: "Ruhango Bus Stop",
    etaMinutes: 22,
    speedKmh: 62,
    routeProgressPct: 42,
    currentLat: -2.0835,
    currentLng: 29.7574,
    waypoints: [
      { id: "wp-nyb", name: "Nyabugogo Bus Park", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-kam", name: "Kamonyi Junction", city: "Kamonyi", lat: -2.0112, lng: 29.8932, etaOffsetMin: 28, passed: true },
      { id: "wp-muh", name: "Muhanga Main Stage", city: "Muhanga", lat: -2.0762, lng: 29.7568, etaOffsetMin: 55, passed: true },
      { id: "wp-ruh", name: "Ruhango Bus Stop", city: "Ruhango", lat: -2.2335, lng: 29.7782, etaOffsetMin: 88, passed: false },
      { id: "wp-nyz", name: "Nyanza Palace Stage", city: "Nyanza", lat: -2.3531, lng: 29.7495, etaOffsetMin: 118, passed: false },
      { id: "wp-hye", name: "Huye Town Terminal", city: "Huye", lat: -2.5964, lng: 29.7394, etaOffsetMin: 165, passed: false },
    ],
    amenities: ["5G Wi-Fi", "USB-C Charging", "Air Conditioning", "GPS Live Track", "20kg Luggage Included", "Speed Governor"],
    driverName: "Jean Bosco Habimana",
    holderName: "Samuel Ndayisaba",
    holderRole: "Muhanga Stage Agent",
    safetyBadge: "RURA Certified · Speed Lock 60 km/h",
    whatsappDispatchPhone: "250789690247",
    isPublic: true,
    createdAt: "2026-12-09T06:00:00.000Z",
    updatedAt: "2026-12-10T07:15:00.000Z",
  },
  {
    id: "bus-kgl-rbv-204",
    slug: "bus-kgl-rbv-204",
    routeCode: "KGL-RBV-204",
    operatorName: "Virunga Express",
    plateNumber: "RAD 905 H",
    coachModel: "Scania Marcopolo Paradiso",
    originCity: "Kigali",
    originStop: "Nyabugogo Bus Park",
    destinationCity: "Rubavu",
    destinationStop: "Gisenyi Bus Terminal",
    corridorSummary:
      "Northern Volcanoes Scenic Corridor via Shyorongi, Base & Musanze to Lake Kivu. Contact conductor directly for the last 3 seats.",
    distanceKm: 156,
    durationMinutes: 210,
    departureTimeLabel: "Today · En Route (Next Stop Musanze 09:45)",
    fareRwf: 4800,
    capacityTotal: 40,
    seatsRemaining: 3,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B", "5C", "5D", "6A", "6B", "6C", "6D",
      "7A", "7B", "7C", "7D", "8A", "8B", "8C", "8D",
      "9A", "9B", "9C", "9D", "10A",
    ],
    statusBadge: "low",
    currentStopName: "Base Market Stage",
    nextStopName: "Musanze Central Park",
    etaMinutes: 19,
    speedKmh: 58,
    routeProgressPct: 58,
    currentLat: -1.6085,
    currentLng: 29.7492,
    waypoints: [
      { id: "wp-nyb2", name: "Nyabugogo Bus Park", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-shy", name: "Shyorongi Hill Stop", city: "Rulindo", lat: -1.8576, lng: 29.9698, etaOffsetMin: 24, passed: true },
      { id: "wp-bas", name: "Base Market Stage", city: "Rulindo", lat: -1.6782, lng: 29.8398, etaOffsetMin: 68, passed: true },
      { id: "wp-msz", name: "Musanze Central Park", city: "Musanze", lat: -1.5008, lng: 29.6339, etaOffsetMin: 120, passed: false },
      { id: "wp-rbv", name: "Gisenyi Bus Terminal", city: "Rubavu", lat: -1.6982, lng: 29.2615, etaOffsetMin: 210, passed: false },
    ],
    amenities: ["5G Wi-Fi", "USB-C Charging", "Air Conditioning", "GPS Live Track", "Onboard WC", "20kg Luggage Included"],
    driverName: "Eric Nshimiyimana",
    holderName: "Claudine Uwamahoro",
    holderRole: "Musanze Stop Ticket Holder",
    safetyBadge: "RURA Certified · Night Vision Camera",
    whatsappDispatchPhone: "250788412901",
    isPublic: true,
    createdAt: "2026-12-09T06:20:00.000Z",
    updatedAt: "2026-12-10T07:20:00.000Z",
  },
  {
    id: "bus-kgl-nym-302",
    slug: "bus-kgl-nym-302",
    routeCode: "KGL-NYM-302",
    operatorName: "Ritco Ltd",
    plateNumber: "RAF 219 C",
    coachModel: "King Long Rapid Transit",
    originCity: "Kigali",
    originStop: "Nyabugogo Bus Park",
    destinationCity: "Bugesera",
    destinationStop: "Nyamata & Bugesera Hub",
    corridorSummary:
      "Fast Bugesera Corridor serving Gahanga Cricket Stadium, Ntarama, Nyamata Market & Airport Access Road.",
    distanceKm: 42,
    durationMinutes: 65,
    departureTimeLabel: "Today · Every 20 min (Next 09:20)",
    fareRwf: 1350,
    capacityTotal: 36,
    seatsRemaining: 18,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B",
    ],
    statusBadge: "available",
    currentStopName: "Gahanga Stage",
    nextStopName: "Ntarama Bus Stop",
    etaMinutes: 11,
    speedKmh: 54,
    routeProgressPct: 35,
    currentLat: -2.0252,
    currentLng: 30.0894,
    waypoints: [
      { id: "wp-nyb3", name: "Nyabugogo Bus Park", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-kck", name: "Sonatubes Kicukiro", city: "Kigali", lat: -1.9722, lng: 30.1045, etaOffsetMin: 14, passed: true },
      { id: "wp-gah", name: "Gahanga Stage", city: "Kicukiro", lat: -2.0252, lng: 30.0894, etaOffsetMin: 28, passed: true },
      { id: "wp-ntr", name: "Ntarama Bus Stop", city: "Bugesera", lat: -2.1038, lng: 30.0972, etaOffsetMin: 42, passed: false },
      { id: "wp-nym", name: "Nyamata & Bugesera Hub", city: "Bugesera", lat: -2.1896, lng: 30.0938, etaOffsetMin: 65, passed: false },
    ],
    amenities: ["Air Conditioning", "USB-C Charging", "GPS Live Track", "Speed Governor"],
    driverName: "Patrick Mugisha",
    holderName: "Patrick Mugisha",
    holderRole: "Onboard Conductor",
    safetyBadge: "RURA Certified · Commuter Express",
    whatsappDispatchPhone: "250788310412",
    isPublic: true,
    createdAt: "2026-12-09T06:40:00.000Z",
    updatedAt: "2026-12-10T07:10:00.000Z",
  },
  {
    id: "bus-kgl-rwg-405",
    slug: "bus-kgl-rwg-405",
    routeCode: "KGL-RWG-405",
    operatorName: "Horizon Express",
    plateNumber: "RAC 772 L",
    coachModel: "Yutong Intercity 32",
    originCity: "Kigali",
    originStop: "Nyabugogo Bus Park",
    destinationCity: "Kayonza",
    destinationStop: "Kayonza Roundabout Terminal",
    corridorSummary:
      "Eastern Highway Express via Kabuga & Rwamagana. Current coach FULL — call stage dispatcher directly or post a stop ticket request.",
    distanceKm: 74,
    durationMinutes: 95,
    departureTimeLabel: "09:15 Departed (Next Coach 09:45)",
    fareRwf: 2150,
    capacityTotal: 32,
    seatsRemaining: 0,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B", "5C", "5D", "6A", "6B", "6C", "6D",
      "7A", "7B", "7C", "7D", "8A", "8B", "8C", "8D",
    ],
    statusBadge: "full",
    currentStopName: "Kabuga Bus Stop",
    nextStopName: "Rwamagana Stage",
    etaMinutes: 26,
    speedKmh: 60,
    routeProgressPct: 46,
    currentLat: -1.9776,
    currentLng: 30.2225,
    waypoints: [
      { id: "wp-nyb4", name: "Nyabugogo Bus Park", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-rem", name: "Remera Giporoso Stage", city: "Kigali", lat: -1.9592, lng: 30.1205, etaOffsetMin: 18, passed: true },
      { id: "wp-kab", name: "Kabuga Bus Stop", city: "Gasabo", lat: -1.9776, lng: 30.2225, etaOffsetMin: 36, passed: true },
      { id: "wp-rwg", name: "Rwamagana Stage", city: "Rwamagana", lat: -1.9487, lng: 30.4347, etaOffsetMin: 68, passed: false },
      { id: "wp-kyz", name: "Kayonza Roundabout Terminal", city: "Kayonza", lat: -1.8942, lng: 30.5178, etaOffsetMin: 95, passed: false },
    ],
    amenities: ["Air Conditioning", "GPS Live Track", "Speed Governor", "20kg Luggage Included"],
    driverName: "Claude Twagiramungu",
    holderName: "Jean Paul Rugamba",
    holderRole: "Kabuga Stage Coordinator",
    safetyBadge: "RURA Certified · Eastern Fleet",
    whatsappDispatchPhone: "250788520193",
    isPublic: true,
    createdAt: "2026-12-09T07:00:00.000Z",
    updatedAt: "2026-12-10T07:25:00.000Z",
  },
  {
    id: "bus-kgl-cit-508",
    slug: "bus-kgl-cit-508",
    routeCode: "KGL-CIT-508",
    operatorName: "Royal Express City Rapid",
    plateNumber: "RAD 330 M",
    coachModel: "Yutong EV City Rapid",
    originCity: "Kigali",
    originStop: "Nyabugogo Terminal",
    destinationCity: "Kigali",
    destinationStop: "Kimironko Bus Park",
    corridorSummary:
      "Electric Kigali Dedicated Bus Lane connecting Nyabugogo, Downtown UTC, KCC, Remera Giporoso & Kimironko.",
    distanceKm: 16,
    durationMinutes: 38,
    departureTimeLabel: "Today · Every 10 min Rapid EV",
    fareRwf: 500,
    capacityTotal: 32,
    seatsRemaining: 7,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B", "5C", "5D", "6A", "6B", "6C", "6D",
      "7A",
    ],
    statusBadge: "available",
    currentStopName: "KCC Roundabout",
    nextStopName: "Remera Giporoso",
    etaMinutes: 8,
    speedKmh: 38,
    routeProgressPct: 62,
    currentLat: -1.9546,
    currentLng: 30.0938,
    waypoints: [
      { id: "wp-nyb5", name: "Nyabugogo Terminal", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-utc", name: "Downtown UTC Park", city: "Kigali", lat: -1.9482, lng: 30.0596, etaOffsetMin: 9, passed: true },
      { id: "wp-kcc", name: "KCC Roundabout", city: "Kigali", lat: -1.9546, lng: 30.0938, etaOffsetMin: 18, passed: true },
      { id: "wp-gip", name: "Remera Giporoso", city: "Kigali", lat: -1.9592, lng: 30.1205, etaOffsetMin: 27, passed: false },
      { id: "wp-kim", name: "Kimironko Bus Park", city: "Kigali", lat: -1.9369, lng: 30.1286, etaOffsetMin: 38, passed: false },
    ],
    amenities: ["EV Silent Coach", "5G Wi-Fi", "USB-C Charging", "Air Conditioning", "GPS Live Track"],
    driverName: "Aline Uwimana",
    holderName: "Aline Uwimana",
    holderRole: "EV Coach Captain",
    safetyBadge: "Zero-Emission EV Fleet · Kigali Dedicated Lane",
    whatsappDispatchPhone: "250788914302",
    isPublic: true,
    createdAt: "2026-12-09T07:10:00.000Z",
    updatedAt: "2026-12-10T07:22:00.000Z",
  },
  {
    id: "bus-kgl-rus-610",
    slug: "bus-kgl-rus-610",
    routeCode: "KGL-RUS-610",
    operatorName: "Omega Express",
    plateNumber: "RAE 611 P",
    coachModel: "Mercedes-Benz Travego Executive",
    originCity: "Kigali",
    originStop: "Nyabugogo Bus Park",
    destinationCity: "Rusizi",
    destinationStop: "Kamembe Bus Terminal",
    corridorSummary:
      "Western Forest Highway via Muhanga, Nyamagabe, Kitabi & Nyungwe Canopy Gate to Rusizi / Kamembe Lake Kivu.",
    distanceKm: 224,
    durationMinutes: 305,
    departureTimeLabel: "Today · 10:00 Morning Executive",
    fareRwf: 6500,
    capacityTotal: 44,
    seatsRemaining: 14,
    occupiedSeats: [
      "1A", "1B", "1C", "1D", "2A", "2B", "2C", "2D",
      "3A", "3B", "3C", "3D", "4A", "4B", "4C", "4D",
      "5A", "5B", "5C", "5D", "6A", "6B", "6C", "6D",
      "7A", "7B", "7C", "7D", "8A", "8B",
    ],
    statusBadge: "available",
    currentStopName: "Nyamagabe Stop",
    nextStopName: "Kitabi Nyungwe Gate",
    etaMinutes: 29,
    speedKmh: 56,
    routeProgressPct: 48,
    currentLat: -2.4735,
    currentLng: 29.5668,
    waypoints: [
      { id: "wp-nyb6", name: "Nyabugogo Bus Park", city: "Kigali", lat: -1.9437, lng: 30.0442, etaOffsetMin: 0, passed: true },
      { id: "wp-muh6", name: "Muhanga Main Stage", city: "Muhanga", lat: -2.0762, lng: 29.7568, etaOffsetMin: 60, passed: true },
      { id: "wp-nyg", name: "Nyamagabe Stop", city: "Nyamagabe", lat: -2.4735, lng: 29.5668, etaOffsetMin: 140, passed: true },
      { id: "wp-ktb", name: "Kitabi Nyungwe Gate", city: "Nyamagabe", lat: -2.5364, lng: 29.4038, etaOffsetMin: 175, passed: false },
      { id: "wp-rus", name: "Kamembe Bus Terminal", city: "Rusizi", lat: -2.4828, lng: 28.9078, etaOffsetMin: 305, passed: false },
    ],
    amenities: ["5G Wi-Fi", "USB-C Charging", "Air Conditioning", "Onboard WC", "20kg Luggage Included", "GPS Live Track"],
    driverName: "Emmanuel Karekezi",
    holderName: "Emmanuel Karekezi",
    holderRole: "Long-Haul Captain & Seat Holder",
    safetyBadge: "RURA Long-Haul Certified · Dual Driver",
    whatsappDispatchPhone: "250788205614",
    isPublic: true,
    createdAt: "2026-12-09T07:30:00.000Z",
    updatedAt: "2026-12-10T07:24:00.000Z",
  },
];

export const SEED_BUS_STOP_ALERTS = [
  {
    id: "alt-musanze-virunga-1",
    tripId: "bus-kgl-rbv-204",
    routeCode: "KGL-RBV-204",
    stopName: "Musanze Central Park",
    alertType: "few_seats",
    reportedSeatsLeft: 3,
    reporterName: "Claudine Uwamahoro",
    reporterRole: "stop_agent",
    contactPhone: "250788412901",
    message:
      "Only 3 seats left (9D, 10C, 10D) on Virunga Express RAD 905 H approaching Musanze. Message or call me directly before boarding.",
    autoBuyChannel: "whatsapp",
    isPublic: true,
    createdAt: "2026-12-10T07:18:00.000Z",
    updatedAt: "2026-12-10T07:18:00.000Z",
  },
  {
    id: "alt-nyabugogo-transfer-2",
    tripId: "bus-kgl-hye-101",
    routeCode: "KGL-HYE-101",
    stopName: "Nyabugogo Bus Park",
    alertType: "ticket_for_transfer",
    reportedSeatsLeft: 1,
    reporterName: "Diane Uwera",
    reporterRole: "ticket_holder",
    contactPhone: "250788631405",
    message:
      "I have 1 confirmed Kigali -> Huye ticket (Seat 8C, 09:30 departure) I can no longer travel on. WhatsApp or call me at Bay 4 to take it directly.",
    autoBuyChannel: "whatsapp",
    isPublic: true,
    createdAt: "2026-12-10T07:15:00.000Z",
    updatedAt: "2026-12-10T07:15:00.000Z",
  },
  {
    id: "alt-ruhango-want-3",
    tripId: "bus-kgl-hye-101",
    routeCode: "KGL-HYE-101",
    stopName: "Ruhango Bus Stop",
    alertType: "want_ticket",
    reportedSeatsLeft: 2,
    reporterName: "Patrick Kalisa",
    reporterRole: "commuter",
    contactPhone: "250788749210",
    message:
      "Need 2 tickets from Ruhango Bus Stop to Huye Town Terminal right now. Reach me directly by WhatsApp or call if you hold spare seats.",
    autoBuyChannel: "call",
    isPublic: true,
    createdAt: "2026-12-10T07:13:00.000Z",
    updatedAt: "2026-12-10T07:13:00.000Z",
  },
  {
    id: "alt-kabuga-horizon-4",
    tripId: "bus-kgl-rwg-405",
    routeCode: "KGL-RWG-405",
    stopName: "Kabuga Bus Stop",
    alertType: "sold_out",
    reportedSeatsLeft: 0,
    reporterName: "Jean Paul Rugamba",
    reporterRole: "conductor",
    contactPhone: "250788520193",
    message:
      "0 seats left on RAC 772 L heading to Rwamagana & Kayonza. Call or WhatsApp me to hold a spot on the 09:45 departure.",
    autoBuyChannel: "call",
    isPublic: true,
    createdAt: "2026-12-10T07:12:00.000Z",
    updatedAt: "2026-12-10T07:12:00.000Z",
  },
  {
    id: "alt-muhanga-volcano-5",
    tripId: "bus-kgl-hye-101",
    routeCode: "KGL-HYE-101",
    stopName: "Muhanga Main Stage",
    alertType: "seats_available",
    reportedSeatsLeft: 11,
    reporterName: "Samuel Ndayisaba",
    reporterRole: "stop_agent",
    contactPhone: "250789690247",
    message:
      "11 clean seats free after Muhanga drop-offs! Boarding opens for Ruhango, Nyanza & Huye passengers.",
    autoBuyChannel: "whatsapp",
    isPublic: true,
    createdAt: "2026-12-10T07:05:00.000Z",
    updatedAt: "2026-12-10T07:05:00.000Z",
  },
  {
    id: "alt-kcc-royal-6",
    tripId: "bus-kgl-cit-508",
    routeCode: "KGL-CIT-508",
    stopName: "KCC Roundabout",
    alertType: "arriving_now",
    reportedSeatsLeft: 7,
    reporterName: "Aline Uwimana",
    reporterRole: "conductor",
    contactPhone: "250788914302",
    message:
      "Arriving at KCC shelter in 8 mins with 7 open seats to Remera Giporoso & Kimironko. Tap WhatsApp or Call to step straight in.",
    autoBuyChannel: "whatsapp",
    isPublic: true,
    createdAt: "2026-12-10T07:01:00.000Z",
    updatedAt: "2026-12-10T07:01:00.000Z",
  },
];

export const formatBusRwf = (amount) => {
  const num = Number(amount || 0);
  if (!Number.isFinite(num) || num <= 0) return "0 RWF";
  return `${Math.round(num).toLocaleString("en-US")} RWF`;
};

export const sanitizeRwandaPhoneDigits = (raw = "") => {
  const digits = String(raw || "").replace(/\D+/g, "");
  if (!digits) return BUS_DEFAULT_WHATSAPP_DISPATCH;
  if (digits.startsWith("07") && digits.length === 10) return `25${digits}`;
  if (digits.startsWith("7") && digits.length === 9) return `250${digits}`;
  return digits.slice(0, 15);
};

export const formatReadablePhone = (raw = "") => {
  const digits = sanitizeRwandaPhoneDigits(raw);
  if (digits.startsWith("250") && digits.length === 12) {
    return `+250 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  return `+${digits}`;
};

export const buildDirectCallUrl = (phone = "") => `tel:+${sanitizeRwandaPhoneDigits(phone)}`;

export const buildDirectSmsUrl = ({ phone = "", message = "" } = {}) =>
  `sms:+${sanitizeRwandaPhoneDigits(phone)}?body=${encodeURIComponent(String(message || ""))}`;

const toRad = (deg) => (deg * Math.PI) / 180;

export const haversineKm = (a, b) => {
  if (!a || !b) return 0;
  const lat1 = Number(a.lat);
  const lng1 = Number(a.lng);
  const lat2 = Number(b.lat);
  const lng2 = Number(b.lng);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return 0;

  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

export const calculateRouteDistanceKm = (waypoints = []) => {
  if (!Array.isArray(waypoints) || waypoints.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    total += haversineKm(waypoints[i - 1], waypoints[i]);
  }
  return Math.max(1, Math.round(total * 1.18 * 10) / 10);
};

export const computeBusStatusBadge = (seatsRemaining, capacityTotal = 40) => {
  const remaining = Math.max(0, Number(seatsRemaining || 0));
  if (remaining === 0) return "full";
  if (remaining <= 5 || remaining / Math.max(1, Number(capacityTotal || 40)) <= 0.15) {
    return "low";
  }
  return "available";
};

export const generateCoachSeatDeck = (capacityTotal = 40, occupiedSeats = []) => {
  const cap = Math.max(12, Math.min(64, Math.round(Number(capacityTotal || 40))));
  const rows = Math.ceil(cap / 4);
  const occupiedSet = new Set(Array.isArray(occupiedSeats) ? occupiedSeats : []);
  const deck = [];

  for (let rowIdx = 1; rowIdx <= rows; rowIdx += 1) {
    const seatsInRow = ["A", "B", "C", "D"].map((col, colIdx) => {
      const seatIndex = (rowIdx - 1) * 4 + colIdx;
      if (seatIndex >= cap) return null;
      const label = `${rowIdx}${col}`;
      return {
        label,
        row: rowIdx,
        col,
        isWindow: col === "A" || col === "D",
        isOccupied: occupiedSet.has(label),
      };
    });
    deck.push({ row: rowIdx, seats: seatsInRow });
  }
  return deck;
};

export const calculateBusSegmentFareRwf = ({
  trip,
  boardingStopName = "",
  dropoffStopName = "",
} = {}) => {
  const baseFare = Math.max(300, Math.round(Number(trip?.fareRwf || 1000)));
  const waypoints = Array.isArray(trip?.waypoints) ? trip.waypoints : [];
  if (waypoints.length < 2) return baseFare;

  const startIdx = waypoints.findIndex((w) => w.name === boardingStopName);
  const endIdx = waypoints.findIndex((w) => w.name === dropoffStopName);
  if (startIdx < 0 || endIdx <= startIdx) return baseFare;

  const ratio = (endIdx - startIdx) / (waypoints.length - 1);
  const rawSegment = Math.round((baseFare * Math.max(0.35, ratio)) / 50) * 50;
  return Math.max(300, rawSegment);
};

export const calculateBusOrderTotals = ({
  trip,
  boardingStopName = "",
  dropoffStopName = "",
  seatCount = 1,
} = {}) => {
  const unitFareRwf = calculateBusSegmentFareRwf({ trip, boardingStopName, dropoffStopName });
  const count = Math.max(1, Math.min(10, Math.round(Number(seatCount || 1))));
  const fareTotalRwf = unitFareRwf * count;
  const serviceFeeRwf = 0;
  const grandTotalRwf = fareTotalRwf;

  return {
    unitFareRwf,
    passengerCount: count,
    fareTotalRwf,
    serviceFeeRwf,
    grandTotalRwf,
  };
};

export const filterBusTrips = (
  trips = [],
  { query = "", originOrStop = "All", availability = "All", sortBy = "soonest" } = {}
) => {
  const q = String(query || "").trim().toLowerCase();
  const stopFilter = String(originOrStop || "All").trim().toLowerCase();

  const filtered = (Array.isArray(trips) ? trips : []).filter((trip) => {
    if (!trip || trip.isPublic === false) return false;
    if (availability === "open" && Number(trip.seatsRemaining || 0) <= 0) return false;
    if (availability === "low" && trip.statusBadge !== "low") return false;
    if (availability === "full" && Number(trip.seatsRemaining || 0) > 0) return false;

    if (stopFilter && stopFilter !== "all") {
      const stopMatch =
        String(trip.originCity || "").toLowerCase() === stopFilter ||
        String(trip.destinationCity || "").toLowerCase() === stopFilter ||
        (Array.isArray(trip.waypoints) &&
          trip.waypoints.some(
            (w) =>
              String(w.city || "").toLowerCase() === stopFilter ||
              String(w.name || "").toLowerCase().includes(stopFilter)
          ));
      if (!stopMatch) return false;
    }

    if (q) {
      const waypointNames = Array.isArray(trip.waypoints)
        ? trip.waypoints.map((w) => `${w.name} ${w.city}`).join(" ")
        : "";
      const hay = [
        trip.routeCode,
        trip.operatorName,
        trip.plateNumber,
        trip.coachModel,
        trip.holderName,
        trip.originCity,
        trip.originStop,
        trip.destinationCity,
        trip.destinationStop,
        trip.currentStopName,
        trip.nextStopName,
        waypointNames,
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
    if (sortBy === "seats-desc") {
      return Number(b.seatsRemaining || 0) - Number(a.seatsRemaining || 0);
    }
    if (sortBy === "price-asc") {
      return Number(a.fareRwf || 0) - Number(b.fareRwf || 0);
    }
    return Number(a.etaMinutes || 999) - Number(b.etaMinutes || 999);
  });
  return sorted;
};

export const applyBusStopAlertToTrip = (trip, alert) => {
  if (!trip || !alert) return trip;
  if (alert.alertType === "want_ticket" || alert.alertType === "ticket_for_transfer") {
    return trip;
  }
  const cap = Math.max(10, Number(trip.capacityTotal || 40));
  const nextRemaining = Math.max(
    0,
    Math.min(
      cap,
      alert.alertType === "sold_out"
        ? 0
        : Number(alert.reportedSeatsLeft ?? trip.seatsRemaining)
    )
  );
  const neededOccupied = cap - nextRemaining;
  const deck = generateCoachSeatDeck(cap, []);
  const allSeatLabels = deck.flatMap((row) => row.seats.filter(Boolean).map((s) => s.label));
  const currentOccupied = new Set(Array.isArray(trip.occupiedSeats) ? trip.occupiedSeats : []);

  let nextOccupied;
  if (neededOccupied >= currentOccupied.size) {
    nextOccupied = [...currentOccupied];
    for (const lbl of allSeatLabels) {
      if (nextOccupied.length >= neededOccupied) break;
      if (!currentOccupied.has(lbl)) nextOccupied.push(lbl);
    }
  } else {
    nextOccupied = allSeatLabels.slice(0, neededOccupied);
  }

  return {
    ...trip,
    seatsRemaining: nextRemaining,
    occupiedSeats: nextOccupied,
    statusBadge: computeBusStatusBadge(nextRemaining, cap),
    currentStopName: alert.stopName || trip.currentStopName,
    updatedAt: new Date().toISOString(),
  };
};

export const generateBusBookingCode = (now = new Date()) => {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `IMY-BUS-${yy}${mm}${dd}-${rand}${suffix}`;
};

export const extractPassengerInitials = (fullName = "") => {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "TRAVELER";
  return parts
    .slice(0, 2)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join("");
};

export const validateBusBooking = ({
  trip,
  seatLabels = [],
  boardingStop = "",
  dropoffStop = "",
  passengerName = "",
  passengerPhone = "",
} = {}) => {
  const errors = {};
  if (!trip?.id) errors.trip = "Select a bus route first.";
  if (!Array.isArray(seatLabels) || seatLabels.length === 0) {
    errors.seats = "Select at least 1 seat from the bus deck.";
  } else if (seatLabels.length > Number(trip?.seatsRemaining || 0)) {
    errors.seats = `Only ${trip?.seatsRemaining || 0} seat(s) left on this coach.`;
  }
  if (!String(boardingStop || "").trim()) errors.boardingStop = "Pick your boarding bus stop.";
  if (!String(dropoffStop || "").trim() || dropoffStop === boardingStop) {
    errors.dropoffStop = "Pick a drop-off stop further along the route.";
  }
  if (String(passengerName || "").trim().length < 2) {
    errors.passengerName = "Enter your full name so the ticket holder knows who is boarding.";
  }
  if (String(passengerPhone || "").replace(/\D+/g, "").length < 9) {
    errors.passengerPhone = "Enter a valid Rwanda WhatsApp / phone number for direct contact.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const buildBusBookingRecords = ({
  trip,
  seatLabels = [],
  boardingStop = "",
  dropoffStop = "",
  passengerName = "",
  passengerPhone = "",
  passengerEmail = "",
  paymentChannel = "whatsapp_direct",
  now = new Date(),
} = {}) => {
  const cleanSeats = Array.from(new Set(seatLabels)).slice(0, 10);
  const totals = calculateBusOrderTotals({
    trip,
    boardingStopName: boardingStop || trip.originStop,
    dropoffStopName: dropoffStop || trip.destinationStop,
    seatCount: cleanSeats.length || 1,
  });

  const allowedChannels = ["whatsapp_direct", "call_direct", "sms_direct", "peer_handoff"];
  const normalizedChannel = allowedChannels.includes(paymentChannel)
    ? paymentChannel
    : "whatsapp_direct";

  const bookingCode = generateBusBookingCode(now);
  const passId = bookingCode.toLowerCase();
  const orderId = `bord-${passId}`;
  const isoNow = now.toISOString();

  const passRecord = {
    id: passId,
    bookingCode,
    tripId: String(trip.id),
    routeCode: String(trip.routeCode || "").slice(0, 32),
    operatorName: String(trip.operatorName || "").slice(0, 100),
    plateNumber: String(trip.plateNumber || "").slice(0, 32),
    boardingStop: String(boardingStop || trip.originStop).slice(0, 100),
    dropoffStop: String(dropoffStop || trip.destinationStop).slice(0, 100),
    departureTimeLabel: String(trip.departureTimeLabel || "").slice(0, 80),
    seatLabels: cleanSeats,
    totalPaidRwf: totals.grandTotalRwf,
    holderInitials: extractPassengerInitials(passengerName),
    paymentChannel: normalizedChannel,
    checkedIn: false,
    checkedInAtIso: "",
    isPublic: true,
    createdAtIso: isoNow,
  };

  const orderRecord = {
    id: orderId,
    bookingCode,
    tripId: String(trip.id),
    routeCode: String(trip.routeCode || "").slice(0, 32),
    boardingStop: String(boardingStop || trip.originStop).slice(0, 100),
    dropoffStop: String(dropoffStop || trip.destinationStop).slice(0, 100),
    seatLabels: cleanSeats,
    passengerCount: totals.passengerCount,
    fareTotalRwf: totals.fareTotalRwf,
    serviceFeeRwf: 0,
    grandTotalRwf: totals.grandTotalRwf,
    paymentChannel: normalizedChannel,
    paymentTxId: "DIRECT-P2P",
    passengerName: String(passengerName || "").trim().slice(0, 100),
    passengerPhone: String(passengerPhone || "").trim().slice(0, 40),
    passengerEmail: String(passengerEmail || "").trim().slice(0, 160),
    status: "direct_handoff_pending",
    createdAtIso: isoNow,
  };

  return { totals, bookingCode, passRecord, orderRecord };
};

export const buildBusWhatsAppCheckoutUrl = ({
  trip,
  pass,
  boardingStop,
  dropoffStop,
  seatLabels = [],
  totalPaidRwf = 0,
  passengerName = "",
  passengerPhone = "",
  targetPhone = "",
} = {}) => {
  const phone = sanitizeRwandaPhoneDigits(
    targetPhone || trip?.whatsappDispatchPhone || BUS_DEFAULT_WHATSAPP_DISPATCH
  );
  const seatsStr = (seatLabels.length ? seatLabels : pass?.seatLabels || []).join(", ");
  const lines = [
    "Hello! I found this bus route on Imyanya and would like to coordinate directly for ticket(s):",
    `Request Ref: ${pass?.bookingCode || "DIRECT-INQUIRY"}`,
    `Bus & Route: ${trip?.routeCode || "-"} · ${trip?.operatorName || "-"} (${trip?.plateNumber || "-"})`,
    `Ticket Holder: ${trip?.holderName || trip?.driverName || "Stage Dispatch"}`,
    `Segment: ${boardingStop || pass?.boardingStop || trip?.originStop || "-"} -> ${dropoffStop || pass?.dropoffStop || trip?.destinationStop || "-"}`,
    `Requested Seat(s): ${seatsStr || "Next open seat"}`,
    `Reference Corridor Fare: ${formatBusRwf(totalPaidRwf || pass?.totalPaidRwf || trip?.fareRwf)} (Agreed directly offline — no website payment)`,
    `Traveler Contact: ${passengerName || pass?.holderInitials || "Passenger"} (${passengerPhone || "Rwanda"})`,
    "Please confirm availability and where we should meet / settle directly.",
  ];
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
};

export const buildStopAlertDirectWhatsAppUrl = ({ alert, trip } = {}) => {
  const phone = sanitizeRwandaPhoneDigits(
    alert?.contactPhone || trip?.whatsappDispatchPhone || BUS_DEFAULT_WHATSAPP_DISPATCH
  );
  const isSeeking = alert?.alertType === "want_ticket";
  const lines = isSeeking
    ? [
        `Hello ${alert?.reporterName || ""}, I saw your bus ticket request on Imyanya:`,
        `Stop: ${alert?.stopName || "-"} (${alert?.routeCode || trip?.routeCode || "-"})`,
        `Seats Needed: ${alert?.reportedSeatsLeft || 1}`,
        "I have seat/ticket availability — let's coordinate directly (no website payment).",
      ]
    : [
        `Hello ${alert?.reporterName || ""}, I saw your bus ticket / seat notice on Imyanya:`,
        `Stop: ${alert?.stopName || "-"} (${alert?.routeCode || trip?.routeCode || "-"})`,
        `Seats / Ticket Status: ${alert?.reportedSeatsLeft ?? "-"} available`,
        "Please let me know if it's still open so we can arrange handoff directly.",
      ];
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
};

export const buildBusPassWhatsAppShareMessage = ({ trip, pass } = {}) => {
  const lines = [
    "Imyanya Bus Boarding Handoff Card (Direct Between Traveler & Holder)",
    `Pass Code: ${pass?.bookingCode || "-"}`,
    `Operator & Plate: ${pass?.operatorName || trip?.operatorName || "-"} (${pass?.plateNumber || trip?.plateNumber || "-"})`,
    `Route: ${pass?.routeCode || trip?.routeCode || "-"} · ${pass?.boardingStop || "-"} -> ${pass?.dropoffStop || "-"}`,
    `Seat(s): ${Array.isArray(pass?.seatLabels) ? pass.seatLabels.join(", ") : "-"}`,
    `Traveler: ${pass?.holderInitials || "Guest"} · Corridor Ref Fare: ${formatBusRwf(pass?.totalPaidRwf)}`,
    "Coordinate directly with holder via https://imyanya.rw/tickets",
  ];
  return lines.join("\n");
};

export const validateCustomDrawnRoute = (draft = {}) => {
  const errors = {};
  if (String(draft.operatorName || "").trim().length < 2) {
    errors.operatorName = "Enter the bus company or SACCO name.";
  }
  if (String(draft.plateNumber || "").trim().length < 4) {
    errors.plateNumber = "Enter bus plate number (e.g. RAE 512 K).";
  }
  if (String(draft.coachModel || "").trim().length < 3) {
    errors.coachModel = "Enter coach model (e.g. Yutong ZK6122).";
  }
  if (!Array.isArray(draft.waypoints) || draft.waypoints.length < 2) {
    errors.waypoints = "Click at least 2 bus stops directly on the map to draw the route.";
  }
  const fare = Number(draft.fareRwf || 0);
  if (!Number.isFinite(fare) || fare < 200 || fare > 500000) {
    errors.fareRwf = "Enter a valid reference fare (minimum 200 RWF).";
  }
  const cap = Number(draft.capacityTotal || 0);
  if (!Number.isFinite(cap) || cap < 10 || cap > 70) {
    errors.capacityTotal = "Coach capacity must be between 10 and 70 seats.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const buildCustomDrawnTripRecord = (draft = {}, now = new Date()) => {
  const waypoints = Array.isArray(draft.waypoints) ? draft.waypoints : [];
  const first = waypoints[0] || { name: "Start Stage", city: "Kigali", lat: -1.9437, lng: 30.0442 };
  const last = waypoints[waypoints.length - 1] || first;
  const distKm = calculateRouteDistanceKm(waypoints);
  const estMins = Math.max(15, Math.round((distKm / 48) * 60));
  const cap = Math.max(10, Math.min(70, Math.round(Number(draft.capacityTotal || 36))));
  const remaining = Math.max(0, Math.min(cap, Math.round(Number(draft.seatsRemaining ?? cap))));
  const deck = generateCoachSeatDeck(cap, []);
  const occupiedCount = cap - remaining;
  const occupiedSeats = deck
    .flatMap((row) => row.seats.filter(Boolean).map((s) => s.label))
    .slice(0, occupiedCount);

  const cleanSlugBase = `${draft.operatorName || "bus"}-${first.city || "rw"}-${last.city || "rw"}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 44);
  const suffix = Math.random().toString(36).slice(2, 6);
  const id = `bus-${cleanSlugBase}-${suffix}`;
  const routeCode = String(
    draft.routeCode ||
      `${(first.city || "RW").slice(0, 3).toUpperCase()}-${(last.city || "RW").slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`
  )
    .trim()
    .toUpperCase()
    .slice(0, 32);

  const normalizedWaypoints = waypoints.map((wp, idx) => ({
    id: wp.id || `wp-custom-${idx + 1}`,
    name: String(wp.name || `Bus Stop ${idx + 1}`).slice(0, 80),
    city: String(wp.city || (idx === 0 ? first.city : last.city) || "Rwanda").slice(0, 40),
    lat: Number(wp.lat),
    lng: Number(wp.lng),
    etaOffsetMin: Math.round((idx / Math.max(1, waypoints.length - 1)) * estMins),
    passed: idx === 0,
  }));

  const iso = now.toISOString();

  return {
    id,
    slug: id,
    routeCode,
    operatorName: String(draft.operatorName || "").trim().slice(0, 100),
    plateNumber: String(draft.plateNumber || "").trim().toUpperCase().slice(0, 32),
    coachModel: String(draft.coachModel || "").trim().slice(0, 100),
    originCity: String(first.city || "Kigali").trim().slice(0, 60),
    originStop: String(first.name || "Origin Stage").trim().slice(0, 100),
    destinationCity: String(last.city || "Rwanda").trim().slice(0, 60),
    destinationStop: String(last.name || "Destination Stage").trim().slice(0, 100),
    corridorSummary:
      String(draft.corridorSummary || "").trim().slice(0, 400) ||
      `Map-drawn bus corridor via ${normalizedWaypoints.map((w) => w.name).join(" -> ")}. Direct holder contact.`,
    distanceKm: distKm,
    durationMinutes: estMins,
    departureTimeLabel: String(draft.departureTimeLabel || "Departing Soon · Live Route").slice(0, 80),
    fareRwf: Math.round(Number(draft.fareRwf || 1500)),
    capacityTotal: cap,
    seatsRemaining: remaining,
    occupiedSeats,
    statusBadge: computeBusStatusBadge(remaining, cap),
    currentStopName: normalizedWaypoints[0].name,
    nextStopName: normalizedWaypoints[1]?.name || normalizedWaypoints[0].name,
    etaMinutes: Math.max(5, Math.round(estMins / Math.max(1, normalizedWaypoints.length - 1))),
    speedKmh: 52,
    routeProgressPct: 8,
    currentLat: normalizedWaypoints[0].lat,
    currentLng: normalizedWaypoints[0].lng,
    waypoints: normalizedWaypoints,
    amenities: Array.isArray(draft.amenities) && draft.amenities.length
      ? draft.amenities.slice(0, 12)
      : ["GPS Live Track", "Speed Governor"],
    driverName: String(draft.driverName || "Assigned Captain").trim().slice(0, 80),
    holderName: String(draft.holderName || draft.driverName || "Ticket Holder").trim().slice(0, 80),
    holderRole: String(draft.holderRole || "Route Ticket Holder").trim().slice(0, 60),
    safetyBadge: String(draft.safetyBadge || "RURA GPS Registered Route").slice(0, 80),
    whatsappDispatchPhone: sanitizeRwandaPhoneDigits(
      draft.whatsappDispatchPhone || BUS_DEFAULT_WHATSAPP_DISPATCH
    ),
    isPublic: true,
    createdAtIso: iso,
  };
};

export const redeemBusPass = (pass, now = new Date()) => {
  if (!pass || !pass.bookingCode) {
    return { valid: false, reason: "Bus pass code not found in Imyanya Bus registry.", updatedPass: null };
  }
  if (pass.checkedIn) {
    return {
      valid: false,
      alreadyUsed: true,
      reason: `Bus Pass ${pass.bookingCode} already checked in at ${pass.checkedInAtIso || "door"}.`,
      updatedPass: pass,
    };
  }
  const iso = now.toISOString();
  return {
    valid: true,
    alreadyUsed: false,
    reason: `Cleared to board ${pass.operatorName} (${pass.plateNumber}) — Seat(s) ${(pass.seatLabels || []).join(", ")}.`,
    updatedPass: {
      ...pass,
      checkedIn: true,
      checkedInAtIso: iso,
    },
  };
};

export const mergeBusTrips = (lists = []) => {
  const byId = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const trip of list) {
      if (!trip?.id) continue;
      const prev = byId.get(trip.id);
      if (!prev) {
        byId.set(trip.id, trip);
      } else {
        const prevUpdated = new Date(prev.updatedAt || 0).getTime();
        const nextUpdated = new Date(trip.updatedAt || 0).getTime();
        byId.set(trip.id, nextUpdated >= prevUpdated ? { ...prev, ...trip } : { ...trip, ...prev });
      }
    }
  }
  return Array.from(byId.values());
};
