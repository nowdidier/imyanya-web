import React from "react";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SentimentVerySatisfiedIcon from "@mui/icons-material/SentimentVerySatisfied";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneInTalkOutlinedIcon from "@mui/icons-material/PhoneInTalkOutlined";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { QRCode } from "antd";

import toastMessages from "../../utils/toastMessages";
import BackdropLoading from "../loading/BackdropLoading";
import RatingCustom from "../controls/RatingCustom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  FEEDBACK_IMAGES,
  TELEGRAM_CONFIG,
  WHATSAPP_CONFIG,
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "../../configs/constants";
import {
  OPEN_FEEDBACK_EVENT,
  RATING_ASPECTS,
  REVIEWER_ROLES,
  SITE_URL,
  STAR_LABELS,
  getFeedbackChannels,
} from "../../utils/siteRatingsUtils";
import { submitSiteRating } from "../../services/siteRatingsService";

const FEEDBACK_SCHEMA = yup.object().shape({
  rating: yup.number().min(1).max(5).required("Rating is required."),
  content: yup
    .string()
    .trim()
    .min(3, "Please enter at least 3 characters.")
    .max(500, "Review content exceeds the maximum length (500 characters).")
    .required("Review content is required."),
});

const CHANNEL_ICONS = {
  whatsapp_direct: <WhatsAppIcon sx={{ fontSize: 18, color: "#16a34a" }} />,
  whatsapp_group: <WhatsAppIcon sx={{ fontSize: 18, color: "#15803d" }} />,
  telegram: <TelegramIcon sx={{ fontSize: 18, color: "#0284c7" }} />,
  email: <EmailOutlinedIcon sx={{ fontSize: 18, color: "primary.main" }} />,
  sms_call: <SmsOutlinedIcon sx={{ fontSize: 18, color: "warning.main" }} />,
};

const Feedback = () => {
  const { isAuthenticated, currentUser } = useSelector((state) => state.user || {});
  const [open, setOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState(0);
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [hover, setHover] = React.useState(-1);
  const [reviewerName, setReviewerName] = React.useState("");
  const [reviewerRole, setReviewerRole] = React.useState("job_seeker");
  const [highlights, setHighlights] = React.useState([]);
  const [channelSource, setChannelSource] = React.useState("feedback_modal");
  const [submitError, setSubmitError] = React.useState("");

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      rating: 5,
      content: "",
    },
    resolver: yupResolver(FEEDBACK_SCHEMA),
  });

  const currentRating = watch("rating") || 5;
  const currentContent = watch("content") || "";

  React.useEffect(() => {
    if (isAuthenticated && currentUser?.fullName && !reviewerName) {
      setReviewerName(currentUser.fullName);
    }
  }, [isAuthenticated, currentUser, reviewerName]);

  React.useEffect(() => {
    const onOpenEvent = (event) => {
      const detail = event?.detail || {};
      if (detail.rating >= 1 && detail.rating <= 5) {
        setValue("rating", Math.round(detail.rating));
      }
      if (detail.comment) {
        setValue("content", String(detail.comment).slice(0, 500));
      }
      if (detail.channel) {
        setChannelSource(String(detail.channel));
      }
      setActiveTab(detail.tab === "channels" ? 1 : 0);
      setSubmitError("");
      setOpen(true);
    };

    window.addEventListener(OPEN_FEEDBACK_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, onOpenEvent);
  }, [setValue]);

  const handleOpen = () => {
    setSubmitError("");
    setActiveTab(0);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const toggleHighlight = (aspect) => {
    setHighlights((prev) =>
      prev.includes(aspect)
        ? prev.filter((item) => item !== aspect)
        : prev.length < 6
        ? [...prev, aspect]
        : prev
    );
  };

  const handleSendFeedback = async (data) => {
    setIsFullScreenLoading(true);
    setSubmitError("");
    try {
      await submitSiteRating(
        {
          rating: data.rating,
          reviewerName: reviewerName || currentUser?.fullName || "Rwanda Visitor",
          reviewerRole,
          comment: data.content,
          highlights,
          channel: channelSource || "feedback_modal",
          avatarUrl: currentUser?.avatarUrl || "",
        },
        { isAuthenticated }
      );
      reset({ rating: 5, content: "" });
      setHighlights([]);
      handleClose();
      toastMessages.success("Thank you! Your website rating and feedback are live.");
    } catch (error) {
      setSubmitError(
        error?.message || "Could not submit your review. Please check the fields and try again."
      );
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const activeStar = hover !== -1 ? hover : currentRating;

  const feedbackChannels = React.useMemo(
    () =>
      getFeedbackChannels({
        rating: currentRating,
        message: currentContent,
        whatsappPhone: WHATSAPP_CONFIG.PHONE,
        whatsappGroupUrl: getWhatsAppContactUrl(),
        telegramHandle: TELEGRAM_CONFIG.HANDLE,
        telegramUrl: getTelegramContactUrl(),
      }),
    [currentRating, currentContent]
  );

  return (
    <>
      <Button
        variant="contained"
        onClick={handleOpen}
        data-testid="floating-feedback-trigger"
        sx={{
          display: { xs: "none", md: "inline-flex" },
          position: "fixed",
          bottom: 20,
          left: 20,
          px: 2,
          py: 1,
          textTransform: "none",
          color: "#ffffff",
          zIndex: 1250,
          boxShadow: (theme) => theme.customShadows?.feedback || 3,
          backgroundColor: (theme) =>
            theme.palette.feedback?.button?.background || theme.palette.primary.main,
          borderRadius: "12px",
          fontSize: "0.9rem",
          fontWeight: 700,
          letterSpacing: "0.1px",
          "&:hover": {
            backgroundColor: (theme) =>
              theme.palette.feedback?.button?.hover || theme.palette.primary.dark,
            transform: "translateY(-2px)",
          },
          transition: "transform 0.2s ease, background-color 0.2s ease",
        }}
        startIcon={<SentimentVerySatisfiedIcon sx={{ fontSize: "1.25rem" }} />}
      >
        Rate &amp; Feedback
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        data-testid="feedback-multi-channel-dialog"
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            boxShadow: (theme) => theme.customShadows?.large || 6,
            border: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography
                variant="h5"
                component="div"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                }}
              >
                Rate Imyanya &amp; Share Feedback
              </Typography>
              <Typography variant="caption" color="text.secondary">
                100% free — leave a star rating here or message us on any channel
              </Typography>
            </Box>
            <IconButton onClick={handleClose} aria-label="Close feedback dialog">
              <CloseIcon />
            </IconButton>
          </Stack>

          <Tabs
            value={activeTab}
            onChange={(_e, next) => setActiveTab(next)}
            sx={{ mt: 1.5, borderBottom: 1, borderColor: "divider" }}
          >
            <Tab
              label="Quick Star & Review"
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
            <Tab
              label="All Feedback Channels & QR"
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
          </Tabs>
        </DialogTitle>

        <DialogContent sx={{ pt: 2.5 }}>
          {activeTab === 0 ? (
            <Grid container spacing={2.25}>
              <Grid item xs={12}>
                <Stack direction="column" alignItems="center" spacing={1}>
                  {FEEDBACK_IMAGES?.[`${activeStar}star`] && (
                    <Box
                      component="img"
                      src={FEEDBACK_IMAGES[`${activeStar}star`]}
                      alt={`${activeStar} star reaction`}
                      sx={{ width: 48, height: 48, objectFit: "contain" }}
                    />
                  )}
                  <RatingCustom
                    name="rating"
                    control={control}
                    onChangeActive={(_event, newHover) => setHover(newHover)}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                    }}
                  >
                    {activeStar}/5 · {STAR_LABELS[activeStar] || "Helpful"}
                  </Typography>
                </Stack>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                  What worked well? (optional)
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
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: 12,
                          borderRadius: 1.25,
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
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Your Name (optional)"
                  size="small"
                  fullWidth
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="e.g. Aline Mukamana"
                  inputProps={{ maxLength: 80 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Stack direction="row" flexWrap="wrap" gap={0.6} alignItems="center">
                  {REVIEWER_ROLES.map((opt) => {
                    const active = reviewerRole === opt.id;
                    return (
                      <Button
                        key={opt.id}
                        type="button"
                        size="small"
                        variant={active ? "contained" : "outlined"}
                        color={active ? "primary" : "inherit"}
                        onClick={() => setReviewerRole(opt.id)}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: 11.5,
                          borderRadius: 1.25,
                          borderColor: active ? "primary.main" : "divider",
                          color: active ? "#ffffff" : "text.secondary",
                          boxShadow: "none",
                        }}
                      >
                        {opt.label}
                      </Button>
                    );
                  })}
                </Stack>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Share your experience"
                  placeholder="Tell us what you loved or what we can make better..."
                  multiline
                  minRows={4}
                  maxRows={7}
                  fullWidth
                  value={currentContent}
                  onChange={(e) => setValue("content", e.target.value, { shouldValidate: true })}
                  error={Boolean(errors?.content)}
                  helperText={
                    errors?.content?.message || `${currentContent.length}/500 characters`
                  }
                  inputProps={{ maxLength: 500 }}
                />
              </Grid>

              {submitError && (
                <Grid item xs={12}>
                  <Alert severity="error" sx={{ borderRadius: 1.5 }}>
                    {submitError}
                  </Alert>
                </Grid>
              )}
            </Grid>
          ) : (
            <Stack spacing={1.5}>
              <Typography variant="body2" color="text.secondary">
                Choose any direct channel below to send website feedback, report a broken job link, or suggest new Rwanda tools:
              </Typography>

              {feedbackChannels.map((ch) => (
                <Card
                  key={ch.id}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 1.5,
                    borderColor: "divider",
                    boxShadow: "none",
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1.5}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
                      {CHANNEL_ICONS[ch.id]}
                      <Box minWidth={0}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                          {ch.label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {ch.detail}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={0.75} flexShrink={0}>
                      {ch.telHref && (
                        <Button
                          component="a"
                          href={ch.telHref}
                          size="small"
                          variant="text"
                          startIcon={<PhoneInTalkOutlinedIcon sx={{ fontSize: 14 }} />}
                          sx={{ textTransform: "none", fontWeight: 700 }}
                        >
                          Call
                        </Button>
                      )}
                      <Button
                        component="a"
                        href={ch.href}
                        target={ch.external ? "_blank" : undefined}
                        rel={ch.external ? "noopener noreferrer" : undefined}
                        size="small"
                        variant="outlined"
                        endIcon={ch.external ? <OpenInNewIcon sx={{ fontSize: 13 }} /> : null}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.25 }}
                      >
                        Open
                      </Button>
                    </Stack>
                  </Stack>
                </Card>
              ))}

              <Divider />

              <Stack direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    p: 0.75,
                    borderRadius: 1.25,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "#ffffff",
                  }}
                >
                  <QRCode value={`${SITE_URL}/#user-ratings`} size={72} bordered={false} />
                </Box>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Scan QR to Open Ratings on Mobile
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Note: Leaving website ratings &amp; feedback is free. Paid Help to Apply services require MoMo Pay 156833 first.
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5 }}>
          {activeTab === 0 ? (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              onClick={handleSubmit(handleSendFeedback)}
              sx={{
                py: 1.35,
                borderRadius: 1.5,
                textTransform: "none",
                fontWeight: 700,
                boxShadow: "none",
              }}
            >
              Publish Free Rating &amp; Feedback
            </Button>
          ) : (
            <Button
              variant="outlined"
              fullWidth
              onClick={() => setActiveTab(0)}
              sx={{
                py: 1.2,
                borderRadius: 1.5,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Back to Star Rating Form
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default Feedback;
