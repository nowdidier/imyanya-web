import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActionArea,
  Chip,
  Container,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import StarOutlineOutlinedIcon from "@mui/icons-material/StarOutlineOutlined";

import { TabTitle } from "../../../utils/generalFunction";
import { APP_NAME, ROUTES } from "../../../configs/constants";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import careerArticles from "../../../data/rwandaCareerArticles";
import { useLanguage } from "../../../contexts/LanguageContext";
import { enrichCareerArticle, evaluateArticleQuality } from "../../../utils/articleQualityUtils";
import DailyJobAlertsBox from "../../../components/DailyJobAlertsBox";
import MonetagAds from "../../../components/ads/MonetagAds";

const categoryColors = {
  "CV & Cover Letters": "primary",
  "Interview Preparation": "secondary",
  "Salary & Benefits": "success",
  "Government & NGO Jobs": "warning",
  "Career Advice": "info",
  "Industry Insights": "default",
  "Scholarships & Study": "default",
  "Internships & Entry Level": "default",
  "Job Search Strategies": "primary",
  "Professional Development": "secondary",
  "Remote Work": "success",
  "Career Transitions": "warning",
  "Workplace Skills": "info",
  "Leadership & Management": "secondary",
  Entrepreneurship: "success",
};

const FEATURED_SLUGS = [
  "cost-of-living-rwanda-salary",
  "how-to-write-a-winning-cv-for-rwanda-jobs",
  "interview-preparation-guide-rwanda",
  "ngos-development-sector-rwanda-hiring",
  "government-jobs-rwanda-how-to-apply",
  "tax-calculations-rwanda-salary",
];

const CareerAdvicePage = () => {
  const { t } = useLanguage();
  TabTitle(`${t("pages.careerAdviceTitle")} | ${APP_NAME}`);

  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [searchQuery, setSearchQuery] = React.useState("");

  const enrichedArticles = React.useMemo(() => {
    const indexableArticles = careerArticles.filter(
      (article) => evaluateArticleQuality(article).indexable
    );
    return indexableArticles.map((article) =>
      enrichCareerArticle(article, indexableArticles)
    );
  }, []);

  const featuredGuides = React.useMemo(
    () =>
      FEATURED_SLUGS.map((slug) =>
        enrichedArticles.find((a) => a.slug === slug)
      ).filter(Boolean),
    [enrichedArticles]
  );

  const allCategories = React.useMemo(
    () => [...new Set(enrichedArticles.map((a) => a.category))],
    [enrichedArticles]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredArticles = React.useMemo(
    () =>
      enrichedArticles.filter((article) => {
        const matchesCategory =
          selectedCategory === "All" || article.category === selectedCategory;
        const matchesQuery =
          !normalizedQuery ||
          article.title.toLowerCase().includes(normalizedQuery) ||
          article.excerpt.toLowerCase().includes(normalizedQuery) ||
          article.category.toLowerCase().includes(normalizedQuery);
        return matchesCategory && matchesQuery;
      }),
    [enrichedArticles, selectedCategory, normalizedQuery]
  );

  const visibleCategories = React.useMemo(
    () => [...new Set(filteredArticles.map((a) => a.category))],
    [filteredArticles]
  );

  return (
    <Container maxWidth="lg">
      <SeoBreadcrumbs
        items={[
          { label: t("nav.home"), href: "/" },
          { label: t("pages.careerAdviceTitle") },
        ]}
      />
      <Box sx={{ py: { xs: 2, md: 4 } }}>
        <Stack spacing={2} sx={{ maxWidth: 960, mb: 4 }}>
          <Typography variant="h3" component="h1" fontWeight={800}>
            {t("pages.careerAdviceTitle")}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.75 }}>
            {t("pages.careerAdviceSubtitle")}
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ xs: "flex-start", sm: "center" }}
            sx={{
              p: 1.75,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "action.hover",
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <VerifiedUserOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="body2" color="text.secondary">
                <strong>{enrichedArticles.length} Rwanda Career &amp; Regulatory Guides</strong>{" "}
                curated by the Imyanya Editorial Desk in Kigali with MIFOTRA, RRA, RSSB &amp; RDB benchmarks.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}`}
                size="small"
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                Editorial Policy
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.ABOUT_US}`}
                size="small"
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                About Us
              </Button>
            </Stack>
          </Stack>

          <Card
            variant="outlined"
            sx={{
              borderRadius: 3,
              borderColor: "divider",
              bgcolor: (theme) =>
                theme.palette.mode === "dark" ? "rgba(56, 189, 248, 0.08)" : "#f6fafe",
              mt: 1,
            }}
          >
            <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "flex-start", sm: "center" }}
                justifyContent="space-between"
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Put guides into practice with free Rwanda career tools
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Build a Word (.docx) CV, generate a cover letter, or calculate net RWF take-home
                    salary after RRA PAYE and RSSB deductions—free, with no account needed.
                  </Typography>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                    variant="contained"
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: "20px",
                      backgroundColor: "#1a73e8",
                      boxShadow: "none",
                      whiteSpace: "nowrap",
                      "&:hover": { backgroundColor: "#1b66c9", boxShadow: "none" },
                    }}
                  >
                    CV yo mu Rwanda
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`}
                    variant="outlined"
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: "20px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    All Career Tools
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Box sx={{ mb: 5 }}>
          <DailyJobAlertsBox source="career_advice" variant="full" />
        </Box>

        {featuredGuides.length > 0 && selectedCategory === "All" && !normalizedQuery && (
          <Box sx={{ mb: 5 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <StarOutlineOutlinedIcon color="primary" />
              <Typography variant="h5" component="h2" fontWeight={800}>
                Featured Rwanda Flagship Guides
              </Typography>
            </Stack>
            <Grid container spacing={2.5}>
              {featuredGuides.map((article) => (
                <Grid item xs={12} sm={6} md={4} key={`featured-${article.slug}`}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      borderRadius: 2,
                      borderColor: "primary.light",
                      bgcolor: "background.paper",
                    }}
                  >
                    <CardActionArea
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/${article.slug}`}
                      sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", textDecoration: "none", color: "inherit" }}
                    >
                      <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                        <Stack direction="row" spacing={1} sx={{ mb: 1.25 }}>
                          <Chip
                            label={article.category}
                            size="small"
                            color={categoryColors[article.category] || "default"}
                          />
                          <Chip
                            icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                            label={article.computedReadingTime || article.readingTime}
                            size="small"
                            variant="outlined"
                          />
                        </Stack>
                        <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                          {article.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65, flexGrow: 1 }}>
                          {article.excerpt}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Stack spacing={2} sx={{ mb: 4 }}>
          <TextField
            fullWidth
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Rwanda guides (e.g., PAYE, MIFOTRA, CV, scholarship, RDB, internship)..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={`All Topics (${enrichedArticles.length})`}
              clickable
              color={selectedCategory === "All" ? "primary" : "default"}
              variant={selectedCategory === "All" ? "filled" : "outlined"}
              onClick={() => setSelectedCategory("All")}
            />
            {allCategories.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                clickable
                color={selectedCategory === cat ? "primary" : "default"}
                variant={selectedCategory === cat ? "filled" : "outlined"}
                onClick={() => setSelectedCategory(cat)}
              />
            ))}
          </Stack>
        </Stack>

        {visibleCategories.length === 0 ? (
          <Card variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              No matching guides found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Clear your search filter to view all {enrichedArticles.length} Rwanda career and regulatory guides.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
            >
              Show All Guides
            </Button>
          </Card>
        ) : (
          visibleCategories.map((category) => {
            const articles = filteredArticles.filter((a) => a.category === category);
            return (
              <Box key={category} sx={{ mb: 6 }}>
                <Typography
                  variant="h5"
                  component="h2"
                  fontWeight={700}
                  sx={{ mb: 2.5 }}
                >
                  {category}
                </Typography>
                <Grid container spacing={2.5}>
                  {articles.map((article) => (
                    <Grid item xs={12} sm={6} md={4} key={article.slug}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: "100%",
                          borderRadius: 1,
                          transition: "all 0.2s ease-in-out",
                          "&:hover": {
                            borderColor: "primary.light",
                            boxShadow: (theme) => theme.customShadows?.card,
                          },
                        }}
                      >
                        <CardActionArea
                          component={RouterLink}
                          to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/${article.slug}`}
                          sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch", textDecoration: "none", color: "inherit" }}
                        >
                          <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                              <Chip
                                label={article.category}
                                size="small"
                                color={categoryColors[article.category] || "default"}
                                variant="outlined"
                              />
                              <Chip
                                icon={<AccessTimeIcon sx={{ fontSize: 14 }} />}
                                label={article.computedReadingTime || article.readingTime}
                                size="small"
                                variant="outlined"
                                sx={{ color: "text.secondary" }}
                              />
                            </Stack>
                            <Typography variant="h6" component="h3" fontWeight={700} gutterBottom>
                              {article.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ lineHeight: 1.65, flexGrow: 1 }}
                            >
                              {article.excerpt}
                            </Typography>
                            <Stack
                              direction="row"
                              spacing={0.5}
                              alignItems="center"
                              sx={{ mt: 2, color: "primary.main" }}
                            >
                              <ArticleOutlinedIcon sx={{ fontSize: 16 }} />
                              <Typography variant="body2" fontWeight={600}>
                                Read full guide ({article.wordCount} words)
                              </Typography>
                            </Stack>
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            );
          })
        )}
        <MonetagAds placement="career-advice" />
      </Box>
    </Container>
  );
};

export default CareerAdvicePage;
