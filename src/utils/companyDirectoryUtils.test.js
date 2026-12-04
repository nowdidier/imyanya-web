import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFirestorePublicCompanyPayload,
  buildVerifiedCompanyDirectory,
  filterVerifiedCompanies,
  isEligibleDirectoryCompany,
  mergeSyncedCompanyMedia,
  sanitizeCompanyMediaUrl,
} from "./companyDirectoryUtils";

test("includes signed-up companies even when jobPostNumber is 0", () => {
  const list = buildVerifiedCompanyDirectory({
    signedUpCompanies: [
      {
        id: 10,
        slug: "kigali-labs",
        companyName: "Kigali Labs Ltd",
        companyImageUrl: "https://cdn.example.com/kigali-labs.png",
        jobPostNumber: 0,
        followNumber: 4,
      },
    ],
    aggregatedOpportunities: [],
  });

  assert.equal(list.length, 1);
  assert.equal(list[0].slug, "kigali-labs");
  assert.equal(list[0].isSignedUp, true);
  assert.equal(list[0].companyImageUrl, "https://cdn.example.com/kigali-labs.png");
});

test("replaces cloudinary default placeholder logo with domain favicon for known signed-up company", () => {
  const list = buildVerifiedCompanyDirectory({
    signedUpCompanies: [
      {
        id: 11,
        slug: "one-acre-fund",
        companyName: "One Acre Fund",
        companyImageUrl:
          "https://res.cloudinary.com/demo/image/upload/v1/company_logo_default.png",
        jobPostNumber: 2,
      },
    ],
    aggregatedOpportunities: [],
  });

  assert.equal(list.length, 1);
  assert.ok(list[0].companyImageUrl.includes("oneacrefund.org"));
});

test("merges open-source synced jobs and logo onto an existing signed-up company without duplicate cards", () => {
  const list = buildVerifiedCompanyDirectory({
    signedUpCompanies: [
      {
        id: 22,
        slug: "zipline-rwanda",
        companyName: "Zipline",
        companyImageUrl: "",
        jobPostNumber: 1,
      },
    ],
    aggregatedOpportunities: [
      {
        id: "gh-zipline-1",
        slug: "opp-flight-ops-1",
        title: "Flight Operations Lead",
        organization: "Zipline",
        organizationSlug: "org-zipline",
        organizationHomepage: "https://flyzipline.com",
        companyImageUrl: "https://www.google.com/s2/favicons?domain=zipline.com&sz=128",
        sourceName: "Zipline Direct ATS",
        verificationStatus: "verified",
      },
    ],
  });

  assert.equal(list.length, 1);
  assert.equal(list[0].slug, "zipline-rwanda");
  assert.equal(list[0].isSignedUp, true);
  assert.equal(list[0].isOpenSourceSynced, true);
  assert.equal(list[0].jobPostNumber, 2);
  assert.ok(list[0].companyImageUrl.includes("zipline.com"));
});

test("adds verified open-source job-posting organisations with synced logos and excludes rejected/empty ones", () => {
  const list = buildVerifiedCompanyDirectory({
    signedUpCompanies: [],
    aggregatedOpportunities: [
      {
        id: "rss-unicef-1",
        slug: "opp-unicef-1",
        title: "Child Protection Specialist",
        organization: "UNICEF",
        organizationSlug: "org-unicef",
        organizationHomepage: "https://www.unicef.org/rwanda/",
        companyImageUrl: "https://www.google.com/s2/favicons?domain=unicef.org&sz=128",
        sourceName: "ReliefWeb Rwanda",
        locationLabel: "Kigali, Rwanda",
        verificationStatus: "verified",
      },
      {
        id: "bad-scam-1",
        slug: "opp-scam-1",
        title: "Scam Org Job",
        organization: "Fake Org",
        verificationStatus: "rejected",
      },
    ],
  });

  assert.equal(list.length, 1);
  assert.equal(list[0].slug, "org-unicef");
  assert.equal(list[0].isSignedUp, false);
  assert.equal(list[0].isOpenSourceSynced, true);
  assert.equal(list[0].jobPostNumber, 1);
  assert.ok(list[0].companyImageUrl.includes("unicef.org"));
});

test("isEligibleDirectoryCompany rejects unsigned companies with zero jobs", () => {
  assert.equal(
    isEligibleDirectoryCompany({
      companyName: "Empty Sample Place",
      isSignedUp: false,
      jobPostNumber: 0,
    }),
    false
  );
  assert.equal(
    isEligibleDirectoryCompany({
      companyName: "Open Source Hiring Org",
      isSignedUp: false,
      jobPostNumber: 3,
    }),
    true
  );
});

test("filterVerifiedCompanies searches across signed-up and open-source companies", () => {
  const directory = buildVerifiedCompanyDirectory({
    signedUpCompanies: [
      {
        id: 1,
        slug: "bank-of-kigali",
        companyName: "Bank of Kigali",
        fieldOperation: "Banking & Finance",
        city: 1,
        jobPostNumber: 0,
      },
    ],
    cityDict: { 1: "Kigali" },
    aggregatedOpportunities: [
      {
        id: "gh-oaf-1",
        slug: "opp-oaf-1",
        title: "Field Coordinator",
        organization: "One Acre Fund",
        organizationSlug: "org-one-acre-fund",
        organizationSector: "NGO & Agriculture",
        locationLabel: "Kigali, Rwanda",
        verificationStatus: "verified",
      },
    ],
  });

  const hiringOnly = filterVerifiedCompanies(directory, { sharedHiringOnly: true });
  assert.equal(hiringOnly.length, 1);
  assert.equal(hiringOnly[0].slug, "org-one-acre-fund");

  const kigaliSearch = filterVerifiedCompanies(directory, { kw: "bank" });
  assert.equal(kigaliSearch.length, 1);
  assert.equal(kigaliSearch[0].slug, "bank-of-kigali");
});

test("sanitizeCompanyMediaUrl, buildFirestorePublicCompanyPayload & mergeSyncedCompanyMedia sync company photos and logos", () => {
  assert.equal(
    sanitizeCompanyMediaUrl("https://cdn.example.com/companies/logo.png"),
    "https://cdn.example.com/companies/logo.png"
  );
  assert.equal(
    sanitizeCompanyMediaUrl("https://res.cloudinary.com/demo/image/upload/company_cover_image_default.png"),
    ""
  );
  assert.equal(sanitizeCompanyMediaUrl("javascript:alert(1)"), "");

  const payload = buildFirestorePublicCompanyPayload({
    id: 77,
    slug: "Kigali Labs!",
    companyName: "Kigali Labs",
    companyImageUrl: "https://cdn.example.com/companies/kigali-labs-logo.png",
    companyCoverImageUrl: "https://cdn.example.com/companies/kigali-labs-cover.jpg",
    fieldOperation: "Software Engineering",
    location: { address: "KG 7 Ave", lat: -1.94, lng: 30.06 },
  });
  assert.ok(payload);
  assert.equal(payload.docId, "kigali-labs");
  assert.equal(payload.createFields.isSignedUp, true);
  assert.equal(payload.createFields.isActive, true);
  assert.equal(
    payload.updatableFields.companyImageUrl,
    "https://cdn.example.com/companies/kigali-labs-logo.png"
  );
  assert.equal(
    payload.updatableFields.companyCoverImageUrl,
    "https://cdn.example.com/companies/kigali-labs-cover.jpg"
  );

  const merged = mergeSyncedCompanyMedia({
    baseCompanies: [
      {
        id: 77,
        slug: "kigali-labs",
        companyName: "Kigali Labs",
        companyImageUrl: "https://res.cloudinary.com/demo/image/upload/company_logo_default.png",
        companyCoverImageUrl: null,
        jobPostNumber: 2,
      },
    ],
    syncedCompanies: [
      {
        id: "77",
        slug: "kigali-labs",
        companyName: "Kigali Labs",
        companyImageUrl: "https://cdn.example.com/companies/new-logo.png",
        companyCoverImageUrl: "https://cdn.example.com/companies/new-cover.jpg",
      },
    ],
  });

  assert.equal(merged.length, 1);
  assert.equal(
    merged[0].companyImageUrl,
    "https://cdn.example.com/companies/new-logo.png"
  );
  assert.equal(
    merged[0].companyCoverImageUrl,
    "https://cdn.example.com/companies/new-cover.jpg"
  );
});

