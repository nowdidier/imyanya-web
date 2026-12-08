import React from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  Collapse,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneInTalkOutlinedIcon from "@mui/icons-material/PhoneInTalkOutlined";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { QRCode } from "antd";

import {
  FEEDBACK_IMAGES,
  ICONS,
  LINKS,
  TELEGRAM_CONFIG,
  WHATSAPP_CONFIG,
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "../../configs/constants";
import { useLanguage } from "../../contexts/LanguageContext";
import SectionHeader from "../SectionHeader";
import FeedbackCard from "../FeedbackCard";
import toastMessages from "../../utils/toastMessages";
import {
  RATING_ASPECTS,
  REVIEWER_ROLES,
  SITE_RATINGS_UPDATED_EVENT,
  SITE_URL,
  STAR_LABELS,
  computeRatingStats,
  getFeedbackChannels,
} from "../../utils/siteRatingsUtils";
import {
  fetchSiteRatings,
  getVotedHelpfulIds,
  markSiteRatingHelpful,
  openFeedbackDialog,
  submitSiteRating,
} from "../../services/siteRatingsService";

const QUICK_STARTERS = [
  "Easy to find jobs and verified companies in Rwanda.",
  "The free CV builder and tools helped me prepare quickly.",
  "RPPA 4,839 registered business TIN search works well.",
  "I want more entry-level and no-degree opportunities.",
];

const CHANNEL_ICONS = {
  whatsapp_direct: <WhatsAppIcon sx={{ fontSize: 18, color: "#16a34a" }} />,
  whatsapp_group: <WhatsAppIcon sx={{ fontSize: 18, color: "#15803d" }} />,
  telegram: <TelegramIcon sx={{ fontSize: 18, color: "#0284c7" }} />,
  email: <EmailOutlinedIcon sx={{ fontSize: 18, color: "primary.main" }} />,
  sms_call: <SmsOutlinedIcon sx={{ fontSize: 18, color: "warning.main" }} />,
};

const UserRatingsHub = ({
  showSectionHeader = true,
  sourceChannel = "home_inline",
}) => {
  const { t } = useLanguage();
  const { isAuthenticated, currentUser } = useSelector((state) => state.user || {});

  const [ratings, setRatings] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [votedIds, setVotedIds] = React.useState(() => getVotedHelpfulIds());

  // Composer state
  const [rating, setRating] = React.useState(5);
  const [hoverRating, setHoverRating] = React.useState(-1);
  const [reviewerName, setReviewerName] = React.useState("");
  const [reviewerRole, setReviewerRole] = React.useState("job_seeker");
  const [highlights, setHighlights] = React.useState([]);
  const [comment, setComment] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitSuccess, setSubmitSuccess] = React.useState(null);
  const [formError, setFormError] = React.useState("");

  // Filter & QR disclosure
  const [starFilter, setStarFilter] = React.useState(0);
  const [showAllReviews, setShowAllReviews] = React.useState(false);
  const [showQrPanel, setShowQrPanel] = React.useState(false);

  React.useEffect(() => {
    if (isAuthenticated && currentUser?.fullName && !reviewerName) {
      setReviewerName(currentUser.fullName);
    }
  }, [isAuthenticated, currentUser, reviewerName]);

  const loadRatings = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await fetchSiteRatings();
      setRatings(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadRatings();

    const onUpdated = () => {
      setVotedIds(getVotedHelpfulIds());
      loadRatings();
    };
    window.addEventListener(SITE_RATINGS_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(SITE_RATINGS_UPDATED_EVENT, onUpdated);
  }, [loadRatings]);

  const stats = React.useMemo(() => computeRatingStats(ratings), [ratings]);

  const filteredRatings = React.useMemo(() => {
    const base =
      starFilter >= 1 && starFilter <= 5
        ? ratings.filter((item) => Math.round(Number(item.rating)) === starFilter)
        : ratings;
    return showAllReviews ? base : base.slice(0, 4);
  }, [ratings, starFilter, showAllReviews]);

  const totalFilteredCount = React.useMemo(() => {
    if (starFilter >= 1 && starFilter <= 5) {
      return ratings.filter((item) => Math.round(Number(item.rating)) === starFilter)
        .length;
    }
    return ratings.length;
  }, [ratings, starFilter]);

  const activeStar = hoverRating !== -1 ? hoverRating : rating;

  const feedbackChannels = React.useMemo(
    () =>
      getFeedbackChannels({
        rating,
        message: comment,
        whatsappPhone: WHATSAPP_CONFIG.PHONE,
        whatsappGroupUrl: getWhatsAppContactUrl(),
        telegramHandle: TELEGRAM_CONFIG.HANDLE,
        telegramUrl: getTelegramContactUrl(),
      }),
    [rating, comment]
  );

  const toggleHighlight = (aspect) => {
    setHighlights((prev) =>
      prev.includes(aspect)
        ? prev.filter((item) => item !== aspect)
        : prev.length < 6
        ? [...prev, aspect]
        : prev
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSubmitSuccess(null);
    setSubmitting(true);

    try {
      const saved = await submitSiteRating(
        {
          rating,
          reviewerName: reviewerName || currentUser?.fullName || "Rwanda Visitor",
          reviewerRole,
          comment,
          highlights,
          channel: sourceChannel,
          avatarUrl: currentUser?.avatarUrl || "",
        },
        { isAuthenticated }
      );
      setSubmitSuccess(saved);
      setComment("");
      setHighlights([]);
      toastMessages.success("Thank you! Your website rating and feedback are live.");
    } catch (error) {
      setFormError(error?.message || "Please pick a star rating and write at least 3 characters.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelpfulVote = async (item) => {
    const res = await markSiteRatingHelpful(item);
    if (res && !res.alreadyVoted) {
      setVotedIds(getVotedHelpfulIds());
      toastMessages.success("Marked review as helpful.");
    }
  };

  const scrollToComposer = () => {
    if (typeof document !== "undefined") {
      const el = document.getElementById("imyanya-rating-textarea");
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    openFeedbackDialog({ rating, channel: "feedback_modal" });
  };

  return (
    <Box id="user-ratings" data-testid="user-ratings-hub">
      {showSectionHeader && (
        <SectionHeader
          eyebrow={t("home.eyebrowCommunity")}
          title={t("home.ratingsTitle")}
          subtitle="Rate Imyanya in 10 seconds or reach us via WhatsApp, Telegram, email, phone/SMS, or QR — every voice helps job seekers & businesses across Rwanda."
          actionLabel="Open Quick Feedback Box"
          onAction={() => openFeedbackDialog({ rating, channel: "feedback_modal" })}
        />
      )}

      <Grid container spacing={2.5} alignItems="stretch">
        {/* LEFT COLUMN: Interactive Rating & Feedback Composer */}
        <Grid item xs={12} md={6}>
          <Card
            component="form"
            onSubmit={handleSubmit}
            variant="outlined"
            data-testid="user-rating-composer"
            sx={{
              height: "100%",
              p: { xs: 2.25, sm: 3 },
              borderRadius: 2,
              borderColor: "divider",
              boxShadow: "none",
              bgcolor: "background.paper",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1.5 }}
              >
                <Box>
                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      fontFamily: '"Bricolage Grotesque", sans-serif',
                      fontWeight: 800,
                      fontSize: { xs: 20, sm: 22 },
                      letterSpacing: "-0.015em",
                    }}
                  >
                    Rate Your Experience
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    No account needed — share what works and what we should build next.
                  </Typography>
                </Box>

                {FEEDBACK_IMAGES?.[`${activeStar}star`] && (
                  <Box
                    component="img"
                    src={FEEDBACK_IMAGES[`${activeStar}star`]}
                    alt={`${activeStar} star reaction`}
                    sx={{ width: 44, height: 44, objectFit: "contain", flexShrink: 0 }}
                  />
                )}
              </Stack>

              {/* Star Selector */}
              <Box
                sx={{
                  p: 1.75,
                  mb: 2,
                  borderRadius: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(255,255,255,0.03)"
                      : "rgba(68,29,160,0.025)",
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                >
                  <Stack
                    direction="row"
                    spacing={0.5}
                    role="radiogroup"
                    aria-label="Star rating from 1 to 5"
                  >
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const filled = starValue <= activeStar;
                      return (
                        <IconButton
                          key={starValue}
                          type="button"
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(-1)}
                          aria-label={`Rate ${starValue} out of 5 stars`}
                          aria-checked={rating === starValue}
                          role="radio"
                          data-testid={`inline-star-${starValue}`}
                          sx={{
                            minWidth: 44,
                            minHeight: 44,
                            borderRadius: 1.5,
                            color: filled ? "#f59e0b" : "text.disabled",
                            "&:hover": {
                              bgcolor: "rgba(245,158,11,0.12)",
                            },
                          }}
                        >
                          {filled ? (
                            <StarIcon sx={{ fontSize: 30 }} />
                          ) : (
                            <StarBorderIcon sx={{ fontSize: 30 }} />
                          )}
                        </IconButton>
                      );
                    })}
                  </Stack>

                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      color: "text.primary",
                    }}
                  >
                    {activeStar}/5 · {STAR_LABELS[activeStar]}
                  </Typography>
                </Stack>
              </Box>

              {/* Feature Highlights (Interactive Filter/Toggle Buttons) */}
              <Box sx={{ mb: 2 }}>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                  sx={{ display: "block", mb: 0.75 }}
                >
                  What stood out to you? (optional)
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.75}>
                  {RATING_ASPECTS.map((aspect) => {
                    const selected = highlights.includes(aspect);
                    return (
                      <Button
                        key={aspect}
                        type="button"
                        size="small"
                        variant={selected ? "contained" : "outlined"}
                        color={selected ? "primary" : "inherit"}
                        onClick={() => toggleHighlight(aspect)}
                        aria-pressed={selected}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: 12.5,
                          borderRadius: 1.5,
                          px: 1.5,
                          py: 0.5,
                          minHeight: 34,
                          whiteSpace: "nowrap",
                          borderColor: selected ? "primary.main" : "divider",
                          color: selected ? "#ffffff" : "text.primary",
                          boxShadow: "none",
                        }}
                      >
                        {aspect}
                      </Button>
                    );
                  })}
                </Stack>
              </Box>

              {/* Role + Name Row */}
              <Grid container spacing={1.5} sx={{ mb: 1.75 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Your Name (optional)"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="e.g. Jean Claude K."
                    size="small"
                    fullWidth
                    inputProps={{ maxLength: 80 }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={700}
                      sx={{ display: "block", mb: 0.5 }}
                    >
                      I am a
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={0.6}>
                      {REVIEWER_ROLES.map((roleOpt) => {
                        const active = reviewerRole === roleOpt.id;
                        return (
                          <Button
                            key={roleOpt.id}
                            type="button"
                            size="small"
                            variant={active ? "contained" : "outlined"}
                            color={active ? "primary" : "inherit"}
                            onClick={() => setReviewerRole(roleOpt.id)}
                            sx={{
                              textTransform: "none",
                              fontWeight: 600,
                              fontSize: 11.5,
                              px: 1.1,
                              py: 0.35,
                              minHeight: 30,
                              borderRadius: 1.25,
                              borderColor: active ? "primary.main" : "divider",
                              color: active ? "#ffffff" : "text.secondary",
                              boxShadow: "none",
                            }}
                          >
                            {roleOpt.label}
                          </Button>
                        );
                      })}
                    </Stack>
                  </Box>
                </Grid>
              </Grid>

              {/* Quick Starter Prompts */}
              <Box sx={{ mb: 1.25 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ display: "block", mb: 0.6 }}
                >
                  Quick starters (click to insert):
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.75}>
                  {QUICK_STARTERS.map((starter) => (
                    <Button
                      key={starter}
                      type="button"
                      size="small"
                      variant="text"
                      onClick={() =>
                        setComment((prev) =>
                          prev && !QUICK_STARTERS.includes(prev)
                            ? `${prev.trim()} ${starter}`.slice(0, 500)
                            : starter
                        )
                      }
                      sx={{
                        textTransform: "none",
                        fontSize: 12,
                        fontWeight: 600,
                        px: 1,
                        py: 0.3,
                        borderRadius: 1,
                        bgcolor: (theme) =>
                          theme.palette.mode === "dark"
                            ? "rgba(255,255,255,0.05)"
                            : "#f1f5f9",
                        color: "text.primary",
                      }}
                    >
                      + {starter.replace(/\.$/, "")}
                    </Button>
                  ))}
                </Stack>
              </Box>

              {/* Comment Field */}
              <TextField
                id="imyanya-rating-textarea"
                label="Your Feedback or Review"
                placeholder="Tell us what helped you or what we should improve on Imyanya..."
                multiline
                minRows={3}
                maxRows={5}
                fullWidth
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (formError) setFormError("");
                }}
                inputProps={{ maxLength: 500 }}
                helperText={`${comment.length}/500 characters`}
                FormHelperTextProps={{
                  sx: {
                    textAlign: "right",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontVariantNumeric: "tabular-nums",
                  },
                }}
              />

              {formError && (
                <Alert severity="error" sx={{ mt: 1.25, borderRadius: 1.5 }}>
                  {formError}
                </Alert>
              )}

              {submitSuccess && (
                <Alert
                  severity="success"
                  icon={<CheckCircleOutlineIcon fontSize="inherit" />}
                  data-testid="rating-submit-success"
                  sx={{ mt: 1.25, borderRadius: 1.5 }}
                >
                  Thank you! Your {submitSuccess.rating}★ rating was published to the
                  Imyanya community board.
                </Alert>
              )}
            </Box>

            <Box sx={{ mt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                disabled={submitting}
                startIcon={<RateReviewOutlinedIcon />}
                data-testid="publish-rating-btn"
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.5,
                  minHeight: 46,
                  boxShadow: "none",
                }}
              >
                {submitting ? "Publishing..." : "Publish Free Rating & Review"}
              </Button>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 1, lineHeight: 1.5 }}
              >
                Website ratings &amp; feedback are 100% free. Only paid hands-on
                job application or recruitment assistance requires MoMo Pay 156833.
              </Typography>
            </Box>
          </Card>
        </Grid>

        {/* RIGHT COLUMN: Live Community Scoreboard & Reviews */}
        <Grid item xs={12} md={6}>
          <Stack spacing={2} sx={{ height: "100%" }}>
            <Card
              variant="outlined"
              data-testid="ratings-scoreboard"
              sx={{
                p: { xs: 2.25, sm: 2.75 },
                borderRadius: 2,
                borderColor: "divider",
                boxShadow: "none",
                bgcolor: "background.paper",
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={5}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                    sx={{ display: "block", mb: 0.5 }}
                  >
                    Community Website Score
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="baseline">
                    <Typography
                      variant="h3"
                      sx={{
                        fontFamily: "'Bricolage Grotesque', sans-serif",
                        fontWeight: 800,
                        fontVariantNumeric: "tabular-nums",
                        lineHeight: 1,
                      }}
                    >
                      {stats.totalCount > 0 ? stats.averageRating.toFixed(1) : "—"}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      / 5.0
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.25} sx={{ mt: 0.75 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon
                        key={star}
                        sx={{
                          fontSize: 18,
                          color:
                            stats.totalCount > 0 &&
                            star <= Math.round(stats.averageRating)
                              ? "#f59e0b"
                              : "text.disabled",
                        }}
                      />
                    ))}
                  </Stack>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: "block",
                      mt: 0.75,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {stats.totalCount > 0
                      ? `Based on ${stats.totalCount} community ${
                          stats.totalCount === 1 ? "review" : "reviews"
                        }`
                      : "Be the first visitor to set today's rating"}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={7}>
                  <Stack spacing={0.6}>
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = stats.breakdown[star] || 0;
                      const pct =
                        stats.totalCount > 0
                          ? Math.round((count / stats.totalCount) * 100)
                          : 0;
                      const activeFilter = starFilter === star;
                      return (
                        <Box
                          key={star}
                          component="button"
                          type="button"
                          onClick={() =>
                            setStarFilter((prev) => (prev === star ? 0 : star))
                          }
                          aria-pressed={activeFilter}
                          aria-label={`Filter by ${star} star reviews (${count})`}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            width: "100%",
                            border: "1px solid",
                            borderColor: activeFilter
                              ? "primary.main"
                              : "transparent",
                            borderRadius: 1,
                            px: 0.75,
                            py: 0.35,
                            bgcolor: activeFilter
                              ? "rgba(68,29,160,0.08)"
                              : "transparent",
                            cursor: "pointer",
                            textAlign: "left",
                            "&:hover": {
                              bgcolor: (theme) =>
                                theme.palette.mode === "dark"
                                  ? "rgba(255,255,255,0.04)"
                                  : "rgba(15,23,42,0.04)",
                            },
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              minWidth: 28,
                              fontFamily: "'JetBrains Mono', monospace",
                              fontWeight: 700,
                              fontVariantNumeric: "tabular-nums",
                              color: "text.primary",
                            }}
                          >
                            {star}★
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            sx={{
                              flex: 1,
                              height: 7,
                              borderRadius: 4,
                              bgcolor: (theme) =>
                                theme.palette.mode === "dark"
                                  ? "rgba(255,255,255,0.1)"
                                  : "#e2e8f0",
                              "& .MuiLinearProgress-bar": {
                                bgcolor: "#f59e0b",
                                borderRadius: 4,
                              },
                            }}
                          />
                          <Typography
                            variant="caption"
                            sx={{
                              minWidth: 26,
                              textAlign: "right",
                              fontFamily: "'JetBrains Mono', monospace",
                              fontVariantNumeric: "tabular-nums",
                              color: "text.secondary",
                            }}
                          >
                            {count}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Grid>
              </Grid>

              {starFilter > 0 && (
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mt: 1.5, pt: 1.25, borderTop: "1px solid", borderColor: "divider" }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Showing {starFilter}★ reviews ({totalFilteredCount})
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    variant="text"
                    onClick={() => setStarFilter(0)}
                    sx={{ textTransform: "none", fontWeight: 700, p: 0 }}
                  >
                    Show all ratings
                  </Button>
                </Stack>
              )}
            </Card>

            {/* Reviews Grid */}
            {isLoading ? (
              <Grid container spacing={1.75}>
                {[1, 2].map((idx) => (
                  <Grid item xs={12} sm={6} key={idx}>
                    <FeedbackCard.Loading />
                  </Grid>
                ))}
              </Grid>
            ) : filteredRatings.length === 0 ? (
              <Card
                variant="outlined"
                sx={{
                  p: { xs: 2.25, sm: 3 },
                  borderRadius: 2,
                  borderColor: "divider",
                  boxShadow: "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  alignItems: "flex-start",
                  gap: 1.5,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 800,
                  }}
                >
                  {starFilter > 0
                    ? `No ${starFilter}★ reviews yet`
                    : "Your rating helps the next job seeker in Rwanda"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                  {starFilter > 0
                    ? "Try clearing the star filter or submit the first review at this rating."
                    : "Every rating published here updates our live community scoreboard in real time:"}
                </Typography>
                {starFilter === 0 && (
                  <Stack spacing={0.75} sx={{ width: "100%", color: "text.secondary" }}>
                    <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
                      · Tell job seekers whether open vacancies and direct apply links worked smoothly
                    </Typography>
                    <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
                      · Let employers &amp; contractors know how fast RRA TIN business lookup was
                    </Typography>
                    <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
                      · Suggest new features, Rwanda districts, or manpower categories to add next
                    </Typography>
                  </Stack>
                )}
                <Stack direction="row" flexWrap="wrap" gap={1} sx={{ pt: 0.5 }}>
                  {starFilter > 0 ? (
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      onClick={() => setStarFilter(0)}
                      sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                    >
                      View all ratings
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={scrollToComposer}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: 1.5,
                          boxShadow: "none",
                        }}
                      >
                        Write the first review
                      </Button>
                      <Button
                        component="a"
                        href={feedbackChannels[0]?.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="small"
                        variant="outlined"
                        startIcon={<WhatsAppIcon sx={{ fontSize: 16 }} />}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                      >
                        Message on WhatsApp
                      </Button>
                    </>
                  )}
                </Stack>
              </Card>
            ) : (
              <Box>
                <Grid container spacing={1.75}>
                  {filteredRatings.map((item) => (
                    <Grid item xs={12} key={item.id}>
                      <FeedbackCard
                        id={item.id}
                        avatarUrl={item.avatarUrl}
                        fullName={item.reviewerName}
                        rating={item.rating}
                        reviewerRoleLabel={item.reviewerRoleLabel}
                        highlights={item.highlights}
                        content={item.comment}
                        helpfulCount={item.helpfulCount}
                        createdAt={item.createdAt}
                        hasVotedHelpful={votedIds.includes(String(item.id))}
                        onHelpful={() => handleHelpfulVote(item)}
                      />
                    </Grid>
                  ))}
                </Grid>

                {totalFilteredCount > 4 && (
                  <Box sx={{ mt: 1.5, textAlign: "right" }}>
                    <Button
                      type="button"
                      size="small"
                      variant="text"
                      onClick={() => setShowAllReviews((prev) => !prev)}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      {showAllReviews
                        ? "Show fewer reviews"
                        : `View all ${totalFilteredCount} reviews`}
                    </Button>
                  </Box>
                )}
              </Box>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* ALL WAYS TO LEAVE FEEDBACK */}
      <Card
        variant="outlined"
        data-testid="all-feedback-channels-strip"
        sx={{
          mt: 2.5,
          p: { xs: 2, sm: 2.75 },
          borderRadius: 2,
          borderColor: "divider",
          boxShadow: "none",
          bgcolor: "background.paper",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ xs: "flex-start", md: "center" }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography
              variant="h6"
              component="h3"
              sx={{
                fontFamily: '"Bricolage Grotesque", sans-serif',
                fontWeight: 800,
              }}
            >
              All Ways to Leave Feedback on Imyanya
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Prefer messaging on mobile, voice call, email, or QR? Pick whichever channel works best for you.
            </Typography>
          </Box>
          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<QrCode2OutlinedIcon />}
            onClick={() => setShowQrPanel((prev) => !prev)}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 1.5,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {showQrPanel ? "Hide QR & Socials" : "QR Code & Social Channels"}
          </Button>
        </Stack>

        <Grid container spacing={1.25}>
          {feedbackChannels.map((ch) => (
            <Grid item xs={12} sm={6} md={4} key={ch.id}>
              <Card
                variant="outlined"
                sx={{
                  height: "100%",
                  p: 1.5,
                  borderRadius: 1.5,
                  borderColor: "divider",
                  boxShadow: "none",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <Box sx={{ mt: 0.2 }}>{CHANNEL_ICONS[ch.id]}</Box>
                  <Box minWidth={0}>
                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                      {ch.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {ch.detail}
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    component="a"
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noopener noreferrer" : undefined}
                    size="small"
                    variant="outlined"
                    endIcon={ch.external ? <OpenInNewIcon sx={{ fontSize: 13 }} /> : null}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 1.25,
                      fontSize: 12,
                    }}
                  >
                    {ch.id === "sms_call" ? "Send SMS" : "Send Feedback"}
                  </Button>
                  {ch.telHref && (
                    <Button
                      component="a"
                      href={ch.telHref}
                      size="small"
                      variant="text"
                      startIcon={<PhoneInTalkOutlinedIcon sx={{ fontSize: 14 }} />}
                      sx={{ textTransform: "none", fontWeight: 700, fontSize: 12 }}
                    >
                      Call Now
                    </Button>
                  )}
                </Stack>
              </Card>
            </Grid>
          ))}

          <Grid item xs={12} sm={6} md={4}>
            <Card
              variant="outlined"
              sx={{
                height: "100%",
                p: 1.5,
                borderRadius: 1.5,
                borderColor: "divider",
                boxShadow: "none",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <RateReviewOutlinedIcon sx={{ fontSize: 18, color: "primary.main", mt: 0.2 }} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Quick Star Popup Anywhere
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Open our instant star &amp; reaction box from any page
                  </Typography>
                </Box>
              </Stack>
              <Button
                type="button"
                size="small"
                variant="contained"
                color="primary"
                onClick={() => openFeedbackDialog({ rating, channel: "feedback_modal" })}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  borderRadius: 1.25,
                  fontSize: 12,
                  alignSelf: "flex-start",
                  boxShadow: "none",
                }}
              >
                Open Quick Rating Box
              </Button>
            </Card>
          </Grid>
        </Grid>

        <Collapse in={showQrPanel}>
          <Divider sx={{ my: 2 }} />
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2.5}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  border: "1px solid",
                  borderColor: "divider",
                  bgcolor: "#ffffff",
                  flexShrink: 0,
                }}
              >
                <QRCode value={`${SITE_URL}/#user-ratings`} size={84} bordered={false} />
              </Box>
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>
                  Scan to Rate on Your Phone
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", maxWidth: 340 }}>
                  Point your phone camera at this QR code to open Imyanya User Ratings or message our WhatsApp feedback desk directly.
                </Typography>
              </Box>
            </Stack>

            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                Or leave a comment on our social channels:
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {[
                  { name: "Facebook", icon: ICONS.FACEBOOK, href: LINKS.FACEBOOK_LINK },
                  { name: "Instagram", icon: ICONS.INSTAGRAM, href: LINKS.INSTAGRAM_LINK },
                  { name: "LinkedIn", icon: ICONS.LINKEDIN, href: LINKS.LINKEDIN_LINK },
                  { name: "YouTube", icon: ICONS.YOUTUBE, href: LINKS.YOUTUBE_LINK },
                  { name: "X / Twitter", icon: ICONS.TWITTER, href: LINKS.TWITTER_LINK },
                ].map((s) => (
                  <Button
                    key={s.name}
                    component="a"
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    variant="outlined"
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 1.5,
                      borderColor: "divider",
                      color: "text.primary",
                      gap: 0.75,
                    }}
                  >
                    <img src={s.icon} alt="" width={16} height={16} />
                    {s.name}
                  </Button>
                ))}
              </Stack>
            </Box>
          </Stack>
        </Collapse>
      </Card>
    </Box>
  );
};

export default UserRatingsHub;
