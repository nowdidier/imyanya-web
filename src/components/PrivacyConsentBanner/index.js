import React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Link,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import PrivacyTipOutlinedIcon from "@mui/icons-material/PrivacyTipOutlined";

import { ROUTES } from "../../configs/constants";
import {
  OPEN_PRIVACY_SETTINGS_EVENT,
  applyGoogleConsentMode,
  readStoredConsent,
  saveStoredConsent,
} from "../../utils/consentUtils";

export default function PrivacyConsentBanner() {
  const [storedPrefs, setStoredPrefs] = React.useState(() => readStoredConsent());
  const [showBanner, setShowBanner] = React.useState(() => !readStoredConsent());
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = React.useState(
    () => Boolean(storedPrefs?.analytics)
  );
  const [advertisingEnabled, setAdvertisingEnabled] = React.useState(
    () => Boolean(storedPrefs?.advertising)
  );

  React.useEffect(() => {
    const existing = readStoredConsent();
    if (existing) {
      applyGoogleConsentMode(existing);
    }

    const handleOpenSettings = () => {
      const current = readStoredConsent();
      setAnalyticsEnabled(Boolean(current?.analytics));
      setAdvertisingEnabled(Boolean(current?.advertising));
      setDialogOpen(true);
    };

    window.addEventListener(OPEN_PRIVACY_SETTINGS_EVENT, handleOpenSettings);
    return () =>
      window.removeEventListener(OPEN_PRIVACY_SETTINGS_EVENT, handleOpenSettings);
  }, []);

  const commitChoices = (choices) => {
    const saved = saveStoredConsent(choices);
    setStoredPrefs(saved);
    setAnalyticsEnabled(saved.analytics);
    setAdvertisingEnabled(saved.advertising);
    setShowBanner(false);
    setDialogOpen(false);
  };

  return (
    <>
      {showBanner && !dialogOpen && (
        <Box
          role="region"
          aria-label="Privacy and cookie preferences"
          data-testid="privacy-consent-banner"
          sx={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1300,
            px: { xs: 1.5, sm: 2.5 },
            pb: { xs: 1.5, sm: 2 },
            pointerEvents: "none",
          }}
        >
          <Container maxWidth="lg" disableGutters>
            <Paper
              elevation={6}
              sx={{
                pointerEvents: "auto",
                p: { xs: 2, sm: 2.5 },
                borderRadius: 2.5,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
              }}
            >
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", md: "center" }}
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ flex: 1 }}>
                  <PrivacyTipOutlinedIcon color="primary" sx={{ mt: 0.25, flexShrink: 0 }} />
                  <Box>
                    <Typography variant="subtitle2" fontWeight={800}>
                      Your Privacy Choices
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.5 }}>
                      We use essential cookies to keep sign-in, job browsing, and payments working. With your permission, we also use analytics and advertising partners (Google AdSense and Monetag) to keep Imyanya free for job seekers. You can accept, reject non-essential cookies, or customize anytime.{" "}
                      <Link
                        component={RouterLink}
                        to={`/${ROUTES.JOB_SEEKER.PRIVACY_POLICY_EN}`}
                        underline="hover"
                        sx={{ fontWeight: 700 }}
                      >
                        Privacy Policy
                      </Link>
                    </Typography>
                  </Box>
                </Stack>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{ flexShrink: 0 }}
                >
                  <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    data-testid="consent-customize-btn"
                    onClick={() => {
                      setAnalyticsEnabled(Boolean(storedPrefs?.analytics));
                      setAdvertisingEnabled(Boolean(storedPrefs?.advertising));
                      setDialogOpen(true);
                    }}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                  >
                    Customize
                  </Button>
                  <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    data-testid="consent-reject-btn"
                    onClick={() => commitChoices({ analytics: false, advertising: false })}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                  >
                    Reject non-essential
                  </Button>
                  <Button
                    type="button"
                    variant="contained"
                    size="small"
                    data-testid="consent-accept-btn"
                    onClick={() => commitChoices({ analytics: true, advertising: true })}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 1.5,
                      boxShadow: "none",
                    }}
                  >
                    Accept all
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Container>
        </Box>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        data-testid="privacy-consent-dialog"
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          Cookie &amp; Advertising Preferences
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              Choose which optional technologies Imyanya may use. Essential cookies stay active so login, job applications, and MoMo Pay service forms remain secure.
            </Typography>

            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box sx={{ pr: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Essential (Always On)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Required for authentication, security, theme/language settings, and core job browsing.
                  </Typography>
                </Box>
                <Switch checked disabled inputProps={{ "aria-label": "Essential cookies always enabled" }} />
              </Stack>
            </Box>

            <Divider />

            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box sx={{ pr: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Analytics
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Helps measure site reliability and page access totals so we can improve Rwanda job listings.
                  </Typography>
                </Box>
                <Switch
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  inputProps={{ "data-testid": "consent-toggle-analytics" }}
                />
              </Stack>
            </Box>

            <Divider />

            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box sx={{ pr: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Advertising (Google AdSense &amp; Monetag)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Allows advertising partners to show and measure relevant ads that help keep Imyanya free. Disabling this turns off Monetag scripts and personalized Google ads.
                  </Typography>
                </Box>
                <Switch
                  checked={advertisingEnabled}
                  onChange={(e) => setAdvertisingEnabled(e.target.checked)}
                  inputProps={{ "data-testid": "consent-toggle-advertising" }}
                />
              </Stack>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, flexWrap: "wrap" }}>
          <Button
            type="button"
            variant="outlined"
            onClick={() => commitChoices({ analytics: false, advertising: false })}
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            Reject all
          </Button>
          <Button
            type="button"
            variant="outlined"
            onClick={() =>
              commitChoices({
                analytics: analyticsEnabled,
                advertising: advertisingEnabled,
              })
            }
            data-testid="consent-save-btn"
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            Save choices
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={() => commitChoices({ analytics: true, advertising: true })}
            sx={{ textTransform: "none", fontWeight: 700, boxShadow: "none" }}
          >
            Accept all
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
