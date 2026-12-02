import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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

import {
  AUTO_REFRESH_INTERVAL_MS,
  OPPS_REFRESHED_EVENT,
  OPPS_VIEWS_UPDATED_EVENT,
  fetchAllRwandaOpportunities,
  getLastOpportunitiesFetchTime,
  incrementAggregatedOpportunityView,
  readCachedAggregatedItems,
} from "../../services/opportunitiesAggregatorService";
import { OFFICIAL_RWANDA_OPPORTUNITY_PORTALS } from "../../data/rwandaOpportunitySources";
import { ROUTES } from "../../configs/constants";
import { useLanguage } from "../../contexts/LanguageContext";
import JobPost from "../JobPost";
import JobPostLarge from "../JobPostLarge";
import NoDataCard from "../NoDataCard";
import SectionHeader from "../SectionHeader";
import HiringCTA from "../HiringCTA";
import NeedHelpSubscribe from "../NeedHelpSubscribe";
import MainJobRightBanner from "../MainJobRightBanner";
import {
  KIND_LABEL_MAP,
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
  const [lastUpdatedAt, setLastUpdatedAt] = React.useState("");
  const [autoRefreshEnabled, setAutoRefreshEnabled] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(() => items.length === 0);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeKind, setActiveKind] = React.useState("all");
  const [activeScope, setActiveScope] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const pageSize = compact ? 9 : 10;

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

  // Continuous live auto-refresh (every 60s + tab focus wake-up)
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

  // Keep view counts and refreshed feeds in sync across all mounted cards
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
      if (payload.fetchedAt) {
        setLastUpdatedAt(payload.fetchedAt);
      }
    };

    window.addEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewsUpdated);
    window.addEventListener(OPPS_REFRESHED_EVENT, handleFeedsRefreshed);

    return () => {
      window.removeEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewsUpdated);
      window.removeEventListener(OPPS_REFRESHED_EVENT, handleFeedsRefreshed);
    };
  }, []);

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
      }),
    [items, query, activeKind, activeScope]
  );

  React.useEffect(() => {
    setPage(1);
  }, [query, activeKind, activeScope]);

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
      <Box component="section" aria-label={t("home.titleAllOpp")} data-testid="rwanda-opportunities-hub">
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
                  borderRadius: "20px",
                  boxShadow: "none",
                }}
              >
                {t("home.viewAllOpp")}
              </Button>
            ) : null
          }
        />

        <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2, md: 3 }, borderRadius: 3 }}>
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

            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              <Chip
                clickable
                size="small"
                icon={<AutorenewIcon sx={{ fontSize: 15 }} />}
                label={
                  autoRefreshEnabled
                    ? t("opp.autoRefreshOn")
                    : t("opp.autoRefreshOff")
                }
                color={autoRefreshEnabled ? "success" : "default"}
                variant={autoRefreshEnabled ? "outlined" : "filled"}
                onClick={() => setAutoRefreshEnabled((prev) => !prev)}
                sx={{ fontWeight: 700 }}
              />
              <Button
                type="button"
                variant="outlined"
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
                }}
              >
                {isRefreshing ? t("opp.refreshing") : t("opp.refreshFeeds")}
              </Button>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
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
                <Chip
                  key={kind.id}
                  clickable
                  label={`${getKindLabel(kind.id)} (${count})`}
                  color={active ? "primary" : "default"}
                  variant={active ? "filled" : "outlined"}
                  aria-pressed={active}
                  onClick={() => setActiveKind(kind.id)}
                  sx={{
                    fontWeight: active ? 700 : 600,
                    fontVariantNumeric: "tabular-nums",
                  }}
                />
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
                    const published = formatPublishedDate(item.publishedAt, lang);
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

  // FULL PAGE TEMPLATE
  return (
    <Box data-testid="rwanda-opportunities-hub">
      <Card
        sx={{
          p: 3,
          boxShadow: 0,
          backgroundColor: (theme) =>
            theme.palette.mode === "dark" ? "#3b1d8a" : "#441da0",
          borderRadius: 2,
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <Box
              sx={{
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

          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <Select
                value={activeKind}
                onChange={(e) => setActiveKind(e.target.value)}
                inputProps={{ "aria-label": t("opp.categoriesTitle") }}
                sx={{
                  bgcolor: "background.paper",
                  color: "text.primary",
                  borderRadius: 1.5,
                }}
              >
                {OPPORTUNITY_KINDS.map((kind) => (
                  <MenuItem key={kind.id} value={kind.id}>
                    {getKindLabel(kind.id)} ({kindCounts[kind.id] ?? 0})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small">
              <Select
                value={activeScope}
                onChange={(e) => setActiveScope(e.target.value)}
                inputProps={{ "aria-label": t("opp.scopeAll") }}
                sx={{
                  bgcolor: "background.paper",
                  color: "text.primary",
                  borderRadius: 1.5,
                }}
              >
                {OPPORTUNITY_SCOPES.map((scope) => (
                  <MenuItem key={scope.id} value={scope.id}>
                    {getScopeLabel(scope.id)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              type="button"
              variant="contained"
              disabled={isLoading || isRefreshing}
              startIcon={<RefreshIcon />}
              onClick={() => loadOpportunities({ forceRefresh: true })}
              sx={{
                py: 1,
                textTransform: "none",
                fontWeight: 700,
                boxShadow: "none",
                "&&": {
                  background: "#ffffff",
                  backgroundImage: "none",
                  color: "#441da0",
                  boxShadow: "none",
                },
                "&&:hover": {
                  background: "#f3efff",
                  backgroundImage: "none",
                  boxShadow: "none",
                },
                "&&.Mui-disabled": {
                  background: "#f3efff",
                  backgroundImage: "none",
                  color: "#441da0",
                  opacity: 0.92,
                },
              }}
            >
              {isRefreshing ? t("opp.updating") : t("opp.refresh")}
            </Button>
          </Grid>
        </Grid>
      </Card>

      <Card variant="outlined" sx={{ p: 1.5, mt: 1.5, borderRadius: 2 }}>
        <Stack
          direction="row"
          spacing={1}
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
              <Chip
                key={kind.id}
                clickable
                label={`${getKindLabel(kind.id)} (${count})`}
                color={active ? "primary" : "default"}
                variant={active ? "filled" : "outlined"}
                aria-pressed={active}
                onClick={() => setActiveKind(kind.id)}
                sx={{
                  fontWeight: active ? 700 : 600,
                  fontVariantNumeric: "tabular-nums",
                }}
              />
            );
          })}
        </Stack>
      </Card>

      <Box sx={{ mt: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Box
              sx={{
                pt: 1,
                pb: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1,
                borderBottom: "1px solid",
                borderColor: "divider",
                mb: 2,
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  color: "text.primary",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                {t("opp.searchResults")}
                <Box
                  component="span"
                  sx={{
                    color: "primary.main",
                    fontWeight: 600,
                    backgroundColor: "primary.background",
                    padding: "4px 12px",
                    borderRadius: "20px",
                    fontSize: "0.9em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {t("opp.opportunitiesCount", {
                    count: filteredItems.length.toLocaleString(),
                  })}
                </Box>
              </Typography>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Chip
                  clickable
                  size="small"
                  icon={<AutorenewIcon sx={{ fontSize: 15 }} />}
                  label={
                    autoRefreshEnabled
                      ? t("opp.autoRefreshOn")
                      : t("opp.autoRefreshOff")
                  }
                  color={autoRefreshEnabled ? "success" : "default"}
                  variant="outlined"
                  onClick={() => setAutoRefreshEnabled((prev) => !prev)}
                  sx={{ fontWeight: 700 }}
                />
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
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  · {t("opp.sourcesConnected", { sources: activeSourceCount })}
                </Typography>
              </Stack>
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
                    const published = formatPublishedDate(item.publishedAt, lang);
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
                  {OPPORTUNITY_KINDS.filter((k) => k.id !== "all").map((kind) => {
                    const count = kindCounts[kind.id] ?? 0;
                    const active = activeKind === kind.id;
                    return (
                      <Button
                        key={kind.id}
                        type="button"
                        onClick={() => setActiveKind(active ? "all" : kind.id)}
                        sx={{
                          justifyContent: "space-between",
                          textTransform: "none",
                          fontWeight: active ? 700 : 600,
                          color: active ? "primary.main" : "text.primary",
                          bgcolor: active ? "primary.background" : "transparent",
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
                  })}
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
                        }}
                      >
                        {t("opp.visitPortal")}
                      </Button>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <HiringCTA variant="card" />

            <Box sx={{ mt: 2 }}>
              <NeedHelpSubscribe
                compact
                title="Need help applying?"
                subtitle="Subscribe for help with applications, CVs, scholarships, or tender proposals."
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
