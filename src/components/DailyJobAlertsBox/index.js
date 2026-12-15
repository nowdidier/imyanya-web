import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { ROUTES } from "../../configs/constants";
import {
  JOB_ALERT_DISTRICTS,
  JOB_ALERT_SECTORS,
  JOB_ALERT_UPDATED_EVENT,
  validateJobAlertSubscription,
} from "../../utils/jobAlertNewsletterUtils";
import {
  clearSavedJobAlertSubscription,
  getSavedJobAlertSubscription,
  subscribeToDailyJobAlerts,
} from "../../services/jobAlertNewsletterService";

export default function DailyJobAlertsBox({
  source = "home_page",
  variant = "full",
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isCompact = variant === "compact";

  const [savedSub, setSavedSub] = React.useState(() =>
    getSavedJobAlertSubscription()
  );
  const [email, setEmail] = React.useState("");
  const [sector, setSector] = React.useState(JOB_ALERT_SECTORS[0]);
  const [district, setDistrict] = React.useState(JOB_ALERT_DISTRICTS[0]);
  const [submitting, setSubmitting] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [submitError, setSubmitError] = React.useState("");
  const [justSubscribedEmail, setJustSubscribedEmail] = React.useState("");

  React.useEffect(() => {
    const syncSaved = () => {
      setSavedSub(getSavedJobAlertSubscription());
    };
    if (typeof window !== "undefined") {
      window.addEventListener(JOB_ALERT_UPDATED_EVENT, syncSaved);
      return () => {
        window.removeEventListener(JOB_ALERT_UPDATED_EVENT, syncSaved);
      };
    }
    return undefined;
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    const check = validateJobAlertSubscription({ email, sector, district, source });
    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await subscribeToDailyJobAlerts(
        { email, sector, district },
        { source }
      );
      setJustSubscribedEmail(result.email || result.emailMasked);
      setSavedSub(result);
    } catch (err) {
      if (err?.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else {
        setSubmitError(
          "Could not save your job alert subscription right now. Please try again in a moment."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (savedSub?.sector) setSector(savedSub.sector);
    if (savedSub?.district) setDistrict(savedSub.district);
    setJustSubscribedEmail("");
    setFieldErrors({});
    setSubmitError("");
    clearSavedJobAlertSubscription();
    setSavedSub(null);
  };

  const displayEmail = justSubscribedEmail || savedSub?.emailMasked || savedSub?.email;

  return (
    <Card
      variant="outlined"
      data-testid="daily-job-alerts-box"
      sx={{
        borderRadius: 3,
        borderColor: "divider",
        bgcolor: isDark ? "#0f172a" : "#ffffff",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: { xs: 2.25, sm: isCompact ? 2.5 : 3.5 },
          py: isCompact ? 2 : 2.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: isDark ? "rgba(68, 29, 160, 0.14)" : "#f8fafc",
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="flex-start"
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                bgcolor: isDark ? "#7c3aed" : "#441da0",
                color: "#ffffff",
              }}
            >
              <NotificationsActiveOutlinedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant={isCompact ? "h6" : "h5"}
                component="h2"
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: "text.primary",
                  textWrap: "balance",
                }}
              >
                Daily Rwanda Job Alerts by Email
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.4, lineHeight: 1.55 }}
              >
                Receive verified Kigali and province job vacancies, NGO openings, and
                internships in one morning email digest.
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Box>

      <CardContent sx={{ p: { xs: 2.25, sm: isCompact ? 2.5 : 3.5 } }}>
        {savedSub ? (
          <Box
            data-testid="job-alert-confirmed"
            sx={{
              p: { xs: 2, sm: 2.5 },
              borderRadius: 2,
              border: "1px solid",
              borderColor: isDark ? "rgba(16, 185, 129, 0.4)" : "#a7f3d0",
              bgcolor: isDark ? "rgba(16, 185, 129, 0.08)" : "#ecfdf5",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <CheckCircleOutlineIcon
                  sx={{
                    color: isDark ? "#34d399" : "#047857",
                    mt: 0.25,
                    flexShrink: 0,
                  }}
                />
                <Box>
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    sx={{ color: isDark ? "#ecfdf5" : "#064e3b" }}
                  >
                    Daily job alerts active
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? "#d1fae5" : "#065f46",
                      mt: 0.35,
                      lineHeight: 1.55,
                    }}
                  >
                    Daily vacancies for{" "}
                    <strong>{savedSub.sector}</strong> ·{" "}
                    <strong>{savedSub.district}</strong> will be delivered to{" "}
                    <strong>{displayEmail}</strong>.
                  </Typography>
                </Box>
              </Stack>

              <Button
                type="button"
                variant="outlined"
                size="small"
                data-testid="job-alert-reset-btn"
                onClick={handleReset}
                sx={{
                  textTransform: "none",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  borderColor: isDark ? "#34d399" : "#047857",
                  color: isDark ? "#34d399" : "#047857",
                  "&:hover": {
                    borderColor: isDark ? "#6ee7b7" : "#065f46",
                    bgcolor: isDark
                      ? "rgba(52, 211, 153, 0.12)"
                      : "rgba(4, 120, 87, 0.06)",
                  },
                }}
              >
                Update preferences
              </Button>
            </Stack>
          </Box>
        ) : (
          <Box component="form" noValidate onSubmit={handleSubmit}>
            {submitError && (
              <Alert
                severity="error"
                data-testid="job-alert-error"
                sx={{ mb: 2 }}
              >
                {submitError}
              </Alert>
            )}

            <Grid container spacing={2} alignItems="flex-start">
              <Grid item xs={12} md={isCompact ? 12 : 4}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  size="small"
                  label="Email address"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email || undefined}
                  inputProps={{
                    "data-testid": "job-alert-email-input",
                    autoComplete: "email",
                    maxLength: 160,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={isCompact ? 12 : 4}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Career sector"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  error={Boolean(fieldErrors.sector)}
                  helperText={fieldErrors.sector || undefined}
                  SelectProps={{
                    SelectDisplayProps: {
                      "data-testid": "job-alert-sector-select",
                    },
                  }}
                >
                  {JOB_ALERT_SECTORS.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6} md={isCompact ? 12 : 4}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Location / district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  error={Boolean(fieldErrors.district)}
                  helperText={fieldErrors.district || undefined}
                  SelectProps={{
                    SelectDisplayProps: {
                      "data-testid": "job-alert-district-select",
                    },
                  }}
                >
                  {JOB_ALERT_DISTRICTS.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>

            <Stack
              direction={{ xs: "column", md: isCompact ? "column" : "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", md: isCompact ? "stretch" : "center" }}
              justifyContent="space-between"
              sx={{ mt: 2 }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ lineHeight: 1.55, maxWidth: 640 }}
              >
                Free morning digest of active Rwanda openings curated from verified
                employers and official tenders. No spam, unsubscribe anytime — see our{" "}
                <Typography
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.PRIVACY_POLICY}`}
                  variant="caption"
                  sx={{ color: "primary.main", fontWeight: 700, textDecoration: "none" }}
                >
                  Privacy Policy
                </Typography>
                .
              </Typography>

              <Button
                type="submit"
                fullWidth={isCompact}
                variant="contained"
                disabled={submitting}
                data-testid="job-alert-submit-btn"
                startIcon={<MarkEmailReadOutlinedIcon />}
                sx={{
                  minHeight: 42,
                  px: 3,
                  textTransform: "none",
                  fontWeight: 700,
                  boxShadow: "none",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  "&&": {
                    bgcolor: isDark ? "#7c3aed" : "#441da0",
                    color: "#ffffff",
                    backgroundImage: "none",
                  },
                  "&&:hover": {
                    bgcolor: isDark ? "#6d28d9" : "#351582",
                  },
                }}
              >
                {submitting ? "Subscribing..." : "Subscribe to Daily Alerts"}
              </Button>
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
