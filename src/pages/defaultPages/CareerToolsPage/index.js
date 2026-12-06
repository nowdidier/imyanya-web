import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import ChecklistOutlinedIcon from "@mui/icons-material/ChecklistOutlined";
import TimerOutlinedIcon from "@mui/icons-material/TimerOutlined";
import QuestionAnswerOutlinedIcon from "@mui/icons-material/QuestionAnswerOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import TrackChangesOutlinedIcon from "@mui/icons-material/TrackChangesOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import BeachAccessOutlinedIcon from "@mui/icons-material/BeachAccessOutlined";
import DateRangeOutlinedIcon from "@mui/icons-material/DateRangeOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import ReceiptOutlinedIcon from "@mui/icons-material/ReceiptOutlined";
import CompareArrowsOutlinedIcon from "@mui/icons-material/CompareArrowsOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import BuildCircleOutlinedIcon from "@mui/icons-material/BuildCircleOutlined";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";

import { TabTitle } from "../../../utils/generalFunction";
import {
  APP_NAME,
  HELP_TO_APPLY_CONFIG,
  ROUTES,
} from "../../../configs/constants";
import { getAllTools, getCategories } from "../../../data/content/tools";
import { useLanguage } from "../../../contexts/LanguageContext";
import { useOptionalHelpToApply, helpPriceLabel } from "../../../components/HelpToApply";
import {
  COVER_LETTER_DRAFT_STORAGE_KEY,
  CV_DRAFT_STORAGE_KEY,
  filterCareerTools,
  readBuilderDraft,
} from "../../../utils/careerBuilderUtils";

const TOOL_ICONS = {
  CalculateIcon: <CalculateOutlinedIcon sx={{ fontSize: 22 }} />,
  ChecklistIcon: <ChecklistOutlinedIcon sx={{ fontSize: 22 }} />,
  TimerIcon: <TimerOutlinedIcon sx={{ fontSize: 22 }} />,
  QuestionAnswerIcon: <QuestionAnswerOutlinedIcon sx={{ fontSize: 22 }} />,
  AssignmentIcon: <AssignmentOutlinedIcon sx={{ fontSize: 22 }} />,
  PsychologyIcon: <PsychologyOutlinedIcon sx={{ fontSize: 22 }} />,
  TrackChangesIcon: <TrackChangesOutlinedIcon sx={{ fontSize: 22 }} />,
  CalendarMonthIcon: <CalendarMonthOutlinedIcon sx={{ fontSize: 22 }} />,
  BeachAccessIcon: <BeachAccessOutlinedIcon sx={{ fontSize: 22 }} />,
  DateRangeIcon: <DateRangeOutlinedIcon sx={{ fontSize: 22 }} />,
  SchoolIcon: <SchoolOutlinedIcon sx={{ fontSize: 22 }} />,
  SwitchAccessShortcutIcon: <CompareArrowsOutlinedIcon sx={{ fontSize: 22 }} />,
  ChatIcon: <ChatOutlinedIcon sx={{ fontSize: 22 }} />,
  PeopleIcon: <PeopleOutlinedIcon sx={{ fontSize: 22 }} />,
  ReceiptIcon: <ReceiptOutlinedIcon sx={{ fontSize: 22 }} />,
  CompareArrowsIcon: <CompareArrowsOutlinedIcon sx={{ fontSize: 22 }} />,
  TrendingUpIcon: <TrendingUpOutlinedIcon sx={{ fontSize: 22 }} />,
  HomeWorkIcon: <HomeWorkOutlinedIcon sx={{ fontSize: 22 }} />,
  DescriptionIcon: <DescriptionOutlinedIcon sx={{ fontSize: 22 }} />,
  EmailIcon: <MailOutlineIcon sx={{ fontSize: 22 }} />,
};

const toolIcon = (name) =>
  TOOL_ICONS[name] || <BuildCircleOutlinedIcon sx={{ fontSize: 22 }} />;

const CareerToolsPage = () => {
  const { t } = useLanguage();
  TabTitle(`${t("pages.careerToolsTitle")} | ${APP_NAME}`);
  const helpContext = useOptionalHelpToApply();
  const openHelp = helpContext?.openHelp;

  const [category, setCategory] = React.useState("All");
  const [query, setQuery] = React.useState("");

  const allTools = React.useMemo(() => getAllTools(), []);
  const categories = React.useMemo(() => ["All", ...getCategories()], []);
  const visibleTools = React.useMemo(
    () => filterCareerTools(allTools, { category, query }),
    [allTools, category, query]
  );

  const hasCvDraft = React.useMemo(
    () => Boolean(readBuilderDraft(CV_DRAFT_STORAGE_KEY)?.form?.fullName),
    []
  );
  const hasLetterDraft = React.useMemo(
    () => Boolean(readBuilderDraft(COVER_LETTER_DRAFT_STORAGE_KEY)?.form?.fullName),
    []
  );

  const cvFullService = HELP_TO_APPLY_CONFIG.SERVICES.CV_LETTER_SUBMIT;

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        {/* Editorial Masthead */}
        <Box
          sx={{
            pb: 4,
            mb: 4,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography
            variant="caption"
            className="font-mono-label"
            sx={{
              color: "primary.main",
              fontWeight: 700,
              letterSpacing: "0.08em",
              display: "block",
              mb: 1,
            }}
          >
            FREE CAREER SUITE · RWANDA
          </Typography>
          <Grid container spacing={3} alignItems="flex-end">
            <Grid item xs={12} md={8}>
              <Typography
                variant="h3"
                component="h1"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                  mb: 1.5,
                }}
              >
                {t("pages.careerToolsTitle")}
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ lineHeight: 1.7, maxWidth: 720 }}
              >
                Build your CV and cover letter with auto-saved browser drafts, or
                calculate your PAYE take-home pay and leave entitlements — no
                sign-up required.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "background.paper",
                }}
              >
                <Box
                  sx={{
                    p: 2,
                    borderRight: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    className="tabular-nums"
                    sx={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
                  >
                    {allTools.length + 2}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Free career tools
                  </Typography>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Typography
                    variant="h4"
                    fontWeight={800}
                    color="primary.main"
                    className="tabular-nums"
                    sx={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}
                  >
                    100%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Private in browser
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Primary Document Builders Spotlight */}
        <Box sx={{ mb: 6 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mb: 2.5 }}
          >
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontFamily: '"Bricolage Grotesque", sans-serif',
                fontWeight: 800,
              }}
            >
              Document Builders (Word &amp; PDF)
            </Typography>
            <Typography
              variant="caption"
              className="font-mono-label"
              color="text.secondary"
            >
              AUTO-SAVES LOCALLY
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  height: "100%",
                  p: { xs: 2.5, md: 3.5 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mb: 2 }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: "primary.main",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <DescriptionOutlinedIcon />
                    </Box>
                    <Typography
                      variant="caption"
                      className="font-mono-label"
                      sx={{
                        px: 1.25,
                        py: 0.4,
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: hasCvDraft ? "success.main" : "divider",
                        color: hasCvDraft ? "success.main" : "text.secondary",
                        fontWeight: 700,
                      }}
                    >
                      {hasCvDraft ? "SAVED DRAFT READY" : "DOCX + PDF EXPORT"}
                    </Typography>
                  </Stack>

                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      fontFamily: '"Bricolage Grotesque", sans-serif',
                      fontWeight: 800,
                      mb: 1,
                    }}
                  >
                    CV yo mu Rwanda
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.65, mb: 2.5 }}
                  >
                    Build an ATS-friendly Rwandan CV with readiness scoring,
                    one-click graduate &amp; experienced starter samples, custom
                    accent colors, and instant Imyanya profile import.
                  </Typography>

                  <Box
                    sx={{
                      pt: 1.5,
                      mb: 3,
                      borderTop: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Includes: Live readiness meter · Referees &amp; languages · Word (.docx) + PDF
                    </Typography>
                  </Box>
                </Box>

                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                  disableElevation
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    alignSelf: "flex-start",
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                    px: 2.75,
                    py: 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {hasCvDraft ? "Resume CV Builder" : "Open CV yo mu Rwanda"}
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  height: "100%",
                  p: { xs: 2.5, md: 3.5 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mb: 2 }}
                  >
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: "secondary.main",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <MailOutlineIcon />
                    </Box>
                    <Typography
                      variant="caption"
                      className="font-mono-label"
                      sx={{
                        px: 1.25,
                        py: 0.4,
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: hasLetterDraft ? "success.main" : "divider",
                        color: hasLetterDraft ? "success.main" : "text.secondary",
                        fontWeight: 700,
                      }}
                    >
                      {hasLetterDraft ? "SAVED DRAFT READY" : "ROLE TEMPLATES"}
                    </Typography>
                  </Stack>

                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      fontFamily: '"Bricolage Grotesque", sans-serif',
                      fontWeight: 800,
                      mb: 1,
                    }}
                  >
                    Cover Letter Builder
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.65, mb: 2.5 }}
                  >
                    Write a persuasive, one-page formal application letter with
                    Rwanda-tailored templates for NGOs, corporate teams, and
                    graduate internships, plus live word-count guidance.
                  </Typography>

                  <Box
                    sx={{
                      pt: 1.5,
                      mb: 3,
                      borderTop: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      Includes: 3 role starters · Word count tracker · Copy text &amp; Word (.docx)
                    </Typography>
                  </Box>
                </Box>

                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.COVER_LETTER_BUILDER}`}
                  disableElevation
                  variant="contained"
                  color="secondary"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    alignSelf: "flex-start",
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                    px: 2.75,
                    py: 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {hasLetterDraft ? "Resume Cover Letter" : "Open Cover Letter Builder"}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Interactive Calculators & Trackers */}
        <Box sx={{ mb: 5 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "flex-end" }}
            spacing={2}
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography
                variant="h5"
                component="h2"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                }}
              >
                Rwanda Calculators, Checklists &amp; Planners
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Salary &amp; PAYE tax estimators, interview prep scorecards, and
                job search trackers — all saving privately in your browser.
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Search tools (e.g. PAYE, interview, leave)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: { md: 300 },
                bgcolor: "background.paper",
                borderRadius: 2,
              }}
            />
          </Stack>

          {/* Segmented Zero-Pill Filter Row */}
          <Stack
            direction="row"
            spacing={1}
            sx={{ flexWrap: "wrap", rowGap: 1, mb: 3 }}
          >
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <Button
                  key={cat}
                  size="small"
                  disableElevation
                  variant={active ? "contained" : "outlined"}
                  color={active ? "primary" : "inherit"}
                  onClick={() => setCategory(cat)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 1.5,
                    px: 1.75,
                    py: 0.6,
                    whiteSpace: "nowrap",
                    borderColor: active ? "primary.main" : "divider",
                    bgcolor: active ? "primary.main" : "background.paper",
                    color: active ? "#fff" : "text.secondary",
                  }}
                >
                  {cat === "All" ? `All (${allTools.length})` : cat}
                </Button>
              );
            })}
          </Stack>

          {visibleTools.length === 0 ? (
            <Box
              sx={{
                p: 4,
                textAlign: "center",
                border: "1px dashed",
                borderColor: "divider",
                borderRadius: 2.5,
                bgcolor: "background.paper",
              }}
            >
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                No tools match &ldquo;{query}&rdquo;
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                sx={{ textTransform: "none", fontWeight: 700, mt: 1 }}
              >
                Clear filters
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2.5}>
              {visibleTools.map((tool) => (
                <Grid item xs={12} sm={6} md={4} key={tool.slug}>
                  <Box
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}/${tool.slug}`}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      height: "100%",
                      p: 2.5,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2.5,
                      bgcolor: "background.paper",
                      textDecoration: "none",
                      color: "inherit",
                      transition: "border-color 0.15s ease",
                      "&:hover": {
                        borderColor: "primary.main",
                      },
                    }}
                  >
                    <Box>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 1.75 }}
                      >
                        <Box sx={{ color: "primary.main" }}>
                          {toolIcon(tool.icon)}
                        </Box>
                        <Typography
                          variant="caption"
                          className="font-mono-label"
                          color="text.secondary"
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        >
                          {tool.category}
                        </Typography>
                      </Stack>
                      <Typography
                        variant="subtitle1"
                        component="h3"
                        fontWeight={800}
                        gutterBottom
                      >
                        {tool.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.6 }}
                      >
                        {tool.description?.slice(0, 125)}
                        {tool.description && tool.description.length > 125
                          ? "…"
                          : ""}
                      </Typography>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={0.5}
                      alignItems="center"
                      sx={{
                        mt: 2.25,
                        pt: 1.5,
                        borderTop: "1px solid",
                        borderColor: "divider",
                        color: "primary.main",
                      }}
                    >
                      <Typography variant="caption" fontWeight={800}>
                        Open interactive tool
                      </Typography>
                      <ArrowForwardIcon sx={{ fontSize: 15 }} />
                    </Stack>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* Bottom Conversion Strip: Jobs + Paid MoMo 156833 Hands-On Help */}
        <Box
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 2.5,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={7}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                <QrCode2Icon color="warning" fontSize="small" />
                <Typography
                  variant="caption"
                  className="font-mono-label"
                  fontWeight={800}
                  color="warning.main"
                >
                  PAID HANDS-ON WRITING &amp; SUBMISSION · MOMO PAY {HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID}
                </Typography>
              </Stack>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                  mb: 0.75,
                }}
              >
                Want our Kigali team to write your CV, cover letter, and apply for you?
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                Free tools stay 100% free. For hands-on writing &amp; submission,
                pay first via MTN MoMo Pay 156833 (starting at 1,000 RWF, or{" "}
                {helpPriceLabel(cvFullService.price)} for CV + letter + submit) and
                attach your payment proof for same-day handling.
              </Typography>
            </Grid>
            <Grid item xs={12} md={5}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.25}
                justifyContent={{ md: "flex-end" }}
              >
                {openHelp && (
                  <Button
                    disableElevation
                    variant="contained"
                    color="warning"
                    onClick={() =>
                      openHelp({
                        source: "cv-builder",
                        preselectService: cvFullService.id,
                      })
                    }
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      color: "#111827",
                      borderRadius: 2,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Pay MoMo 156833 &amp; Get Help
                  </Button>
                )}
                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.JOBS}`}
                  variant="outlined"
                  startIcon={<WorkOutlineOutlinedIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 2,
                    borderColor: "divider",
                    whiteSpace: "nowrap",
                  }}
                >
                  Browse Rwanda Jobs
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default CareerToolsPage;
