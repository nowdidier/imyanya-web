import test from "node:test";
import assert from "node:assert/strict";
import { buildJobDetailSeo, truncateOnWordBoundary } from "./jobSeoUtils.js";

test("buildJobDetailSeo creates search-optimized title and description with full metadata", () => {
  const seo = buildJobDetailSeo(
    {
      jobName: "Senior Backend Engineer",
      companyName: "Bank of Kigali",
      location: "Kigali",
      jobType: "Full-time",
      career: "Software Engineering",
      salaryLabel: "2,500,000 RWF/mo",
      deadline: "2026-12-30",
      description:
        "<p>Lead distributed banking APIs in Python and Django across Rwanda.</p>",
      slug: "senior-backend-engineer-bk",
    },
    { pathname: "/viec-lam/senior-backend-engineer-bk" }
  );

  assert.equal(seo.title, "Senior Backend Engineer at Bank of Kigali (Kigali) | Imyanya");
  assert.ok(seo.title.length <= 70);
  assert.ok(seo.description.length >= 100 && seo.description.length <= 160);
  assert.ok(seo.description.includes("Senior Backend Engineer at Bank of Kigali in Kigali."));
  assert.ok(seo.description.includes("Full-time"));
  assert.ok(seo.description.includes("2,500,000 RWF/mo"));
  assert.equal(seo.canonicalPath, "/viec-lam/senior-backend-engineer-bk");
  assert.ok(seo.keywords.includes("Bank of Kigali"));
});

test("buildJobDetailSeo omits missing or generic company gracefully without 'at  |' bug", () => {
  const seo = buildJobDetailSeo(
    {
      jobName: "Field Program Coordinator",
      companyName: "  ",
      location: "Musanze",
      jobType: "Contract",
      description: "Coordinate rural water and sanitation community programs.",
    },
    { pathname: "/jobs/field-program-coordinator" }
  );

  assert.equal(seo.title, "Field Program Coordinator in Musanze | Imyanya");
  assert.ok(!seo.title.includes("at  |"));
  assert.ok(!seo.description.includes("at  in"));
  assert.equal(seo.canonicalPath, "/viec-lam/field-program-coordinator");
});

test("buildJobDetailSeo never leaves trailing dangling prepositions like 'in | Imyanya' on long titles", () => {
  const seo = buildJobDetailSeo({
    jobName: "Socio-Economic Development Officer (Cell Level)",
    companyName: "Imyanya",
    location: "Western Province",
  });

  assert.ok(!/\sin\s*\|\s*Imyanya$/i.test(seo.title));
  assert.equal(seo.title, "Socio-Economic Development Officer (Cell Level) | Imyanya");
});

test("truncateOnWordBoundary cuts cleanly on words and strips trailing punctuation", () => {
  const result = truncateOnWordBoundary(
    "This is a clean sentence designed to be truncated cleanly right on a word boundary.",
    42
  );
  assert.ok(result.endsWith("…"));
  assert.ok(result.length <= 42);
  assert.equal(result, "This is a clean sentence designed to be…");
});
