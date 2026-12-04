import React from "react";
import { useSelector } from "react-redux";

import companyService from "../services/companyService";
import jobService from "../services/jobService";
import {
  OPPS_REFRESHED_EVENT,
  fetchAllRwandaOpportunities,
  getLastOpportunitiesFetchTime,
  readCachedAggregatedItems,
} from "../services/opportunitiesAggregatorService";
import {
  COMPANY_PROFILES_UPDATED_EVENT,
  fetchFirestorePublicCompanies,
  getSynchronizedPublicCompanies,
} from "../services/companyProfileSyncService";
import {
  buildVerifiedCompanyDirectory,
  mergeSyncedCompanyMedia,
} from "../utils/companyDirectoryUtils";

export default function useVerifiedCompanies() {
  const { allConfig } = useSelector((state) => state.config);
  const cityDict = React.useMemo(
    () => allConfig?.cityDict || {},
    [allConfig?.cityDict]
  );

  const [signedUpCompanies, setSignedUpCompanies] = React.useState(() =>
    getSynchronizedPublicCompanies()
  );
  const [syncedCompanies, setSyncedCompanies] = React.useState(() =>
    getSynchronizedPublicCompanies()
  );
  const [topSlugs, setTopSlugs] = React.useState([]);
  const [nativeJobs, setNativeJobs] = React.useState([]);
  const [aggregatedItems, setAggregatedItems] = React.useState(() =>
    readCachedAggregatedItems()
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [refreshTick, setRefreshTick] = React.useState(0);

  const refresh = React.useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  React.useEffect(() => {
    let active = true;

    const loadAll = async () => {
      setIsLoading(true);
      try {
        const [companiesRes, syncedRes, topRes, jobsRes] =
          await Promise.allSettled([
            companyService.getCompanies({ page: 1, pageSize: 100 }),
            fetchFirestorePublicCompanies(),
            companyService.getTopCompanies(),
            jobService.getJobPosts({ page: 1, pageSize: 50 }),
          ]);

        if (!active) return;

        if (syncedRes.status === "fulfilled" && Array.isArray(syncedRes.value)) {
          setSyncedCompanies(syncedRes.value);
        }

        if (companiesRes.status === "fulfilled") {
          const raw =
            companiesRes.value?.data?.results ||
            companiesRes.value?.data ||
            [];
          setSignedUpCompanies(Array.isArray(raw) ? raw : []);
        }

        if (topRes.status === "fulfilled") {
          const rawTop = topRes.value?.data || [];
          setTopSlugs(
            Array.isArray(rawTop)
              ? rawTop.map((c) => c?.slug).filter(Boolean)
              : []
          );
        }

        if (jobsRes.status === "fulfilled") {
          const rawJobs =
            jobsRes.value?.data?.results || jobsRes.value?.data || [];
          setNativeJobs(Array.isArray(rawJobs) ? rawJobs : []);
        }
      } finally {
        if (active) setIsLoading(false);
      }

      if (!getLastOpportunitiesFetchTime()) {
        fetchAllRwandaOpportunities({ cityDict })
          .then((payload) => {
            if (!active) return;
            if (Array.isArray(payload?.items)) {
              setAggregatedItems(payload.items);
            }
          })
          .catch(() => {});
      } else {
        const cached = readCachedAggregatedItems();
        if (cached.length > 0 && active) {
          setAggregatedItems(cached);
        }
      }
    };

    loadAll();

    return () => {
      active = false;
    };
  }, [cityDict, refreshTick]);

  React.useEffect(() => {
    const onRefreshed = (event) => {
      const nextItems = event?.detail?.items || readCachedAggregatedItems();
      setAggregatedItems(Array.isArray(nextItems) ? nextItems : []);
    };
    const onCompaniesUpdated = () => {
      setSyncedCompanies(getSynchronizedPublicCompanies());
    };
    const onFocus = () => setRefreshTick((t) => t + 1);

    window.addEventListener(OPPS_REFRESHED_EVENT, onRefreshed);
    window.addEventListener(
      COMPANY_PROFILES_UPDATED_EVENT,
      onCompaniesUpdated
    );
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener(OPPS_REFRESHED_EVENT, onRefreshed);
      window.removeEventListener(
        COMPANY_PROFILES_UPDATED_EVENT,
        onCompaniesUpdated
      );
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const mergedSignedUp = React.useMemo(
    () =>
      mergeSyncedCompanyMedia({
        baseCompanies: signedUpCompanies,
        syncedCompanies,
      }),
    [signedUpCompanies, syncedCompanies]
  );

  const companies = React.useMemo(
    () =>
      buildVerifiedCompanyDirectory({
        signedUpCompanies: mergedSignedUp,
        topCompanySlugs: topSlugs,
        nativeJobs,
        aggregatedOpportunities: aggregatedItems,
        cityDict,
      }),
    [mergedSignedUp, topSlugs, nativeJobs, aggregatedItems, cityDict]
  );

  const topSlugSet = React.useMemo(() => new Set(topSlugs), [topSlugs]);

  return {
    companies,
    topSlugs: topSlugSet,
    isLoading,
    refresh,
  };
}
