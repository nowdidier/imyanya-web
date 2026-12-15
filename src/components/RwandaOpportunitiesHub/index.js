import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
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
import LaunchIcon from "@mui/icons-material/Launch";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import PublicIcon from "@mui/icons-material/Public";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CloseIcon from "@mui/icons-material/Close";

import {
  AUTO_REFRESH_INTERVAL_MS,
  OPPS_AUTO_REFRESH_CHANGED_EVENT,
  OPPS_REFRESHED_EVENT,
  OPPS_VIEWS_UPDATED_EVENT,
  addCustomOpenSource,
  fetchAllRwandaOpportunities,
  getConfiguredOpenSourcesCount,
  getCustomOpenSources,
  getLastOpportunitiesFetchTime,
  getOpportunitiesAutoRefresh,
  incrementAggregatedOpportunityView,
  readCachedAggregatedItems,
  removeCustomOpenSource,
  setOpportunitiesAutoRefresh,
} from "../../services/opportunitiesAggregatorService";
import { OFFICIAL_RWANDA_OPPORTUNITY_PORTALS } from "../../data/rwandaOpportunitySources";
import { ROUTES } from "../../configs/constants";
import toastMessages from "../../utils/toastMessages";
import { useLanguage } from "../../contexts/LanguageContext";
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

const RwandaOpportunitiesHub = ({
  compact = false,
  showOpenHubLink = false,
}) => {
  const { lang, t } = useLanguage();
  const { allConfig } = useSelector((state) => state.config);
  const cityDict = React.useMemo(() => allConfig?.cityDict || {}, [allConfig]);

  const [items, setItems] = React.useState(() => readCachedAggregatedItems());
  const itemsCountRef = React.useRef(items.length);
  itemsCountRef.current = items.length;
  const [activeSourceCount, setActiveSourceCount] = React.useState(1);
  const [customSources, setCustomSources] = React.useState(() =>
    getCustomOpenSources()
  );
  const [customUrlInput, setCustomUrlInput] = React.useState("");
  const [customNameInput, setCustomNameInput] = React.useState("");
  const [customError, setCustomError] = React.useState("");
  const configuredSourceCount = React.useMemo(
    () => getConfiguredOpenSourcesCount(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [customSources.length]
  );
  const [pipelineStats, setPipelineStats] = React.useState(() =>
    items.length > 0
      ? { verifiedCount: items.length, reviewCount: 0, rejectedCount: 0 }
      : null
  );
  const [lastUpdatedAt, setLastUpdatedAt] = React.useState("");
  const [autoRefreshEnabled, setAutoRefreshEnabled] = React.useState(() =>
    getOpportunitiesAutoRefresh()
  );
  const [isLoading, setIsLoading] = React.useState(() => items.length === 0);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeKind, setActiveKind] = React.useState("all");
  const [activeScope, setActiveScope] = React.useState("all");
  const [activeJobType, setActiveJobType] = React.useState("all");
  const [activeIndustry, setActiveIndustry] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const pageSize = compact ? 9 : 12;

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
        setActiveSourceCount(result.activeSourceCount || 0);
        setPipelineStats(result.pipelineStats || null);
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
      if (payload.activeSourceCount) {
        setActiveSourceCount(payload.activeSourceCount);
      }
      if (payload.pipelineStats) {
        setPipelineStats(payload.pipelineStats);
      }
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

  const handleAddCustomSource = async (event) => {
    event?.preventDefault?.();
    const res = addCustomOpenSource({
      url: customUrlInput,
      name: customNameInput,
    });
    if (!res.ok) {
      setCustomError(res.error || "Invalid open-source URL.");
      return;
    }
    setCustomError("");
    setCustomSources(res.sources || []);
    setCustomUrlInput("");
    setCustomNameInput("");
    toastMessages.success(
      `Connected "${res.config.name}" (${res.config.type.toUpperCase()}). Syncing now...`
    );
    await loadOpportunities({ forceRefresh: true });
  };

  const handleRemoveCustomSource = async (sourceId) => {
    const next = removeCustomOpenSource(sourceId);
    setCustomSources(next);
    toastMessages.info("Custom source removed. Refreshing feed...");
    await loadOpportunities({ forceRefresh: true });
  };

  const kindCounts = React.useMemo(
    () => countOpportunitiesByKind(items),
    [items]
  );

  const filteredItems = React.useMemo(
    () =>
      filterOpportunities(items, {
        query,
        kind: activeKind,
        scope: activeScope,
        jobType: activeJobType,
        industry: activeIndustry,
      }),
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
                  sources: activeSourceCount,
                })
          }
          action={
            showOpenHubLink ? (
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}?tab=opportunities`}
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
                          metaLabel={item.sourceName}
                          viewsCount={item.viewsCount ?? 0}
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

          <Box
            component="form"
            onSubmit={handleAddCustomSource}
            data-testid="custom-open-source-form"
            sx={{
              mt: 2.25,
              pt: 2,
              borderTop: "1px dashed",
              borderColor: "divider",
            }}
          >
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 1 }}>
              Sync any open source (unlimited): paste an RSS / Atom feed, Greenhouse, Lever, Ashby, WordPress (/wp-json/), or JSON feed URL
            </Typography>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1} alignItems={{ md: "center" }}>
              <InputBase
                value={customUrlInput}
                onChange={(e) => {
                  setCustomUrlInput(e.target.value);
                  if (customError) setCustomError("");
                }}
                placeholder="https://example.org/feed/ or https://boards.greenhouse.io/company"
                inputProps={{ "aria-label": "Open-source feed URL" }}
                sx={{
                  flex: 2,
                  border: "1px solid",
                  borderColor: customError ? "error.main" : "divider",
                  borderRadius: 1.5,
                  px: 1.5,
                  py: 0.6,
                  fontSize: 13.5,
                  bgcolor: "background.paper",
                }}
              />
              <InputBase
                value={customNameInput}
                onChange={(e) => setCustomNameInput(e.target.value)}
                placeholder="Source label (optional)"
                inputProps={{ "aria-label": "Custom source label" }}
                sx={{
                  flex: 1,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 1.5,
                  px: 1.5,
                  py: 0.6,
                  fontSize: 13.5,
                  bgcolor: "background.paper",
                }}
              />
              <Button
                type="submit"
                size="small"
                variant="outlined"
                startIcon={<AddCircleOutlineIcon />}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  height: 36,
                  whiteSpace: "nowrap",
                  borderColor: (theme) =>
                    theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e",
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e",
                }}
              >
                Sync open source
              </Button>
            </Stack>
            {customError && (
              <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
                {customError}
              </Typography>
            )}
            {customSources.length > 0 && (
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                {customSources.map((src) => (
                  <Button
                    key={src.id}
                    type="button"
                    size="small"
                    variant="outlined"
                    endIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                    onClick={() => handleRemoveCustomSource(src.id)}
                    sx={{
                      textTransform: "none",
                      fontSize: 11.5,
                      fontWeight: 600,
                      borderRadius: 1.5,
                      py: 0.25,
                      px: 1,
                    }}
                  >
                    {src.name} ({src.type})
                  </Button>
                ))}
              </Stack>
            )}
          </Box>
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

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {lastUpdatedAt
                  ? `${t("opp.updatedAt", {
                      time: formatClockTime(lastUpdatedAt, lang),
                    })} · `
                  : ""}
                {t("opp.sourcesConnected", {
                  sources: `${activeSourceCount}/${configuredSourceCount}`,
                })}
                {pipelineStats
                  ? ` · Verified (${pipelineStats.verifiedCount ?? items.length}${
                      pipelineStats.reviewCount > 0
                        ? `, ${pipelineStats.reviewCount} in editorial review`
                        : ""
                    }${
                      pipelineStats.rejectedCount > 0
                        ? `, ${pipelineStats.rejectedCount} filtered`
                        : ""
                    })`
                  : ""}
              </Typography>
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
                        sourceLabel={item.sourceName}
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
                        viewsCount={item.viewsCount ?? 0}
                        summary={item.summary}
                        applyUrl={item.url || undefined}
                        applyButtonLabel={t("opp.openOfficial")}
                        onExternalAction={(itemSlug) =>
                          incrementAggregatedOpportunityView(
                            itemSlug,
                            item.viewsCount
                          )
                        }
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

            <Box sx={{ pb: 2 }}>
              <Typography variant="h5" fontWeight={700}>
                {t("opp.portalsTitle")}
              </Typography>
            </Box>

            <Card variant="outlined" sx={{ borderRadius: 2.5, mb: 3 }}>
              <CardContent sx={{ p: 2 }}>
                <Stack spacing={1.25} divider={<Divider flexItem />}>
                  {OFFICIAL_RWANDA_OPPORTUNITY_PORTALS.map((portal) => (
                    <Box key={portal.id}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        sx={{ lineHeight: 1.35 }}
                      >
                        {portal.sourceName}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mb: 0.5 }}
                      >
                        {getKindLabel(portal.kind)} · {portal.locationLabel}
                      </Typography>
                      <Button
                        component="a"
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        endIcon={<LaunchIcon sx={{ fontSize: 13 }} />}
                        sx={{
                          p: 0,
                          textTransform: "none",
                          fontWeight: 700,
                          minWidth: 0,
                          color: (theme) =>
                            theme.palette.mode === "dark"
                              ? "#2dd4bf"
                              : "#0f766e",
                        }}
                      >
                        {t("opp.visitPortal")}
                      </Button>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Box sx={{ mt: 2 }}>
              <NeedHelpSubscribe
                compact
                title="Optional Application Writing Desk"
                subtitle="Every opportunity portal below is free to explore directly. Need optional 1-on-1 CV or cover letter help from 1,000 RWF? Attach your MoMo Pay 156833 receipt."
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
