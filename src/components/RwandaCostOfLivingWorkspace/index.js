import React, { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Divider,
  Grid,
  Link as MuiLink,
  MenuItem,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import TuneIcon from "@mui/icons-material/Tune";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import PhoneAndroidOutlinedIcon from "@mui/icons-material/PhoneAndroidOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import ApiOutlinedIcon from "@mui/icons-material/ApiOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { ROUTES } from "../../configs/constants";
import toastMessages from "../../utils/toastMessages";
import {
  DEFAULT_FX_RATES_PER_RWF,
  DEFAULT_RWANDA_CPI,
  RWANDA_FINANCE_RESOURCES,
  RWANDA_LOCATIONS,
  SUPPORTED_CURRENCIES,
  buildBudgetCsv,
  computeInflationProjection,
  computeRwandaLivingCost,
  formatCurrency,
} from "../../utils/rwandaCostOfLivingUtils";

const STORAGE_KEY = "imyanya-rwanda-col-workspace-v2";

const DEFAULT_STATE = {
  location: "kigali-mid",
  householdSize: 1,
  accommodationType: "studio",
  transportMode: "mixed",
  diningHabits: "occasional",
  healthcareMode: "cbhi",
  educationMode: "none",
  internetTier: "home-fiber",
  savingsRatePct: 15,
  customOverrides: {},
};

const QUICK_PRESETS = [
  {
    id: "starter",
    label: "Early-Career · Kigali Value",
    state: {
      location: "kigali-standard",
      householdSize: 1,
      accommodationType: "shared",
      transportMode: "bus",
      diningHabits: "rarely",
      healthcareMode: "cbhi",
      educationMode: "none",
      internetTier: "mobile",
      savingsRatePct: 15,
      customOverrides: {},
    },
  },
  {
    id: "mid-kigali",
    label: "Mid-Career 1BR · Kimironko",
    state: { ...DEFAULT_STATE },
  },
  {
    id: "family-kigali",
    label: "Family of 4 · Kigali Mid",
    state: {
      location: "kigali-mid",
      householdSize: 3,
      accommodationType: "3-bed",
      transportMode: "car",
      diningHabits: "occasional",
      healthcareMode: "private",
      educationMode: "private-local",
      internetTier: "home-fiber",
      savingsRatePct: 15,
      customOverrides: {},
    },
  },
  {
    id: "remote-huye",
    label: "Remote Worker · Huye",
    state: {
      location: "huye",
      householdSize: 1,
      accommodationType: "2-bed",
      transportMode: "mixed",
      diningHabits: "occasional",
      healthcareMode: "cbhi",
      educationMode: "none",
      internetTier: "premium-fiber",
      savingsRatePct: 25,
      customOverrides: {},
    },
  },
];

const loadInitialState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      customOverrides: parsed?.customOverrides && typeof parsed.customOverrides === "object" ? parsed.customOverrides : {},
    };
  } catch (err) {
    return DEFAULT_STATE;
  }
};

const monoSx = {
  fontFamily: "'JetBrains Mono', monospace",
  fontVariantNumeric: "tabular-nums",
};

const RwandaCostOfLivingWorkspace = ({ tool, related = [] }) => {
  const [config, setConfig] = useState(loadInitialState);
  const [currency, setCurrency] = useState("USD");
  const [compareCityId, setCompareCityId] = useState("huye");
  const [showCustomOverrides, setShowCustomOverrides] = useState(false);

  const [fxState, setFxState] = useState({
    rates: DEFAULT_FX_RATES_PER_RWF,
    sourceLabel: "Benchmark ~1,480 RWF/USD",
    isLive: false,
  });

  const [cpiState, setCpiState] = useState({
    year: DEFAULT_RWANDA_CPI.year,
    ratePct: DEFAULT_RWANDA_CPI.ratePct,
    history: [],
    isLive: false,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (err) {
      // ignore storage failures
    }
  }, [config]);

  // Fetch live free CORS open APIs: ExchangeRate-API (RWF) + World Bank Rwanda CPI inflation
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetch("https://open.er-api.com/v6/latest/RWF", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.rates?.USD) return;
        setFxState({
          rates: {
            RWF: 1,
            USD: data.rates.USD,
            EUR: data.rates.EUR || DEFAULT_FX_RATES_PER_RWF.EUR,
            GBP: data.rates.GBP || DEFAULT_FX_RATES_PER_RWF.GBP,
            KES: data.rates.KES || DEFAULT_FX_RATES_PER_RWF.KES,
            UGX: data.rates.UGX || DEFAULT_FX_RATES_PER_RWF.UGX,
          },
          sourceLabel: `Live FX: ${Math.round(1 / data.rates.USD).toLocaleString("en-US")} RWF/USD`,
          isLive: true,
        });
      })
      .catch(() => {
        // Keep clean fallback silently
      });

    fetch("https://api.worldbank.org/v2/country/RWA/indicator/FP.CPI.TOTL.ZG?format=json&per_page=5", {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !Array.isArray(json) || !Array.isArray(json[1])) return;
        const valid = json[1]
          .filter((row) => row?.value !== null && Number.isFinite(Number(row.value)))
          .map((row) => ({ year: row.date, ratePct: Number(Number(row.value).toFixed(1)) }));
        if (valid.length === 0) return;
        setCpiState({
          year: valid[0].year,
          ratePct: valid[0].ratePct,
          history: valid.slice(0, 4),
          isLive: true,
        });
      })
      .catch(() => {
        // Keep clean fallback silently
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const result = useMemo(() => computeRwandaLivingCost(config), [config]);

  const inflationForecast = useMemo(
    () => computeInflationProjection(result.targetNetIncome, cpiState.ratePct, 3),
    [result.targetNetIncome, cpiState.ratePct]
  );

  const comparisonCity = useMemo(
    () => result.cityComparisons.find((c) => c.id === compareCityId) || result.cityComparisons[0],
    [result.cityComparisons, compareCityId]
  );

  const maxLineItemAmount = useMemo(
    () => Math.max(1, ...result.lineItems.map((item) => item.amount)),
    [result.lineItems]
  );

  const maxCityExpense = useMemo(
    () => Math.max(1, ...result.cityComparisons.map((city) => city.totalLivingExpenses)),
    [result.cityComparisons]
  );

  const updateField = (key) => (e) => {
    const val = e.target.value;
    setConfig((prev) => ({
      ...prev,
      [key]: key === "householdSize" ? Number(val) : val,
    }));
  };

  const updateOverride = (catId) => (e) => {
    const raw = e.target.value;
    setConfig((prev) => {
      const nextOverrides = { ...prev.customOverrides };
      if (raw === "" || raw === null) {
        delete nextOverrides[catId];
      } else {
        nextOverrides[catId] = Math.max(0, Number(raw) || 0);
      }
      return { ...prev, customOverrides: nextOverrides };
    });
  };

  const handleCopySummary = async () => {
    const fxTag = currency !== "RWF" ? ` (${formatCurrency(result.comfortablePayroll.grossMonthly, currency, fxState.rates)})` : "";
    const text = [
      `Imyanya.rw — Rwanda Cost of Living Summary (${result.location.name})`,
      `• Net Monthly Living Expenses: ${formatCurrency(result.totalLivingExpenses, "RWF")}`,
      `• Target Monthly Savings (${result.savingsRatePct}%): ${formatCurrency(result.targetMonthlySavings, "RWF")}`,
      `• Required Net Take-Home Pay: ${formatCurrency(result.targetNetIncome, "RWF")}`,
      `• Recommended Gross Salary (incl. RRA PAYE + 6% RSSB): ${formatCurrency(result.comfortablePayroll.grossMonthly, "RWF")}${fxTag}`,
      `• Upfront Move-In Liquidity (${result.location.upfrontMonths} mo advance + deposit): ${formatCurrency(result.upfrontMoveInCash, "RWF")}`,
      "",
      "Line Items:",
      ...result.lineItems.map((i) => `  - ${i.name}: ${formatCurrency(i.amount, "RWF")} (${i.sharePct}%)`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toastMessages.success("Copied Rwanda budget summary to clipboard");
    } catch (err) {
      toastMessages.info("Copy is unavailable in this browser context");
    }
  };

  const handleExportCsv = () => {
    const csv = buildBudgetCsv(result, currency === "RWF" ? "USD" : currency, fxState.rates);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rwanda-cost-of-living-${result.location.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toastMessages.success("Downloaded CSV budget sheet");
  };

  return (
    <Box>
      {/* Scenario Presets, Currency Switcher & Live Economic Strip */}
      <Card
        variant="outlined"
        sx={{ mb: 3, borderRadius: 2.5, borderColor: "divider", bgcolor: "background.paper" }}
      >
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.75 }}>
                QUICK SCENARIO PRESETS
              </Typography>
              <Stack direction="row" flexWrap="wrap" gap={1}>
                {QUICK_PRESETS.map((preset) => (
                  <Button
                    key={preset.id}
                    size="small"
                    variant="outlined"
                    onClick={() => setConfig(preset.state)}
                    sx={{ textTransform: "none", fontWeight: 600, fontSize: 12.5, borderRadius: "8px !important" }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </Stack>
            </Box>

            <Stack direction="row" flexWrap="wrap" spacing={1.5} alignItems="center">
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block", mb: 0.5 }}>
                  SECONDARY CURRENCY · {fxState.sourceLabel.toUpperCase()}
                </Typography>
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={currency}
                  onChange={(_, next) => {
                    if (next) setCurrency(next);
                  }}
                >
                  {SUPPORTED_CURRENCIES.filter((c) => c.code !== "RWF").map((c) => (
                    <ToggleButton key={c.code} value={c.code} sx={{ px: 1.4, py: 0.4, fontWeight: 700 }}>
                      {c.code}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>

              <Stack direction="row" spacing={1} sx={{ pt: { xs: 0, md: 2 } }}>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ContentCopyIcon fontSize="small" />}
                  onClick={handleCopySummary}
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px !important" }}
                >
                  Copy
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadOutlinedIcon fontSize="small" />}
                  onClick={handleExportCsv}
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px !important" }}
                >
                  Export CSV
                </Button>
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<RestartAltIcon fontSize="small" />}
                  onClick={() => setConfig(DEFAULT_STATE)}
                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: "8px !important" }}
                >
                  Reset
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Main Split Workspace */}
      <Grid container spacing={3} alignItems="flex-start">
        {/* Left Controls */}
        <Grid item xs={12} md={4.5}>
          <Card
            variant="outlined"
            sx={{ borderRadius: 2.5, borderColor: "divider", position: { md: "sticky" }, top: 16 }}
          >
            <CardContent sx={{ p: { xs: 2, md: 2.75 } }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Household & Lifestyle Profile
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2.25 }}>
                Select your district, housing size, transit, and statutory medical scheme. All figures update immediately.
              </Typography>

              <Stack spacing={2}>
                <TextField
                  fullWidth
                  size="small"
                  select
                  label="City / Kigali District Tier"
                  value={config.location}
                  onChange={updateField("location")}
                  helperText={result.location.neighborhoods}
                >
                  {RWANDA_LOCATIONS.map((loc) => (
                    <MenuItem key={loc.id} value={loc.id}>
                      {loc.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Household Size"
                  value={config.householdSize}
                  onChange={updateField("householdSize")}
                >
                  <MenuItem value={1}>Single person</MenuItem>
                  <MenuItem value={2}>Couple (2)</MenuItem>
                  <MenuItem value={3}>Small family (3–4)</MenuItem>
                  <MenuItem value={5}>Large family (5+)</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Accommodation"
                  value={config.accommodationType}
                  onChange={updateField("accommodationType")}
                >
                  <MenuItem value="shared">Shared Room / Flatshare</MenuItem>
                  <MenuItem value="studio">Studio / 1-Bedroom</MenuItem>
                  <MenuItem value="2-bed">2-Bedroom Apartment</MenuItem>
                  <MenuItem value="3-bed">3-Bedroom House</MenuItem>
                  <MenuItem value="4-plus-bed">4+ Bedroom House</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Daily Transport"
                  value={config.transportMode}
                  onChange={updateField("transportMode")}
                >
                  <MenuItem value="bus">Tap&Go City Bus</MenuItem>
                  <MenuItem value="mixed">Mixed (Tap&Go Bus + Moto)</MenuItem>
                  <MenuItem value="motorbike">Daily Taxi-Moto</MenuItem>
                  <MenuItem value="car">Personal Car (Fuel & Servicing)</MenuItem>
                  <MenuItem value="walk">Walking / Bicycle</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Food & Dining Habits"
                  value={config.diningHabits}
                  onChange={updateField("diningHabits")}
                >
                  <MenuItem value="rarely">Cook at home (Local Markets)</MenuItem>
                  <MenuItem value="occasional">Occasional Dining (1–2x/wk)</MenuItem>
                  <MenuItem value="frequent">Frequent (3–5x/wk)</MenuItem>
                  <MenuItem value="often">Eat out most meals</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="RSSB / Medical Scheme"
                  value={config.healthcareMode}
                  onChange={updateField("healthcareMode")}
                >
                  <MenuItem value="cbhi">Private Sector (CBHI 0.5%)</MenuItem>
                  <MenuItem value="rama">Civil Service / RAMA (7.5%)</MenuItem>
                  <MenuItem value="private">Private Policy Top-Up</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Internet Tier"
                  value={config.internetTier}
                  onChange={updateField("internetTier")}
                >
                  <MenuItem value="mobile">Mobile 4G Bundles</MenuItem>
                  <MenuItem value="home-fiber">Home Fibre (Standard)</MenuItem>
                  <MenuItem value="premium-fiber">Remote Work Fibre (Fast)</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  select
                  label="Schooling & Upskilling"
                  value={config.educationMode}
                  onChange={updateField("educationMode")}
                >
                  <MenuItem value="none">No Dependents in School (Personal Courses)</MenuItem>
                  <MenuItem value="public">Public / Aided School Costs</MenuItem>
                  <MenuItem value="private-local">Private Local Schooling</MenuItem>
                  <MenuItem value="international">International School Curriculum</MenuItem>
                </TextField>

                <Box sx={{ pt: 0.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2" fontWeight={600}>
                      Monthly Savings Goal (% of Net Pay)
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="primary.main" sx={monoSx}>
                      {config.savingsRatePct}%
                    </Typography>
                  </Stack>
                  <Slider
                    size="small"
                    min={0}
                    max={40}
                    step={5}
                    value={config.savingsRatePct}
                    onChange={(_, val) => setConfig((prev) => ({ ...prev, savingsRatePct: Number(val) }))}
                    aria-label="Target savings percentage"
                  />
                </Box>

                <Divider />

                <Button
                  size="small"
                  variant="text"
                  startIcon={<TuneIcon fontSize="small" />}
                  onClick={() => setShowCustomOverrides((prev) => !prev)}
                  sx={{ justifyContent: "flex-start", textTransform: "none", fontWeight: 700 }}
                >
                  {showCustomOverrides ? "Hide custom monthly overrides" : "Override individual amounts (Rent, Food, etc.)"}
                </Button>

                <Collapse in={showCustomOverrides}>
                  <Grid container spacing={1.25} sx={{ pt: 0.5 }}>
                    {result.lineItems.slice(0, 6).map((item) => (
                      <Grid item xs={6} key={item.id}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label={item.name.split(" ")[0]}
                          placeholder={String(item.amount)}
                          value={config.customOverrides[item.id] ?? ""}
                          onChange={updateOverride(item.id)}
                          helperText="RWF/mo"
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Collapse>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Telemetry & Breakdown */}
        <Grid item xs={12} md={7.5}>
          <Stack spacing={3}>
            {/* Top 4 Financial KPIs */}
            <Grid container spacing={1.5}>
              {[
                {
                  label: "Monthly Living Expenses",
                  rwf: result.totalLivingExpenses,
                  sub: `${result.location.shortName} · ${result.rentToNetRatio}% rent share`,
                },
                {
                  label: `Required Net Take-Home`,
                  rwf: result.targetNetIncome,
                  sub: `Includes ${formatCurrency(result.targetMonthlySavings, "RWF")} (${result.savingsRatePct}%) savings`,
                },
                {
                  label: "Break-Even Gross Salary",
                  rwf: result.minimumPayroll.grossMonthly,
                  sub: "Zero savings · Covers RRA PAYE + 6% RSSB",
                },
                {
                  label: "Target Gross Salary",
                  rwf: result.comfortablePayroll.grossMonthly,
                  sub: `${result.comfortablePayroll.effectiveDeductionPct}% total tax & RSSB deduction`,
                  highlight: true,
                },
              ].map((kpi) => (
                <Grid item xs={12} sm={6} key={kpi.label}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      borderRadius: 2.5,
                      borderColor: kpi.highlight ? "primary.main" : "divider",
                      bgcolor: kpi.highlight ? "action.hover" : "background.paper",
                    }}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: "block" }}>
                        {kpi.label}
                      </Typography>
                      <Typography
                        variant="h5"
                        fontWeight={800}
                        color={kpi.highlight ? "primary.main" : "text.primary"}
                        sx={{ ...monoSx, my: 0.4 }}
                      >
                        {formatCurrency(kpi.rwf, "RWF")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ ...monoSx, fontWeight: 600 }}>
                        ≈ {formatCurrency(kpi.rwf, currency, fxState.rates)} / mo
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                        {kpi.sub}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* RRA PAYE + 2026 RSSB Payslip Decomposition */}
            <Card variant="outlined" sx={{ borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "baseline" }}
                  spacing={1}
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography variant="h6" fontWeight={700}>
                      2026 RRA PAYE & RSSB Payroll Breakdown
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Exact gross salary required to take home {formatCurrency(result.targetNetIncome, "RWF")} net cash after Law No. 027/2022 PAYE & 2025/2026 6% RSSB pension reform
                    </Typography>
                  </Box>
                  <Typography variant="subtitle1" fontWeight={800} color="primary.main" sx={monoSx}>
                    {formatCurrency(result.comfortablePayroll.grossMonthly, "RWF")} Gross
                  </Typography>
                </Stack>

                <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}>
                  <Table size="small" aria-label="Rwanda payroll breakdown">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "action.hover" }}>
                        <TableCell sx={{ fontWeight: 700 }}>Payroll Component</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Monthly (RWF)</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Equivalent ({currency})</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Required Monthly Gross Salary</TableCell>
                        <TableCell align="right" sx={{ ...monoSx, fontWeight: 700 }}>
                          {formatCurrency(result.comfortablePayroll.grossMonthly, "RWF")}
                        </TableCell>
                        <TableCell align="right" sx={monoSx}>
                          {formatCurrency(result.comfortablePayroll.grossMonthly, currency, fxState.rates)}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>RRA PAYE Income Tax (0% / 10% / 20% / 30%)</TableCell>
                        <TableCell align="right" sx={{ ...monoSx, color: "error.main" }}>
                          -{formatCurrency(result.comfortablePayroll.paye, "RWF")}
                        </TableCell>
                        <TableCell align="right" sx={monoSx}>
                          -{formatCurrency(result.comfortablePayroll.paye, currency, fxState.rates)}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>RSSB Pension — Employee Share (6%, matched 6% by employer)</TableCell>
                        <TableCell align="right" sx={monoSx}>
                          -{formatCurrency(result.comfortablePayroll.rssbPensionEmployee, "RWF")}
                        </TableCell>
                        <TableCell align="right" sx={monoSx}>
                          -{formatCurrency(result.comfortablePayroll.rssbPensionEmployee, currency, fxState.rates)}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          Maternity Fund (0.3%) +{" "}
                          {config.healthcareMode === "rama"
                            ? "RAMA Medical (7.5%)"
                            : config.healthcareMode === "cbhi"
                            ? "CBHI / Mutuelle (0.5% net)"
                            : "Private Policy (in budget)"}
                        </TableCell>
                        <TableCell align="right" sx={monoSx}>
                          -{formatCurrency(
                            result.comfortablePayroll.maternityEmployee + result.comfortablePayroll.medicalEmployee,
                            "RWF"
                          )}
                        </TableCell>
                        <TableCell align="right" sx={monoSx}>
                          -{formatCurrency(
                            result.comfortablePayroll.maternityEmployee + result.comfortablePayroll.medicalEmployee,
                            currency,
                            fxState.rates
                          )}
                        </TableCell>
                      </TableRow>
                      <TableRow sx={{ bgcolor: "action.hover" }}>
                        <TableCell sx={{ fontWeight: 700 }}>Net Take-Home Pay (Expenses + Savings)</TableCell>
                        <TableCell align="right" sx={{ ...monoSx, fontWeight: 800, color: "primary.main" }}>
                          {formatCurrency(result.comfortablePayroll.netTakeHome, "RWF")}
                        </TableCell>
                        <TableCell align="right" sx={{ ...monoSx, fontWeight: 700 }}>
                          {formatCurrency(result.comfortablePayroll.netTakeHome, currency, fxState.rates)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>

                <Alert severity="info" variant="outlined" sx={{ mt: 2, borderRadius: 2 }}>
                  <strong>Move-In Cash Planning:</strong> Typical {result.location.shortName} leases expect{" "}
                  <strong>{result.location.upfrontMonths} months upfront</strong> + 1 month security deposit (~
                  <strong style={monoSx}>{formatCurrency(result.upfrontMoveInCash, "RWF")}</strong> upfront liquidity).{" "}
                  {result.location.marketNote}
                </Alert>
              </CardContent>
            </Card>

            {/* Detailed Category Breakdown */}
            <Card variant="outlined" sx={{ borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: { xs: 2, md: 3 } }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Itemized Monthly Cost Breakdown ({result.location.shortName})
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
                  Includes RURA/REG residential electricity tiers (89 RWF/kWh lifeline · 310 RWF · 369 RWF/kWh) and local market food prices.
                </Typography>

                <Stack spacing={1.5} sx={{ mb: 3 }}>
                  {result.lineItems.map((item) => (
                    <Box key={item.id}>
                      <Stack direction="row" justifyContent="space-between" spacing={1} sx={{ mb: 0.4 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {item.name}
                        </Typography>
                        <Typography variant="body2" fontWeight={700} sx={monoSx}>
                          {formatCurrency(item.amount, "RWF")} ({item.sharePct}%)
                        </Typography>
                      </Stack>
                      <Box sx={{ height: 8, borderRadius: 4, bgcolor: "action.hover", overflow: "hidden" }}>
                        <Box
                          sx={{
                            height: "100%",
                            width: `${Math.max(4, Math.min(100, (item.amount / maxLineItemAmount) * 100))}%`,
                            bgcolor: "primary.main",
                            borderRadius: 4,
                          }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        {item.notes}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            {/* Side-by-Side City Comparator & Inflation Projection */}
            <Grid container spacing={2.5}>
              <Grid item xs={12} md={7}>
                <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                      <Typography variant="subtitle1" fontWeight={700}>
                        8-City Comparison (Same Household)
                      </Typography>
                      <TextField
                        size="small"
                        select
                        label="Compare With"
                        value={compareCityId}
                        onChange={(e) => setCompareCityId(e.target.value)}
                        sx={{ minWidth: 145 }}
                      >
                        {RWANDA_LOCATIONS.map((c) => (
                          <MenuItem key={c.id} value={c.id}>
                            {c.shortName}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Stack>

                    <Stack spacing={1.25} sx={{ mb: 2 }}>
                      {result.cityComparisons.map((city) => {
                        const isSelected = city.id === result.location.id;
                        const isCompared = city.id === compareCityId;
                        return (
                          <Box key={city.id}>
                            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.35 }}>
                              <Typography
                                variant="caption"
                                fontWeight={isSelected || isCompared ? 700 : 500}
                                color={isSelected ? "primary.main" : "text.primary"}
                              >
                                {city.shortName}
                                {isSelected ? " (Selected)" : isCompared ? " (Comparison)" : ""}
                              </Typography>
                              <Typography variant="caption" fontWeight={700} sx={monoSx}>
                                {formatCurrency(city.totalLivingExpenses, "RWF")}
                              </Typography>
                            </Stack>
                            <Box sx={{ height: 7, borderRadius: 4, bgcolor: "action.hover", overflow: "hidden" }}>
                              <Box
                                sx={{
                                  height: "100%",
                                  width: `${Math.max(8, (city.totalLivingExpenses / maxCityExpense) * 100)}%`,
                                  bgcolor: isSelected ? "primary.main" : isCompared ? "success.main" : "text.disabled",
                                  borderRadius: 4,
                                }}
                              />
                            </Box>
                          </Box>
                        );
                      })}
                    </Stack>

                    {comparisonCity && comparisonCity.id !== result.location.id && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Moving from <strong>{result.location.shortName}</strong> to{" "}
                        <strong>{comparisonCity.shortName}</strong> changes net monthly spend by{" "}
                        <strong style={monoSx}>
                          {comparisonCity.deltaPct > 0 ? `+${comparisonCity.deltaPct}%` : `${comparisonCity.deltaPct}%`}
                        </strong>{" "}
                        ({formatCurrency(comparisonCity.totalLivingExpenses - result.totalLivingExpenses, "RWF")}/mo).
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={5}>
                <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                      3-Year Rwanda Inflation Forecast
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
                      {cpiState.isLive
                        ? `Live World Bank CPI (${cpiState.year}): ${cpiState.ratePct}%/yr`
                        : `Baseline Rwanda CPI (${cpiState.year}): ${cpiState.ratePct}%/yr`}
                    </Typography>

                    <Stack spacing={1.25} divider={<Divider />}>
                      {inflationForecast.map((row) => (
                        <Stack key={row.yearOffset} direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" fontWeight={600}>
                            {row.label}
                          </Typography>
                          <Box sx={{ textAlign: "right" }}>
                            <Typography variant="body2" fontWeight={700} sx={monoSx}>
                              {formatCurrency(row.monthlyRwf, "RWF")}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={monoSx}>
                              {formatCurrency(row.monthlyRwf, currency, fxState.rates)}
                            </Typography>
                          </Box>
                        </Stack>
                      ))}
                    </Stack>

                    <Divider sx={{ my: 2 }} />
                    <Button
                      fullWidth
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/cost-of-living-rwanda-salary`}
                      variant="outlined"
                      endIcon={<ArrowForwardIcon />}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Read Full 2026 Rwanda Salary Guide
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Stack>
        </Grid>
      </Grid>

      {/* Money-Saving Tips + Related Salary Tools */}
      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={7}>
          <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider", bgcolor: "action.hover" }}>
            <CardContent sx={{ p: 2.75 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Practical Rwanda Cost-Optimization Tips
              </Typography>
              {(tool?.tips || []).map((tip, idx) => (
                <Typography key={idx} variant="body2" color="text.secondary" sx={{ mb: 0.9, lineHeight: 1.65 }}>
                  <CheckCircleIcon sx={{ fontSize: 15, color: "#188038", mr: 0.8, verticalAlign: "text-bottom" }} />
                  {tip}
                </Typography>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
            <CardContent sx={{ p: 2.75 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Companion Salary & Tax Calculators
              </Typography>
              <Stack spacing={1.5}>
                {related.map((item) => (
                  <Box key={item.slug} sx={{ pb: 1, borderBottom: "1px solid", borderColor: "divider", "&:last-of-type": { borderBottom: "none", pb: 0 } }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {item.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                      {item.description?.slice(0, 100)}…
                    </Typography>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}/${item.slug}`}
                      size="small"
                      endIcon={<ArrowForwardIcon />}
                      sx={{ p: 0, textTransform: "none", fontWeight: 700 }}
                    >
                      Open tool
                    </Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Verified Books, Apps, Open-Source Projects & Live Open APIs */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          Books, Rwanda Apps, Open-Source Finance Tools & Live APIs
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Recommended personal-finance literature, daily cashless apps in Rwanda, open-source self-hosted alternatives, and public macroeconomic endpoints powering this tool.
        </Typography>

        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <MenuBookOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Books to Master Salary & Cashflow
                  </Typography>
                </Stack>
                <Stack spacing={1.5} divider={<Divider />}>
                  {RWANDA_FINANCE_RESOURCES.books.map((book) => (
                    <Box key={book.title}>
                      <MuiLink
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 0.5 }}
                      >
                        {book.title} <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </MuiLink>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {book.author} · {book.focus}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                        {book.whyRwanda}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <PhoneAndroidOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Essential Apps in Rwanda
                  </Typography>
                </Stack>
                <Stack spacing={1.5} divider={<Divider />}>
                  {RWANDA_FINANCE_RESOURCES.apps.map((app) => (
                    <Box key={app.name}>
                      <MuiLink
                        href={app.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 0.5 }}
                      >
                        {app.name} <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </MuiLink>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {app.platform} · {app.purpose}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                        {app.detail}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <CodeOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Open-Source Personal Finance Projects
                  </Typography>
                </Stack>
                <Stack spacing={1.5} divider={<Divider />}>
                  {RWANDA_FINANCE_RESOURCES.openSource.map((repo) => (
                    <Box key={repo.name}>
                      <MuiLink
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 0.5 }}
                      >
                        {repo.name} <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </MuiLink>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {repo.license}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                        {repo.description}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 2.5, borderColor: "divider" }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                  <ApiOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    Live Public APIs & Regulatory Sources
                  </Typography>
                </Stack>
                <Stack spacing={1.5} divider={<Divider />}>
                  {RWANDA_FINANCE_RESOURCES.apis.map((api) => (
                    <Box key={api.name}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {api.name}
                      </Typography>
                      <Typography variant="caption" color="primary.main" display="block" sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>
                        {api.endpoint}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                        {api.auth} — {api.usage}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default RwandaCostOfLivingWorkspace;
