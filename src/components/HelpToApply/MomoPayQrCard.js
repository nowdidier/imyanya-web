import React from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DialpadIcon from "@mui/icons-material/Dialpad";
import PublicIcon from "@mui/icons-material/Public";
import QrCode2Icon from "@mui/icons-material/QrCode2";

import toastMessages from "../../utils/toastMessages";
import { HELP_TO_APPLY_CONFIG } from "../../configs/constants";
import {
  buildMomoQrPayload,
  buildMomoTelUri,
  buildMomoUssdCode,
  helpPriceLabel,
} from "./helpToApplyUtils";

const copyToClipboard = async (text, label) => {
  try {
    await navigator.clipboard.writeText(text);
    toastMessages.success(label);
  } catch {
    toastMessages.warn("Copy failed. Please copy it manually.");
  }
};

const MomoPayQrCard = ({
  amount = 1000,
  merchantId = HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID || "156833",
  merchantName = HELP_TO_APPLY_CONFIG.MOMO_OWNER || "imyanya (Didier iradukunda)",
  momoLine = "",
  abroadMode = false,
  onToggleAbroad,
  compact = false,
}) => {
  const effectiveAmount = Number(amount || 0) > 0 ? Number(amount) : 1000;
  const ussdCode = buildMomoUssdCode(
    abroadMode ? "abroad-global" : "mtn-momo",
    momoLine,
    effectiveAmount,
    merchantId
  );
  const telUri = buildMomoTelUri(ussdCode);
  const qrValue = buildMomoQrPayload({
    merchantId,
    amount: effectiveAmount,
  });

  return (
    <Paper
      variant="outlined"
      data-testid="momo-pay-qr-card"
      sx={{
        p: compact ? 1.5 : 2,
        borderRadius: 2.5,
        borderColor: "#f59e0b",
        bgcolor: (theme) =>
          theme.palette.mode === "dark"
            ? "rgba(250, 204, 21, 0.06)"
            : "#fffbeb",
      }}
    >
      <Stack spacing={1.5}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          flexWrap="wrap"
        >
          <Stack direction="row" spacing={0.75} alignItems="center">
            <QrCode2Icon
              sx={{
                color: (theme) =>
                  theme.palette.mode === "dark" ? "#fbbf24" : "#b45309",
                fontSize: 20,
              }}
            />
            <Typography
              variant={compact ? "subtitle2" : "subtitle1"}
              fontWeight={800}
              sx={{
                color: (theme) =>
                  theme.palette.mode === "dark" ? "#fde68a" : "#78350f",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              MoMo Pay {merchantId} &amp; QR ({helpPriceLabel(effectiveAmount)})
            </Typography>
          </Stack>

          {typeof onToggleAbroad === "function" ? (
            <Button
              type="button"
              size="small"
              variant={abroadMode ? "contained" : "outlined"}
              color="warning"
              startIcon={<PublicIcon sx={{ fontSize: 15 }} />}
              onClick={() => onToggleAbroad(!abroadMode)}
              data-testid="toggle-abroad-global-btn"
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12,
                borderRadius: 1.5,
                boxShadow: "none",
                whiteSpace: "nowrap",
              }}
            >
              Abroad / Global
            </Button>
          ) : (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <PublicIcon
                sx={{
                  fontSize: 15,
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#fcd34d" : "#92400e",
                }}
              />
              <Typography
                variant="caption"
                fontWeight={700}
                sx={{
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#fcd34d" : "#92400e",
                }}
              >
                Abroad / Global supported
              </Typography>
            </Stack>
          )}
        </Stack>

        <Stack
          direction={{ xs: "column", sm: compact ? "column" : "row" }}
          spacing={compact ? 1.5 : 2}
          alignItems={{ xs: "center", sm: compact ? "stretch" : "flex-start" }}
        >
          <Stack
            alignItems="center"
            spacing={0.75}
            sx={{
              p: 1.25,
              borderRadius: 2,
              bgcolor: "#ffffff",
              border: "1px solid #fde68a",
              flexShrink: 0,
              alignSelf: { xs: "center", sm: compact ? "center" : "flex-start" },
            }}
          >
            <QRCodeSVG
              value={qrValue}
              size={compact ? 118 : 136}
              level="M"
              bgColor="#ffffff"
              fgColor="#111827"
              includeMargin
            />
            <Typography
              variant="caption"
              fontWeight={800}
              sx={{ color: "#111827", textAlign: "center", fontSize: 11 }}
            >
              MTN MoMo Pay {merchantId} QR Code
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#4b5563", textAlign: "center", fontSize: 10.5, lineHeight: 1.3, maxWidth: 165 }}
            >
              Scan with MTN MoMo or camera app to pay {merchantId}
            </Typography>
          </Stack>

          <Stack spacing={1} sx={{ flex: 1, minWidth: 0, width: "100%" }}>
            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                MoMo Pay Merchant ID
              </Typography>
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                <Typography
                  variant="h6"
                  fontWeight={900}
                  data-testid="momo-merchant-id"
                  sx={{ fontVariantNumeric: "tabular-nums", letterSpacing: 0.5 }}
                >
                  {merchantId}
                </Typography>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                  onClick={() =>
                    copyToClipboard(merchantId, `Merchant ID ${merchantId} copied.`)
                  }
                  data-testid="copy-momo-id-btn"
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                >
                  Copy ID
                </Button>
              </Stack>
            </Box>

            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Merchant Name (MoMo Pay Only)
              </Typography>
              <Typography variant="body2" fontWeight={800}>
                {merchantName}
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1,
                borderRadius: 1.5,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                Quick Dial (USSD)
              </Typography>
              <Typography
                variant="body2"
                fontWeight={800}
                data-testid="momo-ussd-code"
                sx={{ fontFamily: "monospace", mb: 0.75, wordBreak: "break-all" }}
              >
                {ussdCode}
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {telUri && (
                  <Button
                    component="a"
                    href={telUri}
                    size="small"
                    variant="contained"
                    color="warning"
                    startIcon={<DialpadIcon sx={{ fontSize: 14 }} />}
                    data-testid="dial-ussd-btn"
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: 1.5,
                      boxShadow: "none",
                      color: "#111827",
                    }}
                  >
                    Dial USSD
                  </Button>
                )}
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<ContentCopyIcon sx={{ fontSize: 13 }} />}
                  onClick={() => copyToClipboard(ussdCode, `USSD ${ussdCode} copied.`)}
                  data-testid="copy-ussd-btn"
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                >
                  Copy USSD
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Stack>

        {abroadMode && (
          <>
            <Divider />
            <Alert severity="info" icon={<PublicIcon fontSize="small" />} sx={{ borderRadius: 1.5, py: 0.5 }}>
              <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
                <strong>Abroad / Global Payment:</strong> Have a local contact pay MTN MoMo Pay Merchant ID{" "}
                <strong>{merchantId}</strong> (<strong>{merchantName}</strong>) via{" "}
                <strong>{ussdCode}</strong>, or choose the Card / Payment Link option to request a Visa/Mastercard link by email.{" "}
                <strong>Always pay FIRST before reaching out to admin.</strong>
              </Typography>
            </Alert>
          </>
        )}

        <Typography
          variant="caption"
          sx={{
            display: "block",
            pt: 0.5,
            borderTop: "1px dashed",
            borderColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(251, 191, 36, 0.25)"
                : "rgba(180, 83, 9, 0.22)",
            color: (theme) =>
              theme.palette.mode === "dark" ? "#fcd34d" : "#92400e",
            fontWeight: 700,
            lineHeight: 1.5,
          }}
        >
          Pay Before Contacting Admin: Complete payment to MoMo Pay Merchant {merchantId} FIRST, then attach your Transaction ID or receipt screenshot before reaching out.
        </Typography>
      </Stack>
    </Paper>
  );
};

export default MomoPayQrCard;
