const EARTH_RADIUS_KM = 6371;

export const DEFAULT_NEARBY_RADIUS_KM = 25;
export const NEARBY_RADIUS_OPTIONS_KM = [5, 10, 25, 50, null];

export const toFiniteCoord = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

export const haversineDistanceKm = (lat1, lng1, lat2, lng2) => {
  const aLat = toFiniteCoord(lat1);
  const aLng = toFiniteCoord(lng1);
  const bLat = toFiniteCoord(lat2);
  const bLng = toFiniteCoord(lng2);
  if (aLat === null || aLng === null || bLat === null || bLng === null) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const sinHalfLat = Math.sin(dLat / 2);
  const sinHalfLng = Math.sin(dLng / 2);

  const a =
    sinHalfLat * sinHalfLat +
    Math.cos(toRad(aLat)) *
      Math.cos(toRad(bLat)) *
      sinHalfLng *
      sinHalfLng;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
};

export const formatDistanceKm = (distanceKm) => {
  if (typeof distanceKm !== "number" || !Number.isFinite(distanceKm) || distanceKm < 0) {
    return "";
  }
  if (distanceKm < 0.1) return "Within 100 m";
  if (distanceKm < 1) {
    const meters = Math.round((distanceKm * 1000) / 50) * 50;
    return `${Math.max(100, meters)} m away`;
  }
  if (distanceKm < 10) return `${distanceKm.toFixed(1)} km away`;
  return `${Math.round(distanceKm).toLocaleString()} km away`;
};

export const requestBrowserLocation = ({
  geolocation = typeof navigator !== "undefined" ? navigator.geolocation : null,
  timeoutMs = 10000,
  enableHighAccuracy = true,
  maximumAge = 60000,
} = {}) =>
  new Promise((resolve) => {
    if (!geolocation || typeof geolocation.getCurrentPosition !== "function") {
      resolve({
        ok: false,
        code: "NOT_SUPPORTED",
        message: "Location services are not supported in this browser.",
      });
      return;
    }

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    try {
      geolocation.getCurrentPosition(
        (position) => {
          const lat = toFiniteCoord(position?.coords?.latitude);
          const lng = toFiniteCoord(position?.coords?.longitude);
          const accuracy = toFiniteCoord(position?.coords?.accuracy);

          if (lat === null || lng === null) {
            finish({
              ok: false,
              code: "POSITION_UNAVAILABLE",
              message: "Unable to read valid coordinates from your browser.",
            });
            return;
          }

          finish({
            ok: true,
            lat,
            lng,
            accuracy: accuracy !== null && accuracy >= 0 ? Math.round(accuracy) : null,
            ts: Date.now(),
          });
        },
        (error) => {
          const code = Number(error?.code);
          if (code === 1) {
            finish({
              ok: false,
              code: "PERMISSION_DENIED",
              message:
                "Location permission was denied. Allow location access in your browser to find jobs near you.",
            });
            return;
          }
          if (code === 3) {
            finish({
              ok: false,
              code: "TIMEOUT",
              message: "Location request timed out. Please try again.",
            });
            return;
          }
          finish({
            ok: false,
            code: "POSITION_UNAVAILABLE",
            message: "Unable to determine your current location right now.",
          });
        },
        {
          enableHighAccuracy,
          timeout: timeoutMs,
          maximumAge,
        }
      );
    } catch (err) {
      finish({
        ok: false,
        code: "POSITION_UNAVAILABLE",
        message: "Unable to access browser location services.",
      });
    }
  });

const cleanPlaceLabel = (value) => {
  const s = String(value || "").trim();
  return /^\d+$/.test(s) ? "" : s;
};

export const extractNearbyOpportunities = ({
  userLocation,
  jobSpots = [],
  orgs = [],
  radiusKm = DEFAULT_NEARBY_RADIUS_KM,
  maxItems = 24,
} = {}) => {
  const userLat = toFiniteCoord(userLocation?.lat);
  const userLng = toFiniteCoord(userLocation?.lng);
  if (userLat === null || userLng === null) {
    return {
      withinRadius: [],
      nearestAll: [],
      totalAvailable: 0,
      effectiveRadiusKm: radiusKm,
    };
  }

  const opportunities = [];
  const coveredCompanySlugs = new Set();

  for (const spot of Array.isArray(jobSpots) ? jobSpots : []) {
    const distanceKm = haversineDistanceKm(userLat, userLng, spot?.lat, spot?.lng);
    if (distanceKm === null) continue;

    for (const job of Array.isArray(spot?.jobs) ? spot.jobs : []) {
      if (!job?.slug) continue;
      if (job.companySlug) coveredCompanySlugs.add(job.companySlug);
      opportunities.push({
        id: `job:${job.slug}`,
        kind: "job",
        slug: job.slug,
        title: job.jobName || "Job opportunity",
        companyName: job.companyName || "Employer",
        companySlug: job.companySlug || null,
        categories: Array.isArray(job.categories) ? job.categories : [],
        pinKey: spot.key || null,
        lat: Number(spot.lat),
        lng: Number(spot.lng),
        address: spot.address || "",
        cityName: cleanPlaceLabel(spot.cityName),
        district: cleanPlaceLabel(spot.district),
        exact: Boolean(spot.exact),
        distanceKm,
        distanceLabel: formatDistanceKm(distanceKm),
        linkTo: `/viec-lam/${job.slug}`,
      });
    }
  }

  for (const org of Array.isArray(orgs) ? orgs : []) {
    if (!org?.slug || !(Number(org?.jobPostNumber) > 0)) continue;
    if (coveredCompanySlugs.has(org.slug)) continue;

    const distanceKm = haversineDistanceKm(userLat, userLng, org?.lat, org?.lng);
    if (distanceKm === null) continue;

    const roleCount = Number(org.jobPostNumber);
    opportunities.push({
      id: `org:${org.slug}`,
      kind: "employer",
      slug: org.slug,
      title: `${roleCount} open role${roleCount === 1 ? "" : "s"} at ${org.companyName || "Employer"}`,
      companyName: org.companyName || "Employer",
      companySlug: org.slug,
      categories: Array.isArray(org.categories) ? org.categories : [],
      pinKey: org.key || null,
      lat: Number(org.lat),
      lng: Number(org.lng),
      address: org.address || "",
      cityName: cleanPlaceLabel(org.cityName),
      district: cleanPlaceLabel(org.district),
      exact: true,
      distanceKm,
      distanceLabel: formatDistanceKm(distanceKm),
      linkTo: `/companies/${org.slug}`,
    });
  }

  opportunities.sort((a, b) => {
    if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
    return String(a.title).localeCompare(String(b.title));
  });

  const safeMax = Math.max(1, Number(maxItems) || 24);
  const numericRadius =
    typeof radiusKm === "number" && Number.isFinite(radiusKm) && radiusKm > 0
      ? radiusKm
      : null;

  const withinRadius = numericRadius === null
    ? opportunities.slice(0, safeMax)
    : opportunities.filter((item) => item.distanceKm <= numericRadius).slice(0, safeMax);

  return {
    withinRadius,
    nearestAll: opportunities.slice(0, safeMax),
    totalAvailable: opportunities.length,
    effectiveRadiusKm: numericRadius,
  };
};
