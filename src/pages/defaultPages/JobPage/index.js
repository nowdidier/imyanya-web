import React from "react";
import {
  Box,
  Button,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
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
import SuggestedJobPostCard from "../../components/defaults/SuggestedJobPostCard";
import OrganisationsMap from "../../../components/OrganisationsMap";
import RwandaOpportunitiesHub from "../../../components/RwandaOpportunitiesHub";
import AppIntroductionCard from "../../../components/AppIntroductionCard";
import DailyJobAlertsBox from "../../../components/DailyJobAlertsBox";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";

const resolveInitialKind = (searchParams) => {
  const kind = searchParams.get("kind");
  if (kind) return kind;
  if (searchParams.get("tab") === "vacancies") return "jobs";
  return "all";
};

const JobPage = ({ isOpportunitiesRoute = false }) => {
  const { t } = useLanguage();
  const nav = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const isOpportunitiesPath =
    isOpportunitiesRoute || location.pathname.includes("opportunities");
  const initialKind = resolveInitialKind(searchParams);

  TabTitle(
    isOpportunitiesPath
      ? `All Opportunities & Jobs in Rwanda | Scholarships, Grants & Tenders | ${APP_NAME}`
      : `Jobs & Opportunities in Rwanda | ${APP_NAME}`
  );

  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const isJobSeeker =
    isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER;

  const handleSignIn = () => {
    nav(`/${ROUTES.AUTH.LOGIN}${getRedirectParam(location.pathname)}`);
  };

  return (
    <Box sx={{ mt: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: t("jobsPage.breadcrumbHome"), href: "/" },
          {
            label: isOpportunitiesPath
              ? t("jobsPage.tabOpportunities")
              : t("jobsPage.breadcrumbJobs"),
          },
        ]}
      />

      {/* Unified Editorial Masthead */}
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
            color: "primary.main",
            mb: 0.75,
          }}
        >
          RWANDA CAREER DIRECTORY · JOBS &amp; OPPORTUNITIES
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
      </Box>

      <Box data-testid="unified-jobs-opportunities-board">
        <Box sx={{ mb: 3 }} data-testid="jobs-opportunities-map-section">
          <OrganisationsMap
            compact
            hideFilters
            hideOrganisations
            hideDirectory
            jobSpotFilter="all"
            defaultShow="jobs"
            title={t("jobsPage.mapTitle")}
            subtitle={t("jobsPage.mapSubtitle")}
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
          <RwandaOpportunitiesHub defaultKind={initialKind} />
        </Box>

        {isJobSeeker && (
          <Box sx={{ mt: 4 }}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 700,
                mb: 2,
              }}
            >
              {t("jobsPage.suggestedJobs")}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <SuggestedJobPostCard fullWidth />
              </Grid>
            </Grid>
          </Box>
        )}

        <Box sx={{ mt: 4 }}>
          <DailyJobAlertsBox source="jobs_page" variant="full" />
        </Box>

        <Box sx={{ mt: 4 }}>
          <DirectJobsCommunityBanner />
        </Box>
      </Box>

      <Box sx={{ mt: 4 }}>
        <AppIntroductionCard />
      </Box>
    </Box>
  );
};

export default JobPage;
