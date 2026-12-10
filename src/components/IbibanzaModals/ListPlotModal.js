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
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import Map from "../Map";
import MomoPayQrCard from "../HelpToApply/MomoPayQrCard";
import toastMessages from "../../utils/toastMessages";
import {
  CURRENCY_FORMAT_RWF,
  CURRENCY_FORMAT_USD,
  DISTRICT_COORDS_LOOKUP,
  PLOT_LISTING_PACKAGES,
  PLOT_UTILITIES_OPTIONS,
  PLOT_ZONING_OPTIONS,
  RWANDA_PLOT_DISTRICTS,
  calculatePlotCommissionEconomics,
} from "../../utils/ibibanzaUtils";
import { submitNewLandPlot } from "../../services/ibibanzaService";

const DEFAULT_DRAFT = {
  title: "",
  district: "Gasabo",
  sectorAddress: "",
  zoningType: "Residential Plot",
  plotSizeSqm: "500",
  priceRwf: "30000000",
  lat: DISTRICT_COORDS_LOOKUP.Gasabo.lat,
  lng: DISTRICT_COORDS_LOOKUP.Gasabo.lng,
  upiNumber: "",
  utilities: ["REG Electricity", "WASAC Water", "UPI Digital Title"],
  listingPackage: "commission-only",
  commissionPct: 4,
  summary: "",
  sellerName: "",
  sellerPhone: "",
  sellerEmail: "",
  paymentTxId: "",
  agreedCommission: false,
};

const ListPlotModal = ({ open, onClose, onCreated, prefill = null }) => {
  const [draft, setDraft] = React.useState(DEFAULT_DRAFT);
  const [errors, setErrors] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedResult, setSubmittedResult] = React.useState(null);

  React.useEffect(() => {
    if (open && prefill) {
      setDraft((prev) => ({
        ...prev,
        sellerName: prev.sellerName || prefill.fullName || "",
        sellerPhone: prev.sellerPhone || prefill.phone || "",
        sellerEmail: prev.sellerEmail || prefill.email || "",
      }));
    }
  }, [open, prefill]);

  const selectedPkg =
    PLOT_LISTING_PACKAGES.find((p) => p.id === draft.listingPackage) ||
    PLOT_LISTING_PACKAGES[0];

  const economics = calculatePlotCommissionEconomics({
    askingPriceRwf: draft.priceRwf,
    commissionPct: draft.commissionPct,
    upfrontFeeRwf: selectedPkg.upfrontFeeRwf,
    plotSizeSqm: draft.plotSizeSqm,
  });

  const handleClose = () => {
    setErrors({});
    setSubmittedResult(null);
    onClose?.();
  };

  const handleDistrictChange = (district) => {
    const coords = DISTRICT_COORDS_LOOKUP[district];
    setDraft((prev) => ({
      ...prev,
      district,
      lat: coords ? coords.lat : prev.lat,
      lng: coords ? coords.lng : prev.lng,
    }));
  };

  const handlePackageSelect = (pkg) => {
    setDraft((prev) => ({
      ...prev,
      listingPackage: pkg.id,
      commissionPct: pkg.commissionPct,
    }));
  };

  const handleToggleUtility = (util) => {
    setDraft((prev) => {
      const exists = prev.utilities.includes(util);
      return {
        ...prev,
        utilities: exists
          ? prev.utilities.filter((u) => u !== util)
          : [...prev.utilities, util],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (selectedPkg.upfrontFeeRwf > 0 && String(draft.paymentTxId || "").trim().length < 4) {
      nextErrors.paymentTxId = `Pay ${CURRENCY_FORMAT_RWF(
        selectedPkg.upfrontFeeRwf
      )} via MoMo Pay 156833 first and enter your Transaction ID.`;
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toastMessages.warn("Please pay the upfront spotlight package or switch to 0 RWF Commission-Only.");
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const res = await submitNewLandPlot(draft);
      setSubmittedResult(res);
      toastMessages.success("Plot pinned on Ibibanza Map with commission mandate registered.");
      onCreated?.(res.plot);
      setDraft({
        ...DEFAULT_DRAFT,
        sellerName: prefill?.fullName || "",
        sellerPhone: prefill?.phone || "",
        sellerEmail: prefill?.email || "",
      });
    } catch (err) {
      if (err?.fieldErrors) {
        setErrors(err.fieldErrors);
      }
      toastMessages.error(err?.message || "Please check highlighted plot details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      aria-labelledby="list-plot-dialog-title"
    >
      <DialogTitle
        id="list-plot-dialog-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid",
          borderColor: "divider",
          py: 1.75,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <AddLocationAltOutlinedIcon color="primary" />
          <Box>
            <Typography variant="h6" fontWeight={800}>
              List Plot / Spot (Ibibanza) on Commission
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Private owner contacts stay protected behind Imyanya brokerage so your commission deal closes cleanly.
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={handleClose} aria-label="Close list plot modal" size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }}>
        {submittedResult ? (
          <Stack spacing={2.5} sx={{ py: 2 }} data-testid="plot-submitted-confirmation">
            <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
              <Typography variant="subtitle1" fontWeight={800}>
                Plot Listed &amp; Commission Mandate Active ({submittedResult.refCode})
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Your plot &ldquo;{submittedResult.plot.title}&rdquo; is now pinned on the interactive Ibibanza map. Qualified buyers contact Imyanya Commission Desk directly so your private number is protected and our {submittedResult.plot.commissionPct}% sale commission stays registered.
              </Typography>
            </Alert>
            <Stack direction="row" spacing={1.5} justifyContent="flex-end">
              <Button
                variant="outlined"
                onClick={() => setSubmittedResult(null)}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
              >
                List Another Plot
              </Button>
              <Button
                variant="contained"
                onClick={handleClose}
                sx={{ textTransform: "none", fontWeight: 800, borderRadius: "8px !important" }}
              >
                View Plot on Map
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Plot Headline"
                    placeholder="e.g. 500 m² Corner Plot near Rusororo Tarmac"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    error={Boolean(errors.title)}
                    helperText={errors.title}
                    inputProps={{ "data-testid": "list-plot-title-input" }}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    select
                    required
                    size="small"
                    label="District"
                    value={draft.district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    error={Boolean(errors.district)}
                    helperText={errors.district}
                  >
                    {RWANDA_PLOT_DISTRICTS.map((d) => (
                      <MenuItem key={d} value={d}>
                        {d}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Sector / Cell / Landmark"
                    placeholder="e.g. Kinyinya, Murama Cell (200m to tarmac)"
                    value={draft.sectorAddress}
                    onChange={(e) => setDraft({ ...draft, sectorAddress: e.target.value })}
                    error={Boolean(errors.sectorAddress)}
                    helperText={errors.sectorAddress}
                    inputProps={{ "data-testid": "list-plot-sector-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    required
                    size="small"
                    label="Zoning / Property Type"
                    value={draft.zoningType}
                    onChange={(e) => setDraft({ ...draft, zoningType: e.target.value })}
                  >
                    {PLOT_ZONING_OPTIONS.map((z) => (
                      <MenuItem key={z} value={z}>
                        {z}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    type="number"
                    size="small"
                    label="Plot Size (m²)"
                    value={draft.plotSizeSqm}
                    onChange={(e) => setDraft({ ...draft, plotSizeSqm: e.target.value })}
                    error={Boolean(errors.plotSizeSqm)}
                    helperText={errors.plotSizeSqm}
                    inputProps={{ "data-testid": "list-plot-size-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    type="number"
                    size="small"
                    label="Asking Price (RWF)"
                    value={draft.priceRwf}
                    onChange={(e) => setDraft({ ...draft, priceRwf: e.target.value })}
                    error={Boolean(errors.priceRwf)}
                    helperText={
                      errors.priceRwf ||
                      `${CURRENCY_FORMAT_USD(draft.priceRwf)} · ${CURRENCY_FORMAT_RWF(
                        economics.pricePerSqmRwf
                      )}/m²`
                    }
                    inputProps={{ "data-testid": "list-plot-price-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="UPI Parcel Number (Masked Publicly)"
                    placeholder="e.g. 1/02/09/03/4512"
                    value={draft.upiNumber}
                    onChange={(e) => setDraft({ ...draft, upiNumber: e.target.value })}
                    helperText="Last parcel suffix stays hidden from public scraping."
                  />
                </Grid>
              </Grid>

              {/* Clickable Map Pin Picker */}
              <Box>
                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.5 }}>
                  Click or Drag Pin on the Rwanda Map ({Number(draft.lat).toFixed(4)}, {Number(draft.lng).toFixed(4)})
                </Typography>
                <Map
                  editable
                  height={230}
                  zoom={12}
                  latitude={draft.lat}
                  longitude={draft.lng}
                  onLocationChange={({ lat, lng }) =>
                    setDraft((prev) => ({
                      ...prev,
                      lat: Number(lat.toFixed(5)),
                      lng: Number(lng.toFixed(5)),
                    }))
                  }
                />
                {errors.coordinates && (
                  <Typography variant="caption" color="error">
                    {errors.coordinates}
                  </Typography>
                )}
              </Box>

              {/* Utilities & Features */}
              <Box>
                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.75 }}>
                  Verified Access &amp; Utilities
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {PLOT_UTILITIES_OPTIONS.map((util) => {
                    const checked = draft.utilities.includes(util);
                    return (
                      <Button
                        key={util}
                        type="button"
                        size="small"
                        variant={checked ? "contained" : "outlined"}
                        onClick={() => handleToggleUtility(util)}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          fontSize: 12,
                          borderRadius: "8px !important",
                        }}
                      >
                        {checked ? `✓ ${util}` : util}
                      </Button>
                    );
                  })}
                </Stack>
              </Box>

              <TextField
                fullWidth
                required
                multiline
                minRows={2}
                size="small"
                label="Plot Description, Road & Surroundings"
                placeholder="Describe slope, tarmac distance, zoning, surrounding houses, or rental income..."
                value={draft.summary}
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                error={Boolean(errors.summary)}
                helperText={errors.summary}
                inputProps={{ "data-testid": "list-plot-summary-input" }}
              />

              <Divider />

              {/* Listing & Commission Package Selector */}
              <Box>
                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                  Choose Listing &amp; Imyanya Commission Tier
                </Typography>
                <Grid container spacing={1.5}>
                  {PLOT_LISTING_PACKAGES.map((pkg) => {
                    const active = draft.listingPackage === pkg.id;
                    return (
                      <Grid item xs={12} md={4} key={pkg.id}>
                        <Paper
                          variant="outlined"
                          component="button"
                          type="button"
                          onClick={() => handlePackageSelect(pkg)}
                          sx={{
                            width: "100%",
                            height: "100%",
                            textAlign: "left",
                            p: 1.5,
                            cursor: "pointer",
                            borderRadius: 2,
                            borderWidth: active ? 2 : 1,
                            borderColor: active ? "primary.main" : "divider",
                            bgcolor: active ? "action.selected" : "background.paper",
                          }}
                        >
                          <Typography variant="subtitle2" fontWeight={800}>
                            {pkg.label}
                          </Typography>
                          <Typography
                            variant="body2"
                            fontWeight={900}
                            color="primary.main"
                            sx={{ mt: 0.35, fontVariantNumeric: "tabular-nums" }}
                          >
                            {pkg.commissionRangeLabel}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5, lineHeight: 1.45 }}>
                            {pkg.summary}
                          </Typography>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>

                {/* Live Commission Economics Strip */}
                <Paper
                  variant="outlined"
                  sx={{
                    mt: 1.5,
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Grid container spacing={1.5}>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        Upfront Boost Fee
                      </Typography>
                      <Typography variant="subtitle2" fontWeight={800}>
                        {CURRENCY_FORMAT_RWF(economics.upfrontFeeRwf)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        Agreed Sale Commission ({economics.commissionPct}%)
                      </Typography>
                      <Typography variant="subtitle2" fontWeight={800} color="warning.dark">
                        {CURRENCY_FORMAT_RWF(economics.commissionEarnedRwf)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        Seller Net at Closing
                      </Typography>
                      <Typography variant="subtitle2" fontWeight={800} color="success.main">
                        {CURRENCY_FORMAT_RWF(economics.netToSellerRwf)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <TextField
                        type="number"
                        size="small"
                        label="Commission %"
                        value={draft.commissionPct}
                        inputProps={{ min: 2, max: 10, step: 0.5 }}
                        onChange={(e) =>
                          setDraft({ ...draft, commissionPct: Number(e.target.value || 4) })
                        }
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Box>

              {selectedPkg.upfrontFeeRwf > 0 && (
                <Stack spacing={1.5}>
                  <MomoPayQrCard amount={selectedPkg.upfrontFeeRwf} compact />
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="MTN MoMo Pay 156833 Transaction ID"
                    placeholder="e.g. MP261208.1205.A4421"
                    value={draft.paymentTxId}
                    onChange={(e) => setDraft({ ...draft, paymentTxId: e.target.value })}
                    error={Boolean(errors.paymentTxId)}
                    helperText={
                      errors.paymentTxId ||
                      "Do NOT enter our inbox for spotlight promotion without paying Merchant 156833 first."
                    }
                  />
                </Stack>
              )}

              {/* Private Seller Contact (Stored only in plotInquiries, never exposed publicly) */}
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Owner / Mandate Name (Private)"
                    value={draft.sellerName}
                    onChange={(e) => setDraft({ ...draft, sellerName: e.target.value })}
                    error={Boolean(errors.sellerName)}
                    helperText={errors.sellerName}
                    inputProps={{ "data-testid": "list-plot-seller-name-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="Owner Phone / WhatsApp (Private)"
                    placeholder="078..."
                    value={draft.sellerPhone}
                    onChange={(e) => setDraft({ ...draft, sellerPhone: e.target.value })}
                    error={Boolean(errors.sellerPhone)}
                    helperText={errors.sellerPhone}
                    inputProps={{ "data-testid": "list-plot-seller-phone-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Owner Email (Optional)"
                    value={draft.sellerEmail}
                    onChange={(e) => setDraft({ ...draft, sellerEmail: e.target.value })}
                    error={Boolean(errors.sellerEmail)}
                    helperText={errors.sellerEmail}
                  />
                </Grid>
              </Grid>

              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(draft.agreedCommission)}
                    onChange={(e) =>
                      setDraft({ ...draft, agreedCommission: e.target.checked })
                    }
                    inputProps={{ "data-testid": "list-plot-commission-checkbox" }}
                  />
                }
                label={
                  <Typography variant="body2" fontWeight={600}>
                    I hold legitimate selling authority for this property and agree to pay Imyanya{" "}
                    <strong>{draft.commissionPct}% commission</strong> when a buyer introduced by Imyanya closes the purchase.
                  </Typography>
                }
              />
              {errors.agreedCommission && (
                <Typography variant="caption" color="error">
                  {errors.agreedCommission}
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
                  data-testid="submit-new-plot-btn"
                  sx={{
                    textTransform: "none",
                    fontWeight: 800,
                    px: 3,
                    borderRadius: "8px !important",
                    bgcolor: "#441da0",
                  }}
                >
                  {submitting
                    ? "Publishing Plot…"
                    : selectedPkg.upfrontFeeRwf > 0
                      ? `Pay ${CURRENCY_FORMAT_RWF(selectedPkg.upfrontFeeRwf)} & Pin Plot`
                      : "Pin Plot on Map (0 RWF Upfront)"}
                </Button>
              </Stack>
            </Stack>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ListPlotModal;
