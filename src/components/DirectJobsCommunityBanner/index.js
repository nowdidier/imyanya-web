import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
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
          bgcolor: "background.paper",
          borderColor: "divider",
        }}
      >
        <CardContent sx={{ p: 2.25 }}>
          <Stack spacing={1.25}>
            <Typography
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "success.main",
              }}
            >
              {t("community.badge")}
            </Typography>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary">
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
                    fontWeight: 700,
                    "&&": {
                      bgcolor: "#16a34a",
                      color: "#ffffff",
                      backgroundImage: "none",
                      boxShadow: "none",
                    },
                    "&&:hover": {
                      bgcolor: "#15803d",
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
                    fontWeight: 700,
                    "&&": {
                      bgcolor: "#0284c7",
                      color: "#ffffff",
                      backgroundImage: "none",
                      boxShadow: "none",
                    },
                    "&&:hover": {
                      bgcolor: "#0369a1",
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
      variant="outlined"
      sx={{
        borderRadius: 3,
        bgcolor: "background.paper",
        borderColor: "divider",
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2.5, sm: 3 },
          display: "flex",
          flexDirection: "column",
          gap: 2.25,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "success.main",
            }}
          >
            {t("community.badge")} · WHATSAPP + TELEGRAM
          </Typography>

          <Typography variant="h5" fontWeight={800} color="text.primary" sx={{ mt: 1 }}>
            {t("community.title")}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.75, lineHeight: 1.65 }}
          >
            {t("community.subtitle")}
          </Typography>

          <Stack spacing={1} sx={{ mt: 2 }}>
            {[t("community.benefit1"), t("community.benefit2"), t("community.benefit3")].map(
              (item) => (
                <Stack key={item} direction="row" spacing={1} alignItems="center">
                  <CheckCircleOutlinedIcon sx={{ fontSize: 16, color: "success.main", flexShrink: 0 }} />
                  <Typography variant="body2" fontWeight={600} color="text.primary">
                    {item}
                  </Typography>
                </Stack>
              )
            )}
          </Stack>
        </Box>

        <Stack spacing={1.15}>
          {whatsappUrl && (
            <Button
              component="a"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="large"
              fullWidth
              data-testid="community-whatsapp-link"
              startIcon={<FaWhatsapp size={19} />}
              sx={{
                fontWeight: 700,
                py: 1.15,
                "&&": {
                  bgcolor: "#16a34a",
                  color: "#ffffff",
                  backgroundImage: "none",
                  boxShadow: "none",
                },
                "&&:hover": {
                  bgcolor: "#15803d",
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
              fullWidth
              data-testid="community-telegram-link"
              startIcon={<FaTelegramPlane size={18} />}
              sx={{
                fontWeight: 700,
                py: 1.15,
                "&&": {
                  bgcolor: "#0284c7",
                  color: "#ffffff",
                  backgroundImage: "none",
                  boxShadow: "none",
                },
                "&&:hover": {
                  bgcolor: "#0369a1",
                },
              }}
            >
              {t("community.telegramBtn")}
            </Button>
          )}

          <Button
            type="button"
            variant="outlined"
            size="small"
            onClick={handleCopyInvite}
            startIcon={<ContentCopyIcon fontSize="small" />}
            sx={{ fontWeight: 600 }}
          >
            {copied ? t("community.copied") : t("community.copyInvite")}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default DirectJobsCommunityBanner;
