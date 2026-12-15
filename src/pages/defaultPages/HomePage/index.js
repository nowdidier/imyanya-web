import * as React from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import TipsAndUpdatesIcon from "@mui/icons-material/TipsAndUpdates";
import SearchIcon from "@mui/icons-material/Search";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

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
import UserRatingsHub from "../../../components/UserRatingsHub";
import JobByCategory from "../../components/defaults/JobByCategory";
import FilterJobPostCard from "../../components/defaults/FilterJobPostCard";
import SuggestedJobPostCard from "../../components/defaults/SuggestedJobPostCard";
import SignupNudge from "../../../components/SignupNudge";
import SeoContent from "../../../components/SeoContent";
import RwandaOpportunitiesHub from "../../../components/RwandaOpportunitiesHub";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";
import OrganisationsMap from "../../../components/OrganisationsMap";
import DailyJobAlertsBox from "../../../components/DailyJobAlertsBox";
import careerCvStudioImg from "../../../assets/images/home_career_cv_studio_1796380082848.jpg";

export default function HomePage() {
  TabTitle(`Jobs in Rwanda | Kigali Vacancies, NGOs & Internships | ${APP_NAME}`);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const nav = useNavigate();
  const { t } = useLanguage();
  const isGuest = !isAuthenticated;

  return (
    <>
      {/* 1. Live Vacancies Map + Urgent Roles */}
      <Box sx={{ mt: { xs: 4, md: 6 } }} data-testid="home-map-section">
        <OrganisationsMap
          compact
          hideFilters
          hideDirectory
          defaultShow="jobs"
          title={t("jobsPage.mapVacanciesTitle")}
          subtitle={t("jobsPage.mapVacanciesSubtitle")}
        />
      </Box>

      <Box sx={{ mt: { xs: 6, md: 8 } }}>
        <Card
          variant="outlined"
          sx={{
            borderRadius: 3,
            overflow: "hidden",
            bgcolor: "background.paper",
          }}
        >
          <Box
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              borderBottom: "1px solid",
              borderColor: "divider",
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc",
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2,
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255, 152, 0, 0.16)"
                      : "#fff7ed",
                  border: "1px solid",
                  borderColor: "warning.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "warning.dark",
                  flexShrink: 0,
                }}
              >
                <AccessTimeIcon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="h5" component="h2" fontWeight={800} color="text.primary">
                  {t("home.urgentTitle")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("home.urgentSubtitle")}
                </Typography>
              </Box>
            </Stack>

            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
              variant="text"
              size="small"
              endIcon={<ArrowForwardIcon fontSize="small" />}
              sx={{ fontWeight: 700, flexShrink: 0 }}
            >
              {t("home.viewAllJobs")}
            </Button>
          </Box>
          <CardContent sx={{ p: { xs: 1.5, sm: 2.5, md: 3 } }}>
            <FilterJobPostCard params={{ isUrgent: true }} />
          </CardContent>
        </Card>
      </Box>

      {/* 2. Open-Source Live Opportunities + Verified Companies & Categories */}
      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <RwandaOpportunitiesHub compact showOpenHubLink />
      </Box>

      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <SectionHeader
          eyebrow={t("home.eyebrowEmployers")}
          title={t("home.titleEmployers")}
          subtitle={
            <>
              Browse verified businesses registered and actively operating across Rwanda — inspect maps, sectors, open roles, and{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}?view=rppa`}
                sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none" }}
              >
                official RPPA contractors with RRA TIN lookup
              </Typography>
              .
            </>
          }
          action={
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}?view=rppa`}
                variant="text"
                sx={{ fontWeight: 700, textTransform: "none", whiteSpace: "nowrap" }}
              >
                RPPA TIN Directory
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`}
                variant="outlined"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 700, textTransform: "none", whiteSpace: "nowrap" }}
              >
                {t("home.exploreCompanies")}
              </Button>
            </Stack>
          }
        />
        <AllCompaniesCarousel />
      </Box>

      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <SectionHeader
          eyebrow={t("home.eyebrowCareers")}
          title={t("home.titleCareers")}
          subtitle={
            <>
              Browse Rwanda&apos;s most active sectors and jump directly into open roles
              matching your field.
            </>
          }
        />
        <CareerCarousel />
      </Box>

      {/* 3. Recommended Jobs (Auth) + Latest Rwanda Vacancies */}
      {isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER && (
        <Box sx={{ mt: { xs: 6, md: 9 } }}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              bgcolor: "background.paper",
            }}
          >
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                py: 2,
                borderBottom: "1px solid",
                borderColor: "divider",
                bgcolor: (theme) =>
                  theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <TipsAndUpdatesIcon color="primary" />
              <Typography variant="h5" component="h2" fontWeight={800} color="text.primary">
                {t("home.recommendedTitle")}
              </Typography>
            </Box>
            <CardContent sx={{ p: { xs: 1.5, sm: 2.5, md: 3 } }}>
              <SuggestedJobPostCard />
            </CardContent>
          </Card>
        </Box>
      )}

      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <SectionHeader
          eyebrow={t("home.eyebrowAllJobs")}
          title={t("home.titleLatestJobs")}
          subtitle={
            <>
              Fresh direct vacancies across Kigali and every province. Use filters on{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                Jobs in Rwanda
              </Typography>{" "}
              to narrow by RWF salary, experience, or contract type.
            </>
          }
          action={
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
              variant="contained"
              startIcon={<SearchIcon />}
              sx={{ fontWeight: 700 }}
            >
              {t("home.viewAllJobs")}
            </Button>
          }
        />
        <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, borderRadius: 3 }}>
          <FilterJobPostCard params={{}} />
        </Card>
      </Box>

      {/* 4. How Imyanya Works (Asymmetric Studio Split) + Direct Community & Paid MoMo Assistance Bento */}
      <Box sx={{ mt: { xs: 7, md: 10 } }}>
        <SectionHeader
          eyebrow={t("home.eyebrowHow")}
          title={t("home.titleHow")}
          subtitle={
            <>
              From search to signed contract in four practical steps — plus our{" "}
              <Typography
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`}
                sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}
              >
                free CV &amp; Cover Letter Builders
              </Typography>{" "}
              to help your applications stand out.
            </>
          }
        />

        <Grid container spacing={3} alignItems="stretch">
          <Grid item xs={12} md={5}>
            <Box
              sx={{
                position: "relative",
                borderRadius: 3,
                overflow: "hidden",
                height: "100%",
                minHeight: { xs: 280, md: 360 },
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "#17113b",
              }}
            >
              <Box
                component="img"
                src={careerCvStudioImg}
                alt="Rwandan job seeker preparing applications and CV in bright workspace"
                loading="lazy"
                sx={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(15,23,42,0.08) 25%, rgba(15,23,42,0.90) 100%)",
                }}
              />
              <Box
                sx={{
                  position: "relative",
                  zIndex: 2,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  p: { xs: 2.5, sm: 3.5 },
                  color: "#ffffff",
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#fbbf24",
                    mb: 0.75,
                  }}
                >
                  CANDIDATE TOOLKIT
                </Typography>
                <Typography variant="h5" fontWeight={700} color="#ffffff" sx={{ lineHeight: 1.25 }}>
                  Build a tailored CV &amp; appear on Give Directly
                </Typography>
                <Stack direction="row" spacing={1.25} sx={{ mt: 2, flexWrap: "wrap", rowGap: 1 }}>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                    variant="contained"
                    size="medium"
                    sx={{
                      "&&": {
                        bgcolor: "#ffffff",
                        color: "#17113b",
                        backgroundImage: "none",
                      },
                      "&&:hover": {
                        bgcolor: "#f1f5f9",
                      },
                    }}
                  >
                    {t("home.buildCv")}
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.TALENT}`}
                    variant="outlined"
                    size="medium"
                    startIcon={<PersonPinCircleIcon />}
                    sx={{
                      color: "#ffffff",
                      borderColor: "rgba(255,255,255,0.65)",
                      "&:hover": {
                        borderColor: "#ffffff",
                        bgcolor: "rgba(255,255,255,0.12)",
                      },
                    }}
                  >
                    {t("nav.talent")}
                  </Button>
                </Stack>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} md={7}>
            <Grid container spacing={2} sx={{ height: "100%" }}>
              {rwandaJobSearchSteps.map((step, index) => (
                <Grid item xs={12} sm={6} key={step.title}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      borderRadius: 2.5,
                      bgcolor: "background.paper",
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 13,
                          fontWeight: 700,
                          color: "primary.main",
                          mb: 1.25,
                        }}
                      >
                        0{index + 1}
                      </Typography>
                      <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                        {step.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                        {step.body}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>

      <Box sx={{ mt: { xs: 5, md: 7 } }}>
        <Grid container spacing={3} alignItems="stretch">
          <Grid item xs={12} md={5}>
            <DirectJobsCommunityBanner />
          </Grid>
          <Grid item xs={12} md={7}>
            <Card
              variant="outlined"
              data-testid="home-editorial-resources-card"
              sx={{
                height: "100%",
                borderRadius: 3,
                bgcolor: "background.paper",
              }}
            >
              <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                <Typography
                  variant="overline"
                  color="primary"
                  fontWeight={800}
                  sx={{ letterSpacing: 1.2 }}
                >
                  EDITORIAL GUIDES &amp; FREE CANDIDATE TOOLS
                </Typography>
                <Typography variant="h5" fontWeight={800} sx={{ mt: 0.25, mb: 1 }}>
                  Essential Rwanda Career, PAYE Tax &amp; Labour Law Resources
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, mb: 2 }}>
                  Searching, applying directly, building a CV, and running salary tax estimates on
                  Imyanya are 100% free. Read our Kigali editorial desk&apos;s flagship guides or
                  explore optional 1-on-1 application writing packages separately.
                </Typography>
                <Grid container spacing={1.5} sx={{ mb: 2.25 }}>
                  {[
                    {
                      title: "Kigali Salary & Cost of Living",
                      to: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/cost-of-living-rwanda-salary`,
                    },
                    {
                      title: "How to Write a Rwanda CV",
                      to: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/how-to-write-a-winning-cv-for-rwanda-jobs`,
                    },
                    {
                      title: "MIFOTRA & NGO Jobs Guide",
                      to: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/government-ngo-jobs-rwanda-guide`,
                    },
                    {
                      title: "RRA Tax Guide for Freelancers",
                      to: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/rra-tax-guide-freelancers-small-businesses-rwanda`,
                    },
                  ].map((guide) => (
                    <Grid item xs={12} sm={6} key={guide.to}>
                      <Button
                        component={RouterLink}
                        to={guide.to}
                        variant="outlined"
                        fullWidth
                        endIcon={<ArrowForwardIcon fontSize="small" />}
                        sx={{
                          justifyContent: "space-between",
                          textTransform: "none",
                          fontWeight: 700,
                          py: 1,
                          borderRadius: 2,
                        }}
                      >
                        {guide.title}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
                <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
                    variant="contained"
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}
                  >
                    Read All 135+ Career Guides
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.PAID_SERVICES}`}
                    variant="text"
                    size="small"
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Optional Concierge Writing Services →
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* 5. Community Proof, Discovery Strip, Real Estate Videos & SEO Directory */}
      <Box
        sx={{
          borderRadius: 3,
          p: { xs: 3, sm: 4 },
          mt: { xs: 6, md: 8 },
          bgcolor: (theme) =>
            theme.palette.mode === "dark" ? "#0f172a" : "#17113b",
          color: "#ffffff",
          border: "1px solid",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(148,163,184,0.22)"
              : "rgba(255,255,255,0.1)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={3}
          alignItems={{ md: "center" }}
        >
          <Box sx={{ maxWidth: 660 }}>
            <Typography
              variant="h4"
              component="h2"
              fontWeight={800}
              sx={{ color: "#ffffff", textWrap: "balance" }}
            >
              {t("home.ctaBannerTitle")}
            </Typography>
            <Typography sx={{ color: "rgba(255,255,255,0.82)", mt: 0.75, lineHeight: 1.6 }}>
              {t("home.ctaBannerSubtitle")}
            </Typography>
          </Box>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ flexShrink: 0 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<SearchIcon />}
              onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
              sx={{
                "&&": {
                  bgcolor: "#ff9800",
                  color: "#17113b",
                  backgroundImage: "none",
                },
                "&&:hover": {
                  bgcolor: "#ffb74d",
                },
              }}
            >
              {t("home.viewAllJobs")}
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<WorkOutlineIcon />}
              onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}`)}
              sx={{
                color: "#ffffff",
                borderColor: "rgba(255,255,255,0.55)",
                textTransform: "none",
                whiteSpace: "nowrap",
                "&:hover": {
                  borderColor: "#ffffff",
                  bgcolor: "rgba(255,255,255,0.08)",
                },
              }}
            >
              {t("home.exploreCompanies")}
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Box id="daily-job-alerts" sx={{ mt: { xs: 5, md: 7 }, scrollMarginTop: 96 }}>
        <DailyJobAlertsBox source="home_page" />
      </Box>

      {isGuest && (
        <Box sx={{ mt: { xs: 5, md: 7 } }}>
          <SignupNudge variant="banner" />
        </Box>
      )}

      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <UserRatingsHub />
      </Box>

      <Box sx={{ mt: { xs: 6, md: 9 } }}>
        <Card
          variant="outlined"
          sx={{
            backgroundColor: "background.paper",
            borderRadius: 3,
          }}
        >
          <JobByCategory />
        </Card>
      </Box>

      <Divider sx={{ mt: 6, mb: 4 }} />

      <Box sx={{ pb: 2 }}>
        <SeoContent />
      </Box>
    </>
  );
}
