import * as React from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  Typography,
  Button,
} from "@mui/material";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import SearchIcon from "@mui/icons-material/Search";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";

import { TabTitle } from "../../../utils/generalFunction";
import {
  ROLES_NAME,
  ROUTES,
  APP_NAME,
} from "../../../configs/constants";
import { rwandaJobSearchSteps } from "../../../data/rwandaCareerContent";
import { useLanguage } from "../../../contexts/LanguageContext";
import AllCompaniesCarousel from "../../../components/AllCompaniesCarousel";
import SectionHeader from "../../../components/SectionHeader";
import CareerCarousel from "../../../components/CareerCarousel";
import FeedbackCarousel from "../../../components/FeedbackCarousel";
import JobByCategory from "../../components/defaults/JobByCategory";
import FilterJobPostCard from "../../components/defaults/FilterJobPostCard";
import SuggestedJobPostCard from "../../components/defaults/SuggestedJobPostCard";
import YouTubeVideoSection from "../../../components/YouTubeVideoSection";
import TicketsPromo from "../../../components/TicketsPromo";
import SignupNudge from "../../../components/SignupNudge";
import SeoContent from "../../../components/SeoContent";
import NeedHelpSubscribe from "../../../components/NeedHelpSubscribe";
import RwandaOpportunitiesHub from "../../../components/RwandaOpportunitiesHub";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";
import OrganisationsMap from "../../../components/OrganisationsMap";

export default function HomePage() {
  TabTitle(`Jobs in Rwanda | Kigali Vacancies, NGOs & Internships | ${APP_NAME}`);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const nav = useNavigate();
  const { t } = useLanguage();
  const isGuest = !isAuthenticated;

  return (
    <>
      <Box sx={{ mt: 4 }} data-testid="home-map-section">
        <OrganisationsMap
          compact
          hideFilters
          hideDirectory
          defaultShow="jobs"
          title={t("jobsPage.mapVacanciesTitle")}
          subtitle={t("jobsPage.mapVacanciesSubtitle")}
        />
      </Box>
      {isGuest && (
        <Box sx={{ mt: 4 }}>
          <SignupNudge variant="banner" />
        </Box>
      )}
      <Box sx={{ mt: 8 }}>
        <SectionHeader
          eyebrow={t("home.eyebrowEmployers")}
          title={t("home.titleEmployers")}
          subtitle={
            <>
              Top employers first, then every employer on {APP_NAME} in one place —
              click any logo to open its profile and see all its open roles, or{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                view all companies hiring in Rwanda
              </Typography>
              .
            </>
          }
        />
        <AllCompaniesCarousel />
      </Box>

      <Box sx={{ mt: 10 }}>
        <Card variant="outlined" sx={{ boxShadow: 0, overflow: "hidden" }}>
          <CardHeader
            avatar={
              <Avatar sx={{ bgcolor: "white" }} aria-label="urgent">
                <AccessTimeIcon color="secondary" />
              </Avatar>
            }
            title={
              <Typography variant="h5" sx={{ color: "white", fontWeight: 800 }}>
                {t("home.urgentTitle")}
              </Typography>
            }
            subheader={
              <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.85)" }}>
                {t("home.urgentSubtitle")}
              </Typography>
            }
            sx={{
              backgroundImage:
                "linear-gradient(120deg, #2f1578 0%, #441da0 45%, #6d28d9 100%)",
              p: { xs: 0.75, sm: 1, md: 1.5, lg: 1.5, xl: 1.5 },
            }}
          />
          <CardContent>
            <Box sx={{ p: { xs: 0, sm: 0, md: 0, lg: 2, xl: 2 } }}>
              <FilterJobPostCard
                params={{
                  isUrgent: true,
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 10 }}>
        <RwandaOpportunitiesHub compact showOpenHubLink />
      </Box>

      <Box sx={{ mt: 6 }}>
        <DirectJobsCommunityBanner />
      </Box>

      <Box sx={{ mt: 10 }}>
        <SectionHeader
          eyebrow={t("home.eyebrowCareers")}
          title={t("home.titleCareers")}
          subtitle={
            <>
              Browse the most active career areas and jump straight into the jobs that fit your background.
              You can also see{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                which companies are hiring
              </Typography>
              .
            </>
          }
        />
        <CareerCarousel />
      </Box>

      <Box sx={{ mt: 10 }}>
        <SectionHeader
          eyebrow={t("home.eyebrowHow")}
          title={t("home.titleHow")}
          subtitle={
            <>
              From search to signed offer — follow these four steps, then read the
              full{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.CAREER_GUIDE}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                Rwanda Career Guide
              </Typography>{" "}
              for CV templates, interview preparation, and salary advice.
            </>
          }
        />
        <Grid container spacing={2}>
          {rwandaJobSearchSteps.map((step, index) => (
            <Grid item xs={12} sm={6} md={3} key={step.title}>
              <Card
                variant="outlined"
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  "&:hover": {
                    transform: "translateY(-4px)",
                    boxShadow: (theme) => theme.customShadows.medium,
                  },
                }}
              >
                <CardContent>
                  <Avatar
                    sx={{
                      backgroundImage:
                        "linear-gradient(135deg, #441da0 0%, #6d28d9 60%, #8b5cf6 100%)",
                      color: "white",
                      fontWeight: 800,
                      mb: 1.5,
                      boxShadow: "0 6px 16px -6px rgba(109, 40, 217, 0.55)",
                    }}
                  >
                    {index + 1}
                  </Avatar>
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                    {step.body}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
            variant="contained"
            color="primary"
            size="large"
            startIcon={<SearchIcon />}
          >
            {t("home.browseJobs")}
          </Button>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
            variant="outlined"
            color="primary"
            size="large"
          >
            {t("home.buildCv")}
          </Button>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TALENT}`}
            variant="outlined"
            color="info"
            size="large"
            startIcon={<PersonPinCircleIcon />}
          >
            {t("nav.talent")}
          </Button>
        </Box>
      </Box>

      {isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER && (
        <Box sx={{ mt: 10 }}>
          <Card variant="outlined">
            <CardHeader
              avatar={
                <Avatar sx={{ bgcolor: "white" }} aria-label="recommended">
                  <TipsAndUpdatesIcon color="secondary" />
                </Avatar>
              }
              title={
                <Typography variant="h5" sx={{ color: "primary.main", fontWeight: 700 }}>
                  {t("home.recommendedTitle")}
                </Typography>
              }
              sx={{
                backgroundImage: `url('${require("../../../assets/images/banner-explore.png")}')`,
                backgroundSize: "cover",
                backgroundRepeat: "no-repeat",
                p: { xs: 0.75, sm: 1, md: 1.5, lg: 1.5, xl: 1.5 },
              }}
            />
            <CardContent
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(30, 58, 138, 0.2)"
                    : "#e0f0ff",
              }}
            >
              <Box sx={{ p: { xs: 0, sm: 0, md: 0, lg: 2, xl: 2 } }}>
                <SuggestedJobPostCard />
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}

      <Box sx={{ mt: 10 }}>
        <SectionHeader
          eyebrow={t("home.eyebrowAllJobs")}
          title={t("home.titleLatestJobs")}
          subtitle={
            <>
              Browse all available opportunities across Rwanda. Use filters and search on the{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                jobs in Rwanda
              </Typography>{" "}
              page to find the right match.
            </>
          }
          action={
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
              variant="contained"
              startIcon={<SearchIcon />}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "20px", boxShadow: "none" }}
            >
              {t("home.viewAllJobs")}
            </Button>
          }
        />
        <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2, md: 3 }, borderRadius: 3 }}>
          <FilterJobPostCard params={{}} />
        </Card>
      </Box>

      <Box sx={{ mt: 8 }}>
        <NeedHelpSubscribe
          title="Need help applying or hiring? (Paid Service — Not Free)"
          subtitle="Any hands-on work by our team must be paid first via MTN MoMo Pay 156833 & QR (imyanya (Didier iradukunda)). Attach your Transaction ID or receipt — we only reply to who paid."
          source="home"
        />
      </Box>

      <Box
        sx={{
          borderRadius: 4,
          p: 4,
          mt: 8,
          backgroundImage: `url('${require("../../../assets/images/banner-explore-pc.png")}')`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          boxShadow: (theme) => theme.customShadows.glow,
          border: "1px solid rgba(109, 40, 217, 0.2)",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          spacing={2}
          alignItems={{ sm: "center" }}
        >
          <Box>
            <Typography fontSize={{ xs: 24, sm: 32 }} fontWeight="bold" color="white">
              {t("home.ctaBannerTitle")}
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.9)", mt: 0.5 }}>
              {t("home.ctaBannerSubtitle")}
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              variant="contained"
              color="primary"
              size="large"
              startIcon={<SearchIcon />}
              onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
            >
              {t("home.viewAllJobs")}
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<WorkOutlineIcon />}
              onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}`)}
              sx={{ color: "white", borderColor: "rgba(255,255,255,0.7)", "&:hover": { borderColor: "white" } }}
            >
              {t("home.exploreCompanies")}
            </Button>
          </Stack>
        </Stack>
      </Box>

      {isGuest && (
        <Box sx={{ mt: 6 }}>
          <SignupNudge variant="banner" />
        </Box>
      )}

      <Box sx={{ mt: 6 }}>
        <TicketsPromo variant="banner" />
      </Box>

      <Box sx={{ mt: 10 }}>
        <YouTubeVideoSection
          title="Places for sale on video"
          subtitle="Watch recent Imyanya videos for plots, houses, land, and places for sale in Rwanda."
          maxVideos={6}
          contactLabel="Ask about this place"
          contactMessagePrefix="Hello Imyanya, I am interested in this plot/place for sale."
          tagLabel="Place for sale"
        />
      </Box>

      <Box sx={{ mt: 10 }}>
        <SectionHeader
          eyebrow={t("home.eyebrowCommunity")}
          title={t("home.ratingsTitle")}
          subtitle={t("home.ratingsSubtitle")}
        />
        <FeedbackCarousel />
      </Box>

      <Box sx={{ mt: 10 }}>
        <Box
          sx={{
            backgroundColor: "background.paper",
            borderRadius: 2,
          }}
        >
          <JobByCategory />
        </Box>
      </Box>

      <Box sx={{ mt: 6 }}>
        <SeoContent />
      </Box>
    </>
  );
}
