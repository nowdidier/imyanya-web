import * as React from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { ROUTES } from "../../configs/constants";
import { shouldShowSignupNudge, dismissSignupNudge, getReferredBy } from "../../utils/referral";
import { useLanguage } from "../../contexts/LanguageContext";

const BENEFITS = [
  "1-click apply to Kigali & Rwanda jobs",
  "Free CV + cover-letter builder (Word & PDF)",
  "Job alerts before deadlines pass",
];

const SignupNudge = ({ variant = "banner" }) => {
  const { t } = useLanguage();
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.user || {});
  const [visible, setVisible] = React.useState(false);
  const [referredBy, setReferredBy] = React.useState(null);

  const hideStickyOnRoute = /^\/(dang-nhap|dang-ky|quen-mat-khau|cap-nhat-mat-khau|email-verification-required|employer\/(login|register)|paid-services|rwanda-career-advice|career-advice|about|about-us|contact|faq|editorial-policy|verification-policy|correction-policy|privacy-policy|terms-of-use)/i.test(
    location.pathname || ""
  );

  React.useEffect(() => {
    if (isAuthenticated) {
      setVisible(false);
      return;
    }
    setReferredBy(getReferredBy());
    setVisible(shouldShowSignupNudge());
  }, [isAuthenticated]);

  if (isAuthenticated || !visible || (variant === "sticky" && hideStickyOnRoute)) {
    return null;
  }

  const handleDismiss = () => {
    dismissSignupNudge();
    setVisible(false);
  };

  if (variant === "sticky") {
    return (
      <Box
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1300,
          px: { xs: 1, sm: 3 },
          pb: { xs: 1, sm: 1.5 },
          pointerEvents: "none",
        }}
      >
        <Collapse in={visible}>
          <Card
            sx={{
              pointerEvents: "auto",
              maxWidth: 680,
              mx: "auto",
              borderRadius: 2.5,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.16)",
              bgcolor: "#17113b",
              color: "#ffffff",
              boxShadow: "0 12px 32px -10px rgba(15,23,42,0.7)",
            }}
          >
            <CardContent
              sx={{
                py: { xs: 0.75, sm: 1.25 },
                px: { xs: 1.25, sm: 2 },
                "&:last-child": { pb: { xs: 0.75, sm: 1.25 } },
                display: "flex",
                gap: { xs: 1, sm: 1.5 },
                alignItems: "center",
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  fontWeight={700}
                  noWrap
                  sx={{
                    fontSize: { xs: 12.5, sm: 14 },
                    lineHeight: 1.25,
                    color: "#ffffff",
                  }}
                >
                  {t("nudge.stickyHeadline")}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: "rgba(255,255,255,0.78)",
                    display: { xs: "none", sm: "block" },
                    mt: 0.15,
                  }}
                >
                  {t("nudge.stickySubline")}
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to={`/${ROUTES.AUTH.REGISTER}`}
                variant="contained"
                size="small"
                sx={{
                  px: { xs: 1.5, sm: 2 },
                  py: 0.5,
                  fontSize: { xs: 12, sm: 13 },
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  fontWeight: 700,
                  "&&": {
                    background: "#ff9800",
                    backgroundImage: "none",
                    color: "#17113b",
                    boxShadow: "none",
                  },
                  "&&:hover": {
                    background: "#ffb74d",
                  },
                }}
              >
                {t("nudge.signUpFree")}
              </Button>
              <IconButton
                size="small"
                aria-label="Dismiss signup bar"
                onClick={handleDismiss}
                sx={{ color: "rgba(255,255,255,0.72)", p: 0.5, flexShrink: 0 }}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </CardContent>
          </Card>
        </Collapse>
      </Box>
    );
  }

  return (
    <Card
      component="section"
      aria-label="Create a free Imyanya account"
      variant="outlined"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 3,
        bgcolor: "background.paper",
        borderColor: "divider",
      }}
    >
      <IconButton
        aria-label="Dismiss signup nudge"
        size="small"
        onClick={handleDismiss}
        sx={{ position: "absolute", top: 10, right: 10, color: "text.secondary" }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems={{ md: "center" }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2.5,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              bgcolor: (theme) => theme.palette.primary.background,
              color: "primary.main",
              border: "1px solid",
              borderColor: "divider",
            }}
          >
            <PersonAddAltIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: "wrap" }}>
              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "primary.main",
                }}
              >
                {t("nudge.freeForever")}
              </Typography>
              {referredBy && (
                <Typography variant="caption" fontWeight={700} color="secondary.dark">
                  · Invited by {referredBy} — claim your bonus
                </Typography>
              )}
            </Stack>
            <Typography variant="h5" fontWeight={800} color="text.primary" sx={{ mt: 0.75, lineHeight: 1.25 }}>
              {t("nudge.headline")}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.65 }}>
              {t("nudge.subline")}
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mt: 1.5, flexWrap: "wrap", rowGap: 0.75 }}>
              {BENEFITS.map((b) => (
                <Stack key={b} direction="row" spacing={0.5} alignItems="center">
                  <CheckCircleOutlinedIcon sx={{ fontSize: 15, color: "success.main" }} />
                  <Typography variant="caption" fontWeight={600} color="text.secondary">
                    {b}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
          <Stack spacing={1.25} sx={{ minWidth: { md: 230 }, pr: { md: 2 } }}>
            <Button
              component={RouterLink}
              to={`/${ROUTES.AUTH.REGISTER}`}
              variant="contained"
              size="large"
              sx={{ fontWeight: 700, px: 3 }}
            >
              {t("nudge.createAccount")}
            </Button>
            <Button
              component={RouterLink}
              to={`/${ROUTES.AUTH.LOGIN}`}
              variant="outlined"
              size="medium"
              sx={{ fontWeight: 600 }}
            >
              {t("nudge.haveAccount")}
            </Button>
            <Typography variant="caption" color="text.secondary" textAlign="center">
              {t("nudge.footerNote")}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SignupNudge;
