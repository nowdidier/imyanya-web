import test from "node:test";
import assert from "node:assert/strict";
import {
  countPinnedJobs,
  filterVisibleJobSpotsForMap,
  filterVisibleOrgsForMap,
  resolveEffectiveMapShow,
} from "./mapScopeUtils";

test("resolveEffectiveMapShow forces jobs-only when hideOrganisations is true", () => {
  assert.equal(
    resolveEffectiveMapShow({ show: "all", hideOrganisations: true }),
    "jobs"
  );
  assert.equal(
    resolveEffectiveMapShow({ show: "orgs", hideOrganisations: true }),
    "jobs"
  );
  assert.equal(
    resolveEffectiveMapShow({ show: "talent", hideOrganisations: true, includeTalent: true }),
    "jobs"
  );
  assert.equal(
    resolveEffectiveMapShow({ show: "orgs", hideOrganisations: false }),
    "orgs"
  );
  assert.equal(
    resolveEffectiveMapShow({ show: "talent", hideOrganisations: false, includeTalent: false }),
    "all"
  );
});

test("filterVisibleOrgsForMap always returns empty array when hideOrganisations is true", () => {
  const sampleOrgs = [{ key: "org-1", companyName: "Bank of Kigali" }];
  assert.deepEqual(
    filterVisibleOrgsForMap({ orgs: sampleOrgs, show: "all", hideOrganisations: true }),
    []
  );
  assert.deepEqual(
    filterVisibleOrgsForMap({ orgs: sampleOrgs, show: "orgs", hideOrganisations: true }),
    []
  );
  assert.equal(
    filterVisibleOrgsForMap({ orgs: sampleOrgs, show: "orgs", hideOrganisations: false }).length,
    1
  );
});

test("filterVisibleJobSpotsForMap filters Rwanda-only spots vs all open-source spots", () => {
  const spots = [
    {
      key: "kigali",
      lat: -1.9441,
      lng: 30.0619,
      country: "Rwanda",
      isCapitalPin: false,
      jobs: [{ slug: "rw-1", jobName: "Nurse", isAggregated: false }],
    },
    {
      key: "london",
      lat: 51.5072,
      lng: -0.1276,
      country: "United Kingdom",
      isCapitalPin: true,
      jobs: [{ slug: "uk-1", jobName: "Chevening Scholarship", country: "United Kingdom", isCapitalPin: true, isAggregated: true }],
    },
  ];

  const rwandaOnly = filterVisibleJobSpotsForMap({
    jobSpots: spots,
    show: "jobs",
    jobSpotFilter: "rwanda",
  });
  assert.equal(rwandaOnly.length, 1);
  assert.equal(rwandaOnly[0].key, "kigali");

  const allOpps = filterVisibleJobSpotsForMap({
    jobSpots: spots,
    show: "jobs",
    jobSpotFilter: "all",
  });
  assert.equal(allOpps.length, 2);
  assert.equal(countPinnedJobs(allOpps), 2);
});
