import React from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  Grid,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PublicIcon from "@mui/icons-material/Public";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import { useSelector } from "react-redux";
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";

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
import HiringCTA from "../../../components/HiringCTA";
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

  const handleTabChange = (event, nextTab) => {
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

  return (
    <Box sx={{ mt: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: t("jobsPage.breadcrumbHome"), href: "/" },
          {
            label:
              activeTab === "opportunities"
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
        {", "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`}
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          jobs by type
        </Typography>
        {", and "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`}
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          companies hiring in Rwanda
        </Typography>
        {", or "}
        <Typography
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.TALENT}`}
          sx={{ color: "info.main", textDecoration: "none", fontWeight: 700 }}
        >
          browse public candidate profiles on the map
        </Typography>
        .
      </Typography>

      {/* Unified Jobs / All Opportunities Tab Switcher inside Jobs Nav Tab */}
      <Card
        variant="outlined"
        sx={{
          mb: 3,
          p: 0.75,
          borderRadius: 3,
          bgcolor: "background.paper",
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Jobs and opportunities sections"
          sx={{
            p: 0,
            minHeight: 48,
            bgcolor: "transparent",
          }}
        >
          <Tab
            value="jobs"
            data-testid="jobs-subtab-vacancies"
            icon={<WorkOutlineIcon fontSize="small" />}
            iconPosition="start"
            label={t("jobsPage.tabVacancies")}
            sx={{
              borderRadius: 2.5,
              px: 2.5,
              fontWeight: 700,
              minHeight: 44,
              maxWidth: "none",
              whiteSpace: "nowrap",
            }}
          />
          <Tab
            value="opportunities"
            data-testid="jobs-subtab-opportunities"
            icon={<PublicIcon fontSize="small" />}
            iconPosition="start"
            label={
              <Stack direction="row" spacing={1} alignItems="center" sx={{ whiteSpace: "nowrap" }}>
                <span>{t("jobsPage.tabOpportunities")}</span>
                <Chip
                  label={t("jobsPage.tabOpportunitiesSub")}
                  size="small"
                  color="secondary"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 800,
                    display: { xs: "none", sm: "inline-flex" },
                  }}
                />
              </Stack>
            }
            sx={{
              borderRadius: 2.5,
              px: 2.5,
              fontWeight: 700,
              minHeight: 44,
              maxWidth: "none",
              flexShrink: 0,
            }}
          />
        </Tabs>
      </Card>

      {!isJobSeeker && activeTab === "jobs" && (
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
                  borderRadius: "20px",
                  boxShadow: "none",
                }}
              >
                {t("jobsPage.signInApply")}
              </Button>
            )}
          </Stack>
        </Card>
      )}

      <Box sx={{ mb: 3 }}>
        <DirectJobsCommunityBanner />
      </Box>

      <Box sx={{ mb: 4 }}>
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1 }}>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TALENT}`}
            size="small"
            variant="outlined"
            startIcon={<PersonPinCircleIcon />}
            sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
          >
            {t("nav.talent")} &amp; Map →
          </Button>
        </Stack>
        <OrganisationsMap
          compact
          hideFilters
          defaultShow={activeTab === "opportunities" ? "all" : "jobs"}
          title={t("jobsPage.mapTitle")}
          subtitle={t("jobsPage.mapSubtitle")}
        />
      </Box>

      {activeTab === "opportunities" ? (
        <Box>
          <RwandaOpportunitiesHub />
        </Box>
      ) : (
        <>
          <Box>
            <JobPostSearch />
          </Box>

          <Box sx={{ mt: 4 }}>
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
                <HiringCTA variant="card" />
                <Box sx={{ mt: 2 }}>
                  <DirectJobsCommunityBanner variant="compact" />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <NeedHelpSubscribe
                    compact
                    title="Need help applying?"
                    subtitle="Subscribe for help with applications, CVs, or any job-related need."
                    source="jobs-in-rwanda"
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <MainJobRightBanner />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </>
      )}

      <Box sx={{ mt: 4 }}>
        <NeedHelpSubscribe
          title="Get help with anything you need"
          subtitle="Subscribe for help with job search, applications, interviews, CV writing, scholarships, or employer support."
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
