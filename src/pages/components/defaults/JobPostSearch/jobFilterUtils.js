export const FALLBACK_CITY_OPTIONS = [
  { id: "rw-kigali", name: "Kigali" },
  { id: "rw-huye", name: "Huye" },
  { id: "rw-musanze", name: "Musanze" },
  { id: "rw-rubavu", name: "Rubavu" },
  { id: "rw-rusizi", name: "Rusizi" },
  { id: "rw-muhanga", name: "Muhanga" },
  { id: "rw-rwamagana", name: "Rwamagana" },
  { id: "rw-nyagatare", name: "Nyagatare" },
  { id: "rw-karongi", name: "Karongi" },
  { id: "rw-remote", name: "Remote / Nationwide" },
];

export const FALLBACK_JOB_TYPE_OPTIONS = [
  { id: "jt-full-time", name: "Full-time" },
  { id: "jt-part-time", name: "Part-time" },
  { id: "jt-contract", name: "Contract" },
  { id: "jt-internship", name: "Internship" },
  { id: "jt-freelance", name: "Freelance / Consultancy" },
];

export const FALLBACK_CAREER_OPTIONS = [
  { id: "cat-tech", name: "Information Technology & Software" },
  { id: "cat-finance", name: "Finance, Banking & Accounting" },
  { id: "cat-ngo", name: "NGO & Development" },
  { id: "cat-health", name: "Health & Medical" },
  { id: "cat-education", name: "Education & Training" },
  { id: "cat-engineering", name: "Engineering & Construction" },
  { id: "cat-operations", name: "Operations & Administration" },
  { id: "cat-sales", name: "Sales, Marketing & Communications" },
];

const toDict = (options = []) =>
  (Array.isArray(options) ? options : []).reduce((acc, opt) => {
    if (opt && opt.id !== undefined && opt.name) {
      acc[opt.id] = opt.name;
    }
    return acc;
  }, {});

export const isSyntheticFilterId = (value) => {
  const str = String(value || "");
  return str.startsWith("rw-") || str.startsWith("jt-") || str.startsWith("cat-");
};

export const resolveJobFilterConfig = (allConfig = null) => {
  const cityOptions =
    Array.isArray(allConfig?.cityOptions) && allConfig.cityOptions.length > 0
      ? allConfig.cityOptions
      : FALLBACK_CITY_OPTIONS;
  const jobTypeOptions =
    Array.isArray(allConfig?.jobTypeOptions) && allConfig.jobTypeOptions.length > 0
      ? allConfig.jobTypeOptions
      : FALLBACK_JOB_TYPE_OPTIONS;
  const careerOptions =
    Array.isArray(allConfig?.careerOptions) && allConfig.careerOptions.length > 0
      ? allConfig.careerOptions
      : FALLBACK_CAREER_OPTIONS;

  return {
    cityOptions,
    jobTypeOptions,
    careerOptions,
    cityDict: { ...toDict(cityOptions), ...(allConfig?.cityDict || {}) },
    jobTypeDict: { ...toDict(jobTypeOptions), ...(allConfig?.jobTypeDict || {}) },
    careerDict: { ...toDict(careerOptions), ...(allConfig?.careerDict || {}) },
    typeOfWorkplaceOptions: allConfig?.typeOfWorkplaceOptions || [],
    typeOfWorkplaceDict: allConfig?.typeOfWorkplaceDict || {},
    experienceOptions: allConfig?.experienceOptions || [],
    experienceDict: allConfig?.experienceDict || {},
    positionOptions: allConfig?.positionOptions || [],
    positionDict: allConfig?.positionDict || {},
  };
};

export const sanitizeJobFilterApiParams = (filter = {}) => {
  const cleaned = { ...(filter || {}) };
  delete cleaned.jobTypePreset;
  if (isSyntheticFilterId(cleaned.cityId)) delete cleaned.cityId;
  if (isSyntheticFilterId(cleaned.jobTypeId)) delete cleaned.jobTypeId;
  if (isSyntheticFilterId(cleaned.careerId)) delete cleaned.careerId;
  return cleaned;
};

export const JOB_TYPE_PRESETS = [
  {
    id: "full-time",
    label: "Full-time",
    patterns: ["full-time", "full time", "fulltime", "permanent"],
  },
  {
    id: "part-time",
    label: "Part-time",
    patterns: ["part-time", "part time", "parttime"],
  },
  {
    id: "contract",
    label: "Contract",
    patterns: ["contract", "fixed-term", "fixed term", "consultancy"],
  },
  {
    id: "internship",
    label: "Internship",
    patterns: ["intern", "internship", "trainee", "graduate"],
  },
];

const normalizeText = (value = "") =>
  String(value || "")
    .trim()
    .toLowerCase();

export const resolveJobTypeOptionId = (presetId, jobTypeOptions = []) => {
  const normalizedPreset = normalizeText(presetId);
  if (!normalizedPreset || normalizedPreset === "all") return "";
  const preset = JOB_TYPE_PRESETS.find((item) => item.id === normalizedPreset);
  if (!preset || !Array.isArray(jobTypeOptions)) return "";

  const matched = jobTypeOptions.find((opt) => {
    const name = normalizeText(opt?.name);
    return preset.patterns.some((pattern) => name.includes(pattern));
  });

  return matched ? matched.id : "";
};

export const detectJobTypePresetId = (
  { jobTypeId = "", jobTypePreset = "" } = {},
  jobTypeOptions = []
) => {
  if (jobTypePreset && normalizeText(jobTypePreset) !== "all") {
    return normalizeText(jobTypePreset);
  }
  if (jobTypeId === "" || jobTypeId === null || jobTypeId === undefined) {
    return "all";
  }

  const matchedOption = (Array.isArray(jobTypeOptions) ? jobTypeOptions : []).find(
    (opt) => String(opt?.id) === String(jobTypeId)
  );
  if (!matchedOption) return "custom";

  const optionName = normalizeText(matchedOption.name);
  const preset = JOB_TYPE_PRESETS.find((item) =>
    item.patterns.some((pattern) => optionName.includes(pattern))
  );
  return preset ? preset.id : "custom";
};

export const refineJobPostsList = (
  jobs = [],
  filter = {},
  { cityDict = {}, careerDict = {}, jobTypeDict = {} } = {}
) => {
  const list = Array.isArray(jobs) ? jobs : [];
  const {
    kw = "",
    cityId = "",
    careerId = "",
    jobTypeId = "",
    jobTypePreset = "",
  } = filter || {};

  const mergedCityDict = { ...toDict(FALLBACK_CITY_OPTIONS), ...cityDict };
  const mergedCareerDict = { ...toDict(FALLBACK_CAREER_OPTIONS), ...careerDict };
  const mergedJobTypeDict = { ...toDict(FALLBACK_JOB_TYPE_OPTIONS), ...jobTypeDict };

  const hasCity = cityId !== "" && cityId !== null && cityId !== undefined;
  const hasCareer =
    careerId !== "" && careerId !== null && careerId !== undefined;
  const hasJobTypeId =
    jobTypeId !== "" && jobTypeId !== null && jobTypeId !== undefined;
  const normalizedPreset =
    jobTypePreset && normalizeText(jobTypePreset) !== "all"
      ? normalizeText(jobTypePreset)
      : "";
  const normalizedKw = normalizeText(kw);

  const cityNameFilter = hasCity ? normalizeText(mergedCityDict[cityId]) : "";
  const careerNameFilter = hasCareer ? normalizeText(mergedCareerDict[careerId]) : "";
  const jobTypeNameFilter = hasJobTypeId
    ? normalizeText(mergedJobTypeDict[jobTypeId])
    : "";
  const presetDef = normalizedPreset
    ? JOB_TYPE_PRESETS.find((item) => item.id === normalizedPreset)
    : null;

  return list.filter((job) => {
    if (!job || typeof job !== "object") return false;

    if (hasCity) {
      const jobCityId = job?.locationDict?.city ?? job?.location?.city ?? job?.cityId;
      if (
        !isSyntheticFilterId(cityId) &&
        jobCityId !== undefined &&
        jobCityId !== null &&
        jobCityId !== ""
      ) {
        if (String(jobCityId) !== String(cityId)) return false;
      } else if (cityNameFilter) {
        const firstToken = cityNameFilter.split(/[/,&]/)[0].trim();
        const text = normalizeText(
          `${mergedCityDict[jobCityId] || ""} ${job?.locationDict?.cityName || ""} ${
            job?.locationDict?.address || ""
          }`
        );
        if (!text.includes(firstToken)) return false;
      }
    }

    if (hasCareer) {
      const jobCareerId = job?.career ?? job?.careerId ?? job?.careerDict?.id;
      if (
        !isSyntheticFilterId(careerId) &&
        jobCareerId !== undefined &&
        jobCareerId !== null &&
        jobCareerId !== ""
      ) {
        if (String(jobCareerId) !== String(careerId)) return false;
      } else if (careerNameFilter) {
        const keywords = careerNameFilter
          .split(/[^a-z]+/)
          .filter((w) => w.length >= 4 && w !== "and");
        const jobCareerLabel = normalizeText(
          `${mergedCareerDict[jobCareerId] || ""} ${job?.careerName || ""} ${
            job?.careerDict?.name || ""
          } ${job?.jobName || ""}`
        );
        if (keywords.length > 0 && !keywords.some((w) => jobCareerLabel.includes(w))) {
          return false;
        }
      }
    }

    if (hasJobTypeId) {
      const jobTypeVal = job?.jobType ?? job?.jobTypeId;
      if (
        !isSyntheticFilterId(jobTypeId) &&
        jobTypeVal !== undefined &&
        jobTypeVal !== null &&
        jobTypeVal !== ""
      ) {
        if (String(jobTypeVal) !== String(jobTypeId)) return false;
      } else if (jobTypeNameFilter) {
        const token = jobTypeNameFilter.split(/[/,&]/)[0].trim();
        const text = normalizeText(
          `${mergedJobTypeDict[jobTypeVal] || ""} ${job?.jobTypeName || ""} ${
            job?.jobName || ""
          } ${job?.jobDescription || ""}`
        );
        if (!text.includes(token)) return false;
      }
    } else if (presetDef) {
      const explicitTypeName = normalizeText(
        mergedJobTypeDict[job?.jobType] || job?.jobTypeName || ""
      );
      const haystack = normalizeText(
        `${explicitTypeName} ${job?.jobName || ""} ${job?.jobDescription || ""}`
      );
      const matchesPreset = presetDef.patterns.some((pattern) =>
        haystack.includes(pattern)
      );
      if (!matchesPreset) return false;
    }

    if (normalizedKw) {
      const kwHaystack = normalizeText(
        `${job?.jobName || ""} ${job?.companyDict?.companyName || ""} ${
          job?.locationDict?.address || ""
        } ${job?.jobDescription || ""}`
      );
      if (
        job?.jobName &&
        !kwHaystack.includes(normalizedKw) &&
        normalizedKw.split(/\s+/).every((part) => kwHaystack.includes(part)) ===
          false
      ) {
        return false;
      }
    }

    return true;
  });
};

export const buildActiveJobFiltersSummary = (
  filter = {},
  {
    cityDict = {},
    careerDict = {},
    jobTypeDict = {},
    positionDict = {},
    experienceDict = {},
    typeOfWorkplaceDict = {},
  } = {}
) => {
  const mergedCityDict = { ...toDict(FALLBACK_CITY_OPTIONS), ...cityDict };
  const mergedCareerDict = { ...toDict(FALLBACK_CAREER_OPTIONS), ...careerDict };
  const mergedJobTypeDict = { ...toDict(FALLBACK_JOB_TYPE_OPTIONS), ...jobTypeDict };

  const chips = [];
  const f = filter || {};

  if (f.kw && String(f.kw).trim()) {
    chips.push({ key: "kw", label: `Keyword: ${String(f.kw).trim()}` });
  }
  if (f.cityId !== "" && f.cityId !== null && f.cityId !== undefined) {
    chips.push({
      key: "cityId",
      label: `Location: ${mergedCityDict[f.cityId] || `#${f.cityId}`}`,
    });
  }
  if (f.jobTypeId !== "" && f.jobTypeId !== null && f.jobTypeId !== undefined) {
    chips.push({
      key: "jobTypeId",
      label: `Job type: ${mergedJobTypeDict[f.jobTypeId] || `#${f.jobTypeId}`}`,
    });
  } else if (f.jobTypePreset && f.jobTypePreset !== "all") {
    const preset = JOB_TYPE_PRESETS.find((item) => item.id === f.jobTypePreset);
    chips.push({
      key: "jobTypePreset",
      label: `Job type: ${preset ? preset.label : f.jobTypePreset}`,
    });
  }
  if (f.careerId !== "" && f.careerId !== null && f.careerId !== undefined) {
    chips.push({
      key: "careerId",
      label: `Industry: ${mergedCareerDict[f.careerId] || `#${f.careerId}`}`,
    });
  }
  if (f.typeOfWorkplaceId) {
    chips.push({
      key: "typeOfWorkplaceId",
      label: `Workplace: ${
        typeOfWorkplaceDict[f.typeOfWorkplaceId] || f.typeOfWorkplaceId
      }`,
    });
  }
  if (f.experienceId) {
    chips.push({
      key: "experienceId",
      label: `Experience: ${
        experienceDict[f.experienceId] || f.experienceId
      }`,
    });
  }
  if (f.positionId) {
    chips.push({
      key: "positionId",
      label: `Level: ${positionDict[f.positionId] || f.positionId}`,
    });
  }
  if (f.salaryMin) {
    chips.push({
      key: "salaryMin",
      label: `Min salary: ${Number(f.salaryMin).toLocaleString()} RWF`,
    });
  }
  if (f.salaryMax) {
    chips.push({
      key: "salaryMax",
      label: `Max salary: ${Number(f.salaryMax).toLocaleString()} RWF`,
    });
  }

  return chips;
};

export const countActiveJobFilters = (filter = {}, dicts = {}) =>
  buildActiveJobFiltersSummary(filter, dicts).length;
