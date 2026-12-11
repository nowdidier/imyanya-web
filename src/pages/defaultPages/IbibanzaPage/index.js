import * as React from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Grid,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import GavelOutlinedIcon from "@mui/icons-material/GavelOutlined";
import HandshakeOutlinedIcon from "@mui/icons-material/HandshakeOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SatelliteAltOutlinedIcon from "@mui/icons-material/SatelliteAltOutlined";
import SearchIcon from "@mui/icons-material/Search";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";

import kigaliSatellitePlotsImg from "../../../assets/images/kigali_satellite_plots_1796982244223.jpg";
import rwandaParcelAerialImg from "../../../assets/images/rwanda_parcel_aerial_view_1796982241171.jpg";

import { APP_NAME, ROUTES } from "../../../configs/constants";
import toastMessages from "../../../utils/toastMessages";
import { TabTitle } from "../../../utils/generalFunction";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import {
  UnifiedAccountBanner,
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../../../components/UnifiedAccountGate";
import IbibanzaMap from "../../../components/IbibanzaMap";
import ListPlotModal from "../../../components/IbibanzaModals/ListPlotModal";
import BuyerPlotInquiryModal from "../../../components/IbibanzaModals/BuyerPlotInquiryModal";
import ComparePlotsDialog from "../../../components/IbibanzaModals/ComparePlotsDialog";
import {
  CURRENCY_FORMAT_RWF,
  CURRENCY_FORMAT_USD,
  IBIBANZA_SLOGAN,
  IBIBANZA_SLOGAN_SUB,
  IBIBANZA_UPDATED_EVENT,
  PLOT_ZONING_OPTIONS,
  RWANDA_DISTRICT_SQM_BENCHMARKS,
  RWANDA_PLOT_DISTRICTS,
  RWANDA_ZONING_CODES,
  calculateMortgageComparison,
  calculatePlotCommissionEconomics,
  evaluatePlotValueScore,
  filterPlots,
  formatCompactRwf,
} from "../../../utils/ibibanzaUtils";
import {
  fetchAllLandPlots,
  getCachedLandPlots,
  getSavedPlotAlerts,
  getSavedPlotIds,
  submitDistrictPlotAlert,
  toggleSavedPlotId,
} from "../../../services/ibibanzaService";

const BUDGET_FILTERS = [
  { value: 0, label: "Any Budget" },
  { value: 20000000, label: "Up to 20M RWF" },
  { value: 45000000, label: "Up to 45M RWF" },
  { value: 80000000, label: "Up to 80M RWF" },
  { value: 150000000, label: "Up to 150M RWF" },
];

const SIZE_FILTERS = [
  { value: 0, label: "Any Size" },
  { value: 300, label: "300+ m²" },
  { value: 500, label: "500+ m²" },
  { value: 1000, label: "1,000+ m²" },
];

const IbibanzaPage = () => {
  TabTitle(`Imyanya y'ibibanza — Rwanda Plots, Land & Commercial Spots Map | ${APP_NAME}`);
  const [searchParams, setSearchParams] = useSearchParams();
  const { prefill, requireAccount, gateDialogProps } = useUnifiedAccountGate();

  const [plots, setPlots] = React.useState(() => getCachedLandPlots());
  const [query, setQuery] = React.useState("");
  const [district, setDistrict] = React.useState("All");
  const [zoningType, setZoningType] = React.useState("All");
  const [maxPriceRwf, setMaxPriceRwf] = React.useState(0);
  const [minSizeSqm, setMinSizeSqm] = React.useState(0);
  const [sortBy, setSortBy] = React.useState("featured");
  const [savedOnly, setSavedOnly] = React.useState(false);

  const [savedIds, setSavedIds] = React.useState(() => getSavedPlotIds());
  const [compareIds, setCompareIds] = React.useState([]);
  const [compareOpen, setCompareOpen] = React.useState(false);

  const [selectedPlotId, setSelectedPlotId] = React.useState("");
  const [focusPlot, setFocusPlot] = React.useState(null);
  const [listModalOpen, setListModalOpen] = React.useState(false);
  const [inquiryPlot, setInquiryPlot] = React.useState(null);
  const [aerialView, setAerialView] = React.useState("corridor");
  const [aerialImgFailed, setAerialImgFailed] = React.useState(false);

  // Dual Calculator state: 0 = Seller Commission Proceeds, 1 = Rwanda Bank Mortgage Simulator
  const [calcTab, setCalcTab] = React.useState(0);
  const [calcPrice, setCalcPrice] = React.useState(45000000);
  const [calcSize, setCalcSize] = React.useState(520);
  const [calcPct, setCalcPct] = React.useState(4);
  const [calcUpfront, setCalcUpfront] = React.useState(0);
  const [mortDownPct, setMortDownPct] = React.useState(20);
  const [mortApr, setMortApr] = React.useState(16.5);
  const [mortYears, setMortYears] = React.useState(10);

  // District Plot Alert state
  const [savedAlerts, setSavedAlerts] = React.useState(() => getSavedPlotAlerts());
  const [alertDraft, setAlertDraft] = React.useState({
    district: "Gasabo",
    zoningType: "Residential Plot",
    maxBudgetRwf: 35000000,
    minSizeSqm: 400,
    buyerName: "",
    buyerPhone: "",
    buyerEmail: "",
  });
  const [alertErrors, setAlertErrors] = React.useState({});
  const [alertSubmitting, setAlertSubmitting] = React.useState(false);
  const [lastAlertRef, setLastAlertRef] = React.useState("");

  const mapSectionRef = React.useRef(null);

  React.useEffect(() => {
    let active = true;
    fetchAllLandPlots()
      .then((list) => {
        if (active && Array.isArray(list)) {
          setPlots(list);
        }
      })
      .catch(() => {});

    const sync = () => {
      setPlots(getCachedLandPlots());
      setSavedIds(getSavedPlotIds());
      setSavedAlerts(getSavedPlotAlerts());
    };
    window.addEventListener(IBIBANZA_UPDATED_EVENT, sync);
    return () => {
      active = false;
      window.removeEventListener(IBIBANZA_UPDATED_EVENT, sync);
    };
  }, []);

  React.useEffect(() => {
    if (prefill?.isSignedIn) {
      setAlertDraft((prev) => ({
        ...prev,
        buyerName: prev.buyerName || prefill.fullName || "",
        buyerPhone: prev.buyerPhone || prefill.phone || "",
        buyerEmail: prev.buyerEmail || prefill.email || "",
      }));
    }
  }, [prefill]);

  const handledQueryRef = React.useRef({ action: "", focus: "" });
  React.useEffect(() => {
    const actionParam = searchParams.get("action");
    const focusParam = searchParams.get("focus");

    if (actionParam === "list" && handledQueryRef.current.action !== "list") {
      handledQueryRef.current.action = "list";
      const next = new URLSearchParams(searchParams);
      next.delete("action");
      setSearchParams(next, { replace: true });
      requireAccount("pin & list your plot on Ibibanza", () => setListModalOpen(true));
    }

    if (focusParam && handledQueryRef.current.focus !== focusParam && plots.length > 0) {
      const target = plots.find((p) => p.id === focusParam);
      if (target) {
        handledQueryRef.current.focus = focusParam;
        setSelectedPlotId(target.id);
        setFocusPlot({ ...target, ts: Date.now() });
        setTimeout(() => {
          mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      }
    }
  }, [searchParams, setSearchParams, plots, requireAccount]);

  const districtOptions = React.useMemo(() => {
    const set = new Set(plots.map((p) => p.district).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [plots]);

  const filteredPlots = React.useMemo(() => {
    const list = filterPlots(plots, {
      query,
      district,
      zoningType,
      maxPriceRwf,
      minSizeSqm,
      sortBy,
    });
    if (savedOnly) {
      return list.filter((p) => savedIds.includes(p.id));
    }
    return list;
  }, [plots, query, district, zoningType, maxPriceRwf, minSizeSqm, sortBy, savedOnly, savedIds]);

  const comparePlots = React.useMemo(
    () => plots.filter((p) => compareIds.includes(p.id)),
    [plots, compareIds]
  );

  const totalInventoryValue = React.useMemo(
    () => filteredPlots.reduce((sum, p) => sum + Number(p.priceRwf || 0), 0),
    [filteredPlots]
  );

  const uniqueDistrictsCount = React.useMemo(
    () => new Set(plots.map((p) => p.district).filter(Boolean)).size,
    [plots]
  );

  const calcEconomics = React.useMemo(
    () =>
      calculatePlotCommissionEconomics({
        askingPriceRwf: calcPrice,
        commissionPct: calcPct,
        upfrontFeeRwf: calcUpfront,
        plotSizeSqm: calcSize,
      }),
    [calcPrice, calcPct, calcUpfront, calcSize]
  );

  const mortgageResult = React.useMemo(
    () =>
      calculateMortgageComparison({
        priceRwf: calcPrice,
        downPaymentPct: mortDownPct,
        annualRatePct: mortApr,
        years: mortYears,
      }),
    [calcPrice, mortDownPct, mortApr, mortYears]
  );

  const activeDistrictBenchmark =
    district !== "All" && RWANDA_DISTRICT_SQM_BENCHMARKS[district]
      ? { name: district, ...RWANDA_DISTRICT_SQM_BENCHMARKS[district] }
      : { name: "Gasabo", ...RWANDA_DISTRICT_SQM_BENCHMARKS.Gasabo };

  const handleSpotOnMap = (plot) => {
    setSelectedPlotId(plot.id);
    setFocusPlot({ ...plot, ts: Date.now() });
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleToggleSavePlot = (plotId) => {
    const next = toggleSavedPlotId(plotId);
    setSavedIds(next);
  };

  const handleToggleCompare = (plotId) => {
    setCompareIds((prev) => {
      if (prev.includes(plotId)) {
        return prev.filter((id) => id !== plotId);
      }
      if (prev.length >= 3) {
        toastMessages.warn("Compare up to 3 plots side-by-side at once.");
        return prev;
      }
      return [...prev, plotId];
    });
  };

  const handleResetFilters = () => {
    setQuery("");
    setDistrict("All");
    setZoningType("All");
    setMaxPriceRwf(0);
    setMinSizeSqm(0);
    setSortBy("featured");
    setSavedOnly(false);
  };

  const executeAlertSubmit = async () => {
    setAlertSubmitting(true);
    setAlertErrors({});
    try {
      const saved = await submitDistrictPlotAlert(alertDraft);
      setLastAlertRef(saved.refCode);
      setSavedAlerts(getSavedPlotAlerts());
      toastMessages.success(`District plot alert active (${saved.refCode}).`);
    } catch (err) {
      if (err?.fieldErrors) setAlertErrors(err.fieldErrors);
      toastMessages.error(err?.message || "Please complete required alert fields.");
    } finally {
      setAlertSubmitting(false);
    }
  };

  const handleAlertSubmit = async (e) => {
    e.preventDefault();
    requireAccount("activate a district plot alert", executeAlertSubmit);
  };

  const hasActiveFilter =
    Boolean(query.trim()) ||
    district !== "All" ||
    zoningType !== "All" ||
    maxPriceRwf > 0 ||
    minSizeSqm > 0 ||
    savedOnly;

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 3, md: 5 }, pb: compareIds.length > 0 ? 11 : 5 }}>
      <Container maxWidth="lg">
        <SeoBreadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Imyanya y'ibibanza (Plots & Commercial Spots)" },
          ]}
        />

        <UnifiedAccountBanner
          featureName="Imyanya y'ibibanza (Plots, Viewings & Offers)"
          sx={{ mb: 2.5 }}
        />

        {/* Editorial Hero with Slogan */}
        <Box
          sx={{
            pb: 3,
            mb: 3,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Grid container spacing={3} alignItems="stretch">
            <Grid item xs={12} md={7} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <Typography
                variant="overline"
                data-testid="ibibanza-slogan-eyebrow"
                sx={{
                  color: "primary.main",
                  fontWeight: 900,
                  letterSpacing: 1.2,
                  display: "block",
                  mb: 0.75,
                }}
              >
                {IBIBANZA_SLOGAN} · Rwanda Satellite Plots &amp; Commission Marketplace
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                fontWeight={900}
                sx={{
                  letterSpacing: "-0.02em",
                  lineHeight: 1.12,
                  mb: 1.25,
                  textWrap: "balance",
                }}
              >
                {IBIBANZA_SLOGAN} — Spot Verified Plots &amp; Commercial Spots on Satellite Map
              </Typography>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                color="primary.main"
                sx={{ mb: 1 }}
              >
                “{IBIBANZA_SLOGAN_SUB}”
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 1.7, maxWidth: 680, mb: 2.25 }}>
                In Rwanda, <strong>Ibibanza</strong> spans both <strong>physical land parcels / commercial spots</strong> and <strong>open career spots</strong>. Inspect satellite terrain, compare RWF/m² against district averages, estimate Rwandan bank mortgages or protected 2.5%–5% commissions, and book UPI-verified viewings.
              </Typography>

              <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap alignItems="center" sx={{ mb: 1.25 }}>
                <Button
                  type="button"
                  variant="contained"
                  size="large"
                  startIcon={<AddLocationAltOutlinedIcon />}
                  onClick={() =>
                    requireAccount("pin & list your plot on Ibibanza", () => setListModalOpen(true))
                  }
                  data-testid="open-list-plot-modal-btn"
                  sx={{
                    py: 1.2,
                    px: 2.5,
                    fontWeight: 800,
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    borderRadius: "8px !important",
                    bgcolor: "#441da0",
                  }}
                >
                  List Your Plot (0 RWF Upfront)
                </Button>
                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.PAID_SERVICES}`}
                  variant="outlined"
                  size="small"
                  startIcon={<PaymentsOutlinedIcon />}
                  sx={{
                    py: 0.9,
                    px: 1.6,
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    fontWeight: 700,
                    borderRadius: "8px !important",
                  }}
                >
                  Paid Packages
                </Button>
                <Button
                  component={RouterLink}
                  to={`/${ROUTES.JOB_SEEKER.TICKETS}`}
                  variant="outlined"
                  size="small"
                  startIcon={<ConfirmationNumberOutlinedIcon />}
                  sx={{
                    py: 0.9,
                    px: 1.6,
                    textTransform: "none",
                    whiteSpace: "nowrap",
                    fontWeight: 700,
                    borderRadius: "8px !important",
                  }}
                >
                  Tickets &amp; Expos
                </Button>
              </Stack>

              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                variant="text"
                size="small"
                startIcon={<WorkOutlineIcon />}
                sx={{ textTransform: "none", fontWeight: 700, alignSelf: "flex-start" }}
              >
                Switch to Job Spots (Imyanya y&apos;Akazi)
              </Button>
            </Grid>

            <Grid item xs={12} md={5}>
              <Card
                variant="outlined"
                data-testid="ibibanza-hero-satellite-panel"
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  bgcolor: "#0b191e",
                }}
              >
                <Box
                  sx={{
                    position: "relative",
                    flexGrow: 1,
                    minHeight: { xs: 230, md: 270 },
                    background:
                      "linear-gradient(135deg, #0b2824 0%, #11443c 55%, #0b191e 100%)",
                  }}
                >
                  {!aerialImgFailed ? (
                    <Box
                      component="img"
                      src={
                        aerialView === "corridor"
                          ? kigaliSatellitePlotsImg
                          : rwandaParcelAerialImg
                      }
                      alt={
                        aerialView === "corridor"
                          ? "Daytime satellite view of Kigali green hillsides, paved arterial road, and surveyed land plots"
                          : "Aerial view of a serviced commercial and residential corner plot along a Kigali tarmac avenue"
                      }
                      referrerPolicy="no-referrer"
                      onError={() => setAerialImgFailed(true)}
                      data-testid="ibibanza-hero-satellite-img"
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      spacing={1}
                      sx={{ height: "100%", p: 3, color: "#ecfdf5" }}
                    >
                      <SatelliteAltOutlinedIcon sx={{ fontSize: 38 }} />
                      <Typography variant="subtitle2" fontWeight={800}>
                        Rwanda Aerial Satellite Parcel View
                      </Typography>
                    </Stack>
                  )}

                  {/* Measured bottom scrim for crisp caption legibility */}
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(180deg, rgba(8,20,24,0.28) 0%, rgba(8,20,24,0.12) 45%, rgba(8,20,24,0.88) 100%)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      p: 1.75,
                    }}
                  >
                    {/* Viewpoint switcher (functional segmented buttons) */}
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{
                        alignSelf: "flex-start",
                        p: 0.4,
                        borderRadius: 1.75,
                        bgcolor: "rgba(15, 23, 42, 0.78)",
                        backdropFilter: "blur(6px)",
                      }}
                    >
                      <Button
                        type="button"
                        size="small"
                        onClick={() => {
                          setAerialImgFailed(false);
                          setAerialView("corridor");
                        }}
                        data-testid="hero-aerial-corridor-btn"
                        sx={{
                          minWidth: 0,
                          px: 1.25,
                          py: 0.35,
                          fontSize: 11.5,
                          fontWeight: 800,
                          textTransform: "none",
                          whiteSpace: "nowrap",
                          borderRadius: "6px !important",
                          bgcolor: aerialView === "corridor" ? "#ffffff" : "transparent",
                          color: aerialView === "corridor" ? "#0f172a" : "#f8fafc",
                          "&:hover": {
                            bgcolor:
                              aerialView === "corridor"
                                ? "#f8fafc"
                                : "rgba(255,255,255,0.14)",
                          },
                        }}
                      >
                        Satellite Hills
                      </Button>
                      <Button
                        type="button"
                        size="small"
                        onClick={() => {
                          setAerialImgFailed(false);
                          setAerialView("parcel");
                        }}
                        data-testid="hero-aerial-parcel-btn"
                        sx={{
                          minWidth: 0,
                          px: 1.25,
                          py: 0.35,
                          fontSize: 11.5,
                          fontWeight: 800,
                          textTransform: "none",
                          whiteSpace: "nowrap",
                          borderRadius: "6px !important",
                          bgcolor: aerialView === "parcel" ? "#fbbf24" : "transparent",
                          color: aerialView === "parcel" ? "#111827" : "#f8fafc",
                          "&:hover": {
                            bgcolor:
                              aerialView === "parcel"
                                ? "#f59e0b"
                                : "rgba(255,255,255,0.14)",
                          },
                        }}
                      >
                        Serviced Corner Plot
                      </Button>
                    </Stack>

                    <Stack
                      direction="row"
                      alignItems="flex-end"
                      justifyContent="space-between"
                      spacing={1.5}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#99f6e4",
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <SatelliteAltOutlinedIcon sx={{ fontSize: 14 }} />
                          {aerialView === "corridor"
                            ? "Kigali Terraced Corridor · Satellite View"
                            : "Gasabo Corner Parcel · Street Access"}
                        </Typography>
                        <Typography variant="subtitle2" fontWeight={800} sx={{ color: "#ffffff" }}>
                          Inspect boundaries, slope &amp; tarmac access before viewing
                        </Typography>
                      </Box>
                      <Button
                        type="button"
                        size="small"
                        variant="contained"
                        onClick={() =>
                          mapSectionRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          })
                        }
                        sx={{
                          textTransform: "none",
                          fontWeight: 800,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                          borderRadius: "8px !important",
                          "&&": {
                            bgcolor: "#0f766e",
                            color: "#ffffff",
                          },
                          "&&:hover": {
                            bgcolor: "#0d9488",
                          },
                        }}
                      >
                        Live Map
                      </Button>
                    </Stack>
                  </Box>
                </Box>
              </Card>
            </Grid>
          </Grid>

          {/* 4-KPI Summary */}
          <Grid container spacing={2} sx={{ mt: 2, fontVariantNumeric: "tabular-nums" }}>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Plots Matching Filters
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={900}
                  data-testid="ibibanza-kpi-count"
                  sx={{ fontSize: { xs: "1.15rem", sm: "1.45rem" } }}
                >
                  {filteredPlots.length}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Total Listed Value
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={900}
                  color="primary.main"
                  sx={{ fontSize: { xs: "1.15rem", sm: "1.45rem" } }}
                >
                  {formatCompactRwf(totalInventoryValue)}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  {activeDistrictBenchmark.name} Avg / m²
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={900}
                  sx={{ fontSize: { xs: "1.15rem", sm: "1.45rem" } }}
                >
                  {formatCompactRwf(activeDistrictBenchmark.medianSqmRwf)}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Districts · Protected Commission
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={900}
                  color="success.main"
                  sx={{ fontSize: { xs: "1.15rem", sm: "1.45rem" } }}
                >
                  {uniqueDistrictsCount} · 2.5%–5%
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Quick Zoning Master-Plan Buttons */}
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: "block", mb: 1, textTransform: "uppercase", letterSpacing: 0.6 }}>
            Kigali &amp; Rwanda Zoning Master-Plan Quick Filter
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              type="button"
              size="small"
              variant={zoningType === "All" ? "contained" : "outlined"}
              onClick={() => setZoningType("All")}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "8px !important",
                ...(zoningType === "All" ? { bgcolor: "#441da0" } : {}),
              }}
            >
              All Zoning Tiers
            </Button>
            {RWANDA_ZONING_CODES.map((z) => {
              const active = zoningType === z.plotType;
              return (
                <Button
                  key={z.code}
                  type="button"
                  size="small"
                  variant={active ? "contained" : "outlined"}
                  onClick={() => setZoningType(active ? "All" : z.plotType)}
                  data-testid={`zoning-filter-${z.code.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}`}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: "8px !important",
                    ...(active ? { bgcolor: "#441da0" } : {}),
                  }}
                >
                  {z.code} · {z.label}
                </Button>
              );
            })}
          </Stack>
        </Box>

        {/* Filter Bar */}
        <Card variant="outlined" sx={{ borderRadius: 2.5, p: { xs: 1.5, md: 2 }, mb: 3 }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search Kinyinya, Bugesera, C1, tarmac…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                inputProps={{ "data-testid": "ibibanza-search-input" }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={1.8}>
              <TextField
                fullWidth
                select
                size="small"
                label="District"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                inputProps={{ "data-testid": "ibibanza-district-select" }}
              >
                {districtOptions.map((d) => (
                  <MenuItem key={d} value={d}>
                    {d === "All" ? "All Districts" : d}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                fullWidth
                select
                size="small"
                label="Zoning / Type"
                value={zoningType}
                onChange={(e) => setZoningType(e.target.value)}
              >
                <MenuItem value="All">All Property Types</MenuItem>
                {PLOT_ZONING_OPTIONS.map((z) => (
                  <MenuItem key={z} value={z}>
                    {z}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4} md={1.7}>
              <TextField
                fullWidth
                select
                size="small"
                label="Max Price"
                value={maxPriceRwf}
                onChange={(e) => setMaxPriceRwf(Number(e.target.value))}
              >
                {BUDGET_FILTERS.map((b) => (
                  <MenuItem key={b.value} value={b.value}>
                    {b.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={4} md={1.4}>
              <TextField
                fullWidth
                select
                size="small"
                label="Min Size"
                value={minSizeSqm}
                onChange={(e) => setMinSizeSqm(Number(e.target.value))}
              >
                {SIZE_FILTERS.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    {s.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={8} md={2.1}>
              <Stack direction="row" spacing={1}>
                <Button
                  type="button"
                  size="small"
                  variant={savedOnly ? "contained" : "outlined"}
                  color={savedOnly ? "warning" : "primary"}
                  startIcon={savedOnly ? <BookmarkIcon /> : <BookmarkBorderOutlinedIcon />}
                  onClick={() => setSavedOnly((prev) => !prev)}
                  data-testid="filter-saved-only-btn"
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important", flex: 1, whiteSpace: "nowrap" }}
                >
                  Saved ({savedIds.length})
                </Button>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<RestartAltIcon />}
                  disabled={!hasActiveFilter}
                  onClick={handleResetFilters}
                  sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                >
                  Reset
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>

        {/* Interactive Rwanda Plots Map */}
        <Box ref={mapSectionRef} sx={{ mb: 4, scrollMarginTop: 80 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ sm: "center" }}
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Interactive Imyanya y&apos;Ibibanza Map (Street &amp; Satellite)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Switch between Street Map and Satellite imagery inside the top-left map bar to inspect roofs, tarmac roads, and surroundings.
              </Typography>
            </Box>
            <TextField
              select
              size="small"
              label="Sort Plots"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              sx={{ minWidth: 215 }}
            >
              <MenuItem value="featured">Featured &amp; Spotlight First</MenuItem>
              <MenuItem value="price-asc">Lowest Asking Price</MenuItem>
              <MenuItem value="sqm-asc">Best Value (Lowest RWF / m²)</MenuItem>
              <MenuItem value="size-desc">Largest Plot Size (m²)</MenuItem>
              <MenuItem value="price-desc">Highest Value Parcels</MenuItem>
              <MenuItem value="newest">Newest Listings</MenuItem>
            </TextField>
          </Stack>

          <IbibanzaMap
            plots={filteredPlots}
            selectedPlotId={selectedPlotId}
            focusPlot={focusPlot}
            onSelectPlot={(p) => setSelectedPlotId(p.id)}
            onRequestViewing={(p) =>
              requireAccount("request a plot viewing or bid", () => setInquiryPlot(p))
            }
            height={470}
          />
        </Box>

        {/* Filtered Plot Cards Grid */}
        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
            Available Plots &amp; Commercial Spots ({filteredPlots.length})
          </Typography>

          {filteredPlots.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2.5 }}>
              <Typography variant="h6" fontWeight={800} gutterBottom>
                No plots match these filters right now
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                Widen your budget, turn off Saved-only filter, or reset district filters to view all mapped Rwanda Ibibanza parcels.
              </Typography>
              <Button
                variant="contained"
                onClick={handleResetFilters}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Show All Plots
              </Button>
            </Paper>
          ) : (
            <Grid container spacing={2.5} data-testid="ibibanza-plot-grid">
              {filteredPlots.map((plot) => {
                const isSelected = plot.id === selectedPlotId;
                const isSaved = savedIds.includes(plot.id);
                const isCompared = compareIds.includes(plot.id);
                const valueScore = evaluatePlotValueScore(plot);
                return (
                  <Grid item xs={12} md={6} key={plot.id}>
                    <Card
                      variant="outlined"
                      data-testid={`plot-card-${plot.id}`}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        borderRadius: 2.5,
                        borderWidth: isSelected ? 2 : 1,
                        borderColor: isSelected
                          ? "primary.main"
                          : plot.isFeatured
                            ? "warning.main"
                            : "divider",
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1.25 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                          <Typography variant="caption" fontWeight={800} color={plot.isFeatured ? "warning.dark" : "primary.main"}>
                            {plot.zoningType.toUpperCase()}
                            {plot.isFeatured ? " · FEATURED SPOTLIGHT" : ""}
                          </Typography>
                          <Typography
                            variant="caption"
                            fontWeight={700}
                            color="success.main"
                            sx={{ display: "inline-flex", alignItems: "center", gap: 0.35, flexShrink: 0 }}
                          >
                            <VerifiedOutlinedIcon sx={{ fontSize: 14 }} />
                            UPI {plot.upiMasked}
                          </Typography>
                        </Stack>

                        <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1.3 }}>
                          {plot.title}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                        >
                          <LocationOnIcon sx={{ fontSize: 16, color: "primary.main" }} />
                          {plot.sectorAddress}, <strong>{plot.district}</strong>
                        </Typography>

                        <Box
                          sx={{
                            p: 1.25,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 1,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          <Box>
                            <Typography variant="h6" fontWeight={900} color="primary.main">
                              {CURRENCY_FORMAT_RWF(plot.priceRwf)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                              {CURRENCY_FORMAT_USD(plot.priceRwf)} · Protected {plot.commissionPct}% sale commission
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: "right" }}>
                            <Typography
                              variant="subtitle1"
                              fontWeight={800}
                              sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                            >
                              <SquareFootOutlinedIcon sx={{ fontSize: 17 }} />
                              {Number(plot.plotSizeSqm || 0).toLocaleString("en-US")} m²
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                              {CURRENCY_FORMAT_RWF(plot.pricePerSqmRwf)} / m² ·{" "}
                              <Box
                                component="span"
                                sx={{
                                  fontWeight: 800,
                                  color:
                                    valueScore.tone === "success"
                                      ? "success.main"
                                      : valueScore.tone === "warning"
                                        ? "warning.dark"
                                        : "primary.main",
                                }}
                              >
                                {valueScore.badgeLabel}
                              </Box>
                            </Typography>
                          </Box>
                        </Box>

                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          {plot.summary}
                        </Typography>

                        {Array.isArray(plot.utilities) && plot.utilities.length > 0 && (
                          <Typography variant="caption" fontWeight={700} color="text.secondary">
                            {plot.utilities.join(" · ")}
                          </Typography>
                        )}

                        <Divider sx={{ mt: "auto" }} />

                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          <Button
                            type="button"
                            variant="contained"
                            size="small"
                            startIcon={<VisibilityOutlinedIcon />}
                            onClick={() =>
                              requireAccount("request a plot viewing or bid", () => setInquiryPlot(plot))
                            }
                            data-testid={`request-viewing-btn-${plot.id}`}
                            sx={{
                              flex: "1 1 170px",
                              textTransform: "none",
                              fontWeight: 800,
                              borderRadius: "8px !important",
                              bgcolor: "#441da0",
                            }}
                          >
                            View / Bid ({plot.inquiriesCount || 0})
                          </Button>
                          <Button
                            type="button"
                            variant="outlined"
                            size="small"
                            startIcon={<LocationOnIcon />}
                            onClick={() => handleSpotOnMap(plot)}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              borderRadius: "8px !important",
                            }}
                          >
                            Map
                          </Button>
                          <Button
                            type="button"
                            variant={isCompared ? "contained" : "outlined"}
                            color={isCompared ? "secondary" : "primary"}
                            size="small"
                            startIcon={<CompareArrowsIcon />}
                            onClick={() => handleToggleCompare(plot.id)}
                            data-testid={`compare-plot-btn-${plot.id}`}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              borderRadius: "8px !important",
                            }}
                          >
                            {isCompared ? "Comparing" : "Compare"}
                          </Button>
                          <Button
                            type="button"
                            variant={isSaved ? "contained" : "outlined"}
                            color={isSaved ? "warning" : "inherit"}
                            size="small"
                            startIcon={isSaved ? <BookmarkIcon /> : <BookmarkBorderOutlinedIcon />}
                            onClick={() => handleToggleSavePlot(plot.id)}
                            data-testid={`save-plot-btn-${plot.id}`}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              borderRadius: "8px !important",
                            }}
                          >
                            {isSaved ? "Saved" : "Save"}
                          </Button>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>

        {/* Dual Calculators (Commission Proceeds + Rwanda Mortgage Simulator) & Legal/UPI Readiness */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={7}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5 }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <CalculateOutlinedIcon color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    Ibibanza Financial &amp; Commission Suite
                  </Typography>
                </Stack>

                <Tabs
                  value={calcTab}
                  onChange={(_, v) => setCalcTab(v)}
                  sx={{ mb: 2, borderBottom: "1px solid", borderColor: "divider" }}
                >
                  <Tab
                    icon={<CalculateOutlinedIcon fontSize="small" />}
                    iconPosition="start"
                    label="Seller Commission & Net Proceeds"
                    sx={{ textTransform: "none", fontWeight: 800, minHeight: 42 }}
                    data-testid="calc-tab-commission"
                  />
                  <Tab
                    icon={<AccountBalanceOutlinedIcon fontSize="small" />}
                    iconPosition="start"
                    label="Rwanda Bank Mortgage Estimator"
                    sx={{ textTransform: "none", fontWeight: 800, minHeight: 42 }}
                    data-testid="calc-tab-mortgage"
                  />
                </Tabs>

                {calcTab === 0 ? (
                  <>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Estimate exact Imyanya commission revenue, price per square meter, and seller net payout before signing your listing mandate.
                    </Typography>
                    <Grid container spacing={1.5} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={4}>
                        <TextField
                          fullWidth
                          type="number"
                          size="small"
                          label="Sale Price (RWF)"
                          value={calcPrice}
                          onChange={(e) => setCalcPrice(Number(e.target.value || 0))}
                        />
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <TextField
                          fullWidth
                          type="number"
                          size="small"
                          label="Size (m²)"
                          value={calcSize}
                          onChange={(e) => setCalcSize(Number(e.target.value || 0))}
                        />
                      </Grid>
                      <Grid item xs={6} sm={4}>
                        <TextField
                          fullWidth
                          select
                          size="small"
                          label="Package Tier"
                          value={`${calcPct}-${calcUpfront}`}
                          onChange={(e) => {
                            const [p, u] = e.target.value.split("-").map(Number);
                            setCalcPct(p);
                            setCalcUpfront(u);
                          }}
                        >
                          <MenuItem value="4-0">Commission-Only (0 RWF + 4%)</MenuItem>
                          <MenuItem value="2.5-10000">Map Spotlight (10K + 2.5%)</MenuItem>
                          <MenuItem value="3-35000">Video Showcase (35K + 3%)</MenuItem>
                        </TextField>
                      </Grid>
                    </Grid>

                    <Paper
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Price / m²
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={800}>
                            {CURRENCY_FORMAT_RWF(calcEconomics.pricePerSqmRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Closing Commission ({calcEconomics.commissionPct}%)
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={900} color="warning.dark">
                            {CURRENCY_FORMAT_RWF(calcEconomics.commissionEarnedRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Total Imyanya Revenue
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={900} color="primary.main">
                            {CURRENCY_FORMAT_RWF(calcEconomics.totalImyanyaRevenueRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Net to Landowner
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={900} color="success.main">
                            {CURRENCY_FORMAT_RWF(calcEconomics.netToSellerRwf)}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </>
                ) : (
                  <Box data-testid="mortgage-calculator-panel">
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Simulate financing a Rwanda plot or home via local commercial banks (typical 15%–17.5% RWF mortgage APR + 30,000 RWF NLA transfer).
                    </Typography>
                    <Grid container spacing={1.5} sx={{ mb: 2 }}>
                      <Grid item xs={6} sm={3}>
                        <TextField
                          fullWidth
                          type="number"
                          size="small"
                          label="Plot Price (RWF)"
                          value={calcPrice}
                          onChange={(e) => setCalcPrice(Number(e.target.value || 0))}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <TextField
                          fullWidth
                          select
                          size="small"
                          label="Down Payment"
                          value={mortDownPct}
                          onChange={(e) => setMortDownPct(Number(e.target.value))}
                        >
                          <MenuItem value={10}>10% Deposit</MenuItem>
                          <MenuItem value={20}>20% Deposit</MenuItem>
                          <MenuItem value={30}>30% Deposit</MenuItem>
                          <MenuItem value={50}>50% Deposit</MenuItem>
                        </TextField>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <TextField
                          fullWidth
                          type="number"
                          size="small"
                          label="Bank APR (%)"
                          value={mortApr}
                          inputProps={{ step: "0.5" }}
                          onChange={(e) => setMortApr(Number(e.target.value || 16.5))}
                        />
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <TextField
                          fullWidth
                          select
                          size="small"
                          label="Loan Term"
                          value={mortYears}
                          onChange={(e) => setMortYears(Number(e.target.value))}
                        >
                          <MenuItem value={5}>5 Years</MenuItem>
                          <MenuItem value={10}>10 Years</MenuItem>
                          <MenuItem value={15}>15 Years</MenuItem>
                          <MenuItem value={20}>20 Years</MenuItem>
                        </TextField>
                      </Grid>
                    </Grid>
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", fontVariantNumeric: "tabular-nums" }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Est. Monthly Payment
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={900} color="primary.main">
                            {CURRENCY_FORMAT_RWF(mortgageResult.monthlyPaymentRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Upfront Cash (Deposit + NLA)
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={800}>
                            {CURRENCY_FORMAT_RWF(mortgageResult.upfrontCashNeededRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Bank Loan Principal
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={800}>
                            {CURRENCY_FORMAT_RWF(mortgageResult.loanPrincipalRwf)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                            Total Interest ({mortYears} yrs)
                          </Typography>
                          <Typography variant="subtitle1" fontWeight={800} color="warning.dark">
                            {CURRENCY_FORMAT_RWF(mortgageResult.totalInterestRwf)}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={5}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5 }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <GavelOutlinedIcon color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    How Imyanya Protects Deals &amp; NLA Transfers
                  </Typography>
                </Stack>
                <Stack spacing={1.25} sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    1. <strong>UPI Title Verification &amp; Masking:</strong> Public listings hide the owner&apos;s raw phone and last UPI digits to prevent unverified middlemen.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    2. <strong>Commission-Protected Introductions:</strong> Every viewing or counter-offer generates a timestamped <code>IMY-PLOT</code> mandate tied to 2.5%–5% commission.
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    3. <strong>NLA &amp; Irembo Closing Readiness:</strong> Confirm spousal consent (where applicable), clear District land tax, verify master-plan zoning on Kigali BPMIS, and process final title transfer (~30,000 RWF via Irembo Sector Notary).
                  </Typography>
                </Stack>
                <Alert severity="info" icon={<HandshakeOutlinedIcon fontSize="small" />} sx={{ mb: 2 }}>
                  Want filmed walkthroughs or all upfront promotion tiers? Explore our video showcase or complete paid packages.
                </Alert>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.PLACES_FOR_SALE}`}
                    variant="outlined"
                    size="small"
                    startIcon={<PlayCircleOutlineIcon />}
                    sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
                  >
                    Property Videos
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.PAID_SERVICES}`}
                    variant="contained"
                    size="small"
                    sx={{
                      textTransform: "none",
                      fontWeight: 800,
                      borderRadius: "8px !important",
                      bgcolor: "#441da0",
                    }}
                  >
                    All Paid Packages
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* District Plot Alert Subscription */}
        <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Grid container spacing={3} alignItems="flex-start">
              <Grid item xs={12} md={5}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <NotificationsActiveOutlinedIcon color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    Set a Rwanda District Plot Alert
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, lineHeight: 1.65 }}>
                  Don&apos;t see your exact parcel size or target Sector? Register a commission-protected buyer alert and receive WhatsApp/email pings the moment Imyanya verifies a matching UPI plot.
                </Typography>
                {savedAlerts.length > 0 && (
                  <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: "action.hover" }}>
                    <Typography variant="caption" fontWeight={800} sx={{ display: "block", mb: 0.75 }}>
                      Your Saved Buyer Alerts ({savedAlerts.length})
                    </Typography>
                    {savedAlerts.slice(0, 3).map((al) => (
                      <Typography key={al.id} variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.35 }}>
                        • <strong>{al.refCode}</strong> — {al.district} ({al.zoningType}) ≤ {formatCompactRwf(al.maxBudgetRwf)}
                      </Typography>
                    ))}
                  </Paper>
                )}
              </Grid>

              <Grid item xs={12} md={7}>
                {lastAlertRef && (
                  <Alert severity="success" sx={{ mb: 2 }} data-testid="district-alert-confirmed">
                    Buyer Alert Active (<strong>{lastAlertRef}</strong>) — Imyanya Land Desk will notify you on WhatsApp/Email when new matching UPI plots arrive.
                  </Alert>
                )}
                <Box component="form" onSubmit={handleAlertSubmit} noValidate>
                  <Grid container spacing={1.5}>
                    <Grid item xs={6} sm={3}>
                      <TextField
                        fullWidth
                        select
                        size="small"
                        label="Target District"
                        value={alertDraft.district}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, district: e.target.value }))}
                        error={Boolean(alertErrors.district)}
                        helperText={alertErrors.district}
                      >
                        {RWANDA_PLOT_DISTRICTS.map((d) => (
                          <MenuItem key={d} value={d}>
                            {d}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <TextField
                        fullWidth
                        select
                        size="small"
                        label="Zoning"
                        value={alertDraft.zoningType}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, zoningType: e.target.value }))}
                      >
                        <MenuItem value="Any">Any Zoning</MenuItem>
                        {PLOT_ZONING_OPTIONS.map((z) => (
                          <MenuItem key={z} value={z}>
                            {z}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <TextField
                        fullWidth
                        type="number"
                        size="small"
                        label="Max Budget (RWF)"
                        value={alertDraft.maxBudgetRwf}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, maxBudgetRwf: e.target.value }))}
                        error={Boolean(alertErrors.maxBudgetRwf)}
                        helperText={alertErrors.maxBudgetRwf}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <TextField
                        fullWidth
                        type="number"
                        size="small"
                        label="Min Size (m²)"
                        value={alertDraft.minSizeSqm}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, minSizeSqm: e.target.value }))}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="Your Name"
                        value={alertDraft.buyerName}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, buyerName: e.target.value }))}
                        error={Boolean(alertErrors.buyerName)}
                        helperText={alertErrors.buyerName}
                        inputProps={{ "data-testid": "alert-buyer-name" }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        required
                        size="small"
                        label="WhatsApp / Phone"
                        placeholder="078..."
                        value={alertDraft.buyerPhone}
                        onChange={(e) => setAlertDraft((p) => ({ ...p, buyerPhone: e.target.value }))}
                        error={Boolean(alertErrors.buyerPhone)}
                        helperText={alertErrors.buyerPhone}
                        inputProps={{ "data-testid": "alert-buyer-phone" }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={alertSubmitting}
                        startIcon={<NotificationsActiveOutlinedIcon />}
                        data-testid="submit-district-alert-btn"
                        sx={{
                          height: 40,
                          textTransform: "none",
                          fontWeight: 800,
                          borderRadius: "8px !important",
                          bgcolor: "#441da0",
                        }}
                      >
                        {alertSubmitting ? "Saving Alert…" : "Activate Plot Alert"}
                      </Button>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>

      {/* Sticky Plot Comparison Bar */}
      {comparePlots.length > 0 && (
        <Paper
          elevation={8}
          data-testid="compare-tray-bar"
          sx={{
            position: "fixed",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1350,
            px: 2.5,
            py: 1.25,
            borderRadius: 3,
            border: "2px solid",
            borderColor: "primary.main",
            bgcolor: "background.paper",
            width: { xs: "92%", sm: "auto" },
            minWidth: { sm: 440 },
          }}
        >
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }} justifyContent="space-between">
            <Box>
              <Typography variant="subtitle2" fontWeight={900}>
                Compare Plots ({comparePlots.length}/3 selected)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {comparePlots.map((p) => p.district).join(" · ")}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                type="button"
                size="small"
                variant="contained"
                startIcon={<CompareArrowsIcon />}
                onClick={() => setCompareOpen(true)}
                data-testid="open-compare-dialog-btn"
                sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important", bgcolor: "#441da0" }}
              >
                Compare Side-by-Side
              </Button>
              <Button
                type="button"
                size="small"
                variant="outlined"
                onClick={() => setCompareIds([])}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                Clear
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}

      <ComparePlotsDialog
        plots={comparePlots}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onSelectPlotForMap={(plot) => handleSpotOnMap(plot)}
        onRequestViewing={(plot) =>
          requireAccount("request a plot viewing or bid", () => setInquiryPlot(plot))
        }
      />

      <ListPlotModal
        open={listModalOpen}
        onClose={() => setListModalOpen(false)}
        prefill={prefill}
        onCreated={(newPlot) => {
          setPlots(getCachedLandPlots());
          if (newPlot) {
            handleSpotOnMap(newPlot);
          }
        }}
      />

      <BuyerPlotInquiryModal
        plot={inquiryPlot}
        open={Boolean(inquiryPlot)}
        prefill={prefill}
        onClose={() => setInquiryPlot(null)}
        onSubmitted={() => {
          setPlots(getCachedLandPlots());
        }}
      />

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Box>
  );
};

export default IbibanzaPage;
