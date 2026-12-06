import test from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_CAREER_OPTIONS,
  FALLBACK_CITY_OPTIONS,
  FALLBACK_JOB_TYPE_OPTIONS,
  JOB_TYPE_PRESETS,
  buildActiveJobFiltersSummary,
  countActiveJobFilters,
  detectJobTypePresetId,
  refineJobPostsList,
  resolveJobFilterConfig,
  resolveJobTypeOptionId,
  sanitizeJobFilterApiParams,
} from "./jobFilterUtils.js";

const mockJobTypeOptions = [
  { id: 1, name: "Full-time" },
  { id: 2, name: "Part-time" },
  { id: 3, name: "Contract" },
  { id: 4, name: "Internship" },
];

const mockDicts = {
  cityDict: { 1: "Kigali", 2: "Huye", 3: "Musanze" },
  careerDict: { 10: "Information Technology", 20: "Finance & Accounting" },
  jobTypeDict: { 1: "Full-time", 2: "Part-time", 3: "Contract", 4: "Internship" },
};

test("JOB_TYPE_PRESETS maps full-time and part-time presets to backend option IDs", () => {
  assert.ok(JOB_TYPE_PRESETS.some((p) => p.id === "full-time"));
  assert.ok(JOB_TYPE_PRESETS.some((p) => p.id === "part-time"));
  assert.equal(resolveJobTypeOptionId("full-time", mockJobTypeOptions), 1);
  assert.equal(resolveJobTypeOptionId("part-time", mockJobTypeOptions), 2);
  assert.equal(resolveJobTypeOptionId("contract", mockJobTypeOptions), 3);
  assert.equal(resolveJobTypeOptionId("internship", mockJobTypeOptions), 4);
  assert.equal(resolveJobTypeOptionId("all", mockJobTypeOptions), "");
});

test("detectJobTypePresetId identifies active preset from ID or preset override", () => {
  assert.equal(detectJobTypePresetId({ jobTypeId: 1 }, mockJobTypeOptions), "full-time");
  assert.equal(detectJobTypePresetId({ jobTypeId: 2 }, mockJobTypeOptions), "part-time");
  assert.equal(
    detectJobTypePresetId({ jobTypePreset: "part-time" }, mockJobTypeOptions),
    "part-time"
  );
  assert.equal(detectJobTypePresetId({}, mockJobTypeOptions), "all");
});

test("refineJobPostsList filters accurately by location, job type, and industry category", () => {
  const sampleJobs = [
    {
      id: 1,
      jobName: "Senior Software Engineer",
      locationDict: { city: 1 },
      jobType: 1,
      career: 10,
    },
    {
      id: 2,
      jobName: "Part-time Bookkeeper",
      locationDict: { city: 2 },
      jobType: 2,
      career: 20,
    },
    {
      id: 3,
      jobName: "Full-Time Network Administrator",
      locationDict: { city: 1 },
      career: 10,
    },
  ];

  const kigaliTechFullTime = refineJobPostsList(
    sampleJobs,
    { cityId: 1, careerId: 10, jobTypePreset: "full-time" },
    mockDicts
  );
  assert.deepEqual(
    kigaliTechFullTime.map((j) => j.id),
    [1, 3]
  );

  const partTimeHuye = refineJobPostsList(
    sampleJobs,
    { cityId: 2, jobTypeId: 2, careerId: 20 },
    mockDicts
  );
  assert.deepEqual(
    partTimeHuye.map((j) => j.id),
    [2]
  );

  // Synthetic fallback IDs match cleanly by location/jobType/industry names
  const fallbackMatched = refineJobPostsList(
    sampleJobs,
    { cityId: "rw-kigali", jobTypeId: "jt-full-time", careerId: "cat-tech" },
    mockDicts
  );
  assert.deepEqual(
    fallbackMatched.map((j) => j.id),
    [1, 3]
  );
});

test("buildActiveJobFiltersSummary and countActiveJobFilters report active filters clearly", () => {
  const summary = buildActiveJobFiltersSummary(
    { kw: "accountant", cityId: 1, jobTypeId: 2, careerId: 20 },
    mockDicts
  );
  assert.equal(countActiveJobFilters({ cityId: 1, jobTypeId: 2 }, mockDicts), 2);
  assert.deepEqual(
    summary.map((s) => s.label),
    [
      "Keyword: accountant",
      "Location: Kigali",
      "Job type: Part-time",
      "Industry: Finance & Accounting",
    ]
  );
});

test("resolveJobFilterConfig provides Rwanda fallback options and sanitizeJobFilterApiParams strips synthetic IDs", () => {
  const resolved = resolveJobFilterConfig(null);
  assert.equal(resolved.cityOptions.length, FALLBACK_CITY_OPTIONS.length);
  assert.equal(resolved.jobTypeOptions.length, FALLBACK_JOB_TYPE_OPTIONS.length);
  assert.equal(resolved.careerOptions.length, FALLBACK_CAREER_OPTIONS.length);
  assert.equal(resolved.cityDict["rw-kigali"], "Kigali");

  const apiParams = sanitizeJobFilterApiParams({
    kw: "engineer",
    cityId: "rw-kigali",
    jobTypeId: "jt-part-time",
    careerId: 10,
    jobTypePreset: "part-time",
    page: 1,
  });
  assert.deepEqual(apiParams, {
    kw: "engineer",
    careerId: 10,
    page: 1,
  });
});
