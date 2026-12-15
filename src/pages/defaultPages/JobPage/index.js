import React from "react";
import {
  Box,
  Button,
  Grid,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PublicIcon from "@mui/icons-material/Public";
import { useSelector } from "react-redux";
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { TabTitle } from "../../../utils/generalFunction";
import { getRedirectParam } from "../../../utils/funcUtils";
import { APP_NAME, ROLES_NAME, ROUTES } from "../../../configs/constants";
import { useLanguage } from "../../../contexts/LanguageContext";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import JobPostSearch from "../../components/defaults/JobPostSearch";
import SuggestedJobPostCard from "../../components/defaults/SuggestedJobPostCard";
import MainJobPostCard from "../../components/defaults/MainJobPostCard";
import OrganisationsMap from "../../../components/OrganisationsMap";
import RwandaOpportunitiesHub from "../../../components/RwandaOpportunitiesHub";
import AppIntroductionCard from "../../../components/AppIntroductionCard";
import MainJobRightBanner from "../../../components/MainJobRightBanner";
import NeedHelpSubscribe from "../../../components/NeedHelpSubscribe";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";
import DailyJobAlertsBox from "../../../components/DailyJobAlertsBox";

const normalizeTab = (value) =>
  value === "opportunities" ? "opportunities" : "jobs";

const JobPage = ({ defaultTab = "jobs" }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { t } = useLanguage();
  const nav = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlTab = searchParams.get("tab");
  const activeTab = normalizeTab(
    urlTab ||
      (location.pathname.includes("opportunities") ? "opportunities" : defaultTab)
  );

  TabTitle(
    activeTab === "opportunities"
      ? `All Opportunities in Rwanda | Jobs, Scholarships, Grants & Tenders | ${APP_NAME}`
      : `Jobs in Rwanda | ${APP_NAME}`
  );

  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const isJobSeeker =
    isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER;

  const handleSignIn = () => {
    nav(`/${ROUTES.AUTH.LOGIN}${getRedirectParam(location.pathname)}`);
  };

  const handleTabChange = (nextTab) => {
    const normalized = normalizeTab(nextTab);
    if (location.pathname.includes("opportunities")) {
      nav(
        normalized === "opportunities"
          ? `/${ROUTES.JOB_SEEKER.JOBS_EN}?tab=opportunities`
          : `/${ROUTES.JOB_SEEKER.JOBS_EN}`
      );
      return;
    }

    const nextParams = new URLSearchParams(searchParams);
    if (normalized === "opportunities") {
      nextParams.set("tab", "opportunities");
    } else {
      nextParams.delete("tab");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const isOpportunities = activeTab === "opportunities";

  return (
    <Box sx={{ mt: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: t("jobsPage.breadcrumbHome"), href: "/" },
          {
            label: isOpportunities
              ? t("jobsPage.tabOpportunities")
              : t("jobsPage.breadcrumbJobs"),
          },
        ]}
      />

      {/* Editorial Masthead */}
      <Box
        sx={{
          pb: 2.5,
          mb: 3,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Typography
          variant="overline"
          sx={{
            display: "block",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            letterSpacing: "0.1em",
            fontSize: 11,
            color: isOpportunities
              ? isDark
                ? "#2dd4bf"
                : "#0f766e"
              : "primary.main",
            mb: 0.75,
          }}
        >
          {isOpportunities
            ? "OPEN-SOURCE FEED · AUTO-REFRESHED EVERY 60S"
            : "RWANDA CAREER DIRECTORY · DIRECT VACANCIES"}
        </Typography>

        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            letterSpacing: "-0.025em",
            fontSize: { xs: "1.75rem", md: "2.35rem" },
            lineHeight: 1.15,
            mb: 1,
          }}
        >
          {t("jobsPage.title")}
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ lineHeight: 1.65, maxWidth: 820, fontSize: 15 }}
        >
          {t("jobsPage.subtitle")}{" "}
          <Typography
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
            sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
          >
            jobs by career
          </Typography>
          {" · "}
          <Typography
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`}
            sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
          >
            jobs by location
          </Typography>
          {" · "}
          <Typography
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`}
            sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
          >
            jobs by type
          </Typography>
        </Typography>

        {/* Crisp Segmented 2-Mode Switcher (Vacancies vs All Opportunities) */}
        <Box
          role="tablist"
          aria-label="Jobs and opportunities sections"
          sx={{
            mt: 2.5,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
            bgcolor: "background.paper",
          }}
        >
          <Button
            type="button"
            role="tab"
            aria-selected={!isOpportunities}
            data-testid="jobs-subtab-vacancies"
            onClick={() => handleTabChange("jobs")}
            sx={{
              justifyContent: "flex-start",
              textAlign: "left",
              textTransform: "none",
              p: 2,
              borderRadius: 0,
              borderBottom: { xs: "1px solid", md: "none" },
              borderRight: { xs: "none", md: "1px solid" },
              borderColor: "divider",
              boxShadow: "none",
              position: "relative",
              bgcolor: !isOpportunities
                ? isDark
                  ? "rgba(68, 29, 160, 0.22)"
                  : "#f8f5ff"
                : "transparent",
              borderTop: !isOpportunities
                ? `3px solid ${isDark ? "#a78bfa" : "#441da0"}`
                : "3px solid transparent",
              "&:hover": {
                bgcolor: isDark
                  ? "rgba(68, 29, 160, 0.14)"
                  : "rgba(68, 29, 160, 0.04)",
              },
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: "100%" }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  bgcolor: !isOpportunities
                    ? isDark
                      ? "#7c3aed"
                      : "#441da0"
                    : "action.hover",
                  color: !isOpportunities ? "#ffffff" : "text.secondary",
                }}
              >
                <WorkOutlineIcon fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 700,
                      color: !isOpportunities ? "primary.main" : "text.primary",
                    }}
                  >
                    {t("jobsPage.tabVacancies")}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 600,
                      color: !isOpportunities ? "primary.main" : "text.secondary",
                      whiteSpace: "nowrap",
                    }}
                  >
                    RWANDA · RWF
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.25, fontSize: 13 }}
                >
                  {t("jobsPage.vacanciesModeDesc")}
                </Typography>
              </Box>
            </Stack>
          </Button>

          <Button
            type="button"
            role="tab"
            aria-selected={isOpportunities}
            data-testid="jobs-subtab-opportunities"
            onClick={() => handleTabChange("opportunities")}
            sx={{
              justifyContent: "flex-start",
              textAlign: "left",
              textTransform: "none",
              p: 2,
              borderRadius: 0,
              boxShadow: "none",
              bgcolor: isOpportunities
                ? isDark
                  ? "rgba(15, 118, 110, 0.2)"
                  : "#f0fdfa"
                : "transparent",
              borderTop: isOpportunities
                ? `3px solid ${isDark ? "#2dd4bf" : "#0f766e"}`
                : "3px solid transparent",
              "&:hover": {
                bgcolor: isDark
                  ? "rgba(15, 118, 110, 0.14)"
                  : "rgba(15, 118, 110, 0.05)",
              },
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: "100%" }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  bgcolor: isOpportunities ? "#0f766e" : "action.hover",
                  color: isOpportunities ? "#ffffff" : "text.secondary",
                }}
              >
                <PublicIcon fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 700,
                      color: isOpportunities
                        ? isDark
                          ? "#2dd4bf"
                          : "#0f766e"
                        : "text.primary",
                    }}
                  >
                    {t("jobsPage.tabOpportunities")}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 600,
                      color: isOpportunities
                        ? isDark
                          ? "#2dd4bf"
                          : "#0f766e"
                        : "text.secondary",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("jobsPage.tabOpportunitiesSub")}
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.25, fontSize: 13 }}
                >
                  {t("jobsPage.opportunitiesModeDesc")}
                </Typography>
              </Box>
            </Stack>
          </Button>
        </Box>
      </Box>

      {isOpportunities ? (
        <Box data-testid="opportunities-tab-panel">
          <Box sx={{ mb: 3 }} data-testid="opportunities-map-section">
            <OrganisationsMap
              compact
              hideFilters
              hideOrganisations
              hideDirectory
              jobSpotFilter="all"
              defaultShow="jobs"
              title={t("jobsPage.mapOpportunitiesTitle")}
              subtitle={t("jobsPage.mapOpportunitiesSubtitle")}
            />
          </Box>

          <Box>
            <RwandaOpportunitiesHub />
          </Box>

          <Box sx={{ mt: 4 }}>
            <DailyJobAlertsBox source="jobs_page" variant="full" />
          </Box>

          <Box sx={{ mt: 4 }}>
            <DirectJobsCommunityBanner />
          </Box>
        </Box>
      ) : (
        <Box data-testid="vacancies-tab-panel">
          <Box sx={{ mb: 3 }} data-testid="vacancies-map-section">
            <OrganisationsMap
              compact
              hideFilters
              hideOrganisations
              hideDirectory
              jobSpotFilter="rwanda"
              defaultShow="jobs"
              title={t("jobsPage.mapVacanciesTitle")}
              subtitle={t("jobsPage.mapVacanciesSubtitle")}
            />
          </Box>

          {!isJobSeeker && (
            <Box
              sx={{
                mb: 2.5,
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
              }}
            >
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
              >
                <Box>
                  <Typography fontWeight={700} color="text.primary">
                    {t("jobsPage.readyTitle")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {isAuthenticated
                      ? t("jobsPage.readySubAuth")
                      : t("jobsPage.readySubGuest")}
                  </Typography>
                </Box>
                {!isAuthenticated && (
                  <Button
                    variant="contained"
                    startIcon={<LoginIcon />}
                    onClick={handleSignIn}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 1.5,
                      boxShadow: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("jobsPage.signInApply")}
                  </Button>
                )}
              </Stack>
            </Box>
          )}

          <Box>
            <JobPostSearch />
          </Box>

          <Box sx={{ mt: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <MainJobPostCard />
              </Grid>
              <Grid item xs={12} lg={4}>
                <Box sx={{ pt: 1, pb: 2 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {t("jobsPage.suggestedJobs")}
                  </Typography>
                </Box>
                <SuggestedJobPostCard fullWidth />
                <Box sx={{ mt: 2 }}>
                  <DirectJobsCommunityBanner variant="compact" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <DailyJobAlertsBox source="jobs_page" variant="compact" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <NeedHelpSubscribe
                    compact
                    title="Optional 1-on-1 Application Assistance"
                    subtitle="Direct self-applications and free CV tools are always free. Need personalized document writing from 1,000 RWF? Attach your MoMo Pay 156833 receipt below."
                    source="jobs-in-rwanda"
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <MainJobRightBanner />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Box>
      )}

      <Box sx={{ mt: 4 }}>
        <AppIntroductionCard />
      </Box>
    </Box>
  );
};

export default JobPage;
