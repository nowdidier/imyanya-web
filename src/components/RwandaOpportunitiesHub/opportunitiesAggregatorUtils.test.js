import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyOpportunityKind,
  classifyOpportunityScope,
  countOpportunitiesByKind,
  dedupeAndSortOpportunities,
  extractDeadlineText,
  filterOpportunities,
  isRwandaEligibleLocation,
  normalizeGreenhouseJob,
  normalizeImyanyaJob,
  normalizeOfficialPortal,
  normalizeRemotiveJob,
  normalizeRssOpportunity,
  opportunityToJobDetail,
} from "./opportunitiesAggregatorUtils";

test("isRwandaEligibleLocation accepts Kigali/Rwanda/Worldwide and rejects US/Japan/non-English-restricted", () => {
  assert.equal(isRwandaEligibleLocation("Kigali, Rwanda", "Software Engineer"), true);
  assert.equal(isRwandaEligibleLocation("Worldwide", "Support Specialist"), true);
  assert.equal(isRwandaEligibleLocation("EMEA", "Product Analyst"), true);
  assert.equal(isRwandaEligibleLocation("Europe, EMEA", "Customer Specialist (German-speaking)"), false);
  assert.equal(isRwandaEligibleLocation("USA only", "Account Executive"), false);
  assert.equal(isRwandaEligibleLocation("Japan, USA", "Reviewer"), false);
});

test("classifyOpportunityKind detects scholarships, grants, tenders, fellowships, internships, and remote", () => {
  assert.equal(
    classifyOpportunityKind({ title: "Mastercard Foundation Masters Scholarship 2027" }),
    "scholarships"
  );
  assert.equal(
    classifyOpportunityKind({ title: "UNDP Individual Consultant RFP for Agriculture Study" }),
    "tenders"
  );
  assert.equal(
    classifyOpportunityKind({ title: "Youth Innovation Seed Grant & Startup Funding Call" }),
    "grants"
  );
  assert.equal(
    classifyOpportunityKind({ title: "UNECA Senior Fellowship Programme 2026" }),
    "fellowships"
  );
  assert.equal(
    classifyOpportunityKind({ title: "Graduate Trainee Software Internship" }),
    "internships"
  );
  assert.equal(
    classifyOpportunityKind({ title: "Cloud Support Engineer", defaultKind: "remote" }),
    "remote"
  );
});

test("normalizeGreenhouseJob keeps Rwanda roles for rwandaOnly boards and worldwide/EMEA for remote boards", () => {
  const ziplineKigali = normalizeGreenhouseJob(
    {
      id: 1,
      title: "Country Director",
      absolute_url: "https://www.zipline.com/open-roles/1",
      location: { name: "Kigali, Rwanda" },
      content: "<p>Lead Rwanda operations. Apply by 20 December 2026.</p>",
    },
    { slug: "flyzipline", organization: "Zipline", defaultKind: "jobs", rwandaOnly: true }
  );
  assert.equal(ziplineKigali.scope, "rwanda");
  assert.equal(ziplineKigali.deadlineLabel, "20 December 2026");

  const ziplineUS = normalizeGreenhouseJob(
    {
      id: 2,
      title: "Flight Operator",
      absolute_url: "https://www.zipline.com/open-roles/2",
      location: { name: "Dallas, TX, USA" },
    },
    { slug: "flyzipline", organization: "Zipline", defaultKind: "jobs", rwandaOnly: true }
  );
  assert.equal(ziplineUS, null);

  const canonicalEmea = normalizeGreenhouseJob(
    {
      id: 3,
      title: "Linux Engineer",
      absolute_url: "https://canonical.com/jobs/3",
      location: { name: "Home based - EMEA" },
    },
    { slug: "canonical", organization: "Canonical", defaultKind: "remote", rwandaOnly: false }
  );
  assert.equal(canonicalEmea.kind, "remote");
  assert.equal(canonicalEmea.scope, "remote");
});

test("normalizeRssOpportunity, normalizeRemotiveJob, normalizeImyanyaJob & filtering work together", () => {
  const imyanya = normalizeImyanyaJob(
    {
      id: 99,
      slug: "finance-intern-kigali",
      jobName: "Finance Internship",
      companyDict: { companyName: "Bank of Kigali" },
      locationDict: { city: 1 },
      deadline: "2026-12-20T00:00:00Z",
      jobDescription: "<p>Join our Kigali finance internship cohort.</p>",
    },
    { 1: "Kigali" }
  );
  assert.equal(imyanya.kind, "internships");
  assert.equal(imyanya.internalPath, "/viec-lam/finance-intern-kigali");

  const rssScholarship = normalizeRssOpportunity(
    {
      title: "Commonwealth Shared Scholarships 2027 in the UK",
      link: "https://www.scholars4dev.com/commonwealth-2027/",
      description: "<p>Fully funded Masters scholarship. Deadline: January 15, 2027</p>",
      pubDate: "2026-11-30 10:00:00",
    },
    {
      id: "scholars4dev",
      name: "Scholars4Dev",
      defaultKind: "scholarships",
      defaultScope: "global",
    }
  );
  assert.equal(rssScholarship.kind, "scholarships");
  assert.equal(rssScholarship.scope, "global");
  assert.equal(rssScholarship.deadlineLabel, "January 15, 2027");

  const remotiveRejected = normalizeRemotiveJob({
    id: 500,
    title: "Support Agent",
    candidate_required_location: "USA Only",
    url: "https://remotive.com/500",
  });
  assert.equal(remotiveRejected, null);

  const combined = dedupeAndSortOpportunities([imyanya, rssScholarship, { ...imyanya }]);
  assert.equal(combined.length, 2);

  const counts = countOpportunitiesByKind(combined);
  assert.equal(counts.all, 2);
  assert.equal(counts.internships, 1);
  assert.equal(counts.scholarships, 1);

  const filtered = filterOpportunities(combined, {
    query: "commonwealth",
    kind: "scholarships",
    scope: "global",
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, rssScholarship.id);
});

test("classifyOpportunityScope & extractDeadlineText handle edge inputs safely", () => {
  assert.equal(
    classifyOpportunityScope({ location: "Huye, Southern Province", title: "Lecturer" }),
    "rwanda"
  );
  assert.equal(
    extractDeadlineText("Applications close on 2027-01-10 for all candidates."),
    "2027-01-10"
  );
});

test("normalizeGreenhouseJob decodes entity HTML and avoids false-positive scholarship labels on NGO roles", () => {
  const ngoRole = normalizeGreenhouseJob(
    {
      id: 77,
      title: "Rwanda External Relations Senior Manager",
      absolute_url: "https://job-boards.greenhouse.io/givedirectly/jobs/77",
      location: { name: "Kigali, Rwanda" },
      content: "&lt;div class=&quot;content-intro&quot;&gt;&lt;p&gt;&lt;strong&gt;About GiveDirectly&lt;/strong&gt;&amp;nbsp;Cash grants and master plans.&lt;/p&gt;&lt;/div&gt;",
    },
    { slug: "givedirectly", organization: "GiveDirectly", defaultKind: "jobs", rwandaOnly: true }
  );
  assert.equal(ngoRole.kind, "jobs");
  assert.equal(ngoRole.summary.includes("<div"), false);
  assert.equal(ngoRole.summary.includes("About GiveDirectly"), true);
  assert.equal(ngoRole.descriptionHtml.startsWith("<div"), true);

  const imyanyaDefaultLogo = normalizeImyanyaJob(
    {
      id: 88,
      slug: "devops-rwanda",
      jobName: "Infrastructure and DevOps Engineer",
      companyDict: {
        companyName: "Imyanya Opportunities",
        companyImageUrl: "https://res.cloudinary.com/dswnatoh2/image/upload/v1/myjob-bucket/system/company_logo_default.png",
      },
      locationDict: { city: 1 },
      jobDescription: "<p>Build systems with funding and scholarship partner APIs.</p>",
    },
    { 1: "Kigali" }
  );
  assert.equal(imyanyaDefaultLogo.kind, "jobs");
  assert.equal(imyanyaDefaultLogo.companyImageUrl, "");
});

test("external aggregated items generate opp-* slugs, capital coordinates, and native JobDetailPage shapes", () => {
  const ukScholarship = normalizeRssOpportunity(
    {
      title: "Master's Fellowships in Germany for Young Leaders",
      link: "https://opportunitydesk.org/germany-fellowship",
      description: "<script>alert(1)</script><p>Full fellowship in Berlin & Munich.</p>",
      pubDate: "2026-12-01 09:00:00",
    },
    {
      id: "opportunity-desk",
      name: "Opportunity Desk",
      defaultKind: "fellowships",
      defaultScope: "global",
    }
  );
  assert.equal(ukScholarship.slug.startsWith("opp-"), true);
  assert.equal(ukScholarship.internalPath, `/viec-lam/${ukScholarship.slug}`);
  assert.equal(ukScholarship.geo.country, "Germany");
  assert.equal(ukScholarship.geo.capital, "Berlin");
  assert.equal(ukScholarship.locationLabel, "Germany (Berlin)");
  assert.equal(ukScholarship.descriptionHtml.includes("<script"), false);

  const portal = normalizeOfficialPortal({
    id: "official-umucyo-tenders",
    title: "Rwanda Public Procurement Tenders",
    organization: "RPPA Rwanda",
    kind: "tenders",
    scope: "rwanda",
    locationLabel: "Kigali, Rwanda",
    sourceName: "Umucyo",
    url: "https://www.umucyo.gov.rw/",
    summary: "Public tenders in Rwanda.",
    eligibility: "Registered firms",
  });
  assert.equal(portal.slug.startsWith("opp-"), true);
  assert.equal(portal.geo.capital, "Kigali");

  const detail = opportunityToJobDetail(ukScholarship);
  assert.equal(detail.isAggregated, true);
  assert.equal(detail.slug, ukScholarship.slug);
  assert.equal(detail.websiteUrl, "https://opportunitydesk.org/germany-fellowship");
  assert.equal(detail.location.address, "Berlin, Germany (Capital)");
  assert.equal(detail.location.lat, 52.52);
  assert.equal(detail.location.lng, 13.405);
  assert.equal(detail.opportunityMeta.sourceName, "Opportunity Desk");
});
