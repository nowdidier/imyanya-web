import React from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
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
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import DialpadIcon from "@mui/icons-material/Dialpad";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

import toastMessages from "../../utils/toastMessages";
import { buildWhatsAppUrl } from "../../utils/funcUtils";
import {
  EMPLOYER_HELP_CONFIG,
  HELP_TO_APPLY_CONFIG,
} from "../../configs/constants";
import {
  PAYMENT_METHODS,
  buildApplicantMessage,
  buildEmployerMessage,
  buildMomoTelUri,
  buildMomoUssdCode,
  generateHelpOrderRef,
  helpPriceLabel,
  readSavedHelpOrders,
  saveHelpOrder,
} from "./helpToApplyUtils";

export { helpPriceLabel };

const HelpToApplyContext = React.createContext(null);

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
      ? "We help you hire — choose a package and complete payment in seconds."
      : "We apply for you — choose a package and pay quickly via MoMo or payment link.",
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
  const [serviceId, setServiceId] = React.useState(
    HELP_TO_APPLY_CONFIG.SERVICES.SUBMIT_ONLY.id
  );
  const [company, setCompany] = React.useState("");
  const [paymentMethod, setPaymentMethod] = React.useState("mtn-momo");
  const [orderRef, setOrderRef] = React.useState(() => generateHelpOrderRef());
  const [fullName, setFullName] = React.useState("");
  const [payerPhone, setPayerPhone] = React.useState("");
  const [txId, setTxId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [showDetails, setShowDetails] = React.useState(false);
  const [savedOrders, setSavedOrders] = React.useState([]);

  React.useEffect(() => {
    if (!request) return;

    const requestMode = getHelpMode(request.mode, isDark);

    setServiceId(
      request.preselectService ||
        requestMode.config.DEFAULT_SERVICE_BY_SOURCE[request.source] ||
        requestMode.defaultServiceId
    );
    setCompany(request.company || "");
    setPaymentMethod("mtn-momo");
    setOrderRef(generateHelpOrderRef());
    setTxId("");
    setNotes("");
    setSavedOrders(readSavedHelpOrders());
  }, [request, isDark]);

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
        config.MOMO_NUMBER_DISPLAY,
        service.price
      );
  const telUri = buildMomoTelUri(ussdCode);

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
        txId,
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
        txId,
        notes,
      });

  const whatsappUrl = buildWhatsAppUrl(
    config.SUPPORT_WHATSAPP_PHONE,
    formattedMessage
  );

  const paymentSteps =
    paymentMethod === "payment-link"
      ? [
          `Reference: ${orderRef} (${helpPriceLabel(service.price)}).`,
          "Add your name or phone number below (optional) so support sends the payment link quickly.",
          'Click "Send order on WhatsApp" to receive a Visa/Card/Paypack link and start right away.',
        ]
      : [
          ussdCode
            ? `Tap "Pay on phone" (${ussdCode}) or send ${helpPriceLabel(
                service.price
              )} to ${config.MOMO_NUMBER_DISPLAY} (${config.MOMO_OWNER}).`
            : `Send ${helpPriceLabel(service.price)} to ${
                config.MOMO_NUMBER_DISPLAY
              } (${config.MOMO_OWNER}).`,
          "Copy your Transaction ID or take a screenshot of the confirmation message.",
          'Click "Confirm & Send on WhatsApp" — your order message is pre-filled for 1-tap submission.',
        ];

  const handleCopyText = async (value, successMsg) => {
    try {
      await navigator.clipboard.writeText(value);
      toastMessages.success(successMsg);
    } catch (error) {
      toastMessages.warn("Copy failed. Please copy it manually.");
    }
  };

  const handleDispatchOrder = () => {
    const next = saveHelpOrder({
      ref: orderRef,
      serviceLabel: service.label,
      amount: service.price || null,
      paymentMethod: activeMethod.label,
      jobTitle: request.jobTitle || company || "Service request",
      txId: String(txId || "").trim(),
      createdAt: new Date().toISOString(),
    });
    setSavedOrders(next);
    toastMessages.success(`Order ${orderRef} prepared for WhatsApp.`);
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
                Ntukishyure ubu. Kanda &quot;Tuvugane kuri WhatsApp&quot; tuvugane
                ku giciro. Recruitment yuzuye isaba deposit ya 50% mbere yo
                gutangira.
              </Typography>
            </Alert>
          ) : (
            <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 2 }}>
              <Typography fontWeight={700} gutterBottom>
                Quick Payment Options
              </Typography>

              <Tabs
                value={paymentMethod}
                onChange={(_, val) => setPaymentMethod(val)}
                variant="fullWidth"
                sx={{
                  minHeight: 38,
                  mb: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  "& .MuiTab-root": {
                    minHeight: 38,
                    py: 0.5,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 13,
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

              {paymentMethod !== "payment-link" && (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ flexWrap: "wrap", rowGap: 1, mb: 1.25 }}
                >
                  <Chip
                    icon={<PhoneIphoneIcon />}
                    label={`${config.MOMO_NUMBER_DISPLAY} (${config.MOMO_OWNER})`}
                    sx={{ fontWeight: 700 }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<ContentCopyIcon sx={{ fontSize: 14 }} />}
                    onClick={() =>
                      handleCopyText(
                        config.MOMO_NUMBER_DISPLAY,
                        "MoMo number copied to clipboard."
                      )
                    }
                    sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
                  >
                    Copy number
                  </Button>
                  {telUri && (
                    <Button
                      component="a"
                      href={telUri}
                      size="small"
                      variant="contained"
                      color="primary"
                      startIcon={<DialpadIcon sx={{ fontSize: 15 }} />}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 2,
                        boxShadow: "none",
                      }}
                    >
                      Pay on phone
                    </Button>
                  )}
                  {ussdCode && (
                    <Button
                      size="small"
                      variant="text"
                      onClick={() =>
                        handleCopyText(ussdCode, `USSD code ${ussdCode} copied.`)
                      }
                      sx={{ textTransform: "none", fontWeight: 600 }}
                    >
                      Copy {ussdCode}
                    </Button>
                  )}
                </Stack>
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
          )}

          <Box>
            <Button
              size="small"
              variant="text"
              endIcon={showDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              onClick={() => setShowDetails((prev) => !prev)}
              sx={{ textTransform: "none", fontWeight: 700, px: 0 }}
            >
              {showDetails
                ? "Hide optional payment & applicant details"
                : "Add your name, MoMo phone or Transaction ID (optional)"}
            </Button>

            <Collapse in={showDetails}>
              <Grid container spacing={1.25} sx={{ mt: 0.25 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    label="Phone used to pay"
                    placeholder="078..."
                    value={payerPhone}
                    onChange={(e) => setPayerPhone(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    size="small"
                    fullWidth
                    label="MoMo / Airtel Transaction ID"
                    placeholder="e.g. 193847261"
                    value={txId}
                    onChange={(e) => setTxId(e.target.value)}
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
            </Collapse>
          </Box>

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
        <Button
          component="a"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          startIcon={<WhatsAppIcon />}
          onClick={handleDispatchOrder}
          sx={{
            flex: 1,
            minWidth: 210,
            textTransform: "none",
            fontWeight: 700,
            color: "#fff",
            backgroundColor: "#25D366",
            boxShadow: "0 6px 18px rgba(37, 211, 102, 0.35)",
            "&:hover": { backgroundColor: "#1ebe5d", boxShadow: "none" },
          }}
        >
          {isQuoteOnly
            ? "Tuvugane kuri WhatsApp"
            : paymentMethod === "payment-link"
              ? "Send order on WhatsApp"
              : "Confirm & Send on WhatsApp"}
        </Button>
      </DialogActions>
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
