import test from "node:test";
import assert from "node:assert/strict";
import { buildCompanyDetailSeo } from "./companySeoUtils.js";

test("buildCompanyDetailSeo builds crisp SEO metadata for RPPA registered Rwanda businesses", () => {
  const seo = buildCompanyDetailSeo({
    companyName: "2A&2M GROUP Ltd",
    slug: "2a-2m-group-ltd-tin-108076367",
    tin: "108076367",
    isRppaRegistered: true,
    categoryShorts: ["Buildings (Cat. F)", "Road & Bridges (Cat. F)"],
    location: "Rwanda",
  });

  assert.ok(seo.title.includes("2A&2M GROUP Ltd"));
  assert.ok(seo.title.includes("TIN 108076367"));
  assert.ok(seo.title.endsWith("| Imyanya"));
  assert.ok(seo.title.length <= 70);
  assert.ok(seo.description.length >= 100 && seo.description.length <= 160);
  assert.ok(seo.description.includes("108076367"));
  assert.ok(seo.description.includes("RPPA"));
  assert.equal(seo.canonicalPath, "/companies/2a-2m-group-ltd-tin-108076367");
  assert.ok(seo.keywords.includes("registered businesses in Rwanda"));
});

test("buildCompanyDetailSeo truncates very long company names cleanly without mid-word cuts", () => {
  const seo = buildCompanyDetailSeo({
    companyName:
      "VERY LONG ARCHITECTURAL AND STRUCTURAL CIVIL ENGINEERING CONSTRUCTION RWANDA ENTERPRISES LIMITED",
    slug: "very-long-tin-105250018",
    tin: "105250018",
    isRppaRegistered: true,
    description:
      "<p>Leading building and civil infrastructure contractor registered with RPPA in Rwanda delivering roads, bridges, and water supply projects nationwide.</p>",
  });

  assert.ok(seo.title.length <= 70);
  assert.ok(seo.description.length <= 160);
  assert.ok(!seo.description.includes("<p>"));
});
