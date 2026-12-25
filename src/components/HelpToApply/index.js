import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import toastMessages from "../../utils/toastMessages";
import {
  EMPLOYER_HELP_CONFIG,
  HELP_TO_APPLY_CONFIG,
  ROUTES,
} from "../../configs/constants";
import { getMonetagDirectLinkUrl } from "../../configs/ads";
import MomoPayQrCard from "./MomoPayQrCard";
import { extractPrefillFromUser } from "../../utils/authSessionUtils";
import {
  PAY_FIRST_HIGHLIGHTS,
  PAYMENT_METHODS,
  buildApplicantMessage,
  buildEmployerMessage,
  buildInboxEmailMailtoUrl,
  buildMomoUssdCode,
  buildPaymentProofPayload,
  generateHelpOrderRef,
  helpPriceLabel,
  readSavedHelpOrders,
  saveHelpOrder,
  submitPaymentProofToInbox,
  validatePaymentProofSubmission,
  validateProofFile,
} from "./helpToApplyUtils";

export { helpPriceLabel };

const HelpToApplyContext = React.createContext(null);

export const useOptionalHelpToApply = () =>
  React.useContext(HelpToApplyContext);

export const useHelpToApply = () => {
  const context = React.useContext(HelpToApplyContext);

  if (!context) {
    throw new Error(
      "useHelpToApply must be used within a HelpToApplyProvider"
    );
  }

  return context;
};

export const useEmployerHelp = () => {
  const { request, openHelp, closeHelp } = useHelpToApply();

  const openEmployerHelp = React.useCallback(
    (options = {}) =>
      openHelp({
        mode: "employer",
        source: "employer-page",
        ...options,
      }),
    [openHelp]
  );

  return { request, openEmployerHelp, closeHelp };
};

const applicantServices = Object.values(HELP_TO_APPLY_CONFIG.SERVICES);
const employerServices = Object.values(EMPLOYER_HELP_CONFIG.SERVICES);

const getHelpMode = (mode, isDark = false) => {
  const isEmployer = mode === "employer";
  const config = isEmployer ? EMPLOYER_HELP_CONFIG : HELP_TO_APPLY_CONFIG;

  return {
    isEmployer,
    config,
    services: isEmployer ? employerServices : applicantServices,
    defaultServiceId: isEmployer
      ? EMPLOYER_HELP_CONFIG.SERVICES.POST_JOB.id
      : HELP_TO_APPLY_CONFIG.SERVICES.SUBMIT_ONLY.id,
    title: isEmployer
      ? "Dukeneye gufashwa gushaka umukozi"
      : "Nkeneye ubufasha bwo gusaba",
    subtitle: isEmployer
      ? "Optional hands-on recruitment support via MoMo Pay 156833 & QR. Self-serve employer registration and job review remain free."
      : "Optional hands-on CV & application support via MoMo Pay 156833 & QR. Browsing and applying to jobs directly is always free.",
    accentColor: isEmployer
      ? isDark
        ? "#a78bfa"
        : "#441da0"
      : isDark
        ? "#60a5fa"
        : "#1a73e8",
    accentBackground: isEmployer
      ? isDark
        ? "rgba(167, 139, 250, 0.16)"
        : "#f0ebfa"
      : isDark
        ? "rgba(96, 165, 250, 0.16)"
        : "#e8f0fe",
  };
};

const HelpToApplyModal = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { request, closeHelp } = useHelpToApply();
  const { currentUser = null } = useSelector((state) => state.user || {});
  const prefill = React.useMemo(() => extractPrefillFromUser(currentUser), [currentUser]);
  const [serviceId, setServiceId] = React.useState(
    HELP_TO_APPLY_CONFIG.SERVICES.SUBMIT_ONLY.id
  );
  const [company, setCompany] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState("mtn-momo");
  const [orderRef, setOrderRef] = React.useState(() => generateHelpOrderRef());
  const [fullName, setFullName] = React.useState("");
  const [payerPhone, setPayerPhone] = React.useState("");
  const [payerEmail, setPayerEmail] = React.useState("");
  const [txId, setTxId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [proofFile, setProofFile] = React.useState(null);
  const [proofPreviewUrl, setProofPreviewUrl] = React.useState("");
  const [confirmedPaid, setConfirmedPaid] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submissionResult, setSubmissionResult] = React.useState(null);
  const [savedOrders, setSavedOrders] = React.useState([]);
  const fileInputRef = React.useRef(null);

  React.useEffect(() => {
    if (!proofFile || !String(proofFile.type || "").startsWith("image/")) {
      setProofPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(proofFile);
    setProofPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [proofFile]);

  React.useEffect(() => {
    if (!request) return;

    const requestMode = getHelpMode(request.mode, isDark);

    setServiceId(
      request.preselectService ||
        requestMode.config.DEFAULT_SERVICE_BY_SOURCE[request.source] ||
        requestMode.defaultServiceId
    );
    setCompany(request.company || prefill.companyName || "");
    setPaymentMethod(request.paymentMethod || "mtn-momo");
    setOrderRef(generateHelpOrderRef());
    setFullName(request.initialName || prefill.fullName || "");
    setPayerPhone(request.initialPhone || prefill.phone || "");
    setPayerEmail(request.initialEmail || prefill.email || "");
    setTxId(request.initialTxId || "");
    setNotes(request.initialNotes || "");
    setProofFile(null);
    setConfirmedPaid(false);
    setErrors({});
    setIsSubmitting(false);
    setSubmissionResult(null);
    setSavedOrders(readSavedHelpOrders());
  }, [request, isDark, prefill]);

  if (!request) {
    return null;
  }

  const mode = getHelpMode(request.mode, isDark);
  const { config, isEmployer } = mode;
  const service =
    mode.services.find((item) => item.id === serviceId) || mode.services[0];
  const isQuoteOnly = !service.price;

  const activeMethod =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

  const ussdCode = isQuoteOnly
    ? ""
    : buildMomoUssdCode(
        paymentMethod,
        "",
        service.price,
        config.MOMO_MERCHANT_ID
      );

  const formattedMessage = isEmployer
    ? buildEmployerMessage({
        service,
        jobTitle: request.jobTitle,
        jobUrl: request.jobUrl,
        company,
        source: request.source,
        sourceLabels: config.SOURCE_LABELS,
        orderRef,
        paymentMethod,
        fullName,
        payerPhone,
        payerEmail,
        txId,
        proofFileName: proofFile?.name || "",
        notes,
      })
    : buildApplicantMessage({
        service,
        jobTitle: request.jobTitle,
        jobUrl: request.jobUrl,
        source: request.source,
        sourceLabels: config.SOURCE_LABELS,
        orderRef,
        paymentMethod,
        fullName,
        payerPhone,
        payerEmail,
        txId,
        proofFileName: proofFile?.name || "",
        notes,
      });

  const mailtoUrl = buildInboxEmailMailtoUrl({
    inboxEmail: config.SUPPORT_INBOX_EMAIL,
    orderRef,
    service,
    isEmployer,
    company,
    jobTitle: request.jobTitle,
    jobUrl: request.jobUrl,
    paymentMethod,
    fullName,
    payerPhone,
    payerEmail,
    txId,
    proofFileName: proofFile?.name || "",
    notes,
  });

  const paymentSteps =
    paymentMethod === "payment-link"
      ? [
          `Reference: ${orderRef} (${helpPriceLabel(service.price)}).`,
          "Enter your full name and email/phone below to request a Visa / Mastercard payment link.",
          "Hands-on work starts ONLY after payment clears and your reference is matched.",
        ]
      : [
          ussdCode
            ? `Pay FIRST via QR scan, Quick Dial (${ussdCode}), or MoMo Pay Merchant ID ${config.MOMO_MERCHANT_ID} (${config.MOMO_OWNER}) — ${helpPriceLabel(service.price)}.`
            : `Pay FIRST: send ${helpPriceLabel(service.price)} to MoMo Pay Merchant ID ${config.MOMO_MERCHANT_ID} (${config.MOMO_OWNER}).`,
          "Enter your Transaction ID OR upload your payment confirmation screenshot below.",
          `Submit below to notify ${config.SUPPORT_INBOX_EMAIL} — please pay BEFORE reaching out to admin.`,
        ];

  const handleCopyText = async (value, successMsg) => {
    try {
      await navigator.clipboard.writeText(value);
      toastMessages.success(successMsg);
    } catch (error) {
      toastMessages.warn("Copy failed. Please copy it manually.");
    }
  };

  const handleFileSelected = (event) => {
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

  const handleClearProofFile = () => {
    setProofFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleQuoteDispatch = () => {
    const next = saveHelpOrder({
      ref: orderRef,
      serviceLabel: service.label,
      amount: null,
      paymentMethod: activeMethod.label,
      jobTitle: request.jobTitle || company || "Service quote",
      inboxStatus: "email-quote",
      createdAt: new Date().toISOString(),
    });
    setSavedOrders(next);
    toastMessages.success(`Quote reference ${orderRef} prepared for email.`);
  };

  const handleSubmitToInbox = async (event) => {
    event?.preventDefault?.();

    const validation = validatePaymentProofSubmission({
      isQuoteOnly,
      paymentMethod,
      fullName,
      payerPhone,
      payerEmail,
      txId,
      proofFile,
      confirmedPaid,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      toastMessages.error(
        "Please complete MoMo Pay 156833 payment proof and tick the confirmation box before submitting."
      );
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const payload = buildPaymentProofPayload({
      orderRef,
      service,
      isEmployer,
      company,
      jobTitle: request.jobTitle,
      jobUrl: request.jobUrl,
      source: request.source,
      sourceLabels: config.SOURCE_LABELS,
      paymentMethod,
      fullName,
      payerPhone,
      payerEmail,
      txId,
      proofFile,
      notes,
    });

    const result = await submitPaymentProofToInbox({
      endpoint: config.INBOX_ENDPOINT,
      payload,
      proofFile,
    });

    const nextOrders = saveHelpOrder({
      ref: orderRef,
      serviceLabel: service.label,
      amount: service.price || null,
      paymentMethod: activeMethod.label,
      jobTitle: request.jobTitle || company || "Service request",
      payerPhone: String(payerPhone || "").trim(),
      payerEmail: String(payerEmail || "").trim(),
      txId: String(txId || "").trim(),
      proofFileName: proofFile?.name || "",
      inboxStatus: result.ok ? "sent-inbox" : "email-fallback",
      createdAt: new Date().toISOString(),
    });
    setSavedOrders(nextOrders);
    setIsSubmitting(false);

    setSubmissionResult({
      ok: result.ok,
      channel: result.channel,
      message: result.message,
      orderRef,
      mailtoUrl,
    });

    if (result.ok) {
      toastMessages.success(
        `Order ${orderRef} & proof sent to our inbox (${config.SUPPORT_INBOX_EMAIL}).`
      );
    } else {
      toastMessages.warn(
        `Order ${orderRef} saved — click Open Email below to deliver your payment proof.`
      );
    }
  };

  return (
    <Dialog open onClose={closeHelp} maxWidth="sm" fullWidth scroll="body">
      <DialogTitle sx={{ pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} flexWrap="wrap">
          <Box>
            <Typography component="h2" variant="h6" fontWeight={800}>
              {mode.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {mode.subtitle}
            </Typography>
          </Box>
          <Chip
            size="small"
            icon={<ReceiptLongOutlinedIcon sx={{ fontSize: 15 }} />}
            label={`Ref: ${orderRef}`}
            onClick={() => handleCopyText(orderRef, "Order reference copied.")}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}
          />
        </Stack>
      </DialogTitle>

      {submissionResult ? (
        <>
          <DialogContent dividers sx={{ pt: 2.5 }} data-testid="help-inbox-confirmation">
            <Stack spacing={2.25} alignItems="center" textAlign="center" sx={{ py: 1 }}>
              <MarkEmailReadOutlinedIcon
                sx={{ fontSize: 52, color: submissionResult.ok ? "success.main" : "primary.main" }}
              />
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  {submissionResult.ok
                    ? "Proof Sent to Our Support Inbox"
                    : "Order Ready — Send Proof to Confirm"}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.65 }}>
                  Order reference <strong>{submissionResult.orderRef}</strong> ({service.label} —{" "}
                  {helpPriceLabel(service.price)}).{" "}
                  {submissionResult.ok
                    ? `Delivered to ${config.SUPPORT_INBOX_EMAIL}. Once our team verifies your MoMo/Airtel payment, we reply directly to ${payerPhone || payerEmail}.`
                    : `Direct form transport returned: ${submissionResult.message}. Use the buttons below to send directly to ${config.SUPPORT_INBOX_EMAIL} or WhatsApp.`}
                </Typography>
              </Box>

              <Alert severity="info" sx={{ width: "100%", textAlign: "left", borderRadius: 2 }}>
                <Typography variant="caption" sx={{ lineHeight: 1.6, display: "block" }}>
                  Keep your Transaction ID{" "}
                  {txId ? `(${txId}) ` : ""}and Order Reference ({submissionResult.orderRef}) handy while our team verifies payment. For general platform support, use our free Contact page anytime.
                </Typography>
              </Alert>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ width: "100%" }}>
                <Button
                  component="a"
                  href={submissionResult.mailtoUrl}
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<EmailOutlinedIcon />}
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  Open Email ({config.SUPPORT_INBOX_EMAIL})
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  fullWidth
                  startIcon={<ContentCopyIcon />}
                  onClick={() =>
                    handleCopyText(formattedMessage, "Paid order summary copied.")
                  }
                  sx={{ textTransform: "none", fontWeight: 700 }}
                >
                  Copy Proof Summary
                </Button>
              </Stack>

              <Button
                size="small"
                variant="text"
                onClick={() => setSubmissionResult(null)}
                sx={{ textTransform: "none", fontWeight: 700 }}
              >
                Edit details or submit another request
              </Button>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 2, py: 1.5 }}>
            <Button onClick={closeHelp} color="inherit" sx={{ textTransform: "none", fontWeight: 700 }}>
              Done
            </Button>
          </DialogActions>
        </>
      ) : (
        <>
          <DialogContent dividers sx={{ pt: 2 }}>
            <Stack spacing={2}>
              {request.jobTitle && (
                <Chip
                  icon={<WorkOutlineOutlinedIcon />}
                  label={request.jobTitle}
                  variant="outlined"
                  color="primary"
                  sx={{ justifyContent: "flex-start", fontWeight: 700 }}
                />
              )}

              {isEmployer && (
                <TextField
                  label="Izina ry'ikigo"
                  placeholder="Company / organisation name"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  size="small"
                  fullWidth
                  helperText="We use this to verify your business before posting on your behalf."
                />
              )}

              <Alert
                severity="warning"
                data-testid="no-unpaid-inbox-warning"
                sx={{ borderRadius: 2 }}
              >
                <Typography variant="caption" sx={{ lineHeight: 1.55, display: "block" }}>
                  <strong>Pay First Before Reaching Out to Admin:</strong>{" "}
                  Browsing vacancies and applying directly on Imyanya is always free. For optional paid hands-on writing or recruitment support, pay via{" "}
                  <strong>MoMo Pay Merchant ID {config.MOMO_MERCHANT_ID} ({config.MOMO_OWNER})</strong>{" "}
                  FIRST and attach your Transaction ID or receipt below before contacting admin. No personal phone number is used.
                </Typography>
              </Alert>

              <Paper
                variant="outlined"
                data-testid="pay-first-benefits-box"
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  borderColor: "divider",
                  bgcolor: (t) =>
                    t.palette.mode === "dark"
                      ? "rgba(255, 255, 255, 0.03)"
                      : "rgba(15, 23, 42, 0.02)",
                }}
              >
                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                  Why pay first via MoMo Pay {config.MOMO_MERCHANT_ID}?
                </Typography>
                <Stack spacing={0.75}>
                  {PAY_FIRST_HIGHLIGHTS.map((highlight) => (
                    <Stack key={highlight.id} direction="row" spacing={1} alignItems="flex-start">
                      <CheckCircleOutlineIcon
                        sx={{ fontSize: 16, color: "success.main", mt: 0.25, flexShrink: 0 }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
                        <strong style={{ color: "inherit" }}>{highlight.title}:</strong> {highlight.detail}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>

              {!isEmployer && (
                <Paper
                  variant="outlined"
                  data-testid="help-free-alternatives-box"
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    borderColor: "success.main",
                    bgcolor: isDark
                      ? "rgba(34, 197, 94, 0.06)"
                      : "#f0fdf4",
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={800} color="success.main" sx={{ mb: 0.5 }}>
                    Can&apos;t pay right now? Apply yourself for free
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1, lineHeight: 1.5 }}>
                    Ads do not replace MoMo Pay {config.MOMO_MERCHANT_ID} for paid hands-on work. You can always use our free tools to apply yourself:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                      onClick={closeHelp}
                      size="small"
                      variant="outlined"
                      color="success"
                      sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                    >
                      Free CV Builder
                    </Button>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.COVER_LETTER_BUILDER}`}
                      onClick={closeHelp}
                      size="small"
                      variant="outlined"
                      color="success"
                      sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
                    >
                      Free Cover Letter
                    </Button>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
                      onClick={closeHelp}
                      size="small"
                      variant="text"
                      color="success"
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Career Guides
                    </Button>
                    {getMonetagDirectLinkUrl() && (
                      <Button
                        component="a"
                        href={getMonetagDirectLinkUrl()}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        size="small"
                        variant="text"
                        endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                        data-testid="help-optional-sponsor-link"
                        sx={{ textTransform: "none", fontWeight: 700, color: "text.secondary" }}
                      >
                        Optional Sponsor Link
                      </Button>
                    )}
                  </Stack>
                </Paper>
              )}

              <RadioGroup
                name="help-service"
                value={serviceId}
                onChange={(event) => setServiceId(event.target.value)}
              >
                <Stack spacing={1.25}>
                  {mode.services.map((item) => {
                    const isSelected = item.id === serviceId;

                    return (
                      <Paper
                        key={item.id}
                        variant="outlined"
                        component="label"
                        tabIndex={-1}
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          p: 1.5,
                          cursor: "pointer",
                          borderColor: isSelected ? mode.accentColor : "divider",
                          bgcolor: isSelected ? mode.accentBackground : "background.paper",
                          "&:hover": { borderColor: mode.accentColor },
                        }}
                      >
                        <FormControlLabel
                          value={item.id}
                          control={<Radio size="small" sx={{ p: 0.5 }} />}
                          label={
                            <Stack sx={{ pr: 1 }}>
                              <Typography fontWeight={700}>{item.label}</Typography>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ lineHeight: 1.5, whiteSpace: "normal" }}
                              >
                                {item.description}
                              </Typography>
                            </Stack>
                          }
                          sx={{ alignItems: "flex-start", mr: 0, flex: 1 }}
                        />
                        <Typography
                          fontWeight={800}
                          sx={{
                            pt: 0.75,
                            whiteSpace: "nowrap",
                            color: isSelected ? mode.accentColor : "text.primary",
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {item.price ? helpPriceLabel(item.price) : "Tuvugane"}
                        </Typography>
                      </Paper>
                    );
                  })}
                </Stack>
              </RadioGroup>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  bgcolor: mode.accentBackground,
                  borderRadius: 2,
                  p: 1.5,
                }}
              >
                <Box>
                  <Typography fontWeight={700}>
                    {isEmployer ? "Igiciro" : "Total to pay"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Order ID: {orderRef}
                  </Typography>
                </Box>
                <Typography
                  variant="h5"
                  fontWeight={800}
                  color={mode.accentColor}
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {isQuoteOnly ? "Tuvugane" : helpPriceLabel(service.price)}
                </Typography>
              </Box>

              {isQuoteOnly ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                    Ntukishyure ubu. Kanda &quot;Request Quote by Email&quot; tuvugane
                    ku giciro. Recruitment yuzuye isaba deposit ya 50% mbere yo
                    gutangira.
                  </Typography>
                </Alert>
              ) : (
                <>
                  <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
                    <Typography fontWeight={800} gutterBottom>
                      Step 1 — Pay First (MoMo Pay {config.MOMO_MERCHANT_ID} &amp; QR)
                    </Typography>

                    <Tabs
                      value={paymentMethod}
                      onChange={(_, val) => {
                        setPaymentMethod(val);
                        setErrors((prev) => ({ ...prev, proof: undefined }));
                      }}
                      variant="scrollable"
                      scrollButtons="auto"
                      sx={{
                        minHeight: 38,
                        mb: 1.5,
                        borderBottom: "1px solid",
                        borderColor: "divider",
                        "& .MuiTab-root": {
                          minHeight: 38,
                          py: 0.5,
                          px: 1.25,
                          textTransform: "none",
                          fontWeight: 700,
                          fontSize: 12.5,
                        },
                      }}
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <Tab key={method.id} value={method.id} label={method.label} />
                      ))}
                    </Tabs>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mb: 1.25, lineHeight: 1.5 }}
                    >
                      {activeMethod.helper}
                    </Typography>

                    {(paymentMethod === "mtn-momo" ||
                      paymentMethod === "abroad-global") && (
                      <Box sx={{ mb: 1.5 }}>
                        <MomoPayQrCard
                          amount={service.price}
                          merchantId={config.MOMO_MERCHANT_ID}
                          merchantName={config.MOMO_OWNER}
                          abroadMode={paymentMethod === "abroad-global"}
                          onToggleAbroad={(next) =>
                            setPaymentMethod(next ? "abroad-global" : "mtn-momo")
                          }
                        />
                      </Box>
                    )}

                    <List dense disablePadding>
                      {paymentSteps.map((step, index) => (
                        <ListItem
                          key={index}
                          disableGutters
                          sx={{ alignItems: "flex-start" }}
                        >
                          <ListItemIcon sx={{ minWidth: 28, mt: "2px" }}>
                            <CheckCircleOutlineIcon
                              fontSize="small"
                              color="success"
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={step}
                            primaryTypographyProps={{
                              variant: "body2",
                              sx: { lineHeight: 1.55 },
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Paper>

                  <Paper
                    variant="outlined"
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      borderColor: errors.proof || errors.contact ? "error.main" : "divider",
                    }}
                    data-testid="payment-proof-section"
                  >
                    <Typography fontWeight={800} gutterBottom>
                      Step 2 — Customer Details &amp; Proof of Payment (Required Before Inbox Delivery)
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5, lineHeight: 1.5 }}>
                      Attach your MoMo Pay / Airtel confirmation details so our team ({config.SUPPORT_INBOX_EMAIL}) can verify payment and start your service.
                    </Typography>

                    {(errors.contact || errors.proof || errors.confirmedPaid) && (
                      <Alert severity="error" sx={{ mb: 1.5, borderRadius: 2 }}>
                        {errors.contact || errors.proof || errors.confirmedPaid}
                      </Alert>
                    )}

                    <Grid container spacing={1.25}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          size="small"
                          fullWidth
                          required
                          label="Your Full Name *"
                          value={fullName}
                          error={Boolean(errors.fullName)}
                          helperText={errors.fullName}
                          inputProps={{ "data-testid": "help-payer-name" }}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) {
                              setErrors((prev) => ({ ...prev, fullName: undefined }));
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          size="small"
                          fullWidth
                          required
                          label="MoMo / Phone Used *"
                          placeholder="078..."
                          value={payerPhone}
                          error={Boolean(errors.contact)}
                          inputProps={{ "data-testid": "help-payer-phone" }}
                          onChange={(e) => {
                            setPayerPhone(e.target.value);
                            if (errors.contact) {
                              setErrors((prev) => ({ ...prev, contact: undefined }));
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          size="small"
                          fullWidth
                          label="Your Email (recommended for reply)"
                          placeholder="you@example.com"
                          value={payerEmail}
                          error={Boolean(errors.payerEmail)}
                          helperText={errors.payerEmail}
                          inputProps={{ "data-testid": "help-payer-email" }}
                          onChange={(e) => {
                            setPayerEmail(e.target.value);
                            if (errors.contact || errors.payerEmail) {
                              setErrors((prev) => ({
                                ...prev,
                                contact: undefined,
                                payerEmail: undefined,
                              }));
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          size="small"
                          fullWidth
                          label="Extra notes (optional)"
                          placeholder="Deadline or CV note"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </Grid>
                    </Grid>

                    {paymentMethod !== "payment-link" && (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: "action.hover",
                          border: "1px dashed",
                          borderColor: errors.proof ? "error.main" : "divider",
                        }}
                        data-testid="help-proof-upload-box"
                      >
                        <Grid container spacing={1.25} alignItems="center">
                          <Grid item xs={12} sm={6}>
                            <TextField
                              size="small"
                              fullWidth
                              label="MoMo / Airtel Transaction ID"
                              placeholder="e.g. MP261202.1234 or 193847261"
                              value={txId}
                              inputProps={{ "data-testid": "help-tx-id" }}
                              onChange={(e) => {
                                setTxId(e.target.value);
                                if (errors.proof) {
                                  setErrors((prev) => ({ ...prev, proof: undefined }));
                                }
                              }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                              onChange={handleFileSelected}
                              data-testid="help-proof-file-input"
                              style={{ display: "none" }}
                              id="help-proof-file-upload"
                            />
                            <Button
                              component="label"
                              htmlFor="help-proof-file-upload"
                              variant="outlined"
                              color={errors.proof ? "error" : "primary"}
                              fullWidth
                              startIcon={<CloudUploadIcon />}
                              sx={{
                                textTransform: "none",
                                fontWeight: 700,
                                borderRadius: 2,
                                py: 0.9,
                              }}
                            >
                              {proofFile ? "Change Screenshot" : "Upload Screenshot / PDF"}
                            </Button>
                          </Grid>
                        </Grid>

                        {proofFile && (
                          <Stack
                            direction="row"
                            spacing={1.25}
                            alignItems="center"
                            sx={{ mt: 1.25, p: 1, borderRadius: 1.5, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}
                          >
                            {proofPreviewUrl && (
                              <Box
                                component="img"
                                src={proofPreviewUrl}
                                alt="Payment proof preview"
                                sx={{ width: 48, height: 48, objectFit: "cover", borderRadius: 1, flexShrink: 0 }}
                              />
                            )}
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography variant="caption" fontWeight={700} noWrap sx={{ display: "block" }}>
                                {proofFile.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {Math.max(1, Math.round((proofFile.size || 0) / 1024))} KB attached
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              aria-label="Remove payment proof file"
                              onClick={handleClearProofFile}
                              color="error"
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        )}
                      </Box>
                    )}

                    <Box
                      sx={{
                        mt: 1.5,
                        p: 1.25,
                        borderRadius: 1.5,
                        border: "1px solid",
                        borderColor: errors.confirmedPaid ? "error.main" : "divider",
                        bgcolor: isDark
                          ? "rgba(255,255,255,0.03)"
                          : "rgba(15,23,42,0.02)",
                      }}
                    >
                      <FormControlLabel
                        sx={{ alignItems: "flex-start", m: 0 }}
                        control={
                          <Checkbox
                            size="small"
                            checked={confirmedPaid}
                            inputProps={{ "data-testid": "help-confirmed-paid-checkbox" }}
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
                            {paymentMethod === "payment-link"
                              ? "I understand Imyanya only starts hands-on work and replies after my payment link clears."
                              : `I have paid via MoMo Pay Merchant ${config.MOMO_MERCHANT_ID} FIRST before reaching out to admin — I understand work starts only once payment proof is verified.`}
                          </Typography>
                        }
                      />
                    </Box>
                  </Paper>
                </>
              )}

              {savedOrders.length > 0 && (
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, bgcolor: "action.hover" }}>
                  <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                    Recent local request references
                  </Typography>
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    {savedOrders.slice(0, 3).map((item) => (
                      <Chip
                        key={item.ref}
                        size="small"
                        label={`${item.ref} · ${item.amount ? helpPriceLabel(item.amount) : "Quote"}`}
                        onClick={() => handleCopyText(item.ref, `Copied ${item.ref}`)}
                        variant="outlined"
                        sx={{ fontSize: 11.5, fontVariantNumeric: "tabular-nums" }}
                      />
                    ))}
                  </Stack>
                </Paper>
              )}

              <Alert severity="warning" icon={<ShieldOutlinedIcon />} sx={{ borderRadius: 2 }}>
                <List dense disablePadding>
                  {config.RULES.map((rule, index) => (
                    <ListItem key={index} disableGutters sx={{ py: 0.25 }}>
                      <ListItemText
                        primary={rule}
                        primaryTypographyProps={{
                          variant: "caption",
                          sx: { lineHeight: 1.6 },
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Alert>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 2, py: 2, gap: 1, flexWrap: "wrap" }}>
            <Button onClick={closeHelp} color="inherit" sx={{ textTransform: "none" }}>
              Close
            </Button>
            <IconButton
              size="small"
              aria-label="Copy order message"
              onClick={() => handleCopyText(formattedMessage, "Order message copied to clipboard.")}
              sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
            {isQuoteOnly ? (
              <Button
                component="a"
                href={mailtoUrl}
                variant="contained"
                startIcon={<EmailOutlinedIcon />}
                onClick={handleQuoteDispatch}
                sx={{
                  flex: 1,
                  minWidth: 210,
                  textTransform: "none",
                  fontWeight: 700,
                }}
              >
                Request Quote by Email
              </Button>
            ) : (
              <Button
                type="button"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
                data-testid="help-submit-inbox-btn"
                startIcon={
                  isSubmitting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <EmailOutlinedIcon />
                  )
                }
                onClick={handleSubmitToInbox}
                sx={{
                  flex: 1,
                  minWidth: 230,
                  textTransform: "none",
                  fontWeight: 800,
                }}
              >
                {isSubmitting
                  ? "Sending Proof..."
                  : paymentMethod === "payment-link"
                    ? "Request Payment Link (Pay Before Start)"
                    : `Pay MoMo ${config.MOMO_MERCHANT_ID} First, Then Submit Proof`}
              </Button>
            )}
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};

const HelpToApplyProvider = ({ children }) => {
  const [request, setRequest] = React.useState(null);

  const openHelp = React.useCallback(
    (options = {}) => {
      setRequest({
        mode: "applicant",
        source: "",
        jobTitle: "",
        jobUrl: "",
        company: "",
        preselectService: "",
        ...options,
      });
    },
    []
  );

  const closeHelp = React.useCallback(() => {
    setRequest(null);
  }, []);

  return (
    <HelpToApplyContext.Provider value={{ request, openHelp, closeHelp }}>
      {children}
      <HelpToApplyModal />
    </HelpToApplyContext.Provider>
  );
};

export default HelpToApplyProvider;
