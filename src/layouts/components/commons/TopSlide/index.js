import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Box, Grid, Link, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import HomeSearch from '../../../../pages/components/defaults/HomeSearch';
import myjobService from '../../../../services/myjobService';
import { BANNER_TYPES, ROUTES } from '../../../../configs/constants';
import { searchJobPost } from '../../../../redux/filterSlice';
import { useLanguage } from '../../../../contexts/LanguageContext';
import heroKigaliWorkspace from '../../../../assets/images/hero_kigali_workspace_1796380082088.jpg';

const TRENDING = [
  "Kigali jobs",
  "NGO jobs",
  "Internships",
  "Remote jobs",
  "Accounting",
  "Teaching",
];

const TopSlide = () => {
  const [banners, setBanners] = React.useState([]);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { t } = useLanguage();

  const trustItems = [
    t("hero.trustFree"),
    t("hero.trustVerified"),
    t("hero.trustDaily"),
  ];

  const pathways = [
    {
      index: "01 · JOBS & OPPORTUNITIES",
      title: t("jobsPage.title") || "Jobs & Opportunities in Rwanda",
      desc: "Direct Rwanda employer vacancies, NGO roles, scholarships, grants, tenders & remote work in one feed",
      to: `/${ROUTES.JOB_SEEKER.JOBS_EN}`,
      highlight: true,
    },
    {
      index: "02 · REGISTERED EMPLOYERS",
      title: t("nav.company") || "Companies & RPPA Contractors",
      desc: "Browse hiring organisations, company maps & official RPPA contractors with RRA TIN lookup",
      to: `/${ROUTES.JOB_SEEKER.COMPANY_EN}`,
    },
    {
      index: "03 · FREE CAREER TOOLS",
      title: t("nav.makeCvCl") || "Free CV, Cover Letter & PAYE Tools",
      desc: "Build Word/PDF CVs, calculate RRA net salary & benchmark Kigali living costs free",
      to: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
    },
    {
      index: "04 · COMPANIES & TALENT",
      title: t("nav.talent") || "Give Directly & Companies",
      desc: "Verified employers, hiring organizations & signed-up public talent profiles",
      to: `/${ROUTES.JOB_SEEKER.TALENT}`,
    },
  ];

  React.useEffect(() => {
    const getBanners = async () => {
      try {
        const resData = await myjobService.getBanners({ type: BANNER_TYPES.HOME });
        const data = resData?.data || [];
        setBanners(data);
      } catch (error) {
        console.error(error);
      }
    };

    getBanners();
  }, []);

  const handleTrending = (kw) => {
    dispatch(searchJobPost({ kw, cityId: "", careerId: "" }));
    try {
      localStorage.setItem("myjob_search_history", JSON.stringify([kw]));
    } catch (e) {
      // ignore
    }
    nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`);
  };

  const featuredBanner = banners[0] || null;
  const heroPhotoSrc = heroKigaliWorkspace;

  return (
    <Box
      component="section"
      aria-label="Find jobs in Rwanda — search"
      sx={{
        mt: { xs: 0, md: 2.5 },
        borderRadius: { xs: 0, md: 3 },
        overflow: "hidden",
        bgcolor: (theme) =>
          theme.palette.mode === "dark" ? "#111827" : "#ffffff",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: (theme) => theme.customShadows.medium,
      }}
    >
      <Grid container alignItems="stretch">
        <Grid item xs={12} md={7} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Box sx={{ px: { xs: 2.25, sm: 4, md: 5 }, py: { xs: 3, sm: 4, md: 4.5 } }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: "#16a34a",
                  display: "inline-block",
                }}
              />
              <Typography
                component="span"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "primary.main",
                }}
              >
                {t("hero.badge")}
              </Typography>
            </Stack>

            <Typography
              component="h1"
              variant="h1"
              sx={{
                color: "text.primary",
                fontWeight: 800,
                lineHeight: 1.08,
                fontSize: { xs: "2rem", sm: "2.65rem", md: "3.1rem" },
                letterSpacing: "-0.03em",
                textWrap: "balance",
              }}
            >
              {t("hero.titlePrefix")}{" "}
              <Box
                component="span"
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#ffb74d" : "#441da0",
                }}
              >
                {t("hero.titleHighlight")}
              </Box>
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: "text.secondary",
                mt: 1.5,
                mb: 2.5,
                fontSize: { xs: "0.95rem", sm: "1.05rem" },
                lineHeight: 1.6,
                maxWidth: 580,
              }}
            >
              {t("hero.subtitle")}
            </Typography>

            <HomeSearch />

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mt: 2, flexWrap: "wrap", rowGap: 0.75 }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <TrendingUpIcon sx={{ fontSize: 14, color: "primary.main" }} />
                {t("hero.trending")}
              </Typography>
              {TRENDING.map((kw, index) => (
                <React.Fragment key={kw}>
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => handleTrending(kw)}
                    sx={{
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: "text.primary",
                      cursor: "pointer",
                      "&:hover": { color: "primary.main" },
                    }}
                  >
                    {kw}
                  </Link>
                  {index < TRENDING.length - 1 && (
                    <Typography variant="caption" color="text.disabled" aria-hidden="true">
                      ·
                    </Typography>
                  )}
                </React.Fragment>
              ))}
            </Stack>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={{ xs: 1, sm: 2 }}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
              sx={{
                mt: 2.5,
                pt: 2,
                borderTop: "1px solid",
                borderColor: "divider",
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                {trustItems.map((item) => (
                  <Stack key={item} direction="row" spacing={0.5} alignItems="center">
                    <VerifiedOutlinedIcon sx={{ fontSize: 15, color: "success.main" }} />
                    <Typography variant="caption" fontWeight={600} color="text.secondary">
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <Link
                component={RouterLink}
                to={`/${ROUTES.AUTH.REGISTER}`}
                underline="none"
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  color: "primary.main",
                  whiteSpace: "nowrap",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                {t("hero.joinFree")}
              </Link>
            </Stack>
          </Box>
        </Grid>

        <Grid item xs={12} md={5}>
          <Box
            sx={{
              position: "relative",
              height: "100%",
              minHeight: { xs: 240, sm: 300, md: 420 },
              bgcolor: "#1e1b4b",
              backgroundImage: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
            }}
          >
            <Box
              component="img"
              src={heroPhotoSrc}
              alt="Modern career workspace overlooking Kigali, Rwanda"
              sx={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(15,23,42,0.06) 20%, rgba(15,23,42,0.84) 100%)",
                pointerEvents: "none",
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
                  mb: 0.5,
                }}
              >
                KIGALI · RWANDA
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  color: "#ffffff",
                  fontWeight: 700,
                  lineHeight: 1.25,
                  textShadow: "0 1px 12px rgba(0,0,0,0.4)",
                }}
              >
                Direct vacancies, global scholarships &amp; verified Rwandan employers.
              </Typography>
              {featuredBanner?.buttonLink && (
                <Link
                  href={featuredBanner.buttonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{
                    mt: 1,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.5,
                    color: "#e2e8f0",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {featuredBanner?.title || "View featured campaign"}
                  <OpenInNewIcon sx={{ fontSize: 14 }} />
                </Link>
              )}
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: (theme) =>
            theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc",
        }}
      >
        {pathways.map((item, idx) => (
          <Box
            key={item.index}
            component={RouterLink}
            to={item.to}
            sx={{
              textDecoration: "none",
              color: "inherit",
              p: { xs: 2, sm: 2.5 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 0.75,
              borderTop: { xs: idx > 0 ? "1px solid" : 0, sm: idx > 1 ? "1px solid" : 0, md: 0 },
              borderLeft: { sm: idx % 2 === 1 ? "1px solid" : 0, md: idx > 0 ? "1px solid" : 0 },
              borderColor: "divider",
              transition: "background-color 0.16s ease",
              "&:hover": {
                bgcolor: (theme) => theme.palette.primary.background,
                "& .pathway-arrow": {
                  transform: "translateX(3px)",
                  color: "primary.main",
                },
              },
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography
                component="span"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "primary.main",
                }}
              >
                {item.index}
              </Typography>
              <ArrowForwardIcon
                className="pathway-arrow"
                sx={{
                  fontSize: 16,
                  color: "text.secondary",
                  transition: "transform 0.18s ease, color 0.18s ease",
                }}
              />
            </Stack>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary" sx={{ lineHeight: 1.25 }}>
              {item.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
              {item.desc}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default TopSlide;
