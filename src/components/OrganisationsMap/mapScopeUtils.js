const isPointInRwanda = (lat, lng) => {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  return nLat >= -2.95 && nLat <= -0.95 && nLng >= 28.8 && nLng <= 30.95;
};

export const resolveEffectiveMapShow = ({
  show = "all",
  hideOrganisations = false,
  includeTalent = false,
} = {}) => {
  if (hideOrganisations) {
    return "jobs";
  }
  if (!includeTalent && show === "talent") {
    return "all";
  }
  if (show === "orgs" || show === "jobs" || show === "talent" || show === "all") {
    return show;
  }
  return "all";
};

export const filterVisibleOrgsForMap = ({
  orgs = [],
  show = "all",
  hideOrganisations = false,
} = {}) => {
  if (hideOrganisations) return [];
  if (show === "jobs" || show === "talent") return [];
  return Array.isArray(orgs) ? orgs : [];
};

export const filterVisibleJobSpotsForMap = ({
  jobSpots = [],
  show = "all",
  jobSpotFilter = "all",
} = {}) => {
  if (show === "orgs" || show === "talent") return [];
  const spots = Array.isArray(jobSpots) ? jobSpots : [];

  if (jobSpotFilter === "rwanda") {
    return spots
      .map((spot) => {
        if (!spot) return null;
        const inRwanda =
          !spot.isCapitalPin &&
          (spot.country === "Rwanda" || isPointInRwanda(spot.lat, spot.lng));
        if (!inRwanda) return null;
        const rwandaJobs = (spot.jobs || []).filter(
          (job) => !job?.isCapitalPin && (!job?.country || job.country === "Rwanda")
        );
        if (rwandaJobs.length === 0) return null;
        return rwandaJobs.length === (spot.jobs || []).length
          ? spot
          : { ...spot, jobs: rwandaJobs };
      })
      .filter(Boolean);
  }

  if (jobSpotFilter === "aggregated") {
    return spots
      .map((spot) => {
        if (!spot) return null;
        const aggJobs = (spot.jobs || []).filter((job) => Boolean(job?.isAggregated));
        if (aggJobs.length === 0) return null;
        return aggJobs.length === (spot.jobs || []).length
          ? spot
          : { ...spot, jobs: aggJobs };
      })
      .filter(Boolean);
  }

  return spots;
};

export const countPinnedJobs = (spots = []) =>
  (Array.isArray(spots) ? spots : []).reduce(
    (sum, spot) => sum + (Array.isArray(spot?.jobs) ? spot.jobs.length : 0),
    0
  );
