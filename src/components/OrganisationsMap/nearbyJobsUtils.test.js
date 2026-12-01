import test from "node:test";
import assert from "node:assert/strict";
import {
  extractNearbyOpportunities,
  formatDistanceKm,
  haversineDistanceKm,
  requestBrowserLocation,
} from "./nearbyJobsUtils.js";

test("haversineDistanceKm computes realistic Rwanda distances and rejects missing coords", () => {
  // Kigali (-1.9441, 30.0619) to Huye (-2.5967, 29.7394) is ~80.9 km
  const kigaliToHuye = haversineDistanceKm(-1.9441, 30.0619, -2.5967, 29.7394);
  assert.ok(kigaliToHuye > 75 && kigaliToHuye < 88);

  assert.equal(haversineDistanceKm(-1.9441, 30.0619, -1.9441, 30.0619), 0);
  assert.equal(haversineDistanceKm(null, 30.0619, -1.9441, 30.0619), null);
  assert.equal(haversineDistanceKm("", 30.0619, -1.9441, 30.0619), null);
});

test("formatDistanceKm formats sub-km meters and km cleanly", () => {
  assert.equal(formatDistanceKm(0.03), "Within 100 m");
  assert.equal(formatDistanceKm(0.46), "450 m away");
  assert.equal(formatDistanceKm(3.46), "3.5 km away");
  assert.equal(formatDistanceKm(42.7), "43 km away");
});

test("requestBrowserLocation resolves coordinates on success and maps permission/timeout/unsupported errors", async () => {
  const unsupported = await requestBrowserLocation({ geolocation: null });
  assert.equal(unsupported.ok, false);
  assert.equal(unsupported.code, "NOT_SUPPORTED");

  const denied = await requestBrowserLocation({
    geolocation: {
      getCurrentPosition: (_ok, err) => err({ code: 1 }),
    },
  });
  assert.equal(denied.ok, false);
  assert.equal(denied.code, "PERMISSION_DENIED");
  assert.match(denied.message, /denied/i);

  const timedOut = await requestBrowserLocation({
    geolocation: {
      getCurrentPosition: (_ok, err) => err({ code: 3 }),
    },
  });
  assert.equal(timedOut.ok, false);
  assert.equal(timedOut.code, "TIMEOUT");

  const success = await requestBrowserLocation({
    geolocation: {
      getCurrentPosition: (ok) =>
        ok({ coords: { latitude: -1.9536, longitude: 30.0928, accuracy: 24.4 } }),
    },
  });
  assert.equal(success.ok, true);
  assert.equal(success.lat, -1.9536);
  assert.equal(success.lng, 30.0928);
  assert.equal(success.accuracy, 24);
});

test("extractNearbyOpportunities sorts jobs by distance, filters by radius, and supplements uncovered hiring orgs", () => {
  const userLocation = { lat: -1.9441, lng: 30.0619 }; // Kigali center

  const jobSpots = [
    {
      key: "spot-far",
      lat: -2.5967, // Huye (~81 km)
      lng: 29.7394,
      address: "Butare Town",
      cityName: "Huye",
      district: "Huye",
      exact: true,
      jobs: [
        {
          slug: "agronomist-huye",
          jobName: "Field Agronomist",
          companyName: "South Agri",
          companySlug: "south-agri",
          categories: ["ngo"],
        },
      ],
    },
    {
      key: "spot-near",
      lat: -1.9501, // ~1 km away in Kigali
      lng: 30.0689,
      address: "KN 4 Ave, Nyarugenge",
      cityName: "Kigali",
      district: "Nyarugenge",
      exact: true,
      jobs: [
        {
          slug: "software-dev-kigali",
          jobName: "Software Developer",
          companyName: "Kigali Labs",
          companySlug: "kigali-labs",
          categories: ["technology"],
        },
        {
          slug: "product-designer-kigali",
          jobName: "Product Designer",
          companyName: "Kigali Labs",
          companySlug: "kigali-labs",
          categories: ["technology"],
        },
      ],
    },
  ];

  const orgs = [
    {
      key: "live-kigali-labs",
      slug: "kigali-labs",
      companyName: "Kigali Labs",
      jobPostNumber: 2,
      lat: -1.9501,
      lng: 30.0689,
      cityName: "Kigali",
    },
    {
      key: "live-med-clinic",
      slug: "kigali-clinic",
      companyName: "Kigali Care Clinic",
      jobPostNumber: 3,
      lat: -1.96, // ~2 km away
      lng: 30.08,
      cityName: "Kigali",
      address: "Remera, Kigali",
    },
  ];

  const res25 = extractNearbyOpportunities({
    userLocation,
    jobSpots,
    orgs,
    radiusKm: 25,
  });

  assert.equal(res25.totalAvailable, 4);
  assert.equal(res25.withinRadius.length, 3);
  assert.equal(res25.withinRadius[0].companyName, "Kigali Labs");
  assert.equal(res25.withinRadius[2].slug, "kigali-clinic");
  assert.equal(res25.nearestAll[3].slug, "agronomist-huye");

  const resAll = extractNearbyOpportunities({
    userLocation,
    jobSpots,
    orgs,
    radiusKm: null,
  });
  assert.equal(resAll.withinRadius.length, 4);

  const resStrict1Km = extractNearbyOpportunities({
    userLocation,
    jobSpots,
    orgs,
    radiusKm: 0.5,
  });
  assert.equal(resStrict1Km.withinRadius.length, 0);
  assert.equal(resStrict1Km.nearestAll.length, 4);
});
