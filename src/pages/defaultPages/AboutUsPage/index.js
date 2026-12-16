import React from "react";
import { Box, Button, Card, Container, Divider, Grid, Link, Stack, Typography } from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { Link as RouterLink } from "react-router-dom";

import { TabTitle } from "../../../utils/generalFunction";
import AppIntroductionCard from "../../../components/AppIntroductionCard";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import { APP_NAME, ROUTES } from "../../../configs/constants";
import { useLanguage } from "../../../contexts/LanguageContext";

const AboutUsPage = () => {
  const { t } = useLanguage();
  TabTitle(`About ${APP_NAME} | Jobs, Salary Tools & Career Guides in Rwanda`);

  const features = [
    {
      title: "Verified vacancies & company data",
      icon: WorkOutlineIcon,
      description:
        "Browse jobs across Kigali and upcountry districts alongside verified employers and officially registered RPPA businesses with RRA TIN lookup and RDB verification links.",
    },
    {
      title: "Free CV, cover letter & tax calculators",
      icon: PersonOutlineIcon,
      description:
        "Prepare Word (.docx) CVs, tailored cover letters, and exact net-to-gross RRA PAYE & RSSB payroll breakdowns free without mandatory registration.",
    },
    {
      title: "Rwanda regional coverage & maps",
      icon: LocationOnOutlinedIcon,
      description:
        "Explore opportunities in Kigali, Huye, Musanze, Rubavu, Muhanga, Rusizi, and Nyagatare on our interactive Rwanda jobs & talent map.",
    },
    {
      title: "60+ verified editorial guides",
      icon: NotificationsNoneIcon,
      description:
        "Read curated guides written in Kigali covering MIFOTRA e-Recruitment, HEC degree equivalence, Rwanda Labour Law N° 66/2018, and entrepreneurship.",
    },
  ];

  const contentStandards = [
    {
      title: "Independent Kigali editorial desk",
      description:
        "Imyanya (imyanya.rw) is operated from Kigali, Rwanda. Our editorial team produces original salary, tax, legal, and job-search guides referenced against RRA, RSSB, RDB, and MIFOTRA publications.",
    },
    {
      title: "100% free core candidate tools",
      description:
        "Searching jobs, creating accounts, applying directly to employers, generating CVs, running PAYE calculations, and browsing business registries are completely free for candidates.",
    },
    {
      title: "Verification, privacy & transparency",
      description:
        "We actively review reported listings under our Verification and Correction policies and publish clear editorial and advertising disclosures on all public pages.",
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 5 }}>
        <SeoBreadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "About us" }]}
        />

        <Box sx={{ mb: 5 }}>
          <Typography variant="h3" component="h1" fontWeight={800} sx={{ mb: 1.5, color: "text.primary" }}>
            {t("pages.aboutTitle")}
          </Typography>
          <Typography sx={{ maxWidth: 880, color: "text.secondary", lineHeight: 1.8 }}>
            <strong>{APP_NAME} (imyanya.rw)</strong> is a Rwanda-based career, business intelligence,
            and digital utility platform published from Kigali. Since launch, our mission has been
            to equip Rwandan job seekers, graduates, employers, and entrepreneurs with reliable daily
            vacancies, free payroll and CV calculators, transparent RPPA vendor data, and original
            career guides tailored to Rwanda&apos;s employment and regulatory landscape.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 2.5 }}>
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
              variant="contained"
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "20px", boxShadow: "none" }}
            >
              Browse jobs in Rwanda
            </Button>
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
              variant="outlined"
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "20px" }}
            >
              Read verified career guides
            </Button>
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`}
              variant="outlined"
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "20px" }}
            >
              Try free salary &amp; CV tools
            </Button>
          </Stack>
        </Box>

        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 2.5 }}>
            Who runs {APP_NAME} &amp; what we stand for
          </Typography>
          <Grid container spacing={3}>
            {contentStandards.map((item) => (
              <Grid item xs={12} md={4} key={item.title}>
                <Card variant="outlined" sx={{ height: "100%", p: 3, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    {item.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Box sx={{ mb: 6 }}>
          <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 2.5 }}>
            Core platform pillars
          </Typography>
          <Grid container spacing={3}>
            {features.map((feature) => (
              <Grid item xs={12} sm={6} md={3} key={feature.title}>
                <Card variant="outlined" sx={{ height: "100%", p: 2.5, borderRadius: 2 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: "primary.background",
                      color: "primary.main",
                      mb: 1.5,
                    }}
                  >
                    <feature.icon />
                  </Box>
                  <Typography variant="h6" sx={{ mb: 1, fontSize: "1.05rem", fontWeight: 700 }}>
                    {feature.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7, fontSize: "0.95rem" }}>
                    {feature.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Card variant="outlined" sx={{ p: 3, borderRadius: 2, mb: 4 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <VerifiedUserOutlinedIcon color="primary" />
            <Typography variant="h5" fontWeight={700}>
              Publisher Information, Editorial Governance &amp; Contact
            </Typography>
          </Stack>
          <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 2 }}>
            Operated from Kigali, Rwanda by Imyanya (Didier Iradukunda &amp; Editorial Contributors).
            For editorial inquiries, employer account verification, privacy requests, or error
            corrections, email{" "}
            <Link href="mailto:nowdidier@gmail.com" underline="hover" fontWeight={700}>
              nowdidier@gmail.com
            </Link>{" "}
            or review our public governance policies below:
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" flexWrap="wrap" gap={2}>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}`} underline="hover" fontWeight={700}>
              Editorial Policy
            </Link>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.VERIFICATION_POLICY}`} underline="hover" fontWeight={700}>
              Verification Policy
            </Link>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.CORRECTION_POLICY}`} underline="hover" fontWeight={700}>
              Correction Policy
            </Link>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.PRIVACY_POLICY}`} underline="hover" fontWeight={700}>
              Privacy Policy
            </Link>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.TERMS_OF_USE}`} underline="hover" fontWeight={700}>
              Terms of Use
            </Link>
            <Link component={RouterLink} to={`/${ROUTES.JOB_SEEKER.CONTACT}`} underline="hover" fontWeight={700}>
              Contact Support
            </Link>
          </Stack>
        </Card>

        <Box sx={{ mt: 2 }}>
          <AppIntroductionCard />
        </Box>
      </Box>
    </Container>
  );
};

export default AboutUsPage;
