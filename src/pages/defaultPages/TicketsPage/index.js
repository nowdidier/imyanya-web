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
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import EditRoadIcon from "@mui/icons-material/EditRoad";
import EventIcon from "@mui/icons-material/Event";
import GppGoodOutlinedIcon from "@mui/icons-material/GppGoodOutlined";
import LaunchIcon from "@mui/icons-material/Launch";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PersonPinCircleOutlinedIcon from "@mui/icons-material/PersonPinCircleOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import RouteOutlinedIcon from "@mui/icons-material/RouteOutlined";
import SearchIcon from "@mui/icons-material/Search";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import { useLocation } from "react-router-dom";
import rwandaExpressBusImg from "../../../assets/images/rwanda_express_bus_corridor_1796983350212.jpg";
import { APP_NAME } from "../../../configs/constants";
import toastMessages from "../../../utils/toastMessages";
import { TabTitle } from "../../../utils/generalFunction";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import {
  UnifiedAccountBanner,
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../../../components/UnifiedAccountGate";
import BusCorridorVisual from "../../../components/BusCorridorVisual";
import BusRoutesMap from "../../../components/BusRoutesMap";
import BusSeatSelector from "../../../components/BusSeatSelector";
import {
  BUS_AMENITIES_CATALOG,
  BUS_UPDATED_EVENT,
  EVENTS_PORTAL_URL,
  buildBusPassWhatsAppShareMessage,
  buildBusWhatsAppCheckoutUrl,
  buildDirectCallUrl,
  buildDirectSmsUrl,
  buildStopAlertDirectWhatsAppUrl,
  calculateBusOrderTotals,
  calculateRouteDistanceKm,
  filterBusTrips,
  formatBusRwf,
  formatReadablePhone,
} from "../../../utils/busUtils";
import {
  fetchAllBusStopAlerts,
  fetchAllBusTrips,
  getCachedBusStopAlerts,
  getCachedBusTrips,
  getSavedBusPasses,
  lookupBusPassForGate,
  publishCustomDrawnBusRoute,
  redeemBusPassAtGate,
  submitBusSeatDirectConnection,
  submitBusStopAlert,
  subscribeBusRealtime,
} from "../../../services/busService";

const resolveBusTabFromSearch = (search = "") => {
  const tabParam = new URLSearchParams(search || "").get("tab");
  if (tabParam === "alerts" || tabParam === "exchange") return 1;
  if (tabParam === "draw") return 2;
  if (tabParam === "passes" || tabParam === "gate") return 3;
  return 0;
};

const getAlertBadgeStyle = (alertType) => {
  if (alertType === "sold_out") {
    return { label: "BUS FULL · 0 LEFT", color: "#dc2626", bg: "rgba(220,38,38,0.1)", group: "status" };
  }
  if (alertType === "ticket_for_transfer") {
    return { label: "HAS SPARE TICKET", color: "#059669", bg: "rgba(5,150,105,0.12)", group: "have" };
  }
  if (alertType === "want_ticket" || alertType === "commuter_watch") {
    return { label: "NEEDS TICKET AT STOP", color: "#0284c7", bg: "rgba(2,132,199,0.12)", group: "need" };
  }
  if (alertType === "few_seats") {
    return { label: "FEW SEATS LEFT", color: "#b45309", bg: "rgba(217,119,6,0.12)", group: "have" };
  }
  if (alertType === "arriving_now") {
    return { label: "ARRIVING AT STOP", color: "#441da0", bg: "rgba(68,29,160,0.1)", group: "status" };
  }
  return { label: "SEATS OPEN", color: "#059669", bg: "rgba(5,150,105,0.12)", group: "have" };
};

const getStatusText = (trip) => {
  if (!trip) return { label: "Scheduled", color: "text.secondary", fillHex: "#64748b" };
  if (Number(trip.seatsRemaining || 0) <= 0 || trip.statusBadge === "full") {
    return { label: "Bus Full · 0 Left", color: "error.main", fillHex: "#dc2626" };
  }
  if (trip.statusBadge === "low" || Number(trip.seatsRemaining || 0) <= 5) {
    return { label: `Only ${trip.seatsRemaining} Left`, color: "warning.main", fillHex: "#d97706" };
  }
  return {
    label: `${trip.seatsRemaining} / ${trip.capacityTotal} Open`,
    color: "success.main",
    fillHex: "#059669",
  };
};

const TicketsPage = () => {
  TabTitle(`Imyanya Tickets — Visual Bus Routes, Stop Alerts & Direct Contact | ${APP_NAME}`);
  const location = useLocation();
  const { prefill, gateDialogProps } = useUnifiedAccountGate();

  const [activeTab, setActiveTab] = React.useState(() => resolveBusTabFromSearch(location.search));
  React.useEffect(() => {
    const nextTab = resolveBusTabFromSearch(location.search);
    if (nextTab !== 0) setActiveTab(nextTab);
  }, [location.search]);

  const [trips, setTrips] = React.useState(() => getCachedBusTrips());
  const [alerts, setAlerts] = React.useState(() => getCachedBusStopAlerts());
  const [savedPasses, setSavedPasses] = React.useState(() => getSavedBusPasses());

  // Explore & Corridor Filters
  const [query, setQuery] = React.useState("");
  const [stopFilter, setStopFilter] = React.useState("All");
  const [availability, setAvailability] = React.useState("All");
  const [sortBy, setSortBy] = React.useState("soonest");
  const [selectedTripId, setSelectedTripId] = React.useState(() => {
    const initial = getCachedBusTrips();
    return initial[0]?.id || "";
  });
  const [focusTrip, setFocusTrip] = React.useState(null);

  // Interactive Map Route Drawing State
  const [drawingMode, setDrawingMode] = React.useState(false);
  const [drawnWaypoints, setDrawnWaypoints] = React.useState([]);
  const [drawOperatorName, setDrawOperatorName] = React.useState("");
  const [drawRouteCode, setDrawRouteCode] = React.useState("");
  const [drawPlateNumber, setDrawPlateNumber] = React.useState("");
  const [drawCoachModel, setDrawCoachModel] = React.useState("Yutong ZK6122 Highway");
  const [drawHolderName, setDrawHolderName] = React.useState("");
  const [drawFareRwf, setDrawFareRwf] = React.useState("2500");
  const [drawCapacity, setDrawCapacity] = React.useState("36");
  const [drawSeatsOpen, setDrawSeatsOpen] = React.useState("36");
  const [drawWhatsapp, setDrawWhatsapp] = React.useState("250789690247");
  const [drawAmenities, setDrawAmenities] = React.useState(["5G Wi-Fi", "GPS Live Track", "Speed Governor"]);
  const [drawErrors, setDrawErrors] = React.useState({});
  const [isPublishingRoute, setIsPublishingRoute] = React.useState(false);

  // Peer Have/Need Ticket & Stop Alert Broadcast Form State
  const [alertTripId, setAlertTripId] = React.useState(() => getCachedBusTrips()[0]?.id || "");
  const [alertStopName, setAlertStopName] = React.useState("");
  const [alertType, setAlertType] = React.useState("ticket_for_transfer");
  const [alertSeatsLeft, setAlertSeatsLeft] = React.useState("2");
  const [alertReporterName, setAlertReporterName] = React.useState("");
  const [alertReporterRole, setAlertReporterRole] = React.useState("ticket_holder");
  const [alertContactPhone, setAlertContactPhone] = React.useState("");
  const [alertChannel, setAlertChannel] = React.useState("whatsapp");
  const [alertMessage, setAlertMessage] = React.useState("");
  const [alertFeedFilter, setAlertFeedFilter] = React.useState("all");
  const [isSendingAlert, setIsSendingAlert] = React.useState(false);

  // Seat Picker + Direct Peer Contact Modal State (Zero Site Payment)
  const [checkoutTrip, setCheckoutTrip] = React.useState(null);
  const [boardingStop, setBoardingStop] = React.useState("");
  const [dropoffStop, setDropoffStop] = React.useState("");
  const [selectedSeats, setSelectedSeats] = React.useState([]);
  const [contactMedium, setContactMedium] = React.useState("whatsapp_direct");
  const [passengerName, setPassengerName] = React.useState("");
  const [passengerPhone, setPassengerPhone] = React.useState("");
  const [passengerEmail, setPassengerEmail] = React.useState("");
  const [checkoutErrors, setCheckoutErrors] = React.useState({});
  const [isSubmittingBooking, setIsSubmittingBooking] = React.useState(false);
  const [issuedResult, setIssuedResult] = React.useState(null);

  // Conductor Door Boarding Check-In State
  const [gateLookupCode, setGateLookupCode] = React.useState("");
  const [gateLookupResult, setGateLookupResult] = React.useState(null);
  const [gateStatusMessage, setGateStatusMessage] = React.useState("");

  React.useEffect(() => {
    let mounted = true;
    fetchAllBusTrips().then((list) => {
      if (mounted && Array.isArray(list)) setTrips(list);
    });
    fetchAllBusStopAlerts().then((list) => {
      if (mounted && Array.isArray(list)) setAlerts(list);
    });

    const unsubRealtime = subscribeBusRealtime(
      (nextTrips) => {
        if (mounted && Array.isArray(nextTrips)) setTrips(nextTrips);
      },
      (nextAlerts) => {
        if (mounted && Array.isArray(nextAlerts)) setAlerts(nextAlerts);
      }
    );

    const onUpdated = () => {
      setTrips(getCachedBusTrips());
      setAlerts(getCachedBusStopAlerts());
      setSavedPasses(getSavedBusPasses());
    };
    window.addEventListener(BUS_UPDATED_EVENT, onUpdated);

    return () => {
      mounted = false;
      unsubRealtime?.();
      window.removeEventListener(BUS_UPDATED_EVENT, onUpdated);
    };
  }, []);

  React.useEffect(() => {
    if (prefill?.fullName && !passengerName) setPassengerName(prefill.fullName);
    if (prefill?.phone && !passengerPhone) setPassengerPhone(prefill.phone);
    if (prefill?.email && !passengerEmail) setPassengerEmail(prefill.email);
    if (prefill?.fullName && !alertReporterName) setAlertReporterName(prefill.fullName);
    if (prefill?.phone && !alertContactPhone) setAlertContactPhone(prefill.phone);
  }, [prefill, passengerName, passengerPhone, passengerEmail, alertReporterName, alertContactPhone]);

  const stopCityOptions = React.useMemo(() => {
    const cities = new Set();
    trips.forEach((t) => {
      if (t.originCity) cities.add(t.originCity);
      if (t.destinationCity) cities.add(t.destinationCity);
      (t.waypoints || []).forEach((w) => {
        if (w.city) cities.add(w.city);
      });
    });
    return ["All", ...Array.from(cities).sort()];
  }, [trips]);

  const filteredTrips = React.useMemo(
    () =>
      filterBusTrips(trips, {
        query,
        originOrStop: stopFilter,
        availability,
        sortBy,
      }),
    [trips, query, stopFilter, availability, sortBy]
  );

  const selectedTrip = React.useMemo(
    () =>
      trips.find((t) => t.id === selectedTripId) ||
      filteredTrips[0] ||
      trips[0] ||
      null,
    [trips, filteredTrips, selectedTripId]
  );

  const alertTargetTrip = React.useMemo(
    () => trips.find((t) => t.id === alertTripId) || selectedTrip || trips[0] || null,
    [trips, alertTripId, selectedTrip]
  );

  React.useEffect(() => {
    if (alertTargetTrip?.waypoints?.length) {
      const validNames = alertTargetTrip.waypoints.map((w) => w.name);
      if (!alertStopName || !validNames.includes(alertStopName)) {
        setAlertStopName(alertTargetTrip.nextStopName || validNames[0]);
      }
    }
  }, [alertTargetTrip, alertStopName]);

  const filteredAlerts = React.useMemo(() => {
    if (alertFeedFilter === "all") return alerts;
    return alerts.filter((al) => {
      const info = getAlertBadgeStyle(al.alertType);
      return info.group === alertFeedFilter;
    });
  }, [alerts, alertFeedFilter]);

  const totalOpenSeats = React.useMemo(
    () => trips.reduce((acc, t) => acc + Math.max(0, Number(t.seatsRemaining || 0)), 0),
    [trips]
  );

  const handleSelectTrip = (trip) => {
    if (!trip) return;
    setSelectedTripId(trip.id);
    setFocusTrip({ ...trip, ts: Date.now() });
  };

  const handleOpenSeatCheckout = (trip, preferredStopName = "") => {
    if (!trip) return;
    const waypoints = Array.isArray(trip.waypoints) ? trip.waypoints : [];
    const defaultStart =
      preferredStopName && waypoints.some((w) => w.name === preferredStopName)
        ? preferredStopName
        : waypoints[0]?.name || trip.originStop;
    const startIdx = Math.max(0, waypoints.findIndex((w) => w.name === defaultStart));
    const defaultEnd =
      waypoints[waypoints.length - 1]?.name ||
      waypoints[Math.min(waypoints.length - 1, startIdx + 1)]?.name ||
      trip.destinationStop;

    setCheckoutTrip(trip);
    setBoardingStop(defaultStart);
    setDropoffStop(
      defaultEnd === defaultStart && waypoints.length > 1
        ? waypoints[waypoints.length - 1].name
        : defaultEnd
    );
    setSelectedSeats([]);
    setContactMedium("whatsapp_direct");
    setCheckoutErrors({});
    setIssuedResult(null);
  };

  const handleOpenStopAlertPanel = (trip, stopName = "", preferredType = "ticket_for_transfer") => {
    if (trip?.id) setAlertTripId(trip.id);
    if (stopName) setAlertStopName(stopName);
    if (preferredType) {
      setAlertType(preferredType);
      if (preferredType === "want_ticket") {
        setAlertReporterRole("commuter");
        setAlertSeatsLeft("1");
      } else if (preferredType === "ticket_for_transfer") {
        setAlertReporterRole("ticket_holder");
        setAlertSeatsLeft("1");
      }
    }
    setActiveTab(1);
  };

  const checkoutDropoffOptions = React.useMemo(() => {
    const waypoints = Array.isArray(checkoutTrip?.waypoints) ? checkoutTrip.waypoints : [];
    const startIdx = waypoints.findIndex((w) => w.name === boardingStop);
    if (startIdx < 0) return waypoints;
    return waypoints.slice(startIdx + 1);
  }, [checkoutTrip, boardingStop]);

  const checkoutTotals = React.useMemo(() => {
    if (!checkoutTrip) {
      return { unitFareRwf: 0, passengerCount: 0, fareTotalRwf: 0, serviceFeeRwf: 0, grandTotalRwf: 0 };
    }
    return calculateBusOrderTotals({
      trip: checkoutTrip,
      boardingStopName: boardingStop,
      dropoffStopName: dropoffStop,
      seatCount: Math.max(1, selectedSeats.length),
    });
  }, [checkoutTrip, boardingStop, dropoffStop, selectedSeats.length]);

  const handleToggleSeat = (label) => {
    setSelectedSeats((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
    setCheckoutErrors((prev) => ({ ...prev, seats: "" }));
  };

  const handleSubmitDirectSeatRequest = async (e) => {
    e.preventDefault();
    if (!checkoutTrip) return;

    setIsSubmittingBooking(true);
    setCheckoutErrors({});
    try {
      const result = await submitBusSeatDirectConnection({
        trip: checkoutTrip,
        seatLabels: selectedSeats,
        boardingStop,
        dropoffStop,
        passengerName,
        passengerPhone,
        passengerEmail,
        paymentChannel: contactMedium,
      });
      setIssuedResult(result);
      toastMessages.success(
        `Seat handoff ${result.pass.bookingCode} created! Contact the ticket holder directly — no site payment required.`
      );
    } catch (err) {
      if (err?.fieldErrors) setCheckoutErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Check your seat handoff details.");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleBroadcastBusStopAlert = async (e) => {
    e.preventDefault();
    if (!alertTargetTrip) return;
    setIsSendingAlert(true);
    try {
      const res = await submitBusStopAlert({
        trip: alertTargetTrip,
        stopName: alertStopName,
        alertType,
        reportedSeatsLeft: Number(alertSeatsLeft || 0),
        reporterName: alertReporterName || "Stage Alert Agent",
        reporterRole: alertReporterRole,
        contactPhone: alertContactPhone || alertTargetTrip.whatsappDispatchPhone,
        message: alertMessage,
        autoBuyChannel: alertChannel,
      });
      setAlertMessage("");
      toastMessages.success(
        `Live post shared for ${res.alert.stopName}. Users can now contact you directly.`
      );
    } catch (err) {
      toastMessages.error(err?.message || "Failed to post stop alert.");
    } finally {
      setIsSendingAlert(false);
    }
  };

  const handleQuickPresetAlert = async (presetType) => {
    if (!alertTargetTrip) return;
    setIsSendingAlert(true);
    try {
      const stopTarget = alertStopName || alertTargetTrip.nextStopName || alertTargetTrip.currentStopName;
      let nextType = "seats_available";
      let nextRole = "stop_agent";
      let nextSeats = 6;

      if (presetType === "sold_out") {
        nextType = "sold_out";
        nextRole = "conductor";
        nextSeats = 0;
      } else if (presetType === "want_ticket") {
        nextType = "want_ticket";
        nextRole = "commuter";
        nextSeats = 1;
      } else if (presetType === "have_ticket") {
        nextType = "ticket_for_transfer";
        nextRole = "ticket_holder";
        nextSeats = 1;
      }

      const res = await submitBusStopAlert({
        trip: alertTargetTrip,
        stopName: stopTarget,
        alertType: nextType,
        reportedSeatsLeft: nextSeats,
        reporterName: alertReporterName || "Nyabugogo Traveler",
        reporterRole: nextRole,
        contactPhone: alertContactPhone || alertTargetTrip.whatsappDispatchPhone,
        autoBuyChannel: "whatsapp",
      });
      toastMessages.success(`Posted on exchange board at ${res.alert.stopName}.`);
    } catch (err) {
      toastMessages.error(err?.message || "Quick post failed.");
    } finally {
      setIsSendingAlert(false);
    }
  };

  const handleAddDrawnWaypoint = ({ lat, lng }) => {
    setDrawnWaypoints((prev) => {
      if (prev.length >= 10) {
        toastMessages.warn("Maximum 10 waypoints reached for a drawn corridor.");
        return prev;
      }
      const nextNum = prev.length + 1;
      return [
        ...prev,
        {
          id: `wp-draw-${Date.now()}-${nextNum}`,
          name: `Stop ${nextNum} (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
          city: nextNum === 1 ? "Origin" : "En Route",
          lat,
          lng,
        },
      ];
    });
    setDrawErrors((prev) => ({ ...prev, waypoints: "" }));
  };

  const handleLoadSampleDrawnCorridor = () => {
    setDrawnWaypoints([
      { id: "wp-smp-1", name: "Remera Giporoso Stage", city: "Kigali", lat: -1.9592, lng: 30.1205 },
      { id: "wp-smp-2", name: "Masaka Stage", city: "Kicukiro", lat: -1.9885, lng: 30.2055 },
      { id: "wp-smp-3", name: "Nyamata Market Terminal", city: "Bugesera", lat: -2.1896, lng: 30.0938 },
    ]);
    if (!drawOperatorName) setDrawOperatorName("Bugesera Rapid Cooperative");
    if (!drawPlateNumber) setDrawPlateNumber("RAG 514 D");
    if (!drawHolderName) setDrawHolderName("Emmanuel Ndayambaje");
    setDrawErrors({});
  };

  const handlePublishDrawnRoute = async (e) => {
    e.preventDefault();
    setIsPublishingRoute(true);
    setDrawErrors({});
    try {
      const createdTrip = await publishCustomDrawnBusRoute({
        operatorName: drawOperatorName,
        routeCode: drawRouteCode,
        plateNumber: drawPlateNumber,
        coachModel: drawCoachModel,
        driverName: drawHolderName || "Assigned Captain",
        holderName: drawHolderName || "Route Ticket Holder",
        holderRole: "Route Dispatcher & Holder",
        fareRwf: Number(drawFareRwf || 1500),
        capacityTotal: Number(drawCapacity || 36),
        seatsRemaining: Number(drawSeatsOpen || 36),
        whatsappDispatchPhone: drawWhatsapp,
        amenities: drawAmenities,
        waypoints: drawnWaypoints,
      });
      setDrawingMode(false);
      setDrawnWaypoints([]);
      setSelectedTripId(createdTrip.id);
      setFocusTrip({ ...createdTrip, ts: Date.now() });
      setActiveTab(0);
      toastMessages.success(
        `Drawn bus route ${createdTrip.routeCode} published live with ${createdTrip.distanceKm} km plotted!`
      );
    } catch (err) {
      if (err?.fieldErrors) setDrawErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Check route drawing fields.");
    } finally {
      setIsPublishingRoute(false);
    }
  };

  const handleGateLookup = async (e) => {
    e.preventDefault();
    setGateStatusMessage("");
    const found = await lookupBusPassForGate(gateLookupCode);
    setGateLookupResult(found);
    if (!found) {
      setGateStatusMessage(`Pass code "${gateLookupCode}" not found.`);
    }
  };

  const handleRedeemAtDoor = async () => {
    if (!gateLookupResult) return;
    const res = await redeemBusPassAtGate(gateLookupResult);
    setGateStatusMessage(res.reason);
    if (res.updatedPass) setGateLookupResult(res.updatedPass);
    if (res.valid) {
      toastMessages.success("Passenger cleared to board!");
    } else {
      toastMessages.warn(res.reason);
    }
  };

  const selectedStatus = getStatusText(selectedTrip);

  return (
    <Box sx={{ bgcolor: "background.default", pb: 8 }}>
      {/* Top Direct Event Tickets Portal Strip (tickets.imyanya.rw) */}
      <Box
        sx={{
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "#1e1b4b" : "#312e81"),
          color: "#ffffff",
          py: 1.15,
          borderBottom: "1px solid rgba(255,255,255,0.14)",
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            alignItems={{ sm: "center" }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <EventIcon sx={{ fontSize: 18, color: "#fbbf24" }} />
              <Typography variant="body2" fontWeight={600}>
                Looking for concerts, sports or festival tickets? Visit <strong>tickets.imyanya.rw</strong> · Below is 100% focused on <strong>Bus Tickets</strong>.
              </Typography>
            </Stack>
            <Button
              component="a"
              href={EVENTS_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              variant="contained"
              endIcon={<LaunchIcon sx={{ fontSize: 15 }} />}
              data-testid="event-tickets-direct-link"
              sx={{
                alignSelf: { xs: "flex-start", sm: "auto" },
                textTransform: "none",
                fontWeight: 800,
                bgcolor: "#fbbf24",
                color: "#111827",
                boxShadow: "none",
                whiteSpace: "nowrap",
                "&:hover": { bgcolor: "#f59e0b" },
              }}
            >
              Event Tickets · tickets.imyanya.rw
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Visual Bus Transit Hero */}
      <Box
        sx={{
          background: (theme) =>
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #312e81 100%)"
              : "linear-gradient(135deg, #f8fafc 0%, #eef2ff 55%, #ecfdf5 100%)",
          borderBottom: "1px solid",
          borderColor: "divider",
          pt: 2.5,
          pb: 3.5,
        }}
      >
        <Container maxWidth="lg">
          <SeoBreadcrumbs items={[{ label: "Bus Tickets & Visual Route Map" }]} />

          <Grid container spacing={3} alignItems="center" sx={{ mt: 0.5 }}>
            <Grid item xs={12} md={7}>
              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "primary.main",
                  mb: 0.75,
                }}
              >
                BUS TICKETS · VISUAL ROUTE SCHEMATICS · NO WEBSITE PAYMENTS
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                fontWeight={900}
                sx={{
                  fontSize: { xs: "1.85rem", sm: "2.35rem", md: "2.65rem" },
                  lineHeight: 1.12,
                  letterSpacing: "-0.025em",
                }}
              >
                Visual Bus Tickets, Live Routes &amp; Direct Holder Connect
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1.25, maxWidth: 620, lineHeight: 1.65 }}>
                See live coach routes and 2×2 seat availability visually, inspect exact stop ETAs, and connect <strong>directly via WhatsApp, Call, or SMS</strong> between whoever holds bus tickets and travelers who need them — <strong>zero website payments or fees</strong>.
              </Typography>

              <Alert
                severity="success"
                icon={<SwapHorizIcon />}
                data-testid="zero-payment-notice"
                sx={{ mt: 1.75, borderRadius: 2, py: 0.5 }}
              >
                <strong>No In-Site Payment:</strong> Ticket holders and passengers talk and settle directly between themselves via WhatsApp, Call, or at the stage.
              </Alert>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                <Button
                  type="button"
                  variant="contained"
                  color="primary"
                  startIcon={<ConfirmationNumberOutlinedIcon />}
                  onClick={() => selectedTrip && handleOpenSeatCheckout(selectedTrip)}
                  data-testid="hero-quick-seat-buy-btn"
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: 2, px: 2.25, whiteSpace: "nowrap" }}
                >
                  Pick Seat &amp; Contact Holder
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  color="success"
                  startIcon={<CampaignOutlinedIcon />}
                  onClick={() => setActiveTab(1)}
                  data-testid="hero-stop-alerts-btn"
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: 2, whiteSpace: "nowrap" }}
                >
                  Have / Need Board
                </Button>
                <Button
                  type="button"
                  variant="outlined"
                  startIcon={<EditRoadIcon />}
                  onClick={() => {
                    setDrawingMode(true);
                    setActiveTab(2);
                  }}
                  data-testid="hero-draw-route-btn"
                  sx={{ textTransform: "none", fontWeight: 800, borderRadius: 2, whiteSpace: "nowrap" }}
                >
                  Draw Bus Route
                </Button>
              </Stack>
            </Grid>

            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  position: "relative",
                  borderRadius: 3,
                  overflow: "hidden",
                  height: { xs: 225, sm: 265 },
                  bgcolor: "#1e1b4b",
                  backgroundImage: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Box
                  component="img"
                  src={rwandaExpressBusImg}
                  alt="Express passenger bus traveling on a scenic Rwanda highway corridor"
                  referrerPolicy="no-referrer"
                  sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(15,23,42,0.08) 25%, rgba(15,23,42,0.86) 100%)",
                    pointerEvents: "none",
                  }}
                />
                <Box sx={{ position: "absolute", bottom: 14, left: 16, right: 16, color: "#ffffff" }}>
                  <Typography variant="caption" sx={{ color: "#34d399", fontWeight: 800, letterSpacing: "0.06em" }}>
                    DIRECT HOLDER TO TRAVELER · 0% SITE FEE
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25 }}>
                    Visual stop tracks, 2×2 coach seat decks, and direct WhatsApp / phone handoffs.
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          {/* 4-Column Bus Telemetry Strip */}
          <Grid container spacing={1.5} sx={{ mt: 2.5 }}>
            {[
              { label: "Visual Bus Corridors", value: trips.length, sub: "Street, Satellite & map-drawn" },
              { label: "Open Seats Tracked", value: totalOpenSeats, sub: "Updated from live stop alerts" },
              { label: "Have / Need Posts", value: alerts.length, sub: "Holders & seekers at every stop" },
              { label: "Website Payment Fee", value: "0 RWF", sub: "Direct holder <-> traveler agreement" },
            ].map((kpi) => (
              <Grid item xs={6} md={3} key={kpi.label}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    bgcolor: "background.paper",
                  }}
                >
                  <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: "block" }}>
                    {kpi.label}
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight={900}
                    color="primary.main"
                    sx={{ fontVariantNumeric: "tabular-nums", my: 0.25 }}
                  >
                    {kpi.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {kpi.sub}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Main Operations Tabs */}
      <Container maxWidth="lg" sx={{ mt: 3 }}>
        <UnifiedAccountBanner
          description="Sign in once so your saved bus boarding handoff cards, stop alerts, and custom-drawn corridors sync cleanly."
        />

        <Paper variant="outlined" sx={{ borderRadius: 2.5, mb: 2.5, overflow: "hidden" }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => {
              setActiveTab(val);
              if (val === 2) setDrawingMode(true);
            }}
            variant="scrollable"
            scrollButtons="auto"
            data-testid="bus-tickets-tabs"
            sx={{ px: 1 }}
          >
            <Tab
              icon={<MapOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Visual Route Map & Buses (${filteredTrips.length})`}
              sx={{ textTransform: "none", fontWeight: 800, minHeight: 52 }}
            />
            <Tab
              icon={<CampaignOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={`Have / Need Ticket Board (${alerts.length})`}
              sx={{ textTransform: "none", fontWeight: 800, minHeight: 52 }}
            />
            <Tab
              icon={<EditRoadIcon fontSize="small" />}
              iconPosition="start"
              label="Draw Bus Route on Map"
              sx={{ textTransform: "none", fontWeight: 800, minHeight: 52 }}
            />
            <Tab
              icon={<QrCodeScannerIcon fontSize="small" />}
              iconPosition="start"
              label={`Handoff Cards & Door Check (${savedPasses.length})`}
              sx={{ textTransform: "none", fontWeight: 800, minHeight: 52 }}
            />
          </Tabs>
        </Paper>

        {/* TAB 0: VISUAL ROUTE MAP, CORRIDOR SCHEMATIC & FLEET */}
        {activeTab === 0 && (
          <Stack spacing={3}>
            {/* Search & Filter Controls */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    size="small"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search route, stop, operator, holder, or plate..."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={4} md={2.5}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="District / Stop"
                    value={stopFilter}
                    onChange={(e) => setStopFilter(e.target.value)}
                  >
                    {stopCityOptions.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c === "All" ? "All Bus Stops" : c}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={6} sm={4} md={2.5}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Seat Availability"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                  >
                    <MenuItem value="All">All Coaches</MenuItem>
                    <MenuItem value="open">Open Seats Available</MenuItem>
                    <MenuItem value="low">Few Seats Left (&lt;=5)</MenuItem>
                    <MenuItem value="full">Full (0 Left)</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4} md={3}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Sort Corridors"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <MenuItem value="soonest">Fastest Next Stop ETA</MenuItem>
                    <MenuItem value="seats-desc">Most Seats Available</MenuItem>
                    <MenuItem value="price-asc">Lowest Reference Fare</MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </Paper>

            {/* 7/5 Interactive Route Map + Visual Corridor Schematic & Direct Holder Connect */}
            <Grid container spacing={2.5} alignItems="stretch">
              <Grid item xs={12} lg={7}>
                <BusRoutesMap
                  trips={filteredTrips}
                  selectedTripId={selectedTrip?.id}
                  focusTrip={focusTrip}
                  onSelectTrip={handleSelectTrip}
                  onOpenSeatCheckout={handleOpenSeatCheckout}
                  onOpenStopAlert={(trip, stopName) =>
                    handleOpenStopAlertPanel(trip, stopName, "ticket_for_transfer")
                  }
                  drawingMode={drawingMode}
                  onToggleDrawingMode={() => setDrawingMode((v) => !v)}
                  drawnWaypoints={drawnWaypoints}
                  onAddDrawnWaypoint={handleAddDrawnWaypoint}
                  onUndoDrawnWaypoint={() => setDrawnWaypoints((p) => p.slice(0, -1))}
                  onClearDrawnWaypoints={() => setDrawnWaypoints([])}
                  height={590}
                />
                {drawingMode && (
                  <Alert
                    severity="warning"
                    sx={{ mt: 1.5, borderRadius: 2 }}
                    action={
                      <Button
                        type="button"
                        size="small"
                        variant="contained"
                        color="warning"
                        onClick={() => setActiveTab(2)}
                        sx={{ textTransform: "none", fontWeight: 800, color: "#111827" }}
                      >
                        Name Stops &amp; Publish ({drawnWaypoints.length})
                      </Button>
                    }
                  >
                    Click points on the map above to plot stops. Switch to <strong>Draw Bus Route on Map</strong> to enter holder phone &amp; publish live.
                  </Alert>
                )}
              </Grid>

              <Grid item xs={12} lg={5}>
                {selectedTrip ? (
                  <Card
                    variant="outlined"
                    data-testid="selected-bus-dossier"
                    sx={{ borderRadius: 2.5, height: "100%", display: "flex", flexDirection: "column" }}
                  >
                    <CardContent sx={{ p: 2.5, flex: 1, display: "flex", flexDirection: "column" }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                        <Box>
                          <Typography
                            sx={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: 11.5,
                              fontWeight: 800,
                              color: "primary.main",
                            }}
                          >
                            {selectedTrip.routeCode} · {selectedTrip.plateNumber}
                          </Typography>
                          <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1.25 }}>
                            {selectedTrip.operatorName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {selectedTrip.originStop} -&gt; {selectedTrip.destinationStop}
                          </Typography>
                        </Box>
                        <Typography
                          variant="subtitle2"
                          fontWeight={900}
                          color={selectedStatus.color}
                          data-testid="dossier-seats-remaining"
                          sx={{ fontVariantNumeric: "tabular-nums", textAlign: "right", flexShrink: 0 }}
                        >
                          {selectedStatus.label}
                        </Typography>
                      </Stack>

                      <Box sx={{ mt: 1.5 }}>
                        <BusCorridorVisual
                          trip={selectedTrip}
                          onSelectStopForCheckout={handleOpenSeatCheckout}
                        />
                      </Box>

                      {/* Coach Specs Mini Grid */}
                      <Grid container spacing={1} sx={{ mt: 1.25 }}>
                        {[
                          { label: "Coach", value: selectedTrip.coachModel },
                          { label: "Schedule", value: selectedTrip.departureTimeLabel },
                          { label: "Safety", value: selectedTrip.safetyBadge },
                          { label: "Features", value: (selectedTrip.amenities || []).slice(0, 3).join(" · ") },
                        ].map((row) => (
                          <Grid item xs={6} key={row.label}>
                            <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: "action.hover", height: "100%" }}>
                              <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: 10.5 }}>
                                {row.label}
                              </Typography>
                              <Typography variant="caption" fontWeight={800} sx={{ fontVariantNumeric: "tabular-nums" }}>
                                {row.value}
                              </Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>

                      <Divider sx={{ my: 1.5 }} />

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="stretch">
                        {selectedTrip.seatsRemaining > 0 ? (
                          <Button
                            type="button"
                            variant="contained"
                            startIcon={<ConfirmationNumberOutlinedIcon />}
                            onClick={() => handleOpenSeatCheckout(selectedTrip)}
                            data-testid="dossier-pick-seat-btn"
                            sx={{ flex: 1, textTransform: "none", fontWeight: 800, bgcolor: "#441da0", whiteSpace: "nowrap" }}
                          >
                            Pick Seat &amp; Connect Holder
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="contained"
                            color="info"
                            startIcon={<CampaignOutlinedIcon />}
                            onClick={() =>
                              handleOpenStopAlertPanel(selectedTrip, selectedTrip.nextStopName, "want_ticket")
                            }
                            data-testid="dossier-soldout-watch-btn"
                            sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
                          >
                            Bus Full · Request Ticket at Stop
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outlined"
                          color="warning"
                          startIcon={<CampaignOutlinedIcon />}
                          onClick={() =>
                            handleOpenStopAlertPanel(selectedTrip, selectedTrip.nextStopName, "ticket_for_transfer")
                          }
                          sx={{ flexShrink: 0, px: 1.75, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
                        >
                          Post Offer / Alert
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                ) : (
                  <Alert severity="info">No buses matched your current search filters.</Alert>
                )}
              </Grid>
            </Grid>

            {/* All Visual Bus Corridors Grid */}
            <Box>
              <Typography variant="h6" fontWeight={900} sx={{ mb: 1.5 }}>
                Visual Bus Corridors &amp; Direct Ticket Holders ({filteredTrips.length})
              </Typography>
              <Grid container spacing={2}>
                {filteredTrips.map((trip) => {
                  const st = getStatusText(trip);
                  const isSel = trip.id === selectedTrip?.id;
                  const cap = Math.max(1, Number(trip.capacityTotal || 40));
                  const rem = Math.max(0, Number(trip.seatsRemaining || 0));
                  const fillPct = Math.round(((cap - rem) / cap) * 100);
                  const holderLabel = trip.holderName || trip.driverName || "Stage Holder";

                  return (
                    <Grid item xs={12} md={6} lg={4} key={trip.id}>
                      <Card
                        variant="outlined"
                        data-testid={`bus-card-${trip.id}`}
                        sx={{
                          borderRadius: 2.5,
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          borderColor: isSel ? "primary.main" : "divider",
                          borderWidth: isSel ? 2 : 1,
                        }}
                      >
                        <CardContent sx={{ p: 2.25, flex: 1, display: "flex", flexDirection: "column" }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                            <Typography
                              sx={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: 11.5,
                                fontWeight: 800,
                                color: "primary.main",
                              }}
                            >
                              {trip.routeCode} · {trip.plateNumber}
                            </Typography>
                            <Typography
                              variant="caption"
                              fontWeight={900}
                              color={st.color}
                              sx={{ fontVariantNumeric: "tabular-nums" }}
                            >
                              {st.label}
                            </Typography>
                          </Stack>

                          <Typography variant="subtitle1" fontWeight={800} sx={{ mt: 0.5 }}>
                            {trip.operatorName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                            {trip.originStop} -&gt; {trip.destinationStop} ({trip.distanceKm} km)
                          </Typography>

                          {/* Visual Seat Fill Bar on Card */}
                          <Box sx={{ mb: 1.25 }}>
                            <Box
                              sx={{
                                height: 6,
                                borderRadius: 999,
                                bgcolor: "action.hover",
                                overflow: "hidden",
                              }}
                            >
                              <Box
                                sx={{
                                  width: `${fillPct}%`,
                                  height: "100%",
                                  bgcolor: st.fillHex,
                                }}
                              />
                            </Box>
                            <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.4 }}>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                                Progress: {trip.routeProgressPct}% · {trip.speedKmh} km/h
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                                Next: {trip.nextStopName} ({trip.etaMinutes}m)
                              </Typography>
                            </Stack>
                          </Box>

                          {/* Holder Info Strip */}
                          <Box
                            sx={{
                              p: 1,
                              mb: 1.5,
                              borderRadius: 1.5,
                              bgcolor: "action.hover",
                              flex: 1,
                            }}
                          >
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: 10.5 }}>
                              Direct Ticket Holder ({trip.holderRole || "Stage Contact"})
                            </Typography>
                            <Typography variant="caption" fontWeight={800} sx={{ display: "block" }}>
                              {holderLabel} · {formatReadablePhone(trip.whatsappDispatchPhone)}
                            </Typography>
                            <Typography variant="caption" color="primary.main" fontWeight={800}>
                              Ref Fare: {formatBusRwf(trip.fareRwf)} · 0 Site Fee
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={0.75}>
                            <Button
                              type="button"
                              size="small"
                              variant="outlined"
                              onClick={() => handleSelectTrip(trip)}
                              sx={{ minWidth: 0, px: 1.15, textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                            >
                              Map Track
                            </Button>
                            <Button
                              component="a"
                              href={buildBusWhatsAppCheckoutUrl({ trip })}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              variant="contained"
                              startIcon={<WhatsAppIcon sx={{ fontSize: 15 }} />}
                              sx={{
                                flex: 1,
                                textTransform: "none",
                                fontWeight: 800,
                                bgcolor: "#25D366",
                                color: "#052e16",
                                whiteSpace: "nowrap",
                                boxShadow: "none",
                                "&:hover": { bgcolor: "#1ebe5d" },
                              }}
                            >
                              WhatsApp
                            </Button>
                            <Button
                              type="button"
                              size="small"
                              variant="contained"
                              disabled={trip.seatsRemaining <= 0}
                              onClick={() => handleOpenSeatCheckout(trip)}
                              sx={{
                                minWidth: 0,
                                px: 1.25,
                                textTransform: "none",
                                fontWeight: 800,
                                bgcolor: "#441da0",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {trip.seatsRemaining > 0 ? "Seats" : "Full"}
                            </Button>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          </Stack>
        )}

        {/* TAB 1: PEER EXCHANGE BOARD (WHO HAS TICKETS <-> WHO WANTS TICKETS) */}
        {activeTab === 1 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
                <Typography variant="h6" fontWeight={900}>
                  Post Ticket Offer or Request (Direct Contact)
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                  Got spare bus ticket(s), conductor seats, or waiting at a stop needing a seat? Post with your WhatsApp/phone so travelers &amp; holders talk directly — zero website payments.
                </Typography>

                {/* Quick 1-Tap Presets */}
                <Stack direction="row" spacing={0.75} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
                  <Button
                    type="button"
                    size="small"
                    variant="contained"
                    color="success"
                    disabled={isSendingAlert}
                    onClick={() => handleQuickPresetAlert("have_ticket")}
                    data-testid="quick-alert-open-btn"
                    sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
                  >
                    I Have Ticket(s)
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="contained"
                    color="info"
                    disabled={isSendingAlert}
                    onClick={() => handleQuickPresetAlert("want_ticket")}
                    data-testid="quick-alert-want-btn"
                    sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
                  >
                    I Need a Ticket
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="contained"
                    color="error"
                    disabled={isSendingAlert}
                    onClick={() => handleQuickPresetAlert("sold_out")}
                    data-testid="quick-alert-soldout-btn"
                    sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
                  >
                    Bus Full (0)
                  </Button>
                </Stack>

                <Box component="form" onSubmit={handleBroadcastBusStopAlert}>
                  <Stack spacing={1.5}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Bus Route / Corridor"
                      value={alertTripId}
                      onChange={(e) => setAlertTripId(e.target.value)}
                    >
                      {trips.map((t) => (
                        <MenuItem key={t.id} value={t.id}>
                          {t.routeCode} · {t.operatorName} ({t.plateNumber}) — {t.seatsRemaining} left
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Bus Stop / Stage Location"
                      value={alertStopName}
                      onChange={(e) => setAlertStopName(e.target.value)}
                    >
                      {(alertTargetTrip?.waypoints || []).map((w) => (
                        <MenuItem key={w.id || w.name} value={w.name}>
                          {w.name} ({w.city})
                        </MenuItem>
                      ))}
                    </TextField>

                    <Grid container spacing={1.25}>
                      <Grid item xs={7}>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          label="Post Type"
                          value={alertType}
                          onChange={(e) => {
                            const val = e.target.value;
                            setAlertType(val);
                            if (val === "sold_out") setAlertSeatsLeft("0");
                            if (val === "want_ticket") setAlertReporterRole("commuter");
                            if (val === "ticket_for_transfer") setAlertReporterRole("ticket_holder");
                          }}
                        >
                          <MenuItem value="ticket_for_transfer">I Have Spare Ticket(s) to Pass</MenuItem>
                          <MenuItem value="seats_available">Coach Has Open Seats</MenuItem>
                          <MenuItem value="few_seats">Few Seats Left (Urgent)</MenuItem>
                          <MenuItem value="want_ticket">I Need Ticket(s) at Stop</MenuItem>
                          <MenuItem value="sold_out">Bus Full / Sold Out (0 Seats)</MenuItem>
                          <MenuItem value="arriving_now">Coach Arriving at Stop</MenuItem>
                        </TextField>
                      </Grid>
                      <Grid item xs={5}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label={alertType === "want_ticket" ? "Seats Needed" : "Seats Open"}
                          value={alertType === "sold_out" ? "0" : alertSeatsLeft}
                          disabled={alertType === "sold_out"}
                          onChange={(e) => setAlertSeatsLeft(e.target.value)}
                          inputProps={{ min: 0, max: 64 }}
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={1.25}>
                      <Grid item xs={6}>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          label="Your Role"
                          value={alertReporterRole}
                          onChange={(e) => setAlertReporterRole(e.target.value)}
                        >
                          <MenuItem value="ticket_holder">Passenger Holding Ticket</MenuItem>
                          <MenuItem value="stop_agent">Bus-Stop Stage Agent</MenuItem>
                          <MenuItem value="conductor">Bus Conductor / Driver</MenuItem>
                          <MenuItem value="commuter">Traveler Seeking Ticket</MenuItem>
                        </TextField>
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          label="Preferred Direct Contact"
                          value={alertChannel}
                          onChange={(e) => setAlertChannel(e.target.value)}
                        >
                          <MenuItem value="whatsapp">WhatsApp Direct</MenuItem>
                          <MenuItem value="call">Direct Phone Call</MenuItem>
                          <MenuItem value="sms">Direct SMS</MenuItem>
                        </TextField>
                      </Grid>
                    </Grid>

                    <Grid container spacing={1.25}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Your Name"
                          value={alertReporterName}
                          onChange={(e) => setAlertReporterName(e.target.value)}
                          placeholder="e.g. Diane Uwera"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="WhatsApp / Call Number"
                          value={alertContactPhone}
                          onChange={(e) => setAlertContactPhone(e.target.value)}
                          placeholder="0788..."
                        />
                      </Grid>
                    </Grid>

                    <TextField
                      fullWidth
                      multiline
                      minRows={2}
                      size="small"
                      label="Details (Departure time, Bay #, Seat #)"
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      placeholder="e.g. Holding Seat 8C for 09:30 bus at Nyabugogo Bay 4..."
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      color="warning"
                      disabled={isSendingAlert}
                      startIcon={<CampaignOutlinedIcon />}
                      data-testid="submit-bus-stop-alert-btn"
                      sx={{ textTransform: "none", fontWeight: 800, color: "#111827" }}
                    >
                      {isSendingAlert ? "Posting..." : "Post Direct Ticket Offer / Request"}
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={7}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ sm: "center" }}
                spacing={1}
                sx={{ mb: 1.5 }}
              >
                <Typography variant="h6" fontWeight={900}>
                  Live Ticket Exchange &amp; Stop Alerts ({filteredAlerts.length})
                </Typography>
                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                  {[
                    { id: "all", label: "All" },
                    { id: "have", label: "Has Tickets" },
                    { id: "need", label: "Needs Ticket" },
                    { id: "status", label: "Full / Arriving" },
                  ].map((f) => (
                    <Button
                      key={f.id}
                      type="button"
                      size="small"
                      variant={alertFeedFilter === f.id ? "contained" : "outlined"}
                      onClick={() => setAlertFeedFilter(f.id)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        fontSize: 11.5,
                        px: 1.25,
                        bgcolor: alertFeedFilter === f.id ? "#441da0" : undefined,
                      }}
                    >
                      {f.label}
                    </Button>
                  ))}
                </Stack>
              </Stack>

              <Stack spacing={1.5} data-testid="bus-stop-alerts-feed">
                {filteredAlerts.map((al) => {
                  const badge = getAlertBadgeStyle(al.alertType);
                  const matchingTrip = trips.find((t) => t.id === al.tripId);
                  const directPhone = al.contactPhone || matchingTrip?.whatsappDispatchPhone;
                  const waDirectUrl = buildStopAlertDirectWhatsAppUrl({ alert: al, trip: matchingTrip });
                  const callDirectUrl = buildDirectCallUrl(directPhone);
                  const smsDirectUrl = buildDirectSmsUrl({
                    phone: directPhone,
                    message: `Hi ${al.reporterName}, replying to your Imyanya post at ${al.stopName} (${al.routeCode}).`,
                  });

                  return (
                    <Paper key={al.id} variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography
                            sx={{
                              px: 1,
                              py: 0.3,
                              borderRadius: 1,
                              fontSize: 10.5,
                              fontWeight: 900,
                              bgcolor: badge.bg,
                              color: badge.color,
                              fontFamily: "'JetBrains Mono', monospace",
                            }}
                          >
                            {badge.label}
                          </Typography>
                          <Typography variant="subtitle2" fontWeight={800}>
                            {al.stopName}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "'JetBrains Mono', monospace" }}>
                          {al.routeCode} · {al.alertType === "want_ticket" ? `Needs ${al.reportedSeatsLeft}` : `${al.reportedSeatsLeft} seats`}
                        </Typography>
                      </Stack>

                      <Typography variant="body2" sx={{ mt: 1, lineHeight: 1.5 }}>
                        {al.message}
                      </Typography>

                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        justifyContent="space-between"
                        alignItems={{ sm: "center" }}
                        spacing={1}
                        sx={{ mt: 1.25, pt: 1.15, borderTop: "1px dashed", borderColor: "divider" }}
                      >
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Posted by <strong>{al.reporterName}</strong> ({al.reporterRole.replace("_", " ")})
                          </Typography>
                          <Typography
                            variant="caption"
                            color="primary.main"
                            sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}
                          >
                            {formatReadablePhone(directPhone)} · Talk directly
                          </Typography>
                        </Box>

                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                          <Button
                            component="a"
                            href={waDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            variant="contained"
                            startIcon={<WhatsAppIcon sx={{ fontSize: 14 }} />}
                            sx={{
                              textTransform: "none",
                              fontWeight: 800,
                              bgcolor: "#25D366",
                              color: "#052e16",
                              whiteSpace: "nowrap",
                            }}
                          >
                            WhatsApp
                          </Button>
                          <Button
                            component="a"
                            href={callDirectUrl}
                            size="small"
                            variant="outlined"
                            color="success"
                            startIcon={<CallOutlinedIcon sx={{ fontSize: 14 }} />}
                            sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                          >
                            Call
                          </Button>
                          <Button
                            component="a"
                            href={smsDirectUrl}
                            size="small"
                            variant="outlined"
                            startIcon={<SmsOutlinedIcon sx={{ fontSize: 14 }} />}
                            sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                          >
                            SMS
                          </Button>
                          {matchingTrip && matchingTrip.seatsRemaining > 0 && al.alertType !== "want_ticket" && (
                            <Button
                              type="button"
                              size="small"
                              variant="outlined"
                              color="primary"
                              onClick={() => handleOpenSeatCheckout(matchingTrip, al.stopName)}
                              sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                            >
                              Pick Seat
                            </Button>
                          )}
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </Grid>
          </Grid>
        )}

        {/* TAB 2: INTERACTIVE DRAW ROUTE ON MAP */}
        {activeTab === 2 && (
          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={7}>
              <BusRoutesMap
                trips={filteredTrips}
                selectedTripId={selectedTrip?.id}
                focusTrip={focusTrip}
                onSelectTrip={handleSelectTrip}
                drawingMode={true}
                drawnWaypoints={drawnWaypoints}
                onAddDrawnWaypoint={handleAddDrawnWaypoint}
                onUndoDrawnWaypoint={() => setDrawnWaypoints((p) => p.slice(0, -1))}
                onClearDrawnWaypoints={() => setDrawnWaypoints([])}
                height={560}
              />
            </Grid>

            <Grid item xs={12} lg={5}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="h6" fontWeight={900}>
                    Draw &amp; Publish Bus Corridor
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    variant="outlined"
                    onClick={handleLoadSampleDrawnCorridor}
                    data-testid="load-sample-drawn-route-btn"
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Load 3-Stop Demo
                  </Button>
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
                  Click on the Street or Satellite map to plot stops, name each stop, and add the ticket holder&apos;s WhatsApp/phone so travelers can coordinate seats directly.
                </Typography>

                {drawErrors.waypoints && (
                  <Alert severity="error" sx={{ mb: 1.5, borderRadius: 1.5 }}>
                    {drawErrors.waypoints}
                  </Alert>
                )}

                <Box component="form" onSubmit={handlePublishDrawnRoute}>
                  <Stack spacing={1.25}>
                    {drawnWaypoints.length > 0 && (
                      <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: "action.hover" }}>
                        <Typography variant="caption" fontWeight={800} sx={{ display: "block", mb: 0.75 }}>
                          Plotted Stops ({drawnWaypoints.length}) · Est. {calculateRouteDistanceKm(drawnWaypoints)} km
                        </Typography>
                        <Stack spacing={0.75} sx={{ maxHeight: 150, overflowY: "auto" }}>
                          {drawnWaypoints.map((wp, idx) => (
                            <TextField
                              key={wp.id}
                              size="small"
                              fullWidth
                              label={`Stop ${idx + 1} Name`}
                              value={wp.name}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDrawnWaypoints((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                                );
                              }}
                            />
                          ))}
                        </Stack>
                      </Box>
                    )}

                    <Grid container spacing={1.25}>
                      <Grid item xs={7}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Bus Operator / SACCO"
                          value={drawOperatorName}
                          onChange={(e) => setDrawOperatorName(e.target.value)}
                          error={Boolean(drawErrors.operatorName)}
                          helperText={drawErrors.operatorName}
                          placeholder="e.g. Kigali City Shuttle"
                        />
                      </Grid>
                      <Grid item xs={5}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Route Code (opt)"
                          value={drawRouteCode}
                          onChange={(e) => setDrawRouteCode(e.target.value)}
                          placeholder="KGL-BGR-701"
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={1.25}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Plate Number"
                          value={drawPlateNumber}
                          onChange={(e) => setDrawPlateNumber(e.target.value)}
                          error={Boolean(drawErrors.plateNumber)}
                          helperText={drawErrors.plateNumber}
                          placeholder="RAE 512 K"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Coach Model"
                          value={drawCoachModel}
                          onChange={(e) => setDrawCoachModel(e.target.value)}
                          error={Boolean(drawErrors.coachModel)}
                          helperText={drawErrors.coachModel}
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={1.25}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Ticket Holder Name"
                          value={drawHolderName}
                          onChange={(e) => setDrawHolderName(e.target.value)}
                          placeholder="Emmanuel N."
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          size="small"
                          label="Direct WhatsApp / Call Line"
                          value={drawWhatsapp}
                          onChange={(e) => setDrawWhatsapp(e.target.value)}
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={1.25}>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Ref Fare (RWF)"
                          value={drawFareRwf}
                          onChange={(e) => setDrawFareRwf(e.target.value)}
                          error={Boolean(drawErrors.fareRwf)}
                          helperText={drawErrors.fareRwf}
                        />
                      </Grid>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Capacity"
                          value={drawCapacity}
                          onChange={(e) => setDrawCapacity(e.target.value)}
                          error={Boolean(drawErrors.capacityTotal)}
                        />
                      </Grid>
                      <Grid item xs={4}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Seats Open"
                          value={drawSeatsOpen}
                          onChange={(e) => setDrawSeatsOpen(e.target.value)}
                        />
                      </Grid>
                    </Grid>

                    <Box>
                      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                        Onboard Amenities
                      </Typography>
                      <Stack direction="row" flexWrap="wrap" gap={0.5}>
                        {BUS_AMENITIES_CATALOG.slice(0, 6).map((item) => (
                          <FormControlLabel
                            key={item}
                            control={
                              <Checkbox
                                size="small"
                                checked={drawAmenities.includes(item)}
                                onChange={(e) =>
                                  setDrawAmenities((prev) =>
                                    e.target.checked
                                      ? [...prev, item]
                                      : prev.filter((x) => x !== item)
                                  )
                                }
                              />
                            }
                            label={<Typography variant="caption">{item}</Typography>}
                            sx={{ mr: 1 }}
                          />
                        ))}
                      </Stack>
                    </Box>

                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={isPublishingRoute}
                      startIcon={<RouteOutlinedIcon />}
                      data-testid="publish-drawn-route-btn"
                      sx={{ textTransform: "none", fontWeight: 800, bgcolor: "#441da0" }}
                    >
                      {isPublishingRoute ? "Publishing Route..." : "Publish Drawn Route Live"}
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* TAB 3: DIGITAL SEAT HANDOFF CARDS & DOOR CHECK */}
        {activeTab === 3 && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Typography variant="h6" fontWeight={900} sx={{ mb: 1.5 }}>
                My Boarding Handoff Cards ({savedPasses.length})
              </Typography>
              {savedPasses.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5, textAlign: "center" }}>
                  <DirectionsBusIcon sx={{ fontSize: 38, color: "text.disabled", mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight={800}>
                    No Boarding Cards Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                    Pick a seat on any route map corridor and coordinate directly with the ticket holder via WhatsApp, Call, or SMS to create a scannable boarding handoff card.
                  </Typography>
                  <Button
                    type="button"
                    variant="contained"
                    onClick={() => setActiveTab(0)}
                    sx={{ textTransform: "none", fontWeight: 800, bgcolor: "#441da0" }}
                  >
                    Browse Visual Route Map
                  </Button>
                </Paper>
              ) : (
                <Stack spacing={2} data-testid="saved-bus-passes-list">
                  {savedPasses.map((pass) => {
                    const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
                      buildBusPassWhatsAppShareMessage({ pass })
                    )}`;
                    return (
                      <Paper key={pass.id} variant="outlined" sx={{ p: 2.25, borderRadius: 2.5 }}>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
                          <Box
                            sx={{
                              p: 1,
                              borderRadius: 2,
                              bgcolor: "#ffffff",
                              border: "1px solid",
                              borderColor: "divider",
                              flexShrink: 0,
                            }}
                          >
                            <QRCodeSVG value={pass.bookingCode} size={108} level="M" includeMargin />
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                              <Typography
                                variant="subtitle1"
                                fontWeight={900}
                                sx={{ fontFamily: "'JetBrains Mono', monospace", color: "primary.main" }}
                              >
                                {pass.bookingCode}
                              </Typography>
                              <Typography
                                variant="caption"
                                fontWeight={900}
                                color={pass.checkedIn ? "success.main" : "info.main"}
                              >
                                {pass.checkedIn ? "BOARDED AT DOOR" : "DIRECT P2P HANDOFF"}
                              </Typography>
                            </Stack>
                            <Typography variant="subtitle2" fontWeight={800}>
                              {pass.operatorName} · {pass.routeCode} ({pass.plateNumber})
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", my: 0.5 }}>
                              {pass.boardingStop} -&gt; {pass.dropoffStop}
                            </Typography>
                            <Typography variant="caption" fontWeight={700} sx={{ display: "block", mb: 1.25 }}>
                              Seat(s): <strong>{(pass.seatLabels || []).join(", ")}</strong> ·{" "}
                              {pass.holderInitials} · Ref Fare {formatBusRwf(pass.totalPaidRwf)} (0 site fee)
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                              <Button
                                component="a"
                                href={pass.whatsappCheckoutUrl || waShareUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                size="small"
                                variant="contained"
                                startIcon={<WhatsAppIcon sx={{ fontSize: 15 }} />}
                                sx={{ textTransform: "none", fontWeight: 700, bgcolor: "#25D366", color: "#052e16" }}
                              >
                                Message Ticket Holder
                              </Button>
                              {pass.holderCallUrl && (
                                <Button
                                  component="a"
                                  href={pass.holderCallUrl}
                                  size="small"
                                  variant="outlined"
                                  color="success"
                                  startIcon={<CallOutlinedIcon sx={{ fontSize: 15 }} />}
                                  sx={{ textTransform: "none", fontWeight: 700 }}
                                >
                                  Call Holder
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="small"
                                variant="outlined"
                                startIcon={<PrintOutlinedIcon sx={{ fontSize: 15 }} />}
                                onClick={() => window.print()}
                                sx={{ textTransform: "none", fontWeight: 700 }}
                              >
                                Print
                              </Button>
                              <Button
                                type="button"
                                size="small"
                                variant="outlined"
                                onClick={() => setGateLookupCode(pass.bookingCode)}
                                sx={{ textTransform: "none", fontWeight: 700 }}
                              >
                                Check at Door
                              </Button>
                            </Stack>
                          </Box>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              )}
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
                <Typography variant="h6" fontWeight={900}>
                  Conductor Door Handoff Verifier
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                  Inspect and verify passenger seat request codes (`IMY-BUS-...`) at the coach door once you have coordinated directly.
                </Typography>

                <Box component="form" onSubmit={handleGateLookup}>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Handoff Code"
                      value={gateLookupCode}
                      onChange={(e) => setGateLookupCode(e.target.value)}
                      placeholder="IMY-BUS-261211-XXXX"
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      sx={{ textTransform: "none", fontWeight: 800, bgcolor: "#441da0", whiteSpace: "nowrap" }}
                    >
                      Verify
                    </Button>
                  </Stack>
                </Box>

                {gateStatusMessage && (
                  <Alert
                    severity={gateLookupResult?.checkedIn ? "success" : "info"}
                    sx={{ mt: 2, borderRadius: 1.5 }}
                  >
                    {gateStatusMessage}
                  </Alert>
                )}

                {gateLookupResult && (
                  <Paper variant="outlined" sx={{ p: 2, mt: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" fontWeight={800}>
                      {gateLookupResult.operatorName} ({gateLookupResult.plateNumber})
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {gateLookupResult.boardingStop} -&gt; {gateLookupResult.dropoffStop}
                    </Typography>
                    <Typography variant="body2" fontWeight={800} sx={{ my: 0.75 }}>
                      Seat(s): {(gateLookupResult.seatLabels || []).join(", ")} ({gateLookupResult.holderInitials})
                    </Typography>
                    <Button
                      type="button"
                      fullWidth
                      variant="contained"
                      color="success"
                      disabled={gateLookupResult.checkedIn}
                      startIcon={<GppGoodOutlinedIcon />}
                      onClick={handleRedeemAtDoor}
                      data-testid="confirm-bus-boarding-btn"
                      sx={{ textTransform: "none", fontWeight: 800 }}
                    >
                      {gateLookupResult.checkedIn ? "Already Boarded" : "Confirm Door Check-In"}
                    </Button>
                  </Paper>
                )}
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>

      {/* Seat Schematic & Direct Peer Connection Modal (Zero Site Payment) */}
      <Dialog
        open={Boolean(checkoutTrip)}
        onClose={() => setCheckoutTrip(null)}
        maxWidth="md"
        fullWidth
        data-testid="bus-seat-checkout-dialog"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1.5 }}>
          <Box>
            <Typography variant="h6" fontWeight={900}>
              {checkoutTrip?.operatorName} · {checkoutTrip?.routeCode}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {checkoutTrip?.plateNumber} · {checkoutTrip?.coachModel} · {checkoutTrip?.seatsRemaining} seats left
            </Typography>
          </Box>
          <IconButton aria-label="Close seat connection dialog" onClick={() => setCheckoutTrip(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {issuedResult ? (
            <Stack spacing={2} alignItems="center" sx={{ py: 1 }} data-testid="issued-bus-pass-panel">
              <CheckCircleOutlineIcon sx={{ fontSize: 46, color: "success.main" }} />
              <Typography variant="h5" fontWeight={900} align="center">
                Seat Request Ready — Connect Directly with Ticket Holder
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 460 }}>
                Ref Code: <strong style={{ fontFamily: "'JetBrains Mono', monospace" }}>{issuedResult.pass.bookingCode}</strong> · Seat(s):{" "}
                <strong>{issuedResult.pass.seatLabels.join(", ")}</strong>. Zero website payment — contact{" "}
                <strong>{issuedResult.pass.holderName}</strong> directly below.
              </Typography>
              <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "#ffffff", border: "1px solid", borderColor: "divider" }}>
                <QRCodeSVG value={issuedResult.pass.bookingCode} size={148} level="M" includeMargin />
              </Box>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: "100%", justifyContent: "center" }}>
                <Button
                  component="a"
                  href={issuedResult.whatsappCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<WhatsAppIcon />}
                  data-testid="open-whatsapp-autobuy-dispatch-btn"
                  sx={{ textTransform: "none", fontWeight: 800, bgcolor: "#25D366", color: "#052e16" }}
                >
                  Open WhatsApp With Ticket Holder
                </Button>
                <Button
                  component="a"
                  href={issuedResult.callUrl}
                  variant="outlined"
                  color="success"
                  startIcon={<CallOutlinedIcon />}
                  sx={{ textTransform: "none", fontWeight: 800 }}
                >
                  Call Ticket Holder
                </Button>
                <Button
                  component="a"
                  href={issuedResult.smsUrl}
                  variant="outlined"
                  startIcon={<SmsOutlinedIcon />}
                  sx={{ textTransform: "none", fontWeight: 800 }}
                >
                  Send SMS
                </Button>
                <Button
                  type="button"
                  variant="text"
                  onClick={() => {
                    setCheckoutTrip(null);
                    setActiveTab(3);
                  }}
                  sx={{ textTransform: "none", fontWeight: 800 }}
                >
                  View Saved Card
                </Button>
              </Stack>
            </Stack>
          ) : (
            checkoutTrip && (
              <Grid container spacing={2.5}>
                <Grid item xs={12} md={6}>
                  <Stack spacing={1.5}>
                    <Grid container spacing={1}>
                      <Grid item xs={6}>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          label="Boarding Stop"
                          value={boardingStop}
                          onChange={(e) => {
                            const nextStart = e.target.value;
                            setBoardingStop(nextStart);
                            const wps = checkoutTrip.waypoints || [];
                            const idx = wps.findIndex((w) => w.name === nextStart);
                            if (idx >= 0 && wps[wps.length - 1]) {
                              setDropoffStop(wps[wps.length - 1].name);
                            }
                          }}
                        >
                          {(checkoutTrip.waypoints || []).slice(0, -1).map((w) => (
                            <MenuItem key={w.id || w.name} value={w.name}>
                              {w.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          label="Drop-Off Stop"
                          value={dropoffStop}
                          onChange={(e) => setDropoffStop(e.target.value)}
                          error={Boolean(checkoutErrors.dropoffStop)}
                          helperText={checkoutErrors.dropoffStop}
                        >
                          {checkoutDropoffOptions.map((w) => (
                            <MenuItem key={w.id || w.name} value={w.name}>
                              {w.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Grid>
                    </Grid>

                    <BusCorridorVisual trip={checkoutTrip} compact />

                    {checkoutErrors.seats && (
                      <Alert severity="error" sx={{ py: 0.5 }}>
                        {checkoutErrors.seats}
                      </Alert>
                    )}

                    <BusSeatSelector
                      capacityTotal={checkoutTrip.capacityTotal}
                      occupiedSeats={checkoutTrip.occupiedSeats}
                      selectedSeats={selectedSeats}
                      onToggleSeat={handleToggleSeat}
                    />
                  </Stack>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box component="form" onSubmit={handleSubmitDirectSeatRequest}>
                    <Stack spacing={1.5}>
                      {/* Reference Corridor Fare Card (Zero Site Fee) */}
                      <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: "action.hover" }}>
                        <Typography variant="caption" fontWeight={800} color="text.secondary">
                          REFERENCE CORRIDOR FARE (NO WEBSITE PAYMENT)
                        </Typography>
                        <Stack direction="row" justifyContent="space-between" spacing={1.5} sx={{ mt: 0.75 }}>
                          <Typography variant="body2">
                            {Math.max(1, selectedSeats.length)}x Seat(s) ({boardingStop} -&gt; {dropoffStop})
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight={800}
                            sx={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", flexShrink: 0 }}
                          >
                            {formatBusRwf(checkoutTotals.fareTotalRwf)}
                          </Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.35 }}>
                          <Typography variant="caption" color="success.main" fontWeight={700}>
                            Imyanya Website Payment / Fee
                          </Typography>
                          <Typography variant="caption" color="success.main" fontWeight={900}>
                            0 RWF (Direct Peer Settlement)
                          </Typography>
                        </Stack>
                      </Paper>

                      {/* Ticket Holder Direct Card */}
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          borderColor: "success.main",
                          bgcolor: (theme) =>
                            theme.palette.mode === "dark" ? "rgba(5,150,105,0.08)" : "rgba(5,150,105,0.04)",
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PersonPinCircleOutlinedIcon color="success" fontSize="small" />
                          <Box>
                            <Typography variant="caption" fontWeight={900} color="success.main" sx={{ display: "block" }}>
                              WHO HOLDS THESE SEATS
                            </Typography>
                            <Typography variant="subtitle2" fontWeight={800}>
                              {checkoutTrip.holderName || checkoutTrip.driverName || "Stage Ticket Holder"} · {checkoutTrip.holderRole || "Stage Contact"}
                            </Typography>
                            <Typography variant="caption" sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>
                              {formatReadablePhone(checkoutTrip.whatsappDispatchPhone)}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>

                      <TextField
                        fullWidth
                        size="small"
                        label="Your Name"
                        value={passengerName}
                        onChange={(e) => setPassengerName(e.target.value)}
                        error={Boolean(checkoutErrors.passengerName)}
                        helperText={checkoutErrors.passengerName}
                      />

                      <TextField
                        fullWidth
                        size="small"
                        label="Your WhatsApp / Phone Number"
                        value={passengerPhone}
                        onChange={(e) => setPassengerPhone(e.target.value)}
                        error={Boolean(checkoutErrors.passengerPhone)}
                        helperText={checkoutErrors.passengerPhone}
                        placeholder="0788..."
                      />

                      {/* Direct Communication Medium Switcher */}
                      <Box>
                        <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                          CHOOSE HOW TO COMMUNICATE DIRECTLY
                        </Typography>
                        <Stack direction="row" spacing={0.75}>
                          {[
                            { id: "whatsapp_direct", label: "WhatsApp", icon: <WhatsAppIcon sx={{ fontSize: 16 }} />, activeBg: "#059669" },
                            { id: "call_direct", label: "Call", icon: <CallOutlinedIcon sx={{ fontSize: 16 }} />, activeBg: "#441da0" },
                            { id: "sms_direct", label: "SMS", icon: <SmsOutlinedIcon sx={{ fontSize: 16 }} />, activeBg: "#0284c7" },
                          ].map((m) => (
                            <Button
                              key={m.id}
                              type="button"
                              size="small"
                              variant={contactMedium === m.id ? "contained" : "outlined"}
                              startIcon={m.icon}
                              onClick={() => setContactMedium(m.id)}
                              data-testid={`channel-${m.id}-btn`}
                              sx={{
                                flex: 1,
                                textTransform: "none",
                                fontWeight: 800,
                                whiteSpace: "nowrap",
                                bgcolor: contactMedium === m.id ? m.activeBg : undefined,
                              }}
                            >
                              {m.label}
                            </Button>
                          ))}
                        </Stack>
                      </Box>

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={isSubmittingBooking}
                        data-testid="confirm-bus-seat-booking-btn"
                        sx={{
                          py: 1.2,
                          textTransform: "none",
                          fontWeight: 900,
                          bgcolor: "#059669",
                          "&:hover": { bgcolor: "#047857" },
                        }}
                      >
                        {isSubmittingBooking
                          ? "Creating Handoff Request..."
                          : `Request ${selectedSeats.length || 0} Seat(s) & Connect Directly`}
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            )
          )}
        </DialogContent>
      </Dialog>

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Box>
  );
};

export default TicketsPage;
