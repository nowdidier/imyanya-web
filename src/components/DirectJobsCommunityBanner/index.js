import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { FaTelegramPlane, FaWhatsapp } from "react-icons/fa";

import {
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "../../configs/constants";
import { useLanguage } from "../../contexts/LanguageContext";
import toastMessages from "../../utils/toastMessages";

const DirectJobsCommunityBanner = ({ variant = "banner" }) => {
  const { t } = useLanguage();
  const whatsappUrl = getWhatsAppContactUrl();
  const telegramUrl = getTelegramContactUrl();
  const [copied, setCopied] = React.useState(false);

  if (!whatsappUrl && !telegramUrl) {
    return null;
  }

  const handleCopyInvite = async () => {
    const shareText = [
      "Get direct Rwanda jobs & urgent alerts on Imyanya:",
      whatsappUrl ? `WhatsApp Group: ${whatsappUrl}` : null,
      telegramUrl ? `Telegram Channel: ${telegramUrl}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard?.writeText(shareText);
      setCopied(true);
      toastMessages.success(t("community.copied"));
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toastMessages.info(whatsappUrl || telegramUrl);
    }
  };

  if (variant === "compact") {
    return (
      <Card
        variant="outlined"
        data-testid="direct-jobs-community-compact"
        sx={{
          borderRadius: 3,
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(37, 211, 102, 0.35)"
              : "rgba(18, 140, 126, 0.25)",
          background: (theme) =>
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #10192b 0%, #102a2e 55%, #172033 100%)"
              : "linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%)",
        }}
      >
        <CardContent sx={{ p: 2.25 }}>
          <Stack spacing={1.25}>
            <Chip
              icon={<BoltIcon sx={{ fontSize: 15 }} />}
              label={t("community.badge")}
              size="small"
              sx={{
                alignSelf: "flex-start",
                fontWeight: 800,
                fontSize: 11,
                bgcolor: "#25D366",
                color: "#052e16",
              }}
            />
            <Typography variant="subtitle1" fontWeight={800} color="text.primary">
              {t("community.title")}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.55 }}>
              {t("community.subtitle")}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
              {whatsappUrl && (
                <Button
                  component="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="small"
                  startIcon={<FaWhatsapp />}
                  sx={{
                    borderRadius: 999,
                    fontWeight: 800,
                    textTransform: "none",
                    "&&": {
                      bgcolor: "#25D366",
                      color: "#052e16",
                      backgroundImage: "none",
                    },
                    "&&:hover": {
                      bgcolor: "#1ebe5d",
                      backgroundImage: "none",
                    },
                  }}
                >
                  {t("community.whatsappBtn")}
                </Button>
              )}
              {telegramUrl && (
                <Button
                  component="a"
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="small"
                  startIcon={<FaTelegramPlane />}
                  sx={{
                    borderRadius: 999,
                    fontWeight: 800,
                    textTransform: "none",
                    "&&": {
                      bgcolor: "#229ED9",
                      color: "#ffffff",
                      backgroundImage: "none",
                    },
                    "&&:hover": {
                      bgcolor: "#1b89be",
                      backgroundImage: "none",
                    },
                  }}
                >
                  {t("community.telegramBtn")}
                </Button>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      component="section"
      aria-label={t("community.title")}
      data-testid="direct-jobs-community-banner"
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 4,
        border: (theme) =>
          theme.palette.mode === "dark"
            ? "1px solid rgba(56, 189, 248, 0.3)"
            : "1px solid rgba(34, 158, 217, 0.25)",
        backgroundImage: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(135deg, #0f172a 0%, #0f2933 55%, #172554 100%)"
            : "linear-gradient(135deg, #ecfdf5 0%, #f0f9ff 55%, #f5f3ff 100%)",
        boxShadow: (theme) => theme.customShadows.medium,
      }}
    >
      <Box
        sx={{
          height: 4,
          background: "linear-gradient(90deg, #25D366 0%, #229ED9 50%, #6d28d9 100%)",
        }}
      />
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={3}
          alignItems={{ md: "center" }}
          justifyContent="space-between"
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: "wrap", rowGap: 1 }}>
              <Chip
                icon={<BoltIcon sx={{ fontSize: 15 }} />}
                label={t("community.badge")}
                size="small"
                sx={{
                  bgcolor: "#25D366",
                  color: "#052e16",
                  fontWeight: 800,
                  fontSize: 11,
                }}
              />
              <Chip
                label="WhatsApp + Telegram"
                size="small"
                sx={{
                  bgcolor: "#229ED9",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: 11,
                }}
              />
            </Stack>

            <Typography variant="h5" fontWeight={800} color="text.primary" sx={{ mt: 1.25 }}>
              {t("community.title")}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.75, lineHeight: 1.65, maxWidth: 680 }}
            >
              {t("community.subtitle")}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{ mt: 1.5, flexWrap: "wrap", rowGap: 1 }}
            >
              {[t("community.benefit1"), t("community.benefit2"), t("community.benefit3")].map(
                (item) => (
                  <Chip
                    key={item}
                    icon={<CheckCircleIcon sx={{ fontSize: 15 }} />}
                    label={item}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                )
              )}
            </Stack>
          </Box>

          <Stack spacing={1.25} sx={{ minWidth: { md: 255 }, flexShrink: 0 }}>
            {whatsappUrl && (
              <Button
                component="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                data-testid="community-whatsapp-link"
                startIcon={<FaWhatsapp size={20} />}
                sx={{
                  borderRadius: 999,
                  fontWeight: 800,
                  px: 3,
                  py: 1.25,
                  textTransform: "none",
                  "&&": {
                    bgcolor: "#25D366",
                    color: "#052e16",
                    backgroundImage: "none",
                    boxShadow: "0 8px 20px -6px rgba(37, 211, 102, 0.55)",
                  },
                  "&&:hover": {
                    bgcolor: "#1ebe5d",
                    backgroundImage: "none",
                  },
                }}
              >
                {t("community.whatsappBtn")}
              </Button>
            )}

            {telegramUrl && (
              <Button
                component="a"
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                size="large"
                data-testid="community-telegram-link"
                startIcon={<FaTelegramPlane size={20} />}
                sx={{
                  borderRadius: 999,
                  fontWeight: 800,
                  px: 3,
                  py: 1.25,
                  textTransform: "none",
                  "&&": {
                    bgcolor: "#229ED9",
                    color: "#ffffff",
                    backgroundImage: "none",
                    boxShadow: "0 8px 20px -6px rgba(34, 158, 217, 0.55)",
                  },
                  "&&:hover": {
                    bgcolor: "#1b89be",
                    backgroundImage: "none",
                  },
                }}
              >
                {t("community.telegramBtn")}
              </Button>
            )}

            <Button
              type="button"
              variant="text"
              size="small"
              onClick={handleCopyInvite}
              startIcon={<ContentCopyIcon fontSize="small" />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 999,
              }}
            >
              {copied ? t("community.copied") : t("community.copyInvite")}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default DirectJobsCommunityBanner;
