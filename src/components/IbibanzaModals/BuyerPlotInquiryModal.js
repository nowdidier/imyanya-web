import * as React from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import { HELP_TO_APPLY_CONFIG } from "../../configs/constants";
import toastMessages from "../../utils/toastMessages";
import {
  CURRENCY_FORMAT_RWF,
  CURRENCY_FORMAT_USD,
  buildPlotBuyerWhatsAppMessage,
  calculatePlotCommissionEconomics,
} from "../../utils/ibibanzaUtils";
import { submitPlotBuyerInquiry } from "../../services/ibibanzaService";
import MomoPayQrCard from "../HelpToApply/MomoPayQrCard";

const BuyerPlotInquiryModal = ({ plot, open, onClose, onSubmitted, prefill = null }) => {
  const [visitOption, setVisitOption] = React.useState(
    "Site Viewing + Commission Intro"
  );
  const [buyerName, setBuyerName] = React.useState("");
  const [buyerPhone, setBuyerPhone] = React.useState("");
  const [buyerEmail, setBuyerEmail] = React.useState("");
  const [offerPriceRwf, setOfferPriceRwf] = React.useState("");
  const [paymentTxId, setPaymentTxId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [agreedCommissionIntro, setAgreedCommissionIntro] = React.useState(true);
  const [errors, setErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmedRef, setConfirmedRef] = React.useState("");

  React.useEffect(() => {
    if (open && prefill) {
      setBuyerName((prev) => prev || prefill.fullName || "");
      setBuyerPhone((prev) => prev || prefill.phone || "");
      setBuyerEmail((prev) => prev || prefill.email || "");
    }
  }, [open, prefill]);

  const isEscortPaid = visitOption === "Buyer UPI Escort & Inspection (15,000 RWF)";
  const isCounterOffer = visitOption === "Submit Protected Counter-Offer";
  const economics = calculatePlotCommissionEconomics({
    askingPriceRwf: plot?.priceRwf,
    commissionPct: plot?.commissionPct || 4,
    plotSizeSqm: plot?.plotSizeSqm,
  });

  const handleClose = () => {
    setErrors({});
    setConfirmedRef("");
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (isEscortPaid && String(paymentTxId || "").trim().length < 4) {
      nextErrors.paymentTxId =
        "Pay 15,000 RWF via MoMo Pay 156833 first and enter your Transaction ID for physical UPI escort.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toastMessages.warn("Enter your MoMo Pay 156833 Transaction ID first.");
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await submitPlotBuyerInquiry({
        plot,
        draft: {
          buyerName,
          buyerPhone,
          buyerEmail,
          visitOption,
          inquiryType: isEscortPaid
            ? "escort_booking"
            : isCounterOffer
              ? "buyer_offer"
              : "buyer_viewing",
          offerPriceRwf: isCounterOffer ? Number(offerPriceRwf || 0) : 0,
          paymentTxId,
          notes,
          agreedCommissionIntro,
        },
      });
      setConfirmedRef(res.refCode);
      toastMessages.success(
        isCounterOffer
          ? `Protected offer registered (${res.refCode}).`
          : `Viewing lead registered (${res.refCode}).`
      );
      onSubmitted?.(res);
    } catch (err) {
      if (err?.fieldErrors) setErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Please fill in your name and phone.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${HELP_TO_APPLY_CONFIG.SUPPORT_WHATSAPP_PHONE}?text=${encodeURIComponent(
    buildPlotBuyerWhatsAppMessage({
      plot,
      buyerName,
      buyerPhone,
      visitOption: isCounterOffer && offerPriceRwf
        ? `${visitOption} (${Number(offerPriceRwf).toLocaleString("en-US")} RWF)`
        : visitOption,
      notes,
      refCode: confirmedRef,
    })
  )}`;

  return (
    <Dialog
      open={Boolean(open && plot)}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="buyer-inquiry-dialog-title"
    >
      <DialogTitle
        id="buyer-inquiry-dialog-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid",
          borderColor: "divider",
          py: 1.5,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <HandshakeOutlinedIcon color="primary" />
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Request Viewing, UPI Escort or Counter-Offer
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Imyanya y&apos;ibibanza registers every buyer-owner introduction to verify UPI &amp; protect deal commission.
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={handleClose} aria-label="Close viewing inquiry modal" size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {plot && (
          <Paper
            variant="outlined"
            sx={{ p: 1.5, mb: 2, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}
          >
            <Typography variant="subtitle2" fontWeight={800}>
              {plot.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {plot.sectorAddress}, {plot.district} · {Number(plot.plotSizeSqm || 0).toLocaleString("en-US")} m² · UPI {plot.upiMasked}
            </Typography>
            <Typography variant="body2" fontWeight={900} color="primary.main" sx={{ mt: 0.5 }}>
              {CURRENCY_FORMAT_RWF(plot.priceRwf)} ({CURRENCY_FORMAT_USD(plot.priceRwf)}) ·{" "}
              {plot.commissionPct || 4}% Brokered Sale Commission
            </Typography>
          </Paper>
        )}

        {confirmedRef ? (
          <Stack spacing={2} sx={{ py: 1 }} data-testid="buyer-inquiry-confirmed">
            <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
              <Typography variant="subtitle2" fontWeight={800}>
                {isCounterOffer ? "Protected Counter-Offer Registered" : "Viewing & Commission Lead Registered"} — {confirmedRef}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Your introduction for <strong>{plot?.title}</strong> is recorded with Imyanya Land Commission Desk ({economics.commissionPct}% agreed mandate). Open WhatsApp below to schedule the site visit or check UPI papers.
              </Typography>
            </Alert>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
              <Button
                component="a"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="contained"
                color="success"
                startIcon={<WhatsAppIcon />}
                fullWidth
                sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important" }}
              >
                Open Imyanya Land Desk (WhatsApp)
              </Button>
              <Button
                type="button"
                variant="outlined"
                onClick={handleClose}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Done
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                  Choose Buyer Desk Service
                </Typography>
                <Grid container spacing={1.25}>
                  <Grid item xs={12} sm={4}>
                    <Paper
                      variant="outlined"
                      component="button"
                      type="button"
                      onClick={() => setVisitOption("Site Viewing + Commission Intro")}
                      sx={{
                        width: "100%",
                        height: "100%",
                        p: 1.25,
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: 2,
                        borderWidth: !isEscortPaid && !isCounterOffer ? 2 : 1,
                        borderColor: !isEscortPaid && !isCounterOffer ? "primary.main" : "divider",
                        bgcolor: !isEscortPaid && !isCounterOffer ? "action.selected" : "background.paper",
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: 13 }}>
                        Site Viewing (0 RWF)
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                        Seller covers {economics.commissionPct}% closing fee.
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper
                      variant="outlined"
                      component="button"
                      type="button"
                      onClick={() => setVisitOption("Submit Protected Counter-Offer")}
                      data-testid="choose-counter-offer-btn"
                      sx={{
                        width: "100%",
                        height: "100%",
                        p: 1.25,
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: 2,
                        borderWidth: isCounterOffer ? 2 : 1,
                        borderColor: isCounterOffer ? "success.main" : "divider",
                        bgcolor: isCounterOffer ? "action.selected" : "background.paper",
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: 13 }}>
                        Bid / Counter-Offer
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                        Propose your target RWF buying price.
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Paper
                      variant="outlined"
                      component="button"
                      type="button"
                      onClick={() =>
                        setVisitOption("Buyer UPI Escort & Inspection (15,000 RWF)")
                      }
                      sx={{
                        width: "100%",
                        height: "100%",
                        p: 1.25,
                        textAlign: "left",
                        cursor: "pointer",
                        borderRadius: 2,
                        borderWidth: isEscortPaid ? 2 : 1,
                        borderColor: isEscortPaid ? "warning.main" : "divider",
                        bgcolor: isEscortPaid ? "action.selected" : "background.paper",
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: 13 }}>
                        UPI Escort (15,000 RWF)
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                        Field escort + Irembo UPI title check.
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              {isCounterOffer && (
                <TextField
                  fullWidth
                  required
                  type="number"
                  size="small"
                  label="Your Offer Price (RWF)"
                  placeholder={`Asking: ${Number(plot?.priceRwf || 0).toLocaleString("en-US")} RWF`}
                  value={offerPriceRwf}
                  onChange={(e) => setOfferPriceRwf(e.target.value)}
                  error={Boolean(errors.offerPriceRwf)}
                  helperText={errors.offerPriceRwf || "Imyanya forwards your firm offer directly to the landowner."}
                  inputProps={{ "data-testid": "buyer-offer-price-input" }}
                />
              )}

              {isEscortPaid && (
                <Stack spacing={1.25}>
                  <MomoPayQrCard amount={15000} compact />
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="MoMo Pay 156833 Transaction ID"
                    placeholder="e.g. MP261208.1100.B912"
                    value={paymentTxId}
                    onChange={(e) => setPaymentTxId(e.target.value)}
                    error={Boolean(errors.paymentTxId)}
                    helperText={errors.paymentTxId}
                  />
                </Stack>
              )}

              <Divider />

              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Your Full Name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    error={Boolean(errors.buyerName)}
                    helperText={errors.buyerName}
                    inputProps={{ "data-testid": "buyer-inquiry-name" }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Phone / WhatsApp Number"
                    placeholder="078..."
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    error={Boolean(errors.buyerPhone)}
                    helperText={errors.buyerPhone}
                    inputProps={{ "data-testid": "buyer-inquiry-phone" }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Email Address (Optional)"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    error={Boolean(errors.buyerEmail)}
                    helperText={errors.buyerEmail}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    minRows={2}
                    label="Preferred Visit Day or Questions"
                    placeholder="e.g. Saturday 10am viewing, confirming R1A zoning & water meter..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </Grid>
              </Grid>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={agreedCommissionIntro}
                    onChange={(e) => setAgreedCommissionIntro(e.target.checked)}
                  />
                }
                label={
                  <Typography variant="caption" color="text.secondary">
                    I agree to conduct negotiations and viewing for this plot through Imyanya&apos;s registered introduction mandate ({economics.commissionPct}% seller commission).
                  </Typography>
                }
              />
              {errors.agreedCommissionIntro && (
                <Typography variant="caption" color="error">
                  {errors.agreedCommissionIntro}
                </Typography>
              )}

              <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleClose}
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={submitting}
                  data-testid="submit-buyer-inquiry-btn"
                  sx={{
                    textTransform: "none",
                    fontWeight: 800,
                    px: 2.5,
                    borderRadius: "8px !important",
                    bgcolor: "#441da0",
                  }}
                >
                  {submitting ? "Registering…" : "Register Viewing & Get Contact"}
                </Button>
              </Stack>
            </Stack>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BuyerPlotInquiryModal;
