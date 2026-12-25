import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  Grid,
  InputAdornment,
  InputBase,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import PublicIcon from "@mui/icons-material/Public";

import {
  AUTO_REFRESH_INTERVAL_MS,
  OPPS_AUTO_REFRESH_CHANGED_EVENT,
  OPPS_REFRESHED_EVENT,
  OPPS_VIEWS_UPDATED_EVENT,
  fetchAllRwandaOpportunities,
  getLastOpportunitiesFetchTime,
  getOpportunitiesAutoRefresh,
  incrementAggregatedOpportunityView,
  readCachedAggregatedItems,
  setOpportunitiesAutoRefresh,
} from "../../services/opportunitiesAggregatorService";
import { ROUTES } from "../../configs/constants";
import { useLanguage } from "../../contexts/LanguageContext";
import { resetSearchJobPostFilter } from "../../redux/filterSlice";
import { recordPostView, usePostViews } from "../../services/postViewsService";
import {
  buildPerPostViewsTooltip,
  resolvePerPostViewCount,
} from "../../utils/postViewsUtils";
import JobPost from "../JobPost";
import JobPostLarge from "../JobPostLarge";
import NoDataCard from "../NoDataCard";
import SectionHeader from "../SectionHeader";
import NeedHelpSubscribe from "../NeedHelpSubscribe";
import MainJobRightBanner from "../MainJobRightBanner";
import {
  KIND_LABEL_MAP,
  OPPORTUNITY_INDUSTRIES,
  OPPORTUNITY_JOB_TYPES,
  OPPORTUNITY_KINDS,
  OPPORTUNITY_SCOPES,
  SCOPE_LABEL_MAP,
  countOpportunitiesByKind,
  filterOpportunities,
  mixJobsAndOpportunities,
} from "./opportunitiesAggregatorUtils";

const formatPublishedDate = (value, lang = "en") => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatClockTime = (value, lang = "en") => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString(lang === "fr" ? "fr-FR" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const KIND_KEY_MAP = {
  all: "opp.all",
  jobs: "opp.job",
  scholarships: "opp.scholarship",
  fellowships: "opp.fellowship",
  grants: "opp.grant",
  tenders: "opp.tender",
  internships: "opp.internship",
  remote: "opp.remote",
};

const SCOPE_KEY_MAP = {
  all: "opp.scopeAll",
  rwanda: "opp.scopeRwanda",
  remote: "opp.scopeRemote",
  global: "opp.scopeGlobal",
};

const normalizeKindParam = (value) =>
  OPPORTUNITY_KINDS.some((k) => k.id === value) ? value : "all";

const RwandaOpportunitiesHub = ({
  compact = false,
  showOpenHubLink = false,
  defaultKind = "all",
}) => {
  const { lang, t } = useLanguage();
  const dispatch = useDispatch();
  const { allConfig } = useSelector((state) => state.config);
  const { jobPostFilter } = useSelector((state) => state.filter);
  const cityDict = React.useMemo(() => allConfig?.cityDict || {}, [allConfig]);
  const careerDict = React.useMemo(() => allConfig?.careerDict || {}, [allConfig]);
  const jobTypeDict = React.useMemo(() => allConfig?.jobTypeDict || {}, [allConfig]);

  const [items, setItems] = React.useState(() => readCachedAggregatedItems());
  const itemsCountRef = React.useRef(items.length);
  itemsCountRef.current = items.length;
  const [lastUpdatedAt, setLastUpdatedAt] = React.useState("");
  const [autoRefreshEnabled, setAutoRefreshEnabled] = React.useState(() =>
    getOpportunitiesAutoRefresh()
  );
  const [isLoading, setIsLoading] = React.useState(() => items.length === 0);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeKind, setActiveKind] = React.useState(() =>
    normalizeKindParam(defaultKind)
  );
  const [activeScope, setActiveScope] = React.useState("all");
  const [activeJobType, setActiveJobType] = React.useState("all");
  const [activeIndustry, setActiveIndustry] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const postViewsMap = usePostViews();

  const pageSize = compact ? 9 : 12;

  React.useEffect(() => {
    setActiveKind(normalizeKindParam(defaultKind));
  }, [defaultKind]);

  React.useEffect(() => {
    if (compact || !jobPostFilter) return;
    const kwText = String(jobPostFilter.kw || "").trim();
    const cityName = jobPostFilter.cityId
      ? String(cityDict[jobPostFilter.cityId] || "").trim()
      : "";
    const careerName = jobPostFilter.careerId
      ? String(careerDict[jobPostFilter.careerId] || "").trim()
      : "";
    const combinedQuery = [kwText, cityName, careerName].filter(Boolean).join(" ");
    if (combinedQuery) {
      setQuery(combinedQuery);
    }

    const rawJobTypeName = String(
      jobTypeDict[jobPostFilter.jobTypeId] || jobPostFilter.jobTypePreset || ""
    ).toLowerCase();
    if (rawJobTypeName.includes("intern")) {
      setActiveJobType("internship");
    } else if (rawJobTypeName.includes("part")) {
      setActiveJobType("part-time");
    } else if (rawJobTypeName.includes("contract")) {
      setActiveJobType("contract");
    } else if (rawJobTypeName.includes("full")) {
      setActiveJobType("full-time");
    }
  }, [
    compact,
    jobPostFilter,
    cityDict,
    careerDict,
    jobTypeDict,
  ]);

  const getKindLabel = React.useCallback(
    (kindId) => {
      const key = KIND_KEY_MAP[kindId] || `opp.${kindId}`;
      const translated = t(key);
      if (translated && translated !== key) {
        return translated;
      }
      return KIND_LABEL_MAP[kindId] || "Opportunity";
    },
    [t]
  );

  const getScopeLabel = React.useCallback(
    (scopeId) => {
      const key = SCOPE_KEY_MAP[scopeId];
      if (key) {
        const translated = t(key);
        if (translated && translated !== key) return translated;
      }
      return SCOPE_LABEL_MAP[scopeId] || scopeId;
    },
    [t]
  );

  const loadOpportunities = React.useCallback(
    async ({ forceRefresh = false, background = false } = {}) => {
      const hasExisting = itemsCountRef.current > 0;
      if (forceRefresh || hasExisting) {
        if (!background) setIsRefreshing(true);
      } else if (!background) {
        setIsLoading(true);
      }

      try {
        const result = await fetchAllRwandaOpportunities({
          cityDict,
          forceRefresh,
        });
        setItems(result.items || []);
        setLastUpdatedAt(result.fetchedAt || new Date().toISOString());
      } finally {
        if (!background) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [cityDict]
  );

  React.useEffect(() => {
    loadOpportunities();
  }, [loadOpportunities]);

  // Continuous live auto-refresh (every 60s + tab focus wake-up) synced with global aggregator
  React.useEffect(() => {
    if (!autoRefreshEnabled || typeof window === "undefined") {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      loadOpportunities({ forceRefresh: true, background: true });
    }, AUTO_REFRESH_INTERVAL_MS);

    const handleWakeUp = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      const lastFetched = getLastOpportunitiesFetchTime();
      if (!lastFetched || Date.now() - lastFetched >= AUTO_REFRESH_INTERVAL_MS) {
        loadOpportunities({ forceRefresh: true, background: true });
      }
    };

    window.addEventListener("focus", handleWakeUp);
    document.addEventListener("visibilitychange", handleWakeUp);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleWakeUp);
      document.removeEventListener("visibilitychange", handleWakeUp);
    };
  }, [autoRefreshEnabled, loadOpportunities]);

  // Keep view counts, auto-refresh state, and refreshed feeds in sync across all mounted cards
  React.useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const handleViewsUpdated = (event) => {
      const { slug: updatedSlug, count } = event?.detail || {};
      if (!updatedSlug) return;
      setItems((prev) =>
        prev.map((entry) =>
          entry?.slug === updatedSlug ? { ...entry, viewsCount: count } : entry
        )
      );
    };

    const handleFeedsRefreshed = (event) => {
      const payload = event?.detail;
      if (!payload || !Array.isArray(payload.items)) return;
      setItems(payload.items);
      if (payload.fetchedAt) {
        setLastUpdatedAt(payload.fetchedAt);
      }
    };

    const handleAutoRefreshChanged = (event) => {
      if (typeof event?.detail?.enabled === "boolean") {
        setAutoRefreshEnabled(event.detail.enabled);
      }
    };

    window.addEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewsUpdated);
    window.addEventListener(OPPS_REFRESHED_EVENT, handleFeedsRefreshed);
    window.addEventListener(
      OPPS_AUTO_REFRESH_CHANGED_EVENT,
      handleAutoRefreshChanged
    );

    return () => {
      window.removeEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewsUpdated);
      window.removeEventListener(OPPS_REFRESHED_EVENT, handleFeedsRefreshed);
      window.removeEventListener(
        OPPS_AUTO_REFRESH_CHANGED_EVENT,
        handleAutoRefreshChanged
      );
    };
  }, []);

  const handleToggleAutoRefresh = React.useCallback(() => {
    const next = !autoRefreshEnabled;
    setAutoRefreshEnabled(next);
    setOpportunitiesAutoRefresh(next, {
      cityDict,
      refreshImmediately: false,
    });
    if (next) {
      loadOpportunities({ forceRefresh: true });
    }
  }, [autoRefreshEnabled, cityDict, loadOpportunities]);

  const kindCounts = React.useMemo(
    () => countOpportunitiesByKind(items),
    [items]
  );

  const filteredItems = React.useMemo(
    () =>
      mixJobsAndOpportunities(
        filterOpportunities(items, {
          query,
          kind: activeKind,
          scope: activeScope,
          jobType: activeJobType,
          industry: activeIndustry,
        })
      ),
    [items, query, activeKind, activeScope, activeJobType, activeIndustry]
  );

  React.useEffect(() => {
    setPage(1);
  }, [query, activeKind, activeScope, activeJobType, activeIndustry]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safePage, pageSize]);

  const handleResetFilters = () => {
    setQuery("");
    setActiveKind("all");
    setActiveScope("all");
    setActiveJobType("all");
    setActiveIndustry("all");
    setPage(1);
    if (!compact) {
      dispatch(resetSearchJobPostFilter());
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    if (!compact && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const getSlugFromItem = (item) =>
    item?.slug ||
    (item?.internalPath ? item.internalPath.replace(/^\/viec-lam\//, "") : "");

  // HOME PAGE COMPACT VIEW
  if (compact) {
    return (
      <Box
        component="section"
        aria-label={t("home.titleAllOpp")}
        data-testid="rwanda-opportunities-hub"
      >
        <SectionHeader
          eyebrow={t("home.eyebrowAllOpp")}
          title={t("home.titleAllOpp")}
          subtitle={
            isLoading
              ? t("opp.loading")
              : t("opp.subtitleCount", {
                  count: items.length.toLocaleString(),
                })
          }
          action={
            showOpenHubLink ? (
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                variant="contained"
                startIcon={<SearchIcon />}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                {t("home.viewAllOpp")}
              </Button>
            ) : null
          }
        />

        <Card
          variant="outlined"
          sx={{ p: { xs: 1.5, sm: 2, md: 3 }, borderRadius: 3 }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            alignItems={{ md: "center" }}
            sx={{ mb: 2 }}
          >
            <InputBase
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("opp.searchPlaceholderCompact")}
              inputProps={{ "aria-label": t("opp.searchPlaceholderCompact") }}
              startAdornment={
                <InputAdornment position="start" sx={{ mr: 1 }}>
                  <SearchIcon fontSize="small" color="primary" />
                </InputAdornment>
              }
              sx={{
                flex: 1,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                px: 1.5,
                py: 0.75,
                bgcolor: "background.paper",
                color: "text.primary",
              }}
            />

            <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 200 } }}>
              <Select
                value={activeScope}
                onChange={(e) => setActiveScope(e.target.value)}
                inputProps={{ "aria-label": t("opp.scopeAll") }}
                sx={{ borderRadius: 2 }}
              >
                {OPPORTUNITY_SCOPES.map((scope) => (
                  <MenuItem key={scope.id} value={scope.id}>
                    {getScopeLabel(scope.id)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ flexShrink: 0 }}
            >
              <Button
                type="button"
                size="small"
                variant={autoRefreshEnabled ? "outlined" : "text"}
                color={autoRefreshEnabled ? "success" : "inherit"}
                aria-pressed={autoRefreshEnabled}
                startIcon={<AutorenewIcon sx={{ fontSize: 16 }} />}
                onClick={handleToggleAutoRefresh}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  whiteSpace: "nowrap",
                  borderColor: autoRefreshEnabled
                    ? "success.main"
                    : "divider",
                }}
              >
                {autoRefreshEnabled
                  ? t("opp.autoRefreshOn")
                  : t("opp.autoRefreshOff")}
              </Button>
              <Button
                type="button"
                variant="contained"
                size="small"
                disabled={isLoading || isRefreshing}
                startIcon={<RefreshIcon />}
                onClick={() => loadOpportunities({ forceRefresh: true })}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  boxShadow: "none",
                  bgcolor: "#0f766e",
                  "&:hover": { bgcolor: "#0d5f59" },
                }}
              >
                {isRefreshing
                  ? t("opp.updating")
                  : t("opp.refreshAllSources")}
              </Button>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            flexWrap="wrap"
            role="group"
            aria-label={t("opp.categoriesTitle")}
            sx={{ mb: 3 }}
          >
            {OPPORTUNITY_KINDS.map((kind) => {
              const active = activeKind === kind.id;
              const count = kindCounts[kind.id] ?? 0;
              return (
                <Button
                  key={kind.id}
                  type="button"
                  size="small"
                  variant={active ? "contained" : "outlined"}
                  aria-pressed={active}
                  onClick={() => setActiveKind(kind.id)}
                  sx={{
                    textTransform: "none",
                    fontWeight: active ? 700 : 600,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                    boxShadow: "none",
                    "&&": { borderRadius: "8px" },
                    ...(active
                      ? {
                          bgcolor: "#0f766e",
                          color: "#fff",
                          borderColor: "#0f766e",
                          "&:hover": { bgcolor: "#0d5f59" },
                        }
                      : {
                          color: "text.primary",
                          borderColor: "divider",
                        }),
                  }}
                >
                  {getKindLabel(kind.id)} · {count}
                </Button>
              );
            })}
          </Stack>

          <Stack spacing={4}>
            {isLoading ? (
              <Grid container spacing={2}>
                {Array.from(Array(9).keys()).map((idx) => (
                  <Grid key={idx} item xs={12} sm={6} md={4}>
                    <JobPost.Loading />
                  </Grid>
                ))}
              </Grid>
            ) : paginatedItems.length === 0 ? (
              <Stack spacing={2} alignItems="center">
                <NoDataCard title={t("opp.noMatch")} />
                <Button
                  type="button"
                  variant="contained"
                  color="primary"
                  onClick={handleResetFilters}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  {t("opp.resetFilters")}
                </Button>
              </Stack>
            ) : (
              <>
                <Grid container spacing={2}>
                  {paginatedItems.map((item) => {
                    const slug = getSlugFromItem(item);
                    const published = formatPublishedDate(
                      item.publishedAt,
                      lang
                    );
                    const postViews = resolvePerPostViewCount({
                      slug,
                      itemViewsCount: item.viewsCount,
                      postViewsMap,
                    });
                    const viewsTooltip = buildPerPostViewsTooltip(postViews);
                    return (
                      <Grid item xs={12} sm={6} md={4} key={item.id}>
                        <JobPost
                          slug={slug || undefined}
                          href={slug ? undefined : item.url || undefined}
                          companySlug={item.organizationSlug || undefined}
                          companyName={item.organization}
                          companyImageUrl={item.companyImageUrl}
                          fallbackLogoUrl={item.fallbackLogoUrl}
                          imageUrl={item.imageUrl}
                          jobName={item.title}
                          categoryLabel={getKindLabel(item.kind)}
                          salaryLabel={
                            item.salaryLabel ||
                            getScopeLabel(item.scope) ||
                            "Open"
                          }
                          locationLabel={item.locationLabel}
                          dateLabel={
                            item.deadlineLabel || published || "Open now"
                          }
                          metaLabel={getScopeLabel(item.scope)}
                          viewsCount={postViews > 0 ? postViews : undefined}
                          viewsTooltip={postViews > 0 ? viewsTooltip : undefined}
                          isUrgent={item.isUrgent}
                          isHot={item.isHot}
                        />
                      </Grid>
                    );
                  })}
                </Grid>

                {totalPages > 1 && (
                  <Stack>
                    <Pagination
                      color="primary"
                      size="medium"
                      variant="text"
                      sx={{ margin: "0 auto" }}
                      count={totalPages}
                      page={safePage}
                      onChange={handleChangePage}
                    />
                  </Stack>
                )}
              </>
            )}
          </Stack>
        </Card>
      </Box>
    );
  }

  // FULL PAGE TEMPLATE (Redesigned distinctly from Jobs & Vacancies)
  return (
    <Box data-testid="rwanda-opportunities-hub">
      <Card
        variant="outlined"
        sx={{
          borderRadius: 2.5,
          overflow: "hidden",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(45, 212, 191, 0.28)"
              : "rgba(15, 118, 110, 0.28)",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 2.25,
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(15, 118, 110, 0.14)"
                : "#f0fdfa",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
          >
            <Box sx={{ maxWidth: 680 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                <PublicIcon
                  sx={{
                    fontSize: 20,
                    color: (theme) =>
                      theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e",
                  }}
                />
                <Typography
                  variant="subtitle1"
                  fontWeight={800}
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === "dark" ? "#99f6e4" : "#115e59",
                  }}
                >
                  {t("opp.livePipelineTitle")}
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                {t("opp.livePipelineDesc")}
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ flexShrink: 0 }}
            >
              <Button
                type="button"
                variant="outlined"
                data-testid="toggle-auto-refresh-btn"
                aria-pressed={autoRefreshEnabled}
                startIcon={
                  <AutorenewIcon
                    sx={{
                      fontSize: 18,
                      color: autoRefreshEnabled ? "#0f766e" : "text.secondary",
                    }}
                  />
                }
                onClick={handleToggleAutoRefresh}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  whiteSpace: "nowrap",
                  height: 40,
                  borderColor: autoRefreshEnabled
                    ? "rgba(15, 118, 110, 0.45)"
                    : "divider",
                  color: autoRefreshEnabled ? "#0f766e" : "text.secondary",
                  bgcolor: "background.paper",
                }}
              >
                {autoRefreshEnabled
                  ? t("opp.autoRefreshOn")
                  : t("opp.autoRefreshOff")}
              </Button>

              <Button
                type="button"
                variant="contained"
                data-testid="refresh-all-sources-btn"
                disabled={isLoading || isRefreshing}
                startIcon={<RefreshIcon />}
                onClick={() => loadOpportunities({ forceRefresh: true })}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 2,
                  whiteSpace: "nowrap",
                  height: 40,
                  px: 2.25,
                  boxShadow: "none",
                  "&&": {
                    backgroundColor: "#0f766e",
                    backgroundImage: "none",
                    color: "#ffffff",
                  },
                  "&&:hover": {
                    backgroundColor: "#0d5f59",
                    backgroundImage: "none",
                  },
                  "&&.Mui-disabled": {
                    backgroundColor: "#0f766e",
                    color: "#ffffff",
                    opacity: 0.72,
                  },
                }}
              >
                {isRefreshing
                  ? t("opp.updating")
                  : t("opp.refreshAllSources")}
              </Button>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  color: "text.primary",
                  borderRadius: 1.5,
                  px: 1.5,
                  py: 0.75,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <SearchIcon sx={{ color: "text.secondary", mr: 1 }} />
                <InputBase
                  fullWidth
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("opp.searchPlaceholderFull")}
                  inputProps={{ "aria-label": t("opp.searchPlaceholderFull") }}
                  sx={{ color: "text.primary" }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={2.5}>
              <FormControl fullWidth size="small">
                <Select
                  value={activeScope}
                  onChange={(e) => setActiveScope(e.target.value)}
                  inputProps={{ "aria-label": t("opp.scopeAll") }}
                  sx={{ borderRadius: 1.5 }}
                >
                  {OPPORTUNITY_SCOPES.map((scope) => (
                    <MenuItem key={scope.id} value={scope.id}>
                      {getScopeLabel(scope.id)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={2.5}>
              <FormControl fullWidth size="small">
                <Select
                  value={activeJobType}
                  onChange={(e) => setActiveJobType(e.target.value)}
                  inputProps={{ "aria-label": "Filter by job type" }}
                  data-testid="opp-job-type-select"
                  sx={{ borderRadius: 1.5 }}
                >
                  {OPPORTUNITY_JOB_TYPES.map((jobType) => (
                    <MenuItem key={jobType.id} value={jobType.id}>
                      {jobType.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <Select
                  value={activeIndustry}
                  onChange={(e) => setActiveIndustry(e.target.value)}
                  inputProps={{ "aria-label": "Filter by industry category" }}
                  data-testid="opp-industry-select"
                  sx={{ borderRadius: 1.5 }}
                >
                  {OPPORTUNITY_INDUSTRIES.map((ind) => (
                    <MenuItem key={ind.id} value={ind.id}>
                      {ind.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mt: 2 }}
          >
            <Stack
              direction="row"
              spacing={0.75}
              useFlexGap
              flexWrap="wrap"
              alignItems="center"
              role="group"
              aria-label={t("opp.categoriesTitle")}
            >
              {OPPORTUNITY_KINDS.map((kind) => {
                const active = activeKind === kind.id;
                const count = kindCounts[kind.id] ?? 0;
                return (
                  <Button
                    key={kind.id}
                    type="button"
                    size="small"
                    variant={active ? "contained" : "outlined"}
                    aria-pressed={active}
                    onClick={() => setActiveKind(kind.id)}
                    sx={{
                      textTransform: "none",
                      fontWeight: active ? 700 : 600,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                      boxShadow: "none",
                      "&&": { borderRadius: "8px" },
                      ...(active
                        ? {
                            bgcolor: "#0f766e",
                            color: "#fff",
                            borderColor: "#0f766e",
                            "&:hover": { bgcolor: "#0d5f59" },
                          }
                        : {
                            color: "text.primary",
                            borderColor: "divider",
                          }),
                    }}
                  >
                    {getKindLabel(kind.id)} · {count}
                  </Button>
                );
              })}
            </Stack>

            {(query.trim() ||
              activeKind !== "all" ||
              activeScope !== "all" ||
              activeJobType !== "all" ||
              activeIndustry !== "all") && (
              <Button
                type="button"
                size="small"
                color="inherit"
                data-testid="opp-reset-filters-btn"
                onClick={handleResetFilters}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 12.5,
                  color: "text.secondary",
                  whiteSpace: "nowrap",
                }}
              >
                {t("opp.resetFilters")}
              </Button>
            )}
          </Stack>
        </Box>
      </Card>

      <Box sx={{ mt: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Box
              sx={{
                pt: 1,
                pb: 2,
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
                borderBottom: "1px solid",
                borderColor: "divider",
                mb: 2,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="baseline" flexWrap="wrap">
                <Typography
                  variant="h5"
                  color="text.primary"
                  sx={{
                    fontFamily: "'Bricolage Grotesque', sans-serif",
                    fontWeight: 700,
                  }}
                >
                  {t("opp.searchResults")}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 600,
                    color: (theme) =>
                      theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {t("opp.opportunitiesCount", {
                    count: filteredItems.length.toLocaleString(),
                  })}
                </Typography>
              </Stack>

              {lastUpdatedAt && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {t("opp.updatedAt", {
                    time: formatClockTime(lastUpdatedAt, lang),
                  })}
                </Typography>
              )}
            </Box>

            <Stack spacing={2}>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <Box key={idx}>
                    <JobPostLarge.Loading />
                  </Box>
                ))
              ) : paginatedItems.length === 0 ? (
                <Stack spacing={2} alignItems="center">
                  <NoDataCard title={t("opp.noMatch")} />
                  <Button
                    type="button"
                    variant="contained"
                    color="primary"
                    onClick={handleResetFilters}
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    {t("opp.resetFilters")}
                  </Button>
                </Stack>
              ) : (
                <>
                  {paginatedItems.map((item) => {
                    const slug = getSlugFromItem(item);
                    const published = formatPublishedDate(
                      item.publishedAt,
                      lang
                    );
                    const postViews = resolvePerPostViewCount({
                      slug,
                      itemViewsCount: item.viewsCount,
                      postViewsMap,
                    });
                    const viewsTooltip = buildPerPostViewsTooltip(postViews);
                    return (
                      <JobPostLarge
                        key={item.id}
                        slug={slug || undefined}
                        companySlug={item.organizationSlug || undefined}
                        companyName={item.organization}
                        companyImageUrl={item.companyImageUrl}
                        fallbackLogoUrl={item.fallbackLogoUrl}
                        imageUrl={item.imageUrl}
                        jobName={item.title}
                        categoryLabel={getKindLabel(item.kind)}
                        locationLabel={item.locationLabel}
                        dateLabel={
                          item.deadlineLabel ||
                          (published ? `Posted ${published}` : "Open")
                        }
                        salaryLabel={
                          item.salaryLabel ||
                          getScopeLabel(item.scope) ||
                          "Open"
                        }
                        viewsCount={postViews > 0 ? postViews : undefined}
                        viewsTooltip={postViews > 0 ? viewsTooltip : undefined}
                        summary={item.summary}
                        applyUrl={item.url || undefined}
                        applyButtonLabel={t("opp.openOfficial")}
                        onExternalAction={(itemSlug) => {
                          recordPostView(itemSlug || slug);
                          return incrementAggregatedOpportunityView(
                            itemSlug,
                            item.viewsCount
                          );
                        }}
                        isUrgent={item.isUrgent}
                        isHot={item.isHot}
                      />
                    );
                  })}

                  {totalPages > 1 && (
                    <Stack sx={{ pt: 2 }}>
                      <Pagination
                        color="primary"
                        size="medium"
                        variant="text"
                        sx={{ margin: "0 auto" }}
                        count={totalPages}
                        page={safePage}
                        onChange={handleChangePage}
                      />
                    </Stack>
                  )}
                </>
              )}
            </Stack>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Box sx={{ pt: 1, pb: 2 }}>
              <Typography variant="h5" fontWeight={700}>
                {t("opp.categoriesTitle")}
              </Typography>
            </Box>

            <Card variant="outlined" sx={{ borderRadius: 2.5, mb: 3 }}>
              <CardContent sx={{ p: 2 }}>
                <Stack spacing={0.5}>
                  {OPPORTUNITY_KINDS.filter((k) => k.id !== "all").map(
                    (kind) => {
                      const count = kindCounts[kind.id] ?? 0;
                      const active = activeKind === kind.id;
                      return (
                        <Button
                          key={kind.id}
                          type="button"
                          onClick={() =>
                            setActiveKind(active ? "all" : kind.id)
                          }
                          sx={{
                            justifyContent: "space-between",
                            textTransform: "none",
                            fontWeight: active ? 700 : 600,
                            color: active
                              ? (theme) =>
                                  theme.palette.mode === "dark"
                                    ? "#2dd4bf"
                                    : "#0f766e"
                              : "text.primary",
                            bgcolor: active
                              ? "rgba(15, 118, 110, 0.1)"
                              : "transparent",
                            borderRadius: 1.5,
                            px: 1.5,
                            py: 0.9,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          <span>{getKindLabel(kind.id)}</span>
                          <span>{count}</span>
                        </Button>
                      );
                    }
                  )}
                </Stack>
              </CardContent>
            </Card>

            <Box sx={{ mt: 2 }}>
              <NeedHelpSubscribe
                compact
                title="Optional Application Writing Desk"
                subtitle="Exploring opportunities and applying directly is free. Need optional 1-on-1 CV or cover letter help from 1,000 RWF? Attach your MoMo Pay 156833 receipt."
                source="opportunities-hub"
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <MainJobRightBanner />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default RwandaOpportunitiesHub;
