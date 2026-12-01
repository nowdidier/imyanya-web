import test from "node:test";
import assert from "node:assert/strict";

import {
  getCountryCapitalCoords,
  isInRwandaBounds,
  resolveOpportunityLocationCoords,
} from "./countryCapitals.js";

test("getCountryCapitalCoords resolves country names and acronyms to national capitals", () => {
  const uk = getCountryCapitalCoords("United Kingdom");
  assert.equal(uk.capital, "London");
  assert.equal(uk.country, "United Kingdom");

  const ukShort = getCountryCapitalCoords("UK");
  assert.equal(ukShort.capital, "London");

  const usa = getCountryCapitalCoords("USA");
  assert.equal(usa.capital, "Washington, D.C.");
  assert.equal(usa.country, "United States");

  const germany = getCountryCapitalCoords("Germany");
  assert.equal(germany.capital, "Berlin");

  const kenya = getCountryCapitalCoords("Kenya");
  assert.equal(kenya.capital, "Nairobi");

  const japan = getCountryCapitalCoords("Japan");
  assert.equal(japan.capital, "Tokyo");

  const drc = getCountryCapitalCoords("DRC");
  assert.equal(drc.capital, "Kinshasa");
  assert.equal(drc.country, "Democratic Republic of the Congo");
});

test("getCountryCapitalCoords avoids false substring and lowercase 'us' pronoun matches", () => {
  assert.equal(getCountryCapitalCoords("Work with us remotely anywhere"), null);
  assert.equal(getCountryCapitalCoords("Focused technology team"), null);
  assert.equal(getCountryCapitalCoords("Musanze District"), null);
});

test("resolveOpportunityLocationCoords preserves Rwanda districts and pins foreign countries on their capitals", () => {
  const huye = resolveOpportunityLocationCoords({
    locationLabel: "Huye, Rwanda",
    title: "Hospital Pharmacist",
    scope: "rwanda",
  });
  assert.equal(huye.country, "Rwanda");
  assert.equal(huye.precision, "rwanda-district");
  assert.equal(isInRwandaBounds(huye.lat, huye.lng), true);

  const germanyJob = resolveOpportunityLocationCoords({
    locationLabel: "Germany",
    title: "Software Engineer",
    scope: "global",
  });
  assert.equal(germanyJob.country, "Germany");
  assert.equal(germanyJob.capital, "Berlin");
  assert.equal(germanyJob.precision, "capital");

  const remoteCanada = resolveOpportunityLocationCoords({
    locationLabel: "Remote (Canada)",
    title: "Senior Support Engineer",
    scope: "remote",
  });
  assert.equal(remoteCanada.country, "Canada");
  assert.equal(remoteCanada.capital, "Ottawa");
  assert.equal(remoteCanada.precision, "capital");

  const scholarshipForRwandans = resolveOpportunityLocationCoords({
    locationLabel: "Global / Africa Eligible",
    title: "Chevening Scholarships in the United Kingdom for Rwandans",
    summary: "Fully funded master's degree in London and across UK universities.",
    scope: "global",
  });
  assert.equal(scholarshipForRwandans.country, "United Kingdom");
  assert.equal(scholarshipForRwandans.capital, "London");
  assert.equal(scholarshipForRwandans.precision, "capital");

  const programHint = resolveOpportunityLocationCoords({
    locationLabel: "Global / Africa Eligible",
    title: "DAAD Postgraduate Research Grants 2026",
    scope: "global",
  });
  assert.equal(programHint.country, "Germany");
  assert.equal(programHint.capital, "Berlin");

  const remoteWorldwide = resolveOpportunityLocationCoords({
    locationLabel: "Remote Worldwide",
    title: "Backend Developer - Work from anywhere",
    scope: "remote",
  });
  assert.equal(remoteWorldwide.country, "Rwanda");
  assert.equal(remoteWorldwide.capital, "Kigali");
  assert.equal(remoteWorldwide.precision, "rwanda-remote");
});
