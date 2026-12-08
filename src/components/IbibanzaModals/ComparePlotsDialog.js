import * as React from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import DownloadIcon from "@mui/icons-material/Download";
import LocationOnIcon from "@mui/icons-material/LocationOn";

import {
  CURRENCY_FORMAT_RWF,
  CURRENCY_FORMAT_USD,
  buildComparisonCsv,
  calculatePlotCommissionEconomics,
  evaluatePlotValueScore,
} from "../../utils/ibibanzaUtils";

const ComparePlotsDialog = ({ plots = [], open, onClose, onSelectPlotForMap, onRequestViewing }) => {
  const handleDownloadCsv = () => {
    const csv = buildComparisonCsv(plots);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "imyanya-ibibanza-comparison.csv";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog
      open={Boolean(open && plots.length > 0)}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      aria-labelledby="compare-plots-dialog-title"
    >
      <DialogTitle
        id="compare-plots-dialog-title"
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
          <CompareArrowsIcon color="primary" />
          <Box>
            <Typography variant="h6" fontWeight={800}>
              Side-by-Side Ibibanza Parcel Comparison ({plots.length})
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Compare asking price, RWF/m² value score, zoning, NLA transfer fees &amp; Imyanya commission.
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            type="button"
            size="small"
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadCsv}
            data-testid="export-compare-csv-btn"
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "8px !important" }}
          >
            Export CSV
          </Button>
          <IconButton onClick={onClose} aria-label="Close plot comparison modal" size="small">
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.5 }} data-testid="compare-plots-dialog-content">
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small" sx={{ fontVariantNumeric: "tabular-nums" }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell sx={{ fontWeight: 800, minWidth: 165 }}>Criteria</TableCell>
                {plots.map((plot) => (
                  <TableCell key={plot.id} sx={{ fontWeight: 800, minWidth: 210 }}>
                    <Typography variant="subtitle2" fontWeight={900} sx={{ lineHeight: 1.3 }}>
                      {plot.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {plot.district} · {plot.sectorAddress}
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Asking Price (RWF / USD)</TableCell>
                {plots.map((plot) => (
                  <TableCell key={plot.id}>
                    <Typography variant="body2" fontWeight={900} color="primary.main">
                      {CURRENCY_FORMAT_RWF(plot.priceRwf)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {CURRENCY_FORMAT_USD(plot.priceRwf)}
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Plot Size &amp; Price / m²</TableCell>
                {plots.map((plot) => {
                  const score = evaluatePlotValueScore(plot);
                  return (
                    <TableCell key={plot.id}>
                      <Typography variant="body2" fontWeight={800}>
                        {Number(plot.plotSizeSqm || 0).toLocaleString("en-US")} m²
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                        {CURRENCY_FORMAT_RWF(plot.pricePerSqmRwf)} / m²
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={800}
                        color={score.tone === "success" ? "success.main" : score.tone === "warning" ? "warning.dark" : "primary.main"}
                      >
                        {score.badgeLabel} ({score.growthLabel})
                      </Typography>
                    </TableCell>
                  );
                })}
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Zoning &amp; Road Access</TableCell>
                {plots.map((plot) => (
                  <TableCell key={plot.id}>
                    <Typography variant="body2" fontWeight={700}>
                      {plot.zoningType}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {plot.roadAccess}
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Utilities &amp; UPI Status</TableCell>
                {plots.map((plot) => (
                  <TableCell key={plot.id}>
                    <Typography variant="caption" fontWeight={800} color="success.main" sx={{ display: "block" }}>
                      UPI {plot.upiMasked || "Verified at Viewing"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {Array.isArray(plot.utilities) ? plot.utilities.join(" · ") : "-"}
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Closing Commission &amp; NLA Fee</TableCell>
                {plots.map((plot) => {
                  const econ = calculatePlotCommissionEconomics({
                    askingPriceRwf: plot.priceRwf,
                    commissionPct: plot.commissionPct || 4,
                    plotSizeSqm: plot.plotSizeSqm,
                  });
                  return (
                    <TableCell key={plot.id}>
                      <Typography variant="body2" fontWeight={800}>
                        {econ.commissionPct}% ({CURRENCY_FORMAT_RWF(econ.commissionEarnedRwf)})
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Est. NLA Transfer: {CURRENCY_FORMAT_RWF(econ.estimatedRdbTitleTransferFeeRwf)}
                      </Typography>
                    </TableCell>
                  );
                })}
              </TableRow>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Next Step</TableCell>
                {plots.map((plot) => (
                  <TableCell key={plot.id}>
                    <Stack direction="row" spacing={0.75}>
                      <Button
                        type="button"
                        size="small"
                        variant="contained"
                        onClick={() => {
                          onClose?.();
                          onRequestViewing?.(plot);
                        }}
                        sx={{ textTransform: "none", fontWeight: 800, borderRadius: "6px !important", bgcolor: "#441da0" }}
                      >
                        Inquire / Bid
                      </Button>
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        startIcon={<LocationOnIcon sx={{ fontSize: 14 }} />}
                        onClick={() => {
                          onClose?.();
                          onSelectPlotForMap?.(plot);
                        }}
                        sx={{ textTransform: "none", fontWeight: 700, borderRadius: "6px !important" }}
                      >
                        Map
                      </Button>
                    </Stack>
                  </TableCell>
                ))}
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
    </Dialog>
  );
};

export default ComparePlotsDialog;
