import test from "node:test";
import assert from "node:assert/strict";
import {
  buildOrganizationSlug,
  classifyOpportunityKind,
  classifyOpportunityScope,
  countOpportunitiesByKind,
  dedupeAndSortOpportunities,
  detectOpenSourceFeedConfig,
  ensureNonBlankOpportunityFields,
  extractDeadlineText,
  extractDomainFromUrl,
  filterOpportunities,
  getAggregatedOrganizationProfile,
  isRwandaEligibleLocation,
  mixJobsAndOpportunities,
  normalizeArbeitnowJob,
  normalizeAshbyJob,
  normalizeGreenhouseJob,
  normalizeHimalayasJob,
  normalizeImyanyaJob,
  normalizeLeverJob,
  normalizeOfficialPortal,
  normalizeRemoteOkJob,
  normalizeRemotiveJob,
  normalizeRssOpportunity,
  opportunityToJobDetail,
  parseRssXmlToItems,
  reconcileUpdatedOpportunities,
  resolveKnownOrganizationDomain,
  resolveOrganizationLogoUrls,
  verifyOpportunityRecord,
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
  assert.equal(detail.companyDict.slug, "org-opportunity-desk");
  assert.equal(typeof detail.views, "number");
});

test("organisation slugs, logo resolution, ReliefWeb author extraction, RemoteOK/Arbeitnow & org profiles", () => {
  assert.equal(buildOrganizationSlug("One Acre Fund"), "org-one-acre-fund");
  assert.equal(extractDomainFromUrl("https://boards-api.greenhouse.io/v1/boards/x", { ignoreAggregatorHosts: true }), "");
  assert.equal(resolveKnownOrganizationDomain("UNICEF Rwanda"), "unicef.org");

  const resolved = resolveOrganizationLogoUrls({
    explicitLogo: "",
    homepageUrl: "https://oneacrefund.org/work-with-us",
    organizationName: "One Acre Fund",
  });
  assert.equal(resolved.organizationDomain, "oneacrefund.org");
  assert.equal(resolved.companyImageUrl.includes("oneacrefund.org"), true);
  assert.equal(resolved.fallbackLogoUrl.includes("duckduckgo.com"), true);

  const reliefItem = normalizeRssOpportunity(
    {
      title: "Rwanda Procurement Specialist",
      link: "https://reliefweb.int/job/4240833/rwanda-procurement-specialist",
      author: "One Acre Fund",
      description: "<p>Countries: Rwanda. Full-time specialist based in Kigali.</p>",
      pubDate: "2026-12-02 00:55:16",
    },
    {
      id: "reliefweb-rwanda",
      name: "ReliefWeb Rwanda",
      domain: "reliefweb.int",
      useAuthorAsOrg: true,
      defaultKind: "jobs",
      defaultScope: "rwanda",
    }
  );
  assert.equal(reliefItem.organization, "One Acre Fund");
  assert.equal(reliefItem.organizationSlug, "org-one-acre-fund");
  assert.equal(reliefItem.organizationDomain, "oneacrefund.org");

  const rok = normalizeRemoteOkJob({
    id: 123,
    position: "Frontend Engineer",
    company: "Acme Global",
    location: "Worldwide",
    salary_min: 60000,
    salary_max: 90000,
    apply_url: "https://acme.example.com/jobs/1",
  });
  assert.equal(rok.sourceName, "RemoteOK");
  assert.equal(rok.salaryLabel, "$60,000 - $90,000/yr");

  assert.equal(
    normalizeArbeitnowJob({
      slug: "de-role",
      title: "Practice Lead (m/w/d)",
      company_name: "GmbH",
      remote: true,
      location: "Berlin",
      url: "https://example.de/1",
    }),
    null
  );

  const orgProfile = getAggregatedOrganizationProfile("org-one-acre-fund", [
    { ...reliefItem, viewsCount: 7 },
  ]);
  assert.equal(orgProfile.companyName, "One Acre Fund");
  assert.equal(orgProfile.openOpportunitiesCount, 1);
  assert.equal(orgProfile.totalViews, 7);
});

test("verifyOpportunityRecord and reconcileUpdatedOpportunities enforce verification & publish cleanly", () => {
  const now = new Date("2026-12-03T00:00:00Z");

  const valid = verifyOpportunityRecord(
    {
      id: "valid-1",
      slug: "opp-valid-1",
      title: "Data Analyst — Kigali",
      organization: "Zipline",
      organizationDomain: "flyzipline.com",
      locationLabel: "Kigali, Rwanda",
      eligibility: "Bachelor degree in Data Science, Statistics, or related field.",
      url: "https://www.zipline.com/careers/1",
      deadlineLabel: "2026-12-30",
      summary:
        "Work with medical delivery analytics in Kigali, building dashboards, forecasting demand, and supporting drone logistics operations across Rwanda.",
    },
    { now }
  );
  assert.equal(valid.verified, true);
  assert.equal(valid.item.verificationStatus, "verified");
  assert.equal(valid.item.pipelineStage, "published");

  const expired = verifyOpportunityRecord(
    {
      id: "expired-1",
      title: "Expired Internship",
      organization: "Old Org",
      url: "https://example.org/expired",
      deadlineLabel: "2026-11-01",
    },
    { now }
  );
  assert.equal(expired.verified, false);
  assert.equal(expired.reason, "expired");

  const feeScam = verifyOpportunityRecord(
    {
      id: "scam-1",
      title: "Remote Assistant",
      organization: "Suspicious Org",
      url: "https://example.org/job",
      summary: "Application fee via MoMo registration fee required before review.",
    },
    { now }
  );
  assert.equal(feeScam.verified, false);
  assert.equal(feeScam.reason, "suspicious-fee-pattern");

  const reconciled = reconcileUpdatedOpportunities(
    [
      valid.item,
      {
        id: "new-2",
        slug: "opp-new-2",
        title: "Grants Officer — East Africa",
        organization: "GiveDirectly",
        organizationDomain: "givedirectly.org",
        locationLabel: "Kigali, Rwanda",
        eligibility: "2+ years in grants management or humanitarian programs.",
        url: "https://www.givedirectly.org/careers/2",
        deadlineLabel: "Open now",
        summary:
          "Manage donor reporting, grant compliance, and partner coordination across unconditional cash transfer programs operating in Rwanda.",
      },
      {
        id: "bad-url",
        title: "Invalid Script Job",
        organization: "Bad",
        url: "javascript:alert(1)",
      },
    ],
    [{ ...valid.item, deadlineLabel: "2026-12-20", viewsCount: 15 }],
    { now }
  );

  assert.equal(reconciled.stats.discoveredCount, 3);
  assert.equal(reconciled.stats.verifiedCount, 2);
  assert.equal(reconciled.stats.rejectedCount, 1);
  assert.equal(reconciled.stats.newCount, 1);
  assert.equal(reconciled.stats.updatedCount, 1);
  assert.equal(reconciled.publishedItems.length, 2);
  assert.equal(
    reconciled.publishedItems.find((i) => i.id === "valid-1").viewsCount,
    15
  );
});

test("XML/Atom parser, multi-ATS normalizers, URL auto-detection, non-blank synthesis & partial-failure preservation", () => {
  const xmlItems = parseRssXmlToItems(`
    <rss><channel>
      <item>
        <title><![CDATA[Rwanda Climate Innovation Grant]]></title>
        <link>https://example.org/grants/1</link>
        <description><![CDATA[<p>Grants for Rwandan youth entrepreneurs.</p>]]></description>
        <category>Grants</category>
      </item>
    </channel></rss>
  `);
  assert.equal(xmlItems.length, 1);
  assert.equal(xmlItems[0].title, "Rwanda Climate Innovation Grant");

  const ghDetect = detectOpenSourceFeedConfig("https://boards.greenhouse.io/flyzipline", "Zipline");
  assert.equal(ghDetect.valid, true);
  assert.equal(ghDetect.config.type, "greenhouse");
  assert.equal(ghDetect.config.slug, "flyzipline");

  const leverDetect = detectOpenSourceFeedConfig("https://jobs.lever.co/netlify");
  assert.equal(leverDetect.valid, true);
  assert.equal(leverDetect.config.type, "lever");

  const ashbyDetect = detectOpenSourceFeedConfig("https://jobs.ashbyhq.com/linear");
  assert.equal(ashbyDetect.valid, true);
  assert.equal(ashbyDetect.config.type, "ashby");

  assert.equal(detectOpenSourceFeedConfig("http://127.0.0.1:8000/feed").valid, false);
  assert.equal(detectOpenSourceFeedConfig("ftp://example.org/feed").valid, false);

  const leverJob = normalizeLeverJob(
    { id: "lv-1", text: "Operations Lead", hostedUrl: "https://jobs.lever.co/org/lv-1", categories: { location: "Kigali, Rwanda" } },
    { slug: "org", organization: "Org Rwanda", rwandaOnly: true }
  );
  assert.equal(leverJob.scope, "rwanda");
  assert.equal(Boolean(leverJob.summary), true);
  assert.equal(Boolean(leverJob.descriptionHtml), true);

  const ashbyJob = normalizeAshbyJob(
    { id: "ash-1", title: "Platform Engineer", jobUrl: "https://jobs.ashbyhq.com/org/ash-1", location: "Worldwide" },
    { slug: "org", organization: "Org Global" }
  );
  assert.equal(Boolean(ashbyJob.summary), true);

  const himJob = normalizeHimalayasJob({
    guid: "him-1",
    title: "Technical Writer",
    companyName: "OpenDocs",
    applicationLink: "https://himalayas.app/jobs/1",
    locationRestrictions: ["Worldwide"],
  });
  assert.equal(himJob.sourceName, "Himalayas Remote");
  assert.equal(Boolean(himJob.descriptionHtml), true);

  const nonBlank = ensureNonBlankOpportunityFields({
    id: "nb-1",
    title: "Field Coordinator",
    organization: "Rwanda NGO",
    url: "https://example.org/job",
    kind: "jobs",
    scope: "rwanda",
    summary: "",
    descriptionHtml: "",
  });
  assert.ok(nonBlank.summary.length > 10);
  assert.ok(nonBlank.descriptionHtml.includes("<p>"));

  const prevCached = [
    {
      id: "cached-from-failed-source",
      slug: "opp-cached-from-failed-source",
      title: "Senior Programme Officer",
      organization: "UN Partner",
      organizationDomain: "un.org",
      sourceName: "Failed Feed Source",
      locationLabel: "Kigali, Rwanda",
      eligibility: "Master degree and 5+ years of development programme experience.",
      url: "https://example.org/un-role",
      deadlineLabel: "Open now",
      summary:
        "Lead programme delivery, monitoring and evaluation, and government stakeholder coordination in Rwanda.",
    },
  ];
  const preserved = reconcileUpdatedOpportunities(
    [
      {
        ...leverJob,
        locationLabel: "Kigali, Rwanda",
        eligibility: "3+ years operations leadership experience.",
        deadlineLabel: "Open now",
        summary:
          "Lead regional logistics, partner coordination, and daily field operations across Rwanda from Kigali headquarters.",
      },
    ],
    prevCached,
    {
      now: new Date("2026-12-03T00:00:00Z"),
      succeededSourceNames: new Set([leverJob.sourceName]),
    }
  );
  assert.equal(preserved.publishedItems.some((i) => i.id === "cached-from-failed-source"), true);
  assert.equal(preserved.stats.preservedCount, 1);

  const filterPool = [
    {
      id: "ft-tech",
      title: "Senior Fullstack Engineer",
      organization: "Zipline",
      kind: "jobs",
      scope: "rwanda",
      summary: "Full-time software engineering role in Kigali.",
    },
    {
      id: "pt-fin",
      title: "Part-time Financial Accountant",
      organization: "Kigali Microfinance",
      kind: "jobs",
      scope: "rwanda",
      summary: "Part-time accounting and tax compliance role.",
    },
  ];
  assert.deepEqual(
    filterOpportunities(filterPool, { jobType: "part-time", industry: "finance" }).map((i) => i.id),
    ["pt-fin"]
  );
  assert.deepEqual(
    filterOpportunities(filterPool, { jobType: "full-time", industry: "technology" }).map((i) => i.id),
    ["ft-tech"]
  );
});

test("mixJobsAndOpportunities interleaves Rwanda vacancies with scholarships, grants, tenders, fellowships, and remote roles, and supports multi-token search", () => {
  const pool = [
    {
      id: "portal-1",
      title: "Umucyo Rwanda Public Procurement Portal",
      organization: "RPPA",
      kind: "tenders",
      scope: "rwanda",
      isOfficialPortal: true,
      publishedAt: "2026-12-03T12:00:00Z",
    },
    {
      id: "vac-1",
      title: "Senior Accountant Kigali",
      organization: "Bank of Kigali",
      kind: "jobs",
      scope: "rwanda",
      sourceName: "Imyanya",
      internalPath: "/viec-lam/senior-accountant-kigali",
      publishedAt: "2026-12-03T10:00:00Z",
    },
    {
      id: "vac-2",
      title: "Logistics Coordinator",
      organization: "Zipline Rwanda",
      kind: "jobs",
      scope: "rwanda",
      publishedAt: "2026-12-03T09:00:00Z",
    },
    {
      id: "vac-3",
      title: "Field Operations Officer",
      organization: "One Acre Fund",
      kind: "jobs",
      scope: "rwanda",
      publishedAt: "2026-12-03T08:00:00Z",
    },
    {
      id: "sch-1",
      title: "Mastercard Foundation Scholarship",
      organization: "ALU Rwanda",
      kind: "scholarships",
      scope: "global",
      publishedAt: "2026-12-03T07:00:00Z",
    },
    {
      id: "gr-1",
      title: "AgriTech Youth Seed Grant",
      organization: "UNDP Rwanda",
      kind: "grants",
      scope: "global",
      publishedAt: "2026-12-03T06:00:00Z",
    },
    {
      id: "rem-1",
      title: "Remote Frontend Engineer",
      organization: "Canonical",
      kind: "remote",
      scope: "remote",
      publishedAt: "2026-12-03T05:00:00Z",
    },
  ];

  const mixed = mixJobsAndOpportunities(pool);
  assert.equal(mixed.length, pool.length);

  // Page 1 (first 4 items) mixes direct Rwanda vacancies with opportunities rather than stacking all vacancies or portals first
  const firstFourIds = mixed.slice(0, 4).map((i) => i.id);
  assert.equal(firstFourIds[0], "vac-1");
  assert.equal(firstFourIds.includes("sch-1"), true);
  assert.equal(firstFourIds.includes("vac-2"), true);
  assert.equal(firstFourIds.includes("gr-1"), true);

  // Official portal link is placed after live individual vacancies & opportunities
  assert.equal(mixed[mixed.length - 1].id, "portal-1");

  // Multi-word token matching works across non-adjacent title/location/category tokens
  const tokenHits = filterOpportunities(pool, { query: "kigali jobs" });
  assert.deepEqual(tokenHits.map((i) => i.id), ["vac-1"]);
});

