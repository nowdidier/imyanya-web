import React from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import toastMessages from "../../utils/toastMessages";
import { buildWhatsAppUrl } from "../../utils/funcUtils";
import {
  EMPLOYER_HELP_CONFIG,
  HELP_TO_APPLY_CONFIG,
} from "../../configs/constants";
import MomoPayQrCard from "../HelpToApply/MomoPayQrCard";
import { useOptionalHelpToApply } from "../HelpToApply";
import {
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../UnifiedAccountGate";
import {
  PAY_FIRST_HIGHLIGHTS,
  buildApplicantMessage,
  buildInboxEmailMailtoUrl,
  buildPaymentProofPayload,
  generateHelpOrderRef,
  helpPriceLabel,
  saveHelpOrder,
  submitPaymentProofToInbox,
  validatePaymentProofSubmission,
  validateProofFile,
} from "../HelpToApply/helpToApplyUtils";

const SERVICE_OPTIONS = [
  ...Object.values(HELP_TO_APPLY_CONFIG.SERVICES),
  EMPLOYER_HELP_CONFIG.SERVICES.POST_JOB,
  EMPLOYER_HELP_CONFIG.SERVICES.WRITE_AND_POST,
];

const NeedHelpSubscribe = ({
  title = "Optional 1-on-1 Application & Recruitment Desk",
  subtitle = "All self-serve job applications and CV tools on Imyanya are free. Need personalized hands-on preparation? Submit your service package receipt via MoMo Pay 156833 below.",
  source = "website",
  compact = false,
}) => {
  const helpContext = useOptionalHelpToApply();
  const openHelpModal = helpContext?.openHelp || null;
  const { prefill, requireAccount, gateDialogProps } = useUnifiedAccountGate();

  const [serviceId, setServiceId] = React.useState(SERVICE_OPTIONS[0].id);
  const [abroadMode, setAbroadMode] = React.useState(false);
  const [orderRef] = React.useState(() => generateHelpOrderRef());
  const [form, setForm] = React.useState({
    name: "",
    contact: "",
    txId: "",
    need: "",
  });
  const [proofFile, setProofFile] = React.useState(null);
  const [confirmedPaid, setConfirmedPaid] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [resultInfo, setResultInfo] = React.useState(null);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (prefill?.isSignedIn) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || prefill.fullName || "",
        contact: prev.contact || prefill.phone || prefill.email || "",
      }));
    }
  }, [prefill]);

  const selectedService =
    SERVICE_OPTIONS.find((item) => item.id === serviceId) || SERVICE_OPTIONS[0];
  const paymentMethod = abroadMode ? "abroad-global" : "mtn-momo";

  const onChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, contact: undefined, proof: undefined }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;
    const check = validateProofFile(file);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, proof: check.error }));
      toastMessages.error(check.error);
      return;
    }
    setProofFile(file);
    setErrors((prev) => ({ ...prev, proof: undefined }));
  };

  const executePaidHelpSubmit = async (authenticatedUser = null) => {
    const fallbackName = authenticatedUser?.fullName || prefill?.fullName || "";
    const fallbackContact =
      authenticatedUser?.phone ||
      authenticatedUser?.email ||
      prefill?.phone ||
      prefill?.email ||
      "";
    const resolvedName = String(form.name || fallbackName).trim();
    const contactStr = String(form.contact || fallbackContact).trim();
    const isEmail = contactStr.includes("@");
    const needStr = String(form.need || "").trim();

    if (resolvedName !== form.name || contactStr !== form.contact) {
      setForm((prev) => ({ ...prev, name: resolvedName, contact: contactStr }));
    }

    const validation = validatePaymentProofSubmission({
      isQuoteOnly: false,
      paymentMethod,
      fullName: resolvedName,
      payerPhone: isEmail ? "" : contactStr,
      payerEmail: isEmail ? contactStr : "",
      txId: form.txId,
      proofFile,
      confirmedPaid,
    });

    const mergedErrors = { ...validation.errors };
    if (!needStr) {
      mergedErrors.need = "Describe what you need help with (e.g. job title/link, CV, or posting).";
    }

    if (!validation.valid || mergedErrors.need) {
      setErrors(mergedErrors);
      toastMessages.error(
        "Please complete MoMo Pay 156833 payment, attach your Transaction ID or receipt image, and confirm the checkbox below."
      );
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = buildPaymentProofPayload({
      orderRef,
      service: selectedService,
      isEmployer:
        selectedService.id === EMPLOYER_HELP_CONFIG.SERVICES.POST_JOB.id ||
        selectedService.id === EMPLOYER_HELP_CONFIG.SERVICES.WRITE_AND_POST.id,
      source,
      sourceLabels: HELP_TO_APPLY_CONFIG.SOURCE_LABELS,
      paymentMethod,
      fullName: form.name,
      payerPhone: isEmail ? "" : contactStr,
      payerEmail: isEmail ? contactStr : "",
      txId: form.txId,
      proofFile,
      notes: needStr,
    });

    const res = await submitPaymentProofToInbox({
      endpoint: HELP_TO_APPLY_CONFIG.INBOX_ENDPOINT,
      payload,
      proofFile,
    });

    saveHelpOrder({
      ref: orderRef,
      serviceLabel: selectedService.label,
      amount: selectedService.price,
      paymentMethod: abroadMode ? "Abroad / Global" : "MoMo Pay 156833 & QR",
      jobTitle: needStr.slice(0, 60),
      payerPhone: isEmail ? "" : contactStr,
      payerEmail: isEmail ? contactStr : "",
      txId: String(form.txId || "").trim(),
      proofFileName: proofFile?.name || "",
      inboxStatus: res.ok ? "sent-inbox" : "email-fallback",
      createdAt: new Date().toISOString(),
    });

    const whatsappMsg = buildApplicantMessage({
      service: selectedService,
      source,
      sourceLabels: HELP_TO_APPLY_CONFIG.SOURCE_LABELS,
      orderRef,
      paymentMethod,
      fullName: form.name,
      payerPhone: isEmail ? "" : contactStr,
      payerEmail: isEmail ? contactStr : "",
      txId: form.txId,
      proofFileName: proofFile?.name || "",
      notes: needStr,
    });

    const mailtoUrl = buildInboxEmailMailtoUrl({
      inboxEmail: HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL,
      orderRef,
      service: selectedService,
      paymentMethod,
      fullName: form.name,
      payerPhone: isEmail ? "" : contactStr,
      payerEmail: isEmail ? contactStr : "",
      txId: form.txId,
      proofFileName: proofFile?.name || "",
      notes: needStr,
    });

    setIsSubmitting(false);
    setResultInfo({
      ok: res.ok,
      orderRef,
      whatsappUrl: buildWhatsAppUrl(
        HELP_TO_APPLY_CONFIG.SUPPORT_WHATSAPP_PHONE,
        whatsappMsg
      ),
      mailtoUrl,
    });

    if (res.ok) {
      toastMessages.success(
        `Paid order ${orderRef} & proof sent to our inbox (${HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL}).`
      );
    } else {
      toastMessages.warn(
        `Order ${orderRef} saved — click Send Proof on WhatsApp or Open Email below to deliver receipt.`
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    requireAccount("submit your paid help request", executePaidHelpSubmit);
  };

  const prefilledWhatsappUrl = buildWhatsAppUrl(
    HELP_TO_APPLY_CONFIG.SUPPORT_WHATSAPP_PHONE,
    buildApplicantMessage({
      service: selectedService,
      source,
      sourceLabels: HELP_TO_APPLY_CONFIG.SOURCE_LABELS,
      orderRef,
      paymentMethod,
      fullName: form.name,
      payerPhone: String(form.contact || "").includes("@") ? "" : form.contact,
      payerEmail: String(form.contact || "").includes("@") ? form.contact : "",
      txId: form.txId,
      proofFileName: proofFile?.name || "",
      notes: form.need,
    })
  );

  const fileInputId = React.useMemo(
    () => `need-help-proof-${source}-${Math.random().toString(36).slice(2, 7)}`,
    [source]
  );

  return (
    <Card
      variant="outlined"
      data-testid="need-help-paid-card"
      sx={{
        borderRadius: 3,
        borderColor: "#f59e0b",
        background: (theme) =>
          theme.palette.mode === "dark"
            ? "linear-gradient(135deg, #171522 0%, #1c1917 100%)"
            : "linear-gradient(135deg, #fffdf5 0%, #ffffff 55%, #fffbeb 100%)",
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: compact ? 2 : 3 } }}>
        <Stack spacing={1.75}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                bgcolor: "#b45309",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <LockOutlinedIcon fontSize="small" />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant={compact ? "h6" : "h5"} fontWeight={800} color="text.primary">
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.55 }}>
                {subtitle}
              </Typography>
            </Box>
          </Stack>

          <Alert
            severity="info"
            data-testid="need-help-inbox-warning"
            sx={{ borderRadius: 2, py: 0.75 }}
          >
            <Typography variant="caption" fontWeight={700} sx={{ display: "block", lineHeight: 1.55 }}>
              How This Desk Works: Self-serve job search, CV building, and direct applying on Imyanya are free. For optional 1-on-1 CV/cover letter preparation or employer posting concierge, attach your MoMo Pay 156833 ({HELP_TO_APPLY_CONFIG.MOMO_NUMBER_DISPLAY}) receipt or Transaction ID below so our team can verify and respond quickly. General support or listing reports remain free at {HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL}.
            </Typography>
          </Alert>

          <Grid container spacing={1}>
            {PAY_FIRST_HIGHLIGHTS.map((highlight) => (
              <Grid item xs={12} sm={compact ? 12 : 4} key={highlight.id}>
                <Box
                  sx={{
                    p: 1.25,
                    height: "100%",
                    borderRadius: 1.75,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.35 }}>
                    <CheckCircleOutlineIcon sx={{ fontSize: 15, color: "success.main", flexShrink: 0 }} />
                    <Typography variant="caption" fontWeight={800}>
                      {highlight.title}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.45 }}>
                    {highlight.detail}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          {resultInfo ? (
            <Stack spacing={1.5} data-testid="need-help-submitted-box">
              <Alert
                severity={resultInfo.ok ? "success" : "info"}
                icon={<MarkEmailReadOutlinedIcon />}
                sx={{ borderRadius: 2 }}
              >
                <Typography variant="body2" fontWeight={700}>
                  {resultInfo.ok
                    ? `Order ${resultInfo.orderRef} & proof sent to ${HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL}`
                    : `Order ${resultInfo.orderRef} prepared — send your receipt below to confirm`}
                </Typography>
                <Typography variant="caption" sx={{ display: "block", mt: 0.5 }}>
                  Once our team verifies payment on MoMo Pay 156833 ({HELP_TO_APPLY_CONFIG.MOMO_NUMBER_DISPLAY}), we reply and process your request.
                </Typography>
              </Alert>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <Button
                  component="a"
                  href={resultInfo.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  fullWidth
                  startIcon={<WhatsAppIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    bgcolor: "#25D366",
                    color: "#fff",
                    "&:hover": { bgcolor: "#1ebe5d" },
                  }}
                >
                  Send Proof on WhatsApp
                </Button>
                <Button
                  component="a"
                  href={resultInfo.mailtoUrl}
                  variant="outlined"
                  fullWidth
                  startIcon={<EmailOutlinedIcon />}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  Open Email ({HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL})
                </Button>
              </Stack>
              <Button
                size="small"
                variant="text"
                onClick={() => setResultInfo(null)}
                sx={{ textTransform: "none", fontWeight: 700, alignSelf: "flex-start" }}
              >
                Submit another paid request
              </Button>
            </Stack>
          ) : (
            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={1.5}>
                <TextField
                  select
                  size="small"
                  fullWidth
                  label="Choose Paid Service Package"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                >
                  {SERVICE_OPTIONS.map((srv) => (
                    <MenuItem key={srv.id} value={srv.id}>
                      {srv.label} — {helpPriceLabel(srv.price)}
                    </MenuItem>
                  ))}
                </TextField>

                <MomoPayQrCard
                  compact={compact}
                  amount={selectedService.price}
                  merchantId={HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID}
                  merchantName={HELP_TO_APPLY_CONFIG.MOMO_OWNER}
                  momoLine={HELP_TO_APPLY_CONFIG.MOMO_NUMBER_DISPLAY}
                  abroadMode={abroadMode}
                  onToggleAbroad={setAbroadMode}
                />

                {(errors.contact || errors.proof || errors.confirmedPaid) && (
                  <Alert severity="error" sx={{ borderRadius: 2 }}>
                    {errors.contact || errors.proof || errors.confirmedPaid}
                  </Alert>
                )}

                <Grid container spacing={1.25}>
                  <Grid item xs={12} sm={compact ? 12 : 6}>
                    <TextField
                      size="small"
                      fullWidth
                      required
                      label="Your Full Name"
                      value={form.name}
                      error={Boolean(errors.fullName)}
                      helperText={errors.fullName}
                      onChange={onChange("name")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={compact ? 12 : 6}>
                    <TextField
                      size="small"
                      fullWidth
                      required
                      label="MoMo Phone or Reply Email"
                      placeholder="078... or email@example.com"
                      value={form.contact}
                      error={Boolean(errors.contact)}
                      onChange={onChange("contact")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={compact ? 12 : 6}>
                    <TextField
                      size="small"
                      fullWidth
                      label="MoMo Pay 156833 / Transfer Transaction ID"
                      placeholder="e.g. MP261204.1234"
                      value={form.txId}
                      onChange={onChange("txId")}
                    />
                  </Grid>
                  <Grid item xs={12} sm={compact ? 12 : 6}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                      id={fileInputId}
                    />
                    <Button
                      component="label"
                      htmlFor={fileInputId}
                      variant="outlined"
                      color={errors.proof ? "error" : "warning"}
                      fullWidth
                      startIcon={<CloudUploadIcon />}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 1.5,
                        height: 40,
                      }}
                    >
                      {proofFile ? "Change Proof File" : "Attach Screenshot / PDF"}
                    </Button>
                  </Grid>
                </Grid>

                {proofFile && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{
                      px: 1.25,
                      py: 0.75,
                      borderRadius: 1.5,
                      bgcolor: "background.paper",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Typography variant="caption" fontWeight={700} noWrap>
                      {proofFile.name}
                    </Typography>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Remove proof attachment"
                      onClick={() => {
                        setProofFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                )}

                <TextField
                  size="small"
                  label="What do you need hands-on help with?"
                  placeholder="Job title & link, CV/letter request, or hiring details..."
                  value={form.need}
                  error={Boolean(errors.need)}
                  helperText={errors.need}
                  onChange={onChange("need")}
                  fullWidth
                  multiline
                  minRows={compact ? 2 : 3}
                  required
                />

                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: errors.confirmedPaid ? "error.main" : "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <FormControlLabel
                    sx={{ alignItems: "flex-start", m: 0 }}
                    control={
                      <Checkbox
                        size="small"
                        checked={confirmedPaid}
                        inputProps={{ "data-testid": "need-help-confirmed-paid" }}
                        onChange={(e) => {
                          setConfirmedPaid(e.target.checked);
                          if (errors.confirmedPaid) {
                            setErrors((prev) => ({ ...prev, confirmedPaid: undefined }));
                          }
                        }}
                        sx={{ p: 0.5, mr: 1 }}
                      />
                    }
                    label={
                      <Typography variant="caption" sx={{ lineHeight: 1.5, fontWeight: 600 }}>
                        I confirm my MoMo Pay 156833 / 0789 690 247 payment receipt is attached above for optional 1-on-1 service processing.
                      </Typography>
                    }
                  />
                </Box>

                <Stack direction={{ xs: "column", sm: compact ? "column" : "row" }} spacing={1}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="warning"
                    fullWidth={compact}
                    disabled={isSubmitting}
                    startIcon={
                      isSubmitting ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <EmailOutlinedIcon />
                      )
                    }
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: 2,
                      boxShadow: "none",
                      color: "#111827",
                    }}
                  >
                    {isSubmitting
                      ? "Sending Proof..."
                      : `Submit Proof & Request (${helpPriceLabel(selectedService.price)})`}
                  </Button>

                  {openHelpModal ? (
                    <Button
                      type="button"
                      variant="outlined"
                      fullWidth={compact}
                      onClick={() => {
                        const contactStr = String(form.contact || "").trim();
                        const isEmail = contactStr.includes("@");
                        openHelpModal({
                          source,
                          preselectService: selectedService.id,
                          paymentMethod,
                          initialName: form.name,
                          initialPhone: isEmail ? "" : contactStr,
                          initialEmail: isEmail ? contactStr : "",
                          initialTxId: form.txId,
                          initialNotes: form.need,
                        });
                      }}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 2,
                      }}
                    >
                      Full Payment Modal
                    </Button>
                  ) : (
                    prefilledWhatsappUrl && (
                      <Button
                        variant="outlined"
                        component="a"
                        href={prefilledWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        startIcon={<WhatsAppIcon />}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: 2,
                          color: (theme) =>
                            theme.palette.mode === "dark" ? "#4ade80" : "#128C7E",
                          borderColor: (theme) =>
                            theme.palette.mode === "dark" ? "#4ade80" : "#128C7E",
                        }}
                      >
                        Send Payment Proof on WhatsApp
                      </Button>
                    )
                  )}
                </Stack>
              </Stack>
            </Box>
          )}
        </Stack>
      </CardContent>

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Card>
  );
};

export default NeedHelpSubscribe;
