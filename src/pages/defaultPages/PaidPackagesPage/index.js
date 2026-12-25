import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import QrCode2Icon from "@mui/icons-material/QrCode2";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import {
  APP_NAME,
  HELP_TO_APPLY_CONFIG,
  ROUTES,
} from "../../../configs/constants";
import { getMonetagDirectLinkUrl } from "../../../configs/ads";
import { TabTitle } from "../../../utils/generalFunction";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import {
  UnifiedAccountBanner,
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../../../components/UnifiedAccountGate";
import MomoPayQrCard from "../../../components/HelpToApply/MomoPayQrCard";
import { PAYMENT_METHODS } from "../../../components/HelpToApply/helpToApplyUtils";
import toastMessages from "../../../utils/toastMessages";
import {
  CURRENCY_FORMAT_RWF,
  SERVICE_ORDERS_UPDATED_EVENT,
  SERVICE_PILLARS,
  calculateCommissionEstimate,
  filterPaidPackages,
} from "../../../utils/paidPackagesUtils";
import {
  getSavedServiceOrders,
  submitPaidServiceOrder,
} from "../../../services/paidPackagesService";

const PaidPackagesPage = () => {
  TabTitle(`Paid Services & Commission Packages | ${APP_NAME}`);
  const { prefill, requireAccount, gateDialogProps } = useUnifiedAccountGate();

  const [activePillar, setActivePillar] = React.useState("all");
  const [selectedPkg, setSelectedPkg] = React.useState(null);
  const [abroadMode, setAbroadMode] = React.useState(false);

  // Interactive recruitment fee estimator state
  const [estCategory, setEstCategory] = React.useState("recruitment");
  const [estDealValue, setEstDealValue] = React.useState(800000);
  const [estTier, setEstTier] = React.useState("standard");

  // Checkout modal state
  const [paymentMethod, setPaymentMethod] = React.useState("mtn-momo");
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [txId, setTxId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [confirmedPolicy, setConfirmedPolicy] = React.useState(false);
  const [formErrors, setFormErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [confirmedOrder, setConfirmedOrder] = React.useState(null);
  const [recentOrders, setRecentOrders] = React.useState(() =>
    getSavedServiceOrders()
  );

  React.useEffect(() => {
    const sync = () => setRecentOrders(getSavedServiceOrders());
    window.addEventListener(SERVICE_ORDERS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(SERVICE_ORDERS_UPDATED_EVENT, sync);
  }, []);

  React.useEffect(() => {
    if (prefill?.isSignedIn) {
      setCustomerName((prev) => prev || prefill.companyName || prefill.fullName || "");
      setCustomerPhone((prev) => prev || prefill.phone || "");
      setCustomerEmail((prev) => prev || prefill.email || "");
    }
  }, [prefill]);

  const visiblePackages = React.useMemo(
    () => filterPaidPackages(activePillar),
    [activePillar]
  );

  const estimate = React.useMemo(
    () =>
      calculateCommissionEstimate({
        category: estCategory,
        dealValueRwf: estDealValue,
        tier: estTier,
      }),
    [estCategory, estDealValue, estTier]
  );

  const openCheckoutForPackage = (pkg) => {
    requireAccount(`order ${pkg?.title || "a paid package"}`, (user) => {
      setSelectedPkg(pkg);
      setCustomerName((prev) => prev || user?.company?.companyName || user?.fullName || prefill?.fullName || "");
      setCustomerPhone((prev) => prev || user?.phone || prefill?.phone || "");
      setCustomerEmail((prev) => prev || user?.email || prefill?.email || "");
      setFormErrors({});
      setConfirmedOrder(null);
      setConfirmedPolicy(false);
      setTxId("");
    });
  };

  const handleCloseCheckout = () => {
    setSelectedPkg(null);
    setFormErrors({});
    setConfirmedOrder(null);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setSubmitting(true);
    setFormErrors({});
    try {
      const created = await submitPaidServiceOrder({
        packageId: selectedPkg.id,
        paymentMethod,
        customerName,
        customerPhone,
        customerEmail,
        txId,
        notes,
        confirmedPolicy,
      });
      setConfirmedOrder(created);
      setRecentOrders(getSavedServiceOrders());
      toastMessages.success(`Order ${created.id} submitted with payment verification.`);
    } catch (err) {
      if (err?.fieldErrors) setFormErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Please complete the payment confirmation fields.");
    } finally {
      setSubmitting(false);
    }
  };

  const buildOrderEmailLink = (order) => {
    const subject = `[Imyanya Paid Order ${order.id}] ${order.packageTitle}`;
    const lines = [
      `Muraho Imyanya (Paid Package Order ${order.id})`,
      `Package: ${order.packageTitle}`,
      `Amount: ${order.amountRwf > 0 ? CURRENCY_FORMAT_RWF(order.amountRwf) : "Commission / Mandate"}`,
      `MoMo Pay Merchant ID: ${HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID} (${HELP_TO_APPLY_CONFIG.MOMO_OWNER})`,
      `Transaction ID: ${order.transactionId}`,
      `Name: ${order.customerName}`,
      `Phone: ${order.customerPhone || "-"}`,
      order.briefNotes ? `Notes: ${order.briefNotes}` : null,
    ].filter(Boolean);
    return `mailto:${HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        <SeoBreadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Paid Services & Commission Packages" },
          ]}
        />

        <UnifiedAccountBanner
          featureName="Paid Service Packages & MoMo Desk"
          sx={{ mb: 2.5 }}
        />

        {/* Hero Proposition */}
        <Box
          sx={{
            pb: 3.5,
            mb: 3.5,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography
                variant="overline"
                sx={{ color: "primary.main", fontWeight: 800, letterSpacing: 1.2, display: "block", mb: 0.75 }}
              >
                IMYANYA PAID DESK · MOMO PAY MERCHANT 156833
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                fontWeight={900}
                sx={{ letterSpacing: "-0.02em", lineHeight: 1.12, mb: 1.5 }}
              >
                All Paid Career, Recruitment &amp; Manpower Packages
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.7, maxWidth: 740 }}>
                Transparent RWF pricing across Job Seeker application support, Employer hiring shortlists, and Manpower priority boosts. Self-service job browsing and free CV builders remain free — pay upfront here whenever you want hands-on Imyanya execution or featured priority.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  borderColor: "#f59e0b",
                  bgcolor: (theme) =>
                    theme.palette.mode === "dark" ? "rgba(250, 204, 21, 0.06)" : "#fffbeb",
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                  <QrCode2Icon color="warning" />
                  <Typography variant="subtitle2" fontWeight={900}>
                    MoMo Merchant ID: 156833
                  </Typography>
                </Stack>
                <Typography variant="caption" sx={{ display: "block", lineHeight: 1.55 }}>
                  Account: <strong>imyanya (Didier iradukunda)</strong> · MoMo Pay ONLY. USSD:{" "}
                  <code>*182*8*1*156833*amount#</code>
                </Typography>
                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                  size="small"
                  variant="outlined"
                  startIcon={<WorkOutlineIcon />}
                  sx={{ mt: 1.25, textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                >
                  Browse Jobs in Rwanda
                </Button>
              </Paper>
            </Grid>
          </Grid>

          <Alert
            severity="warning"
            icon={<LockOutlinedIcon fontSize="small" />}
            data-testid="paid-packages-inbox-policy"
            sx={{ mt: 2.5, borderRadius: 2 }}
          >
            <Typography variant="body2" fontWeight={700}>
              Pay FIRST Before Reaching Out to Admin: Self-serve job searches, free CV/salary tools, and general support via nowdidier@gmail.com are always free. For any optional hands-on package below, pay via MoMo Pay Merchant ID 156833 ONLY and attach your Transaction ID or receipt inside the form BEFORE contacting admin. No personal phone number is listed.
            </Typography>
          </Alert>
        </Box>

        {/* Pillar Category Tabs */}
        <Tabs
          value={activePillar}
          onChange={(_, val) => setActivePillar(val)}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label="Paid package categories"
          sx={{ mb: 3, borderBottom: "1px solid", borderColor: "divider" }}
        >
          {SERVICE_PILLARS.map((tab) => (
            <Tab
              key={tab.id}
              value={tab.id}
              label={tab.label}
              data-testid={`pillar-tab-${tab.id}`}
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
          ))}
        </Tabs>

        {/* Package Grid */}
        <Grid container spacing={2.5} sx={{ mb: 5 }} data-testid="paid-packages-grid">
          {visiblePackages.map((pkg) => (
            <Grid item xs={12} md={4} key={pkg.id}>
              <Card
                variant="outlined"
                data-testid={`package-card-${pkg.id}`}
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 2.5,
                  borderWidth: pkg.popular ? 2 : 1,
                  borderColor: pkg.popular ? "primary.main" : "divider",
                }}
              >
                <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography
                      variant="caption"
                      fontWeight={800}
                      color={pkg.popular ? "primary.main" : "text.secondary"}
                    >
                      {pkg.badge.toUpperCase()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      {pkg.turnaround}
                    </Typography>
                  </Stack>

                  <Box>
                    <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.25 }}>
                      {pkg.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                      {pkg.kinyarwandaSubtitle}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    <Typography variant="h6" fontWeight={900} color="primary.main">
                      {pkg.priceLabel}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {pkg.commissionModel}
                    </Typography>
                  </Box>

                  <Stack spacing={0.75} sx={{ flexGrow: 1, pt: 0.5 }}>
                    {pkg.deliverables.map((line) => (
                      <Typography
                        key={line}
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: "flex", gap: 0.75, alignItems: "flex-start", lineHeight: 1.5 }}
                      >
                        <CheckCircleOutlineIcon
                          sx={{ fontSize: 16, color: "success.main", mt: 0.25, flexShrink: 0 }}
                        />
                        <span>{line}</span>
                      </Typography>
                    ))}
                  </Stack>

                  <Divider sx={{ my: 0.5 }} />

                  <Button
                    type="button"
                    variant={pkg.popular ? "contained" : "outlined"}
                    fullWidth
                    onClick={() => openCheckoutForPackage(pkg)}
                    data-testid={`select-package-btn-${pkg.id}`}
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: "8px !important",
                      bgcolor: pkg.popular ? "#441da0" : undefined,
                    }}
                  >
                    {pkg.ctaLabel}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Free Alternatives for Users Who Cannot Pay Cash */}
        <Card
          variant="outlined"
          data-testid="free-alternatives-card"
          sx={{
            borderRadius: 2.5,
            mb: 5,
            borderColor: "success.main",
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "rgba(34,197,94,0.06)" : "#f0fdf4",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Typography variant="overline" color="success.main" fontWeight={800} sx={{ letterSpacing: 1.1 }}>
              CAN&apos;T PAY RIGHT NOW? ALWAYS FREE OPTIONS
            </Typography>
            <Typography variant="h5" fontWeight={800} sx={{ mt: 0.25, mb: 1 }}>
              Apply Directly &amp; Use Imyanya Career Tools for Free
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65, mb: 2, maxWidth: 820 }}>
              You never have to pay to browse jobs or apply yourself on Imyanya. Watching or clicking ads
              does <strong>not</strong> replace MoMo Pay 156833 for paid 1-on-1 writing services (and we
              never ask visitors to click or rewatch ads repeatedly). Instead, use these free self-serve
              tools anytime:
            </Typography>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                variant="contained"
                color="success"
                size="small"
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important", boxShadow: "none" }}
              >
                Apply Free via Official Links
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                variant="outlined"
                color="success"
                size="small"
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Free CV Builder
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.COVER_LETTER_BUILDER}`}
                variant="outlined"
                color="success"
                size="small"
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Free Cover Letter Builder
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
                variant="outlined"
                color="success"
                size="small"
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Free Application Guides
              </Button>
              {getMonetagDirectLinkUrl() && (
                <Button
                  component="a"
                  href={getMonetagDirectLinkUrl()}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  variant="text"
                  size="small"
                  endIcon={<OpenInNewIcon fontSize="small" />}
                  data-testid="optional-sponsor-link-btn"
                  sx={{ textTransform: "none", fontWeight: 700, color: "text.secondary" }}
                >
                  Optional Sponsored Link
                </Button>
              )}
            </Stack>
            {getMonetagDirectLinkUrl() && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.25 }}>
                Note: The optional sponsored link above opens a third-party advertisement in a new tab to
                help keep Imyanya free; clicking it is strictly voluntary and does not unlock paid
                packages or grant credit toward MoMo Pay 156833 services.
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Interactive Commission Revenue & Closing Fee Estimator */}
        <Card variant="outlined" sx={{ borderRadius: 2.5, mb: 5 }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <CalculateOutlinedIcon color="primary" />
              <Typography variant="h5" fontWeight={800}>
                Recruitment Placement Fee Calculator
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Model expected fees for Full Employer Recruitment (8%–10% of 1st-month gross salary) or Executive Specialist Search (12%).
            </Typography>

            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Recruitment Category"
                  value={estCategory}
                  onChange={(e) => {
                    const next = e.target.value;
                    setEstCategory(next);
                    setEstDealValue(next === "executive" ? 1500000 : 800000);
                  }}
                >
                  <MenuItem value="recruitment">Full Staff Recruitment (8%–10%)</MenuItem>
                  <MenuItem value="executive">Executive / Specialist Search (12%)</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  type="number"
                  size="small"
                  label="1st-Month Gross Salary (RWF)"
                  value={estDealValue}
                  onChange={(e) => setEstDealValue(Number(e.target.value || 0))}
                  inputProps={{ "data-testid": "commission-calc-value-input" }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  size="small"
                  label="Placement Package Tier"
                  value={estTier}
                  disabled={estCategory === "executive"}
                  onChange={(e) => setEstTier(e.target.value)}
                >
                  <MenuItem value="standard">Standard Single Hire (10% · 50% Deposit)</MenuItem>
                  <MenuItem value="volume">Multi-Hire Volume Rate (8% · 50% Deposit)</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            <Paper
              variant="outlined"
              sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}
            >
              <Grid container spacing={2}>
                <Grid item xs={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Commission Rate
                  </Typography>
                  <Typography variant="h6" fontWeight={900}>
                    {estimate.commissionPct}%
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Upfront Fee / Deposit
                  </Typography>
                  <Typography variant="h6" fontWeight={900} color="primary.main">
                    {CURRENCY_FORMAT_RWF(estimate.upfrontFeeRwf)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Total Imyanya Commission Revenue
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight={900}
                    color="warning.dark"
                    data-testid="commission-calc-total-fee"
                  >
                    {CURRENCY_FORMAT_RWF(estimate.totalImyanyaFeeRwf)}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                    Client Net Balance
                  </Typography>
                  <Typography variant="h6" fontWeight={900} color="success.main">
                    {CURRENCY_FORMAT_RWF(estimate.clientNetRwf)}
                  </Typography>
                </Grid>
              </Grid>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                {estimate.note}
              </Typography>
            </Paper>
          </CardContent>
        </Card>

        {/* Comparison Table */}
        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
            Package &amp; Commission Summary Matrix
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5 }}>
            <Table size="small" aria-label="Imyanya paid services comparison matrix">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Service Package</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Pillar</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Pricing / Commission</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Turnaround</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {visiblePackages.map((pkg) => (
                  <TableRow key={pkg.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700}>
                        {pkg.title}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        {pkg.pillar}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontVariantNumeric: "tabular-nums" }}>
                      <Typography variant="body2" fontWeight={800} color="primary.main">
                        {pkg.priceLabel}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {pkg.turnaround}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="text"
                        onClick={() => openCheckoutForPackage(pkg)}
                        sx={{ textTransform: "none", fontWeight: 700 }}
                      >
                        Select
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {/* Recent Saved Orders */}
        {recentOrders.length > 0 && (
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
            <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>
              Your Recent Paid Package &amp; Mandate Submissions ({recentOrders.length})
            </Typography>
            <Stack spacing={1}>
              {recentOrders.slice(0, 5).map((ord) => (
                <Box
                  key={ord.id}
                  sx={{
                    p: 1.25,
                    borderRadius: 1.5,
                    border: "1px solid",
                    borderColor: "divider",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <Box>
                    <Typography variant="body2" fontWeight={800}>
                      {ord.id} — {ord.packageTitle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {ord.customerName} · Tx: {ord.transactionId}
                    </Typography>
                  </Box>
                  <Button
                    component="a"
                    href={buildOrderEmailLink(ord)}
                    size="small"
                    variant="outlined"
                    color="primary"
                    startIcon={<EmailOutlinedIcon />}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                  >
                    Email Proof ({HELP_TO_APPLY_CONFIG.SUPPORT_INBOX_EMAIL})
                  </Button>
                </Box>
              ))}
            </Stack>
          </Paper>
        )}
      </Container>

      {/* Pay-First Checkout Modal */}
      <Dialog
        open={Boolean(selectedPkg)}
        onClose={handleCloseCheckout}
        maxWidth="sm"
        fullWidth
        aria-labelledby="paid-package-checkout-title"
      >
        <DialogTitle
          id="paid-package-checkout-title"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
            py: 1.5,
          }}
        >
          <Box>
            <Typography variant="h6" fontWeight={800}>
              {selectedPkg?.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {selectedPkg?.priceLabel} · {selectedPkg?.commissionModel}
            </Typography>
          </Box>
          <IconButton onClick={handleCloseCheckout} aria-label="Close package checkout" size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {confirmedOrder ? (
            <Stack spacing={2} sx={{ py: 1 }} data-testid="service-order-confirmed">
              <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
                <Typography variant="subtitle2" fontWeight={800}>
                  Order Confirmed — {confirmedOrder.id}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  Saved to our desk queue with reference <strong>{confirmedOrder.transactionId}</strong>. Email us below to send any CV/UPI document or payment screenshot alongside your reference ID.
                </Typography>
              </Alert>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                <Button
                  component="a"
                  href={buildOrderEmailLink(confirmedOrder)}
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<EmailOutlinedIcon />}
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important" }}
                >
                  Email Proof ({confirmedOrder.id})
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleCloseCheckout}
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                >
                  Done
                </Button>
              </Stack>
            </Stack>
          ) : (
            <Box component="form" onSubmit={handleSubmitOrder} noValidate>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                {selectedPkg && Number(selectedPkg.priceRwf || 0) > 0 && (
                  <>
                    <MomoPayQrCard
                      amount={selectedPkg.priceRwf}
                      abroadMode={abroadMode}
                      onToggleAbroad={(next) => {
                        setAbroadMode(next);
                        setPaymentMethod(next ? "abroad-global" : "mtn-momo");
                      }}
                      compact
                    />
                    <TextField
                      fullWidth
                      select
                      size="small"
                      label="Payment Method Used"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      {PAYMENT_METHODS.map((m) => (
                        <MenuItem key={m.id} value={m.id}>
                          {m.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </>
                )}

                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Full Name / Organisation"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      error={Boolean(formErrors.customerName)}
                      helperText={formErrors.customerName}
                      inputProps={{ "data-testid": "checkout-customer-name" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Phone / WhatsApp Number"
                      placeholder="078..."
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      error={Boolean(formErrors.contact)}
                      helperText={formErrors.contact}
                      inputProps={{ "data-testid": "checkout-customer-phone" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Reply Email (Optional)"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      error={Boolean(formErrors.customerEmail)}
                      helperText={formErrors.customerEmail}
                    />
                  </Grid>
                  {selectedPkg && Number(selectedPkg.priceRwf || 0) > 0 && paymentMethod !== "payment-link" && (
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="MoMo Pay 156833 Transaction ID"
                        placeholder="e.g. MP261208.1200.C112"
                        value={txId}
                        onChange={(e) => setTxId(e.target.value)}
                        error={Boolean(formErrors.txId)}
                        helperText={formErrors.txId}
                        inputProps={{ "data-testid": "checkout-tx-id" }}
                      />
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      label="Job Link / Role Title / Brief Details"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      inputProps={{ "data-testid": "checkout-notes" }}
                    />
                  </Grid>
                </Grid>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={confirmedPolicy}
                      onChange={(e) => setConfirmedPolicy(e.target.checked)}
                      inputProps={{ "data-testid": "checkout-confirm-policy" }}
                    />
                  }
                  label={
                    <Typography variant="caption" color="text.secondary">
                      I have completed payment via MoMo Pay Merchant 156833 FIRST before reaching out to admin (or am registering an agreed commission/retainer mandate).
                    </Typography>
                  }
                />
                {formErrors.confirmedPolicy && (
                  <Typography variant="caption" color="error">
                    {formErrors.confirmedPolicy}
                  </Typography>
                )}

                <Stack direction="row" spacing={1.5} justifyContent="flex-end">
                  <Button
                    type="button"
                    variant="outlined"
                    onClick={handleCloseCheckout}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={submitting}
                    data-testid="submit-service-order-btn"
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      px: 2.5,
                      borderRadius: "8px !important",
                      bgcolor: "#441da0",
                    }}
                  >
                    {submitting ? "Submitting…" : "Confirm & Submit Order"}
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Box>
  );
};

export default PaidPackagesPage;
