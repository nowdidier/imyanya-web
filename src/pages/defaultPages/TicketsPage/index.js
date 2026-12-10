import * as React from "react";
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
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import EventIcon from "@mui/icons-material/Event";
import LaunchIcon from "@mui/icons-material/Launch";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import SearchIcon from "@mui/icons-material/Search";
import StorefrontIcon from "@mui/icons-material/Storefront";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import { useLocation } from "react-router-dom";
import { APP_NAME, HELP_TO_APPLY_CONFIG } from "../../../configs/constants";
import toastMessages from "../../../utils/toastMessages";
import { TabTitle } from "../../../utils/generalFunction";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import {
  UnifiedAccountBanner,
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../../../components/UnifiedAccountGate";
import MomoPayQrCard from "../../../components/HelpToApply/MomoPayQrCard";
import TicketsMap from "../../../components/TicketsMap";
import {
  TICKETS_UPDATED_EVENT,
  TICKET_CATEGORIES,
  TICKET_COMMISSION_RATE_PCT,
  TICKET_PROMO_CODES,
  buildTicketWhatsAppShareMessage,
  calculateTicketOrderTotals,
  filterTicketEvents,
  formatTicketsRwf,
  getLowestEventPriceRwf,
} from "../../../utils/ticketsUtils";
import {
  fetchAllTicketEvents,
  getCachedTicketEvents,
  getSavedTicketPasses,
  lookupTicketPassForGate,
  redeemTicketPassAtGate,
  submitOrganizerEvent,
  submitTicketPurchase,
} from "../../../services/ticketsService";

const MAX_PRICE_OPTIONS = [
  { value: 0, label: "Any Ticket Price" },
  { value: 5000, label: "Up to 5,000 RWF" },
  { value: 15000, label: "Up to 15,000 RWF" },
  { value: 30000, label: "Up to 30,000 RWF" },
];

const resolveTabIndexFromSearch = (search = "") => {
  const tabParam = new URLSearchParams(search || "").get("tab");
  if (tabParam === "passes") return 1;
  if (tabParam === "host") return 2;
  if (tabParam === "gate") return 3;
  return 0;
};

const TicketsPage = () => {
  TabTitle(`Imyanya Tickets — Events, Concerts, Sports & Digital QR Passes in Rwanda | ${APP_NAME}`);
  const location = useLocation();
  const { prefill, requireAccount, gateDialogProps } = useUnifiedAccountGate();

  const [activeTab, setActiveTab] = React.useState(() => resolveTabIndexFromSearch(location.search));
  React.useEffect(() => {
    const nextTab = resolveTabIndexFromSearch(location.search);
    if (nextTab !== 0) setActiveTab(nextTab);
  }, [location.search]);
  const [events, setEvents] = React.useState(() => getCachedTicketEvents());
  const [savedPasses, setSavedPasses] = React.useState(() => getSavedTicketPasses());

  // Explore & filter state
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [city, setCity] = React.useState("All");
  const [maxPriceRwf, setMaxPriceRwf] = React.useState(0);
  const [sortBy, setSortBy] = React.useState("soonest");
  const [showMap, setShowMap] = React.useState(true);
  const [selectedEventId, setSelectedEventId] = React.useState("");
  const [focusEvent, setFocusEvent] = React.useState(null);

  // Ticket Checkout Dialog state
  const [checkoutEvent, setCheckoutEvent] = React.useState(null);
  const [selectedTierId, setSelectedTierId] = React.useState("");
  const [quantity, setQuantity] = React.useState(1);
  const [promoInput, setPromoInput] = React.useState("");
  const [appliedPromo, setAppliedPromo] = React.useState("");
  const [attendeeName, setAttendeeName] = React.useState("");
  const [attendeePhone, setAttendeePhone] = React.useState("");
  const [attendeeEmail, setAttendeeEmail] = React.useState("");
  const [paymentTxId, setPaymentTxId] = React.useState("");
  const [checkoutErrors, setCheckoutErrors] = React.useState({});
  const [purchasing, setPurchasing] = React.useState(false);
  const [issuedPass, setIssuedPass] = React.useState(null);

  // Organizer Host Event state
  const [hostDraft, setHostDraft] = React.useState({
    title: "",
    category: "Concerts & Music",
    city: "Kigali",
    venueName: "",
    dateLabel: "",
    organizerName: "",
    organizerPhone: "",
    organizerEmail: "",
    regularPriceRwf: 5000,
    vipPriceRwf: 15000,
    capacityTotal: 300,
    summary: "",
    agreedCommission: true,
  });
  const [hostErrors, setHostErrors] = React.useState({});
  const [hosting, setHosting] = React.useState(false);

  // Gate Check-In Validator state
  const [gateCodeInput, setGateCodeInput] = React.useState("");
  const [gatePass, setGatePass] = React.useState(null);
  const [gateStatusMsg, setGateStatusMsg] = React.useState("");
  const [gateErrorMsg, setGateErrorMsg] = React.useState("");
  const [gateBusy, setGateBusy] = React.useState(false);

  // Organizer Revenue Estimator inside Tab 3
  const [estTickets, setEstTickets] = React.useState(350);
  const [estPrice, setEstPrice] = React.useState(10000);

  React.useEffect(() => {
    let active = true;
    fetchAllTicketEvents()
      .then((list) => {
        if (active && Array.isArray(list)) setEvents(list);
      })
      .catch(() => {});

    const sync = () => {
      setEvents(getCachedTicketEvents());
      setSavedPasses(getSavedTicketPasses());
    };
    window.addEventListener(TICKETS_UPDATED_EVENT, sync);
    return () => {
      active = false;
      window.removeEventListener(TICKETS_UPDATED_EVENT, sync);
    };
  }, []);

  React.useEffect(() => {
    if (prefill?.isSignedIn) {
      setAttendeeName((prev) => prev || prefill.fullName || "");
      setAttendeePhone((prev) => prev || prefill.phone || "");
      setAttendeeEmail((prev) => prev || prefill.email || "");
      setHostDraft((prev) => ({
        ...prev,
        organizerName: prev.organizerName || prefill.companyName || prefill.fullName || "",
        organizerPhone: prev.organizerPhone || prefill.phone || "",
        organizerEmail: prev.organizerEmail || prefill.email || "",
      }));
    }
  }, [prefill]);

  const cityOptions = React.useMemo(() => {
    const s = new Set(events.map((e) => e.city).filter(Boolean));
    return ["All", ...Array.from(s).sort()];
  }, [events]);

  const filteredEvents = React.useMemo(
    () => filterTicketEvents(events, { query, category, city, maxPriceRwf, sortBy }),
    [events, query, category, city, maxPriceRwf, sortBy]
  );

  const selectedTier = React.useMemo(() => {
    if (!checkoutEvent?.tiers?.length) return null;
    return checkoutEvent.tiers.find((t) => t.id === selectedTierId) || checkoutEvent.tiers[0];
  }, [checkoutEvent, selectedTierId]);

  const checkoutTotals = React.useMemo(
    () =>
      calculateTicketOrderTotals({
        unitPriceRwf: selectedTier?.priceRwf || 0,
        quantity,
        promoCode: appliedPromo,
        commissionRatePct: checkoutEvent?.commissionPct || TICKET_COMMISSION_RATE_PCT,
      }),
    [selectedTier, quantity, appliedPromo, checkoutEvent]
  );

  const openCheckout = (evt) => {
    requireAccount(`buy tickets for ${evt?.title || "this event"}`, (user) => {
      setCheckoutEvent(evt);
      setSelectedTierId(evt?.tiers?.[0]?.id || "");
      setQuantity(1);
      setPromoInput("");
      setAppliedPromo("");
      setAttendeeName((prev) => prev || user?.fullName || prefill?.fullName || "");
      setAttendeePhone((prev) => prev || user?.phone || prefill?.phone || "");
      setAttendeeEmail((prev) => prev || user?.email || prefill?.email || "");
      setCheckoutErrors({});
      setIssuedPass(null);
    });
  };

  const handleApplyPromo = () => {
    const clean = String(promoInput || "").trim().toUpperCase();
    if (!clean) {
      setAppliedPromo("");
      return;
    }
    if (!TICKET_PROMO_CODES[clean]) {
      toastMessages.warn("Promo code not recognized. Try IMYANYA10, KIGALI20, or IBIBANZA5.");
      return;
    }
    setAppliedPromo(clean);
    toastMessages.success(`Promo ${clean} applied (${TICKET_PROMO_CODES[clean].discountPct}% off)!`);
  };

  const handleCompletePurchase = async (e) => {
    e.preventDefault();
    setPurchasing(true);
    setCheckoutErrors({});
    try {
      const res = await submitTicketPurchase({
        event: checkoutEvent,
        tier: selectedTier,
        draft: {
          quantity,
          promoCode: appliedPromo,
          attendeeName,
          attendeePhone,
          attendeeEmail,
          paymentTxId,
        },
      });
      setIssuedPass(res.pass);
      setSavedPasses(getSavedTicketPasses());
      setEvents(getCachedTicketEvents());
      toastMessages.success(`Digital QR Pass issued (${res.pass.ticketCode})!`);
    } catch (err) {
      if (err?.fieldErrors) setCheckoutErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Please complete all required ticket fields.");
    } finally {
      setPurchasing(false);
    }
  };

  const executeCreateEvent = async () => {
    setHosting(true);
    setHostErrors({});
    try {
      const created = await submitOrganizerEvent(hostDraft);
      setEvents(getCachedTicketEvents());
      setSelectedEventId(created.id);
      setFocusEvent({ ...created, ts: Date.now() });
      setActiveTab(0);
      setHostDraft({
        title: "",
        category: "Concerts & Music",
        city: "Kigali",
        venueName: "",
        dateLabel: "",
        organizerName: prefill?.companyName || prefill?.fullName || "",
        organizerPhone: prefill?.phone || "",
        organizerEmail: prefill?.email || "",
        regularPriceRwf: 5000,
        vipPriceRwf: 15000,
        capacityTotal: 300,
        summary: "",
        agreedCommission: true,
      });
      toastMessages.success(`Event "${created.title}" published live on Imyanya Tickets!`);
    } catch (err) {
      if (err?.fieldErrors) setHostErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Please check required event fields.");
    } finally {
      setHosting(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    requireAccount("publish an event on Imyanya Tickets", executeCreateEvent);
  };

  const handleGateLookup = async (codeOverride = null) => {
    const code = String(codeOverride ?? gateCodeInput).trim().toUpperCase();
    if (!code) {
      setGateErrorMsg("Enter or select an IMY-TKT code to validate.");
      setGatePass(null);
      return;
    }
    setGateCodeInput(code);
    setGateBusy(true);
    setGateStatusMsg("");
    setGateErrorMsg("");
    try {
      const found = await lookupTicketPassForGate(code);
      if (!found) {
        setGatePass(null);
        setGateErrorMsg(`No ticket matching ${code} found in registry.`);
      } else {
        setGatePass(found);
      }
    } finally {
      setGateBusy(false);
    }
  };

  const executeRedeemAtGate = async () => {
    if (!gatePass) return;
    setGateBusy(true);
    setGateErrorMsg("");
    setGateStatusMsg("");
    try {
      const res = await redeemTicketPassAtGate(gatePass);
      if (!res.valid) {
        setGateErrorMsg(res.reason);
        if (res.updatedPass) setGatePass(res.updatedPass);
      } else {
        setGatePass(res.updatedPass);
        setSavedPasses(getSavedTicketPasses());
        setGateStatusMsg(res.reason);
        toastMessages.success(`Gate Check-In Confirmed: ${res.updatedPass.ticketCode}`);
      }
    } finally {
      setGateBusy(false);
    }
  };

  const handleRedeemAtGate = async () => {
    requireAccount("confirm QR gate check-in", executeRedeemAtGate);
  };

  const grossEst = Math.max(0, Number(estTickets || 0)) * Math.max(0, Number(estPrice || 0));
  const estPlatformCommission = Math.round((grossEst * TICKET_COMMISSION_RATE_PCT) / 100);

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 3, md: 5 } }}>
      <Container maxWidth="lg">
        <SeoBreadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Imyanya Tickets & Events" },
          ]}
        />

        <UnifiedAccountBanner
          featureName="Imyanya Tickets, QR Passes & Event Hosting"
          sx={{ mb: 2.5 }}
        />

        {/* Hero Header */}
        <Box sx={{ pb: 3, mb: 3, borderBottom: "1px solid", borderColor: "divider" }}>
          <Grid container spacing={3} alignItems="flex-end">
            <Grid item xs={12} md={8}>
              <Typography
                variant="overline"
                sx={{ color: "primary.main", fontWeight: 900, letterSpacing: 1.3, display: "block", mb: 0.75 }}
              >
                IMYANYA TICKETS (INTEGRATED · TICKETS.IMYANYA.RW)
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                fontWeight={900}
                sx={{ letterSpacing: "-0.02em", lineHeight: 1.12, mb: 1.25 }}
              >
                Concerts, Sports, Summits &amp; Instant Digital QR Passes across Rwanda
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.7, maxWidth: 740 }}>
                Book Kigali &amp; upcountry events with tiered Early Bird / VIP passes, promo codes, and MTN MoMo Pay <strong>156833</strong> checkout — or host your own event with <strong>0 RWF upfront</strong>, instant QR gate validation, and automatic payout tracking.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack spacing={1.25}>
                <Button
                  type="button"
                  variant="contained"
                  size="large"
                  startIcon={<StorefrontIcon />}
                  onClick={() => setActiveTab(2)}
                  data-testid="hero-host-event-btn"
                  sx={{
                    py: 1.25,
                    fontWeight: 800,
                    textTransform: "none",
                    borderRadius: "8px !important",
                    bgcolor: "#441da0",
                  }}
                >
                  Host Event &amp; Sell Tickets (0 RWF Upfront)
                </Button>
                <Stack direction="row" spacing={1}>
                  <Button
                    type="button"
                    variant="outlined"
                    size="small"
                    fullWidth
                    startIcon={<QrCodeScannerIcon />}
                    onClick={() => setActiveTab(3)}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                  >
                    QR Gate Check-In
                  </Button>
                  <Button
                    component="a"
                    href="https://tickets.imyanya.rw/"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    endIcon={<LaunchIcon sx={{ fontSize: 14 }} />}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important", whiteSpace: "nowrap" }}
                  >
                    Portal
                  </Button>
                </Stack>
              </Stack>
            </Grid>
          </Grid>

          {/* 4-KPI Bar */}
          <Grid container spacing={2} sx={{ mt: 2, fontVariantNumeric: "tabular-nums" }}>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Live Rwanda Events
                </Typography>
                <Typography variant="h5" fontWeight={900} data-testid="tickets-kpi-events">
                  {events.length}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Your QR Passes
                </Typography>
                <Typography variant="h5" fontWeight={900} color="primary.main" data-testid="tickets-kpi-passes">
                  {savedPasses.length}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Organizer Upfront Fee
                </Typography>
                <Typography variant="h5" fontWeight={900} color="success.main">
                  0 RWF
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Ticketing Commission
                </Typography>
                <Typography variant="h5" fontWeight={900}>
                  {TICKET_COMMISSION_RATE_PCT}% · MoMo 156833
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Primary Feature Tabs */}
        <Tabs
          value={activeTab}
          onChange={(_, v) => setActiveTab(v)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 3, borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Tab
            icon={<EventIcon fontSize="small" />}
            iconPosition="start"
            label={`Explore Events (${filteredEvents.length})`}
            data-testid="tickets-tab-explore"
            sx={{ textTransform: "none", fontWeight: 800 }}
          />
          <Tab
            icon={<ConfirmationNumberOutlinedIcon fontSize="small" />}
            iconPosition="start"
            label={`My Digital QR Passes (${savedPasses.length})`}
            data-testid="tickets-tab-passes"
            sx={{ textTransform: "none", fontWeight: 800 }}
          />
          <Tab
            icon={<StorefrontIcon fontSize="small" />}
            iconPosition="start"
            label="Host Event & Sell Tickets"
            data-testid="tickets-tab-host"
            sx={{ textTransform: "none", fontWeight: 800 }}
          />
          <Tab
            icon={<QrCodeScannerIcon fontSize="small" />}
            iconPosition="start"
            label="QR Gate Check-In & Revenue"
            data-testid="tickets-tab-gate"
            sx={{ textTransform: "none", fontWeight: 800 }}
          />
        </Tabs>

        {/* TAB 0: EXPLORE & BUY TICKETS */}
        {activeTab === 0 && (
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, p: { xs: 1.5, md: 2 } }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} md={3.2}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Search concert, BK Arena, KCC, expo…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    inputProps={{ "data-testid": "tickets-search-input" }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={4} md={2.2}>
                  <TextField
                    fullWidth
                    select
                    size="small"
                    label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <MenuItem value="All">All Categories</MenuItem>
                    {TICKET_CATEGORIES.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={4} md={1.8}>
                  <TextField
                    fullWidth
                    select
                    size="small"
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  >
                    {cityOptions.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c === "All" ? "All Cities" : c}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={4} md={1.8}>
                  <TextField
                    fullWidth
                    select
                    size="small"
                    label="Max Price"
                    value={maxPriceRwf}
                    onChange={(e) => setMaxPriceRwf(Number(e.target.value))}
                  >
                    {MAX_PRICE_OPTIONS.map((p) => (
                      <MenuItem key={p.value} value={p.value}>
                        {p.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={4} md={1.6}>
                  <TextField
                    fullWidth
                    select
                    size="small"
                    label="Sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <MenuItem value="soonest">Soonest Date</MenuItem>
                    <MenuItem value="price-asc">Lowest Price</MenuItem>
                    <MenuItem value="popular">Most Popular</MenuItem>
                    <MenuItem value="featured">Featured First</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4} md={1.4}>
                  <Button
                    type="button"
                    fullWidth
                    variant={showMap ? "contained" : "outlined"}
                    startIcon={<MapOutlinedIcon />}
                    onClick={() => setShowMap((v) => !v)}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: "8px !important",
                      ...(showMap ? { bgcolor: "#441da0" } : {}),
                    }}
                  >
                    {showMap ? "Map On" : "Show Map"}
                  </Button>
                </Grid>
              </Grid>
            </Card>

            {showMap && (
              <TicketsMap
                events={filteredEvents}
                selectedEventId={selectedEventId}
                focusEvent={focusEvent}
                onSelectEvent={(evt) => setSelectedEventId(evt.id)}
                onBuyEvent={(evt) => openCheckout(evt)}
                height={340}
              />
            )}

            <Grid container spacing={2.5} data-testid="tickets-events-grid">
              {filteredEvents.map((evt) => {
                const lowest = getLowestEventPriceRwf(evt);
                return (
                  <Grid item xs={12} md={6} key={evt.id}>
                    <Card
                      variant="outlined"
                      data-testid={`event-card-${evt.id}`}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: 2.5,
                        borderColor: evt.isFeatured ? "warning.main" : "divider",
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                          <Typography variant="caption" fontWeight={800} color={evt.isFeatured ? "warning.dark" : "primary.main"}>
                            {evt.category.toUpperCase()}
                            {evt.isFeatured ? " · FEATURED" : ""}
                          </Typography>
                          <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                            {evt.ticketsSold} / {evt.capacityTotal} claimed
                          </Typography>
                        </Stack>

                        <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.3 }}>
                          {evt.title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <EventIcon sx={{ fontSize: 16, color: "primary.main" }} />
                          <strong>{evt.dateLabel}</strong>
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <LocationOnIcon sx={{ fontSize: 16, color: "primary.main" }} />
                          {evt.venueName} · {evt.city}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          {evt.summary}
                        </Typography>

                        <Paper
                          variant="outlined"
                          sx={{ p: 1.25, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                            <Box>
                              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                Ticket Tiers From
                              </Typography>
                              <Typography variant="h6" fontWeight={900} color="primary.main">
                                {formatTicketsRwf(lowest)}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 250, textAlign: "right" }}>
                              {evt.tiers.map((t) => `${t.name}: ${formatTicketsRwf(t.priceRwf)}`).join(" · ")}
                            </Typography>
                          </Stack>
                        </Paper>

                        <Divider sx={{ mt: "auto" }} />

                        <Stack direction="row" spacing={1}>
                          <Button
                            type="button"
                            variant="contained"
                            size="small"
                            startIcon={<ConfirmationNumberOutlinedIcon />}
                            onClick={() => openCheckout(evt)}
                            data-testid={`buy-ticket-btn-${evt.id}`}
                            sx={{
                              flex: 1,
                              textTransform: "none",
                              fontWeight: 800,
                              borderRadius: "8px !important",
                              bgcolor: "#441da0",
                            }}
                          >
                            Select Tier &amp; Buy Ticket
                          </Button>
                          <Button
                            type="button"
                            variant="outlined"
                            size="small"
                            startIcon={<LocationOnIcon />}
                            onClick={() => {
                              setShowMap(true);
                              setSelectedEventId(evt.id);
                              setFocusEvent({ ...evt, ts: Date.now() });
                            }}
                            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                          >
                            Venue
                          </Button>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Stack>
        )}

        {/* TAB 1: MY DIGITAL QR PASSES */}
        {activeTab === 1 && (
          <Box data-testid="tickets-wallet-panel">
            {savedPasses.length === 0 ? (
              <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2.5 }}>
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  No Digital QR Passes saved on this device yet
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  Explore upcoming Kigali &amp; Rwanda events and complete MoMo Pay 156833 checkout or free RSVP to mint your scannable QR entry pass.
                </Typography>
                <Button
                  type="button"
                  variant="contained"
                  onClick={() => setActiveTab(0)}
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important", bgcolor: "#441da0" }}
                >
                  Browse Events
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={2.5}>
                {savedPasses.map((pass) => {
                  const whatsappShare = `https://wa.me/?text=${encodeURIComponent(
                    buildTicketWhatsAppShareMessage({ pass })
                  )}`;
                  return (
                    <Grid item xs={12} md={6} key={pass.ticketCode}>
                      <Card
                        variant="outlined"
                        data-testid={`qr-pass-card-${pass.ticketCode}`}
                        sx={{ borderRadius: 2.5, borderColor: pass.checkedIn ? "success.main" : "primary.main" }}
                      >
                        <CardContent>
                          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
                            <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: "#ffffff", border: "1px solid #e5e7eb", flexShrink: 0 }}>
                              <QRCodeSVG
                                value={JSON.stringify({ code: pass.ticketCode, event: pass.eventId, qty: pass.quantity })}
                                size={120}
                                level="M"
                                bgColor="#ffffff"
                                fgColor="#111827"
                                includeMargin
                              />
                            </Box>
                            <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="caption"
                                fontWeight={900}
                                color={pass.checkedIn ? "success.main" : "primary.main"}
                              >
                                {pass.checkedIn ? "✓ CHECKED IN AT GATE" : "● VALID UNUSED QR PASS"}
                              </Typography>
                              <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25 }}>
                                {pass.eventTitle}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {pass.eventDateLabel} · {pass.venueName}
                              </Typography>
                              <Typography variant="body2" fontWeight={800} sx={{ fontFamily: "monospace" }}>
                                {pass.ticketCode} · {pass.quantity}x {pass.tierName} ({pass.holderInitials})
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums" }}>
                                Paid: {formatTicketsRwf(pass.totalPaidRwf)}
                              </Typography>
                              <Stack direction="row" spacing={1} sx={{ pt: 0.5 }} flexWrap="wrap" useFlexGap>
                                <Button
                                  type="button"
                                  size="small"
                                  variant="outlined"
                                  startIcon={<QrCodeScannerIcon />}
                                  onClick={() => {
                                    setActiveTab(3);
                                    handleGateLookup(pass.ticketCode);
                                  }}
                                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "6px !important" }}
                                >
                                  Verify at Gate
                                </Button>
                                <Button
                                  component="a"
                                  href={whatsappShare}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  startIcon={<WhatsAppIcon />}
                                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "6px !important" }}
                                >
                                  Share Pass
                                </Button>
                                <Button
                                  type="button"
                                  size="small"
                                  variant="text"
                                  startIcon={<PrintOutlinedIcon />}
                                  onClick={() => window.print()}
                                  sx={{ textTransform: "none", fontWeight: 700 }}
                                >
                                  Print
                                </Button>
                              </Stack>
                            </Stack>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        )}

        {/* TAB 2: HOST EVENT & SELL TICKETS */}
        {activeTab === 2 && (
          <Card variant="outlined" sx={{ borderRadius: 2.5 }} data-testid="host-event-form-card">
            <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <StorefrontIcon color="primary" />
                <Typography variant="h5" fontWeight={900}>
                  Publish Your Event on Imyanya Tickets (0 RWF Upfront)
                </Typography>
              </Stack>
              <Typography color="text.secondary" sx={{ mb: 2.5 }}>
                List concerts, tech summits, comedy shows, sports matches, or training workshops across Rwanda. Buyers pay via MoMo Pay 156833, receive instant QR passes, and Imyanya collects only {TICKET_COMMISSION_RATE_PCT}% ticketing commission.
              </Typography>

              <Box component="form" onSubmit={handleCreateEvent} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Event Title"
                      placeholder="e.g. Kigali Fintech & Developers Live Forum"
                      value={hostDraft.title}
                      onChange={(e) => setHostDraft((p) => ({ ...p, title: e.target.value }))}
                      error={Boolean(hostErrors.title)}
                      helperText={hostErrors.title}
                      inputProps={{ "data-testid": "host-event-title" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      select
                      size="small"
                      label="Category"
                      value={hostDraft.category}
                      onChange={(e) => setHostDraft((p) => ({ ...p, category: e.target.value }))}
                    >
                      {TICKET_CATEGORIES.map((c) => (
                        <MenuItem key={c} value={c}>
                          {c}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="City / District"
                      value={hostDraft.city}
                      onChange={(e) => setHostDraft((p) => ({ ...p, city: e.target.value }))}
                      error={Boolean(hostErrors.city)}
                      helperText={hostErrors.city}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Venue Name & Sector"
                      placeholder="e.g. Kigali Convention Centre (Kimihurura)"
                      value={hostDraft.venueName}
                      onChange={(e) => setHostDraft((p) => ({ ...p, venueName: e.target.value }))}
                      error={Boolean(hostErrors.venueName)}
                      helperText={hostErrors.venueName}
                      inputProps={{ "data-testid": "host-event-venue" }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Date & Time Label"
                      placeholder="e.g. Sat, Jan 16, 2027 · 6:00 PM"
                      value={hostDraft.dateLabel}
                      onChange={(e) => setHostDraft((p) => ({ ...p, dateLabel: e.target.value }))}
                      error={Boolean(hostErrors.dateLabel)}
                      helperText={hostErrors.dateLabel}
                      inputProps={{ "data-testid": "host-event-date" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      required
                      type="number"
                      size="small"
                      label="Standard Ticket Price (RWF)"
                      value={hostDraft.regularPriceRwf}
                      onChange={(e) => setHostDraft((p) => ({ ...p, regularPriceRwf: e.target.value }))}
                      error={Boolean(hostErrors.regularPriceRwf)}
                      helperText={hostErrors.regularPriceRwf || "Enter 0 for Free RSVP."}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="number"
                      size="small"
                      label="VIP Tier Price (RWF, Optional)"
                      value={hostDraft.vipPriceRwf}
                      onChange={(e) => setHostDraft((p) => ({ ...p, vipPriceRwf: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="number"
                      size="small"
                      label="Total Seat Capacity"
                      value={hostDraft.capacityTotal}
                      onChange={(e) => setHostDraft((p) => ({ ...p, capacityTotal: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Organizer / Brand Name"
                      value={hostDraft.organizerName}
                      onChange={(e) => setHostDraft((p) => ({ ...p, organizerName: e.target.value }))}
                      error={Boolean(hostErrors.organizerName)}
                      helperText={hostErrors.organizerName}
                      inputProps={{ "data-testid": "host-event-org" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      required
                      size="small"
                      label="Payout Phone / WhatsApp"
                      placeholder="078..."
                      value={hostDraft.organizerPhone}
                      onChange={(e) => setHostDraft((p) => ({ ...p, organizerPhone: e.target.value }))}
                      error={Boolean(hostErrors.organizerPhone)}
                      helperText={hostErrors.organizerPhone}
                      inputProps={{ "data-testid": "host-event-phone" }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Organizer Email (Optional)"
                      value={hostDraft.organizerEmail}
                      onChange={(e) => setHostDraft((p) => ({ ...p, organizerEmail: e.target.value }))}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      multiline
                      minRows={3}
                      size="small"
                      label="Event Program & Entry Details"
                      placeholder="Describe speakers, artists, doors open time, dress code, or what the VIP pass includes..."
                      value={hostDraft.summary}
                      onChange={(e) => setHostDraft((p) => ({ ...p, summary: e.target.value }))}
                      error={Boolean(hostErrors.summary)}
                      helperText={hostErrors.summary}
                      inputProps={{ "data-testid": "host-event-summary" }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={Boolean(hostDraft.agreedCommission)}
                          onChange={(e) =>
                            setHostDraft((p) => ({ ...p, agreedCommission: e.target.checked }))
                          }
                        />
                      }
                      label={
                        <Typography variant="caption" color="text.secondary">
                          I agree to publish at 0 RWF upfront and authorize Imyanya Tickets to manage QR ticketing with a {TICKET_COMMISSION_RATE_PCT}% ticketing service fee on paid tickets.
                        </Typography>
                      }
                    />
                    {hostErrors.agreedCommission && (
                      <Typography variant="caption" color="error" sx={{ display: "block" }}>
                        {hostErrors.agreedCommission}
                      </Typography>
                    )}
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={hosting}
                      startIcon={<StorefrontIcon />}
                      data-testid="publish-event-submit-btn"
                      sx={{
                        px: 3,
                        textTransform: "none",
                        fontWeight: 800,
                        borderRadius: "8px !important",
                        bgcolor: "#441da0",
                      }}
                    >
                      {hosting ? "Publishing Event…" : "Publish Live on Imyanya Tickets"}
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* TAB 3: ON-SITE QR GATE CHECK-IN & ORGANIZER REVENUE */}
        {activeTab === 3 && (
          <Grid container spacing={3} data-testid="gate-checkin-panel">
            <Grid item xs={12} md={7}>
              <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5 }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <QrCodeScannerIcon color="primary" />
                    <Typography variant="h6" fontWeight={800}>
                      On-Site QR Ticket Gate Validator
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Enter or scan any <code>IMY-TKT-...</code> pass code to verify entry status and mark it Checked In (blocks duplicate re-entry automatically).
                  </Typography>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Ticket Code"
                      placeholder="IMY-TKT-261208-..."
                      value={gateCodeInput}
                      onChange={(e) => setGateCodeInput(e.target.value)}
                      inputProps={{ "data-testid": "gate-code-input" }}
                    />
                    <Button
                      type="button"
                      variant="contained"
                      disabled={gateBusy}
                      onClick={() => handleGateLookup()}
                      data-testid="gate-verify-btn"
                      sx={{
                        textTransform: "none",
                        fontWeight: 800,
                        whiteSpace: "nowrap",
                        borderRadius: "8px !important",
                        bgcolor: "#441da0",
                      }}
                    >
                      Check Code
                    </Button>
                  </Stack>

                  {savedPasses.length > 0 && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: "block", mb: 0.75 }}>
                        Quick-load a pass from your wallet:
                      </Typography>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {savedPasses.slice(0, 4).map((p) => (
                          <Button
                            key={p.ticketCode}
                            type="button"
                            size="small"
                            variant="outlined"
                            onClick={() => handleGateLookup(p.ticketCode)}
                            sx={{ fontFamily: "monospace", fontSize: 11.5, borderRadius: "6px !important" }}
                          >
                            {p.ticketCode}
                          </Button>
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {gateErrorMsg && (
                    <Alert severity="error" sx={{ mb: 2 }} data-testid="gate-error-alert">
                      {gateErrorMsg}
                    </Alert>
                  )}
                  {gateStatusMsg && (
                    <Alert severity="success" sx={{ mb: 2 }} data-testid="gate-success-alert">
                      {gateStatusMsg}
                    </Alert>
                  )}

                  {gatePass && (
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover" }} data-testid="gate-pass-result">
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight={900} sx={{ fontFamily: "monospace" }}>
                          {gatePass.ticketCode}
                        </Typography>
                        <Typography
                          variant="caption"
                          fontWeight={900}
                          color={gatePass.checkedIn ? "warning.dark" : "success.main"}
                          data-testid="gate-pass-status-label"
                        >
                          {gatePass.checkedIn ? "ALREADY REDEEMED" : "VALID UNUSED"}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" fontWeight={800}>
                        {gatePass.eventTitle}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
                        {gatePass.quantity}x {gatePass.tierName} · Holder: {gatePass.holderInitials} · Venue: {gatePass.venueName}
                      </Typography>
                      <Button
                        type="button"
                        variant="contained"
                        color="success"
                        disabled={gateBusy || gatePass.checkedIn}
                        startIcon={<VerifiedOutlinedIcon />}
                        onClick={handleRedeemAtGate}
                        data-testid="confirm-gate-checkin-btn"
                        sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important" }}
                      >
                        {gatePass.checkedIn ? "Checked In & Locked" : "Confirm Gate Check-In"}
                      </Button>
                    </Paper>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={5}>
              <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5 }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>
                    Organizer Revenue &amp; 5% Commission Calculator
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Estimate ticket sales, Imyanya Tickets {TICKET_COMMISSION_RATE_PCT}% commission fee, and net event proceeds.
                  </Typography>
                  <Grid container spacing={1.5} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        type="number"
                        size="small"
                        label="Tickets Sold"
                        value={estTickets}
                        onChange={(e) => setEstTickets(Number(e.target.value || 0))}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        type="number"
                        size="small"
                        label="Avg Ticket (RWF)"
                        value={estPrice}
                        onChange={(e) => setEstPrice(Number(e.target.value || 0))}
                      />
                    </Grid>
                  </Grid>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}>
                    <Stack spacing={1}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Gross Ticket Value
                        </Typography>
                        <Typography variant="body2" fontWeight={800}>
                          {grossEst.toLocaleString("en-US")} RWF
                        </Typography>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Imyanya Service Commission ({TICKET_COMMISSION_RATE_PCT}%)
                        </Typography>
                        <Typography variant="body2" fontWeight={900} color="primary.main">
                          {estPlatformCommission.toLocaleString("en-US")} RWF
                        </Typography>
                      </Stack>
                      <Divider />
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="subtitle2" fontWeight={800}>
                          Organizer Payout (100% of Ticket Face Value)
                        </Typography>
                        <Typography variant="subtitle2" fontWeight={900} color="success.main">
                          {grossEst.toLocaleString("en-US")} RWF
                        </Typography>
                      </Stack>
                    </Stack>
                  </Paper>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Container>

      {/* Ticket Checkout & Instant QR Dialog */}
      <Dialog
        open={Boolean(checkoutEvent)}
        onClose={() => setCheckoutEvent(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="ticket-checkout-dialog-title"
      >
        <DialogTitle
          id="ticket-checkout-dialog-title"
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
            <ConfirmationNumberOutlinedIcon color="primary" />
            <Box>
              <Typography variant="h6" fontWeight={800}>
                {issuedPass ? "Your Digital QR Ticket Pass" : "Select Tier & Complete Checkout"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {checkoutEvent?.title}
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={() => setCheckoutEvent(null)} aria-label="Close ticket checkout dialog" size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {issuedPass ? (
            <Stack spacing={2} alignItems="center" sx={{ py: 1 }} data-testid="issued-qr-pass-box">
              <Alert severity="success" icon={<CheckCircleOutlineIcon />} sx={{ width: "100%" }}>
                Ticket Issued &amp; Saved (<strong>{issuedPass.ticketCode}</strong>). Present this QR code at <strong>{issuedPass.venueName}</strong>.
              </Alert>

              <Paper
                variant="outlined"
                sx={{ p: 2, borderRadius: 2.5, bgcolor: "#ffffff", textAlign: "center", borderColor: "primary.main" }}
              >
                <QRCodeSVG
                  value={JSON.stringify({ code: issuedPass.ticketCode, event: issuedPass.eventId, qty: issuedPass.quantity })}
                  size={164}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#111827"
                  includeMargin
                />
                <Typography variant="subtitle1" fontWeight={900} sx={{ fontFamily: "monospace", color: "#111827", mt: 1 }}>
                  {issuedPass.ticketCode}
                </Typography>
                <Typography variant="caption" sx={{ color: "#4b5563", display: "block" }}>
                  {issuedPass.quantity}x {issuedPass.tierName} · {issuedPass.holderInitials}
                </Typography>
              </Paper>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ width: "100%" }}>
                <Button
                  type="button"
                  variant="contained"
                  fullWidth
                  startIcon={<QrCodeScannerIcon />}
                  onClick={() => {
                    const code = issuedPass.ticketCode;
                    setCheckoutEvent(null);
                    setActiveTab(3);
                    handleGateLookup(code);
                  }}
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important", bgcolor: "#441da0" }}
                >
                  Test in QR Gate Check-In
                </Button>
                <Button
                  component="a"
                  href={`https://wa.me/${HELP_TO_APPLY_CONFIG.SUPPORT_WHATSAPP_PHONE}?text=${encodeURIComponent(
                    buildTicketWhatsAppShareMessage({ event: checkoutEvent, pass: issuedPass })
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  color="success"
                  fullWidth
                  startIcon={<WhatsAppIcon />}
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important" }}
                >
                  Save to WhatsApp
                </Button>
              </Stack>
            </Stack>
          ) : (
            checkoutEvent && (
              <Box component="form" onSubmit={handleCompletePurchase} noValidate>
                <Stack spacing={2}>
                  {/* Tier Selector */}
                  <Box>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                      1. Choose Ticket Tier
                    </Typography>
                    <Grid container spacing={1}>
                      {checkoutEvent.tiers.map((tier) => {
                        const active = selectedTier?.id === tier.id;
                        return (
                          <Grid item xs={12} sm={6} key={tier.id}>
                            <Paper
                              variant="outlined"
                              component="button"
                              type="button"
                              onClick={() => setSelectedTierId(tier.id)}
                              data-testid={`tier-option-${tier.id}`}
                              sx={{
                                width: "100%",
                                p: 1.25,
                                textAlign: "left",
                                cursor: "pointer",
                                borderRadius: 2,
                                borderWidth: active ? 2 : 1,
                                borderColor: active ? "primary.main" : "divider",
                                bgcolor: active ? "action.selected" : "background.paper",
                              }}
                            >
                              <Typography variant="subtitle2" fontWeight={800}>
                                {tier.name}
                              </Typography>
                              <Typography variant="body2" fontWeight={900} color="primary.main">
                                {formatTicketsRwf(tier.priceRwf)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {tier.remaining} remaining
                              </Typography>
                            </Paper>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>

                  {/* Quantity + Promo Code */}
                  <Grid container spacing={1.5} alignItems="flex-start">
                    <Grid item xs={4}>
                      <TextField
                        fullWidth
                        type="number"
                        size="small"
                        label="Qty"
                        value={quantity}
                        inputProps={{ min: 1, max: 20, "data-testid": "ticket-qty-input" }}
                        onChange={(e) => setQuantity(Math.max(1, Math.min(20, Number(e.target.value || 1))))}
                      />
                    </Grid>
                    <Grid item xs={8}>
                      <Stack direction="row" spacing={1}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Promo Code (Optional)"
                          placeholder="Try IMYANYA10 or KIGALI20"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          inputProps={{ "data-testid": "ticket-promo-input" }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LocalOfferOutlinedIcon fontSize="small" />
                              </InputAdornment>
                            ),
                          }}
                        />
                        <Button
                          type="button"
                          variant="outlined"
                          onClick={handleApplyPromo}
                          data-testid="apply-promo-btn"
                          sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important", whiteSpace: "nowrap" }}
                        >
                          Apply
                        </Button>
                      </Stack>
                    </Grid>
                  </Grid>

                  {/* Order Summary */}
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}>
                    <Stack spacing={0.5}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">
                          Tickets Subtotal ({checkoutTotals.quantity}x {selectedTier?.name})
                        </Typography>
                        <Typography variant="caption" fontWeight={700}>
                          {checkoutTotals.subtotalRwf.toLocaleString("en-US")} RWF
                        </Typography>
                      </Stack>
                      {checkoutTotals.discountRwf > 0 && (
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="caption" color="success.main" fontWeight={700}>
                            Promo {checkoutTotals.promoApplied?.code} (-{checkoutTotals.discountPct}%)
                          </Typography>
                          <Typography variant="caption" color="success.main" fontWeight={800}>
                            -{checkoutTotals.discountRwf.toLocaleString("en-US")} RWF
                          </Typography>
                        </Stack>
                      )}
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="caption" color="text.secondary">
                          Imyanya Tickets Service Fee ({checkoutTotals.commissionRatePct}%)
                        </Typography>
                        <Typography variant="caption" fontWeight={700}>
                          {checkoutTotals.serviceFeeRwf.toLocaleString("en-US")} RWF
                        </Typography>
                      </Stack>
                      <Divider sx={{ my: 0.5 }} />
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="subtitle2" fontWeight={900}>
                          Total Payable
                        </Typography>
                        <Typography variant="subtitle2" fontWeight={900} color="primary.main" data-testid="ticket-grand-total">
                          {formatTicketsRwf(checkoutTotals.grandTotalRwf)}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Paper>

                  {checkoutTotals.grandTotalRwf > 0 && (
                    <MomoPayQrCard amount={checkoutTotals.grandTotalRwf} compact />
                  )}

                  {/* Attendee Details */}
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Attendee Full Name"
                        value={attendeeName}
                        onChange={(e) => setAttendeeName(e.target.value)}
                        error={Boolean(checkoutErrors.attendeeName)}
                        helperText={checkoutErrors.attendeeName}
                        inputProps={{ "data-testid": "ticket-attendee-name" }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="WhatsApp / Phone Number"
                        placeholder="078..."
                        value={attendeePhone}
                        onChange={(e) => setAttendeePhone(e.target.value)}
                        error={Boolean(checkoutErrors.attendeePhone)}
                        helperText={checkoutErrors.attendeePhone}
                        inputProps={{ "data-testid": "ticket-attendee-phone" }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Email (Optional)"
                        value={attendeeEmail}
                        onChange={(e) => setAttendeeEmail(e.target.value)}
                        error={Boolean(checkoutErrors.attendeeEmail)}
                        helperText={checkoutErrors.attendeeEmail}
                      />
                    </Grid>
                    {checkoutTotals.grandTotalRwf > 0 && (
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          required
                          size="small"
                          label="MoMo 156833 Transaction ID"
                          placeholder="e.g. MP261208.1510.C44"
                          value={paymentTxId}
                          onChange={(e) => setPaymentTxId(e.target.value)}
                          error={Boolean(checkoutErrors.paymentTxId)}
                          helperText={checkoutErrors.paymentTxId}
                          inputProps={{ "data-testid": "ticket-momo-txid" }}
                        />
                      </Grid>
                    )}
                  </Grid>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={purchasing}
                    startIcon={<ConfirmationNumberOutlinedIcon />}
                    data-testid="complete-ticket-purchase-btn"
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: "8px !important",
                      bgcolor: "#441da0",
                    }}
                  >
                    {purchasing
                      ? "Issuing Digital QR Pass…"
                      : checkoutTotals.grandTotalRwf > 0
                        ? `Get Instant QR Pass (${formatTicketsRwf(checkoutTotals.grandTotalRwf)})`
                        : "Confirm Free RSVP QR Pass"}
                  </Button>
                </Stack>
              </Box>
            )
          )}
        </DialogContent>
      </Dialog>

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Box>
  );
};

export default TicketsPage;
