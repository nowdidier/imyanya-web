import React from "react";
import {
  Box,
  Button,
  Card,
  Grid,
  Stack,
  Typography,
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

const normalizeTab = (value) =>
  value === "opportunities" ? "opportunities" : "jobs";

const JobPage = ({ defaultTab = "jobs" }) => {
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

      <Typography variant="h3" component="h1" fontWeight={800} sx={{ mb: 0.75 }}>
        {t("jobsPage.title")}
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ lineHeight: 1.7, maxWidth: 880, mb: 2.5 }}
      >
        {t("jobsPage.subtitle")}{" "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          jobs by career
        </Typography>
        {", "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`}
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          jobs by location
        </Typography>
        {", and "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`}
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          jobs by type
        </Typography>
        .
      </Typography>

      {/* Distinct 2-Mode Switcher separating Jobs & Vacancies from All Opportunities */}
      <Grid
        container
        spacing={1.5}
        role="tablist"
        aria-label="Jobs and opportunities sections"
        sx={{ mb: 3 }}
      >
        <Grid item xs={12} md={6}>
          <Button
            type="button"
            fullWidth
            role="tab"
            aria-selected={!isOpportunities}
            data-testid="jobs-subtab-vacancies"
            onClick={() => handleTabChange("jobs")}
            sx={(theme) => ({
              justifyContent: "flex-start",
              textAlign: "left",
              textTransform: "none",
              p: 2,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: !isOpportunities
                ? "#441da0"
                : theme.palette.divider,
              borderTopWidth: !isOpportunities ? 3 : 1,
              bgcolor: !isOpportunities
                ? theme.palette.mode === "dark"
                  ? "rgba(109, 40, 217, 0.16)"
                  : "#f8f5ff"
                : "background.paper",
              boxShadow: "none",
              "&:hover": {
                borderColor: "#441da0",
                bgcolor:
                  theme.palette.mode === "dark"
                    ? "rgba(109, 40, 217, 0.12)"
                    : "#f8f5ff",
              },
            })}
          >
            <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ width: "100%" }}>
              <Box
                sx={{
                  mt: 0.25,
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  bgcolor: !isOpportunities ? "#441da0" : "action.hover",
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
                  flexWrap="wrap"
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    color={!isOpportunities ? "primary.main" : "text.primary"}
                  >
                    {t("jobsPage.tabVacancies")}
                  </Typography>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{
                      color: !isOpportunities ? "primary.main" : "text.secondary",
                    }}
                  >
                    Rwanda · RWF
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.25, lineHeight: 1.45 }}
                >
                  {t("jobsPage.vacanciesModeDesc")}
                </Typography>
              </Box>
            </Stack>
          </Button>
        </Grid>

        <Grid item xs={12} md={6}>
          <Button
            type="button"
            fullWidth
            role="tab"
            aria-selected={isOpportunities}
            data-testid="jobs-subtab-opportunities"
            onClick={() => handleTabChange("opportunities")}
            sx={(theme) => ({
              justifyContent: "flex-start",
              textAlign: "left",
              textTransform: "none",
              p: 2,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: isOpportunities
                ? "#0f766e"
                : theme.palette.divider,
              borderTopWidth: isOpportunities ? 3 : 1,
              bgcolor: isOpportunities
                ? theme.palette.mode === "dark"
                  ? "rgba(15, 118, 110, 0.16)"
                  : "#f0fdfa"
                : "background.paper",
              boxShadow: "none",
              "&:hover": {
                borderColor: "#0f766e",
                bgcolor:
                  theme.palette.mode === "dark"
                    ? "rgba(15, 118, 110, 0.12)"
                    : "#f0fdfa",
              },
            })}
          >
            <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ width: "100%" }}>
              <Box
                sx={{
                  mt: 0.25,
                  width: 36,
                  height: 36,
                  borderRadius: 2,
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
                  flexWrap="wrap"
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    sx={{
                      color: isOpportunities
                        ? (theme) =>
                            theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e"
                        : "text.primary",
                    }}
                  >
                    {t("jobsPage.tabOpportunities")}
                  </Typography>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{
                      color: isOpportunities
                        ? (theme) =>
                            theme.palette.mode === "dark" ? "#2dd4bf" : "#0f766e"
                        : "text.secondary",
                    }}
                  >
                    {t("jobsPage.tabOpportunitiesSub")}
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.25, lineHeight: 1.45 }}
                >
                  {t("jobsPage.opportunitiesModeDesc")}
                </Typography>
              </Box>
            </Stack>
          </Button>
        </Grid>
      </Grid>

      {isOpportunities ? (
        /* ALL OPPORTUNITIES VIEW — Interactive Rwanda + Global opportunity map at top, then open-source hub */
        <Box data-testid="opportunities-tab-panel">
          <Box sx={{ mb: 4 }} data-testid="opportunities-map-section">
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
            <DirectJobsCommunityBanner />
          </Box>
        </Box>
      ) : (
        /* JOBS & VACANCIES VIEW — Rwanda-only vacancy map at top, then search & RWF listings */
        <Box data-testid="vacancies-tab-panel">
          <Box sx={{ mb: 4 }} data-testid="vacancies-map-section">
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
            <Card
              variant="outlined"
              sx={{
                mb: 3,
                p: 2,
                borderRadius: 2,
                borderColor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(56, 189, 248, 0.28)"
                    : "#d2e3fc",
                background: (theme) =>
                  theme.palette.mode === "dark"
                    ? "linear-gradient(90deg, rgba(30, 58, 138, 0.28) 0%, #121826 100%)"
                    : "linear-gradient(90deg, #f8fbff 0%, #ffffff 100%)",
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
                      borderRadius: 2,
                      boxShadow: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("jobsPage.signInApply")}
                  </Button>
                )}
              </Stack>
            </Card>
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
                <Box sx={{ pt: 2, pb: 3 }}>
                  <Typography variant="h5" fontWeight={700}>
                    {t("jobsPage.suggestedJobs")}
                  </Typography>
                </Box>
                <SuggestedJobPostCard fullWidth />
                <Box sx={{ mt: 2 }}>
                  <DirectJobsCommunityBanner variant="compact" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <NeedHelpSubscribe
                    compact
                    title="Need help applying? (Paid — Not Free)"
                    subtitle="Paid hands-on assistance (from 1,000 RWF). Pay first via MoMo Pay 156833 & QR — we only reply to confirmed payments."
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
        <NeedHelpSubscribe
          title="Need help applying or hiring? (Paid Service — Not Free)"
          subtitle="Any hands-on assistance (applications, CVs, letters, job posting) requires payment first via MoMo Pay 156833 & QR (imyanya (Didier iradukunda)). We only reply to confirmed payments."
          source="jobs-in-rwanda-footer"
        />
      </Box>

      <Box sx={{ mt: 4 }}>
        <AppIntroductionCard />
      </Box>
    </Box>
  );
};

export default JobPage;
