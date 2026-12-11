import "leaflet/dist/leaflet.css";
import * as React from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

import {
  CURRENCY_FORMAT_RWF,
  CURRENCY_FORMAT_USD,
  formatCompactRwf,
} from "../../utils/ibibanzaUtils";

const RWANDA_CENTER = [-1.95, 30.06];

const QUICK_HUBS = [
  { id: "all", label: "All Rwanda", center: [-1.95, 30.06], zoom: 9 },
  { id: "kigali", label: "Kigali", center: [-1.945, 30.09], zoom: 12 },
  { id: "bugesera", label: "Bugesera", center: [-2.195, 30.105], zoom: 12 },
  { id: "rwamagana", label: "Rwamagana", center: [-1.93, 30.44], zoom: 12 },
  { id: "musanze", label: "Musanze", center: [-1.5, 29.635], zoom: 12 },
  { id: "rubavu", label: "Rubavu", center: [-1.69, 29.27], zoom: 12 },
];

const getPlotPinColor = (plot) => {
  if (plot?.isFeatured) return "#b45309";
  if (String(plot?.zoningType || "").includes("Commercial")) return "#441da0";
  if (String(plot?.zoningType || "").includes("Industrial")) return "#0284c7";
  return "#137333";
};

const createPlotDivIcon = (plot, isSelected) => {
  const color = getPlotPinColor(plot);
  const priceTag = formatCompactRwf(plot?.priceRwf).replace(" RWF", "");
  const featuredRing = plot?.isFeatured ? "2px solid #fbbf24" : "2px solid #ffffff";
  const scale = isSelected ? "scale(1.12)" : "scale(1)";

  return L.divIcon({
    className: "ibibanza-plot-marker",
    html:
      `<div style="display:inline-flex;flex-direction:column;align-items:center;transform:${scale};transition:transform 0.16s ease;">` +
      `<div style="background:${color};color:#ffffff;font-weight:800;font-size:11.5px;line-height:1;padding:6px 9px;border-radius:8px;border:${featuredRing};box-shadow:0 6px 16px rgba(15,23,42,0.34);white-space:nowrap;font-variant-numeric:tabular-nums;">` +
      `${priceTag}` +
      `</div>` +
      `<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${color};margin-top:-1px;"></div>` +
      `</div>`,
    iconSize: [74, 34],
    iconAnchor: [37, 32],
    popupAnchor: [0, -30],
  });
};

const PlotMapViewportController = ({ plots, focusPlot, hubTarget }) => {
  const map = useMap();
  const lastFocusRef = React.useRef("");
  const lastHubRef = React.useRef("");
  const initializedRef = React.useRef(false);

  React.useEffect(() => {
    if (!initializedRef.current && plots.length > 0) {
      initializedRef.current = true;
      const bounds = L.latLngBounds(plots.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, {
        paddingTopLeft: [28, 60],
        paddingBottomRight: [28, 60],
        maxZoom: 11,
      });
    }
  }, [map, plots]);

  React.useEffect(() => {
    if (!focusPlot?.lat || !focusPlot?.lng) return;
    const key = `${focusPlot.id}-${focusPlot.ts || ""}`;
    if (lastFocusRef.current === key) return;
    lastFocusRef.current = key;
    map.flyTo([focusPlot.lat, focusPlot.lng], 15, { duration: 0.75 });
  }, [map, focusPlot]);

  React.useEffect(() => {
    if (!hubTarget?.center) return;
    const key = `${hubTarget.id}-${hubTarget.ts || ""}`;
    if (lastHubRef.current === key) return;
    lastHubRef.current = key;
    if (hubTarget.id === "all" && plots.length > 1) {
      const bounds = L.latLngBounds(plots.map((p) => [p.lat, p.lng]));
      map.flyToBounds(bounds, {
        paddingTopLeft: [28, 60],
        paddingBottomRight: [28, 60],
        maxZoom: 11,
        duration: 0.75,
      });
    } else {
      map.flyTo(hubTarget.center, hubTarget.zoom || 11, { duration: 0.75 });
    }
  }, [map, hubTarget, plots]);

  return null;
};

const PlotMarkerItem = React.memo(function PlotMarkerItem({
  plot,
  isSelected,
  onSelectPlot,
  onRequestViewing,
  onRegisterMarker,
}) {
  const position = React.useMemo(() => [plot.lat, plot.lng], [plot.lat, plot.lng]);
  const icon = React.useMemo(
    () => createPlotDivIcon(plot, isSelected),
    [plot, isSelected]
  );

  const setRef = React.useCallback(
    (instance) => {
      onRegisterMarker?.(plot.id, instance);
    },
    [onRegisterMarker, plot.id]
  );

  return (
    <Marker
      ref={setRef}
      position={position}
      icon={icon}
      eventHandlers={{
        click: () => onSelectPlot?.(plot),
      }}
    >
      <Popup>
        <Box sx={{ minWidth: 235, maxWidth: 290 }} data-testid={`plot-popup-${plot.id}`}>
          <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.35, mb: 0.5 }}>
            {plot.title}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "flex", alignItems: "center", gap: 0.4, mb: 0.75 }}
          >
            <LocationOnIcon sx={{ fontSize: 14 }} />
            {plot.sectorAddress}, {plot.district}
          </Typography>

          <Box
            sx={{
              p: 1,
              borderRadius: 1.5,
              bgcolor: "action.hover",
              mb: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <Typography variant="body2" fontWeight={900} color="primary.main">
              {CURRENCY_FORMAT_RWF(plot.priceRwf)}{" "}
              <Typography component="span" variant="caption" color="text.secondary">
                ({CURRENCY_FORMAT_USD(plot.priceRwf)})
              </Typography>
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {Number(plot.plotSizeSqm || 0).toLocaleString("en-US")} m² ·{" "}
              {CURRENCY_FORMAT_RWF(plot.pricePerSqmRwf)}/m² · {plot.zoningType}
            </Typography>
          </Box>

          <Typography
            variant="caption"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "#137333",
              fontWeight: 700,
              mb: 1,
            }}
          >
            <VerifiedOutlinedIcon sx={{ fontSize: 14 }} />
            UPI {plot.upiMasked || "Verified"} · Commission-Protected ({plot.commissionPct || 4}%)
          </Typography>

          <Button
            type="button"
            variant="contained"
            size="small"
            fullWidth
            startIcon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
            onClick={() => onRequestViewing?.(plot)}
            sx={{
              textTransform: "none",
              fontWeight: 800,
              borderRadius: "8px !important",
              bgcolor: "#441da0",
            }}
          >
            Request Viewing &amp; Intro
          </Button>
        </Box>
      </Popup>
    </Marker>
  );
});

const IbibanzaMap = ({
  plots = [],
  selectedPlotId = "",
  focusPlot = null,
  onSelectPlot,
  onRequestViewing,
  height = 500,
}) => {
  const [hubTarget, setHubTarget] = React.useState(null);
  const [mapMode, setMapMode] = React.useState("satellite");
  const markersRef = React.useRef(new Map());

  const handleRegisterMarker = React.useCallback((id, marker) => {
    if (!id) return;
    if (marker) markersRef.current.set(id, marker);
    else markersRef.current.delete(id);
  }, []);

  React.useEffect(() => {
    if (!focusPlot?.id) return;
    const marker = markersRef.current.get(focusPlot.id);
    if (marker && typeof marker.openPopup === "function") {
      const timer = setTimeout(() => {
        try {
          marker.openPopup();
        } catch {
          // ignore if unmounted
        }
      }, 450);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [focusPlot]);

  return (
    <Box
      data-testid="ibibanza-interactive-map"
      data-map-mode={mapMode}
      sx={{
        position: "relative",
        borderRadius: 2.5,
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        bgcolor: mapMode === "satellite" ? "#0b191e" : "#eef2f6",
        height,
      }}
    >
      {/* Street vs Satellite Switcher */}
      <Stack
        direction="row"
        spacing={0.5}
        sx={{
          position: "absolute",
          top: 12,
          left: 54,
          zIndex: 1001,
          p: 0.4,
          borderRadius: 2,
          bgcolor: "rgba(15, 23, 42, 0.84)",
          backdropFilter: "blur(6px)",
          boxShadow: "0 4px 12px rgba(15,23,42,0.22)",
        }}
      >
        <Button
          type="button"
          size="small"
          onClick={() => setMapMode("street")}
          data-testid="map-layer-street-btn"
          sx={{
            minWidth: 0,
            px: 1.15,
            py: 0.35,
            fontSize: 11.5,
            fontWeight: 800,
            textTransform: "none",
            borderRadius: "6px !important",
            bgcolor: mapMode === "street" ? "#ffffff" : "transparent",
            color: mapMode === "street" ? "#1e1b4b" : "#f8fafc",
            "&:hover": {
              bgcolor: mapMode === "street" ? "#f8fafc" : "rgba(255,255,255,0.14)",
            },
          }}
        >
          Street Map
        </Button>
        <Button
          type="button"
          size="small"
          onClick={() => setMapMode("satellite")}
          data-testid="map-layer-satellite-btn"
          sx={{
            minWidth: 0,
            px: 1.15,
            py: 0.35,
            fontSize: 11.5,
            fontWeight: 800,
            textTransform: "none",
            borderRadius: "6px !important",
            bgcolor: mapMode === "satellite" ? "#fbbf24" : "transparent",
            color: mapMode === "satellite" ? "#111827" : "#f8fafc",
            "&:hover": {
              bgcolor: mapMode === "satellite" ? "#f59e0b" : "rgba(255,255,255,0.14)",
            },
          }}
        >
          Satellite
        </Button>
      </Stack>

      {/* District Quick-Jump Bar */}
      <Stack
        direction="row"
        spacing={0.75}
        sx={{
          position: "absolute",
          top: { xs: 54, sm: 12 },
          right: 12,
          left: { xs: 12, sm: "auto" },
          zIndex: 1000,
          flexWrap: "wrap",
          gap: 0.75,
          justifyContent: { xs: "flex-start", sm: "flex-end" },
          pointerEvents: "auto",
        }}
      >
        {QUICK_HUBS.map((hub) => {
          const active = hubTarget?.id === hub.id;
          return (
            <Button
              key={hub.id}
              type="button"
              size="small"
              variant={active ? "contained" : "outlined"}
              onClick={() => setHubTarget({ ...hub, ts: Date.now() })}
              sx={(theme) => ({
                minWidth: 0,
                px: 1.25,
                py: 0.45,
                fontSize: 12,
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "8px !important",
                boxShadow: "0 4px 12px rgba(15,23,42,0.16)",
                bgcolor: active
                  ? "#441da0"
                  : theme.palette.mode === "dark"
                    ? "rgba(15, 23, 42, 0.92)"
                    : "rgba(255, 255, 255, 0.95)",
                color: active
                  ? "#ffffff"
                  : theme.palette.mode === "dark"
                    ? "#f8fafc"
                    : "#1e1b4b",
                borderColor: "divider",
                "&:hover": {
                  bgcolor: active ? "#351580" : "background.paper",
                },
              })}
            >
              {hub.label}
            </Button>
          );
        })}
      </Stack>

      <MapContainer
        center={RWANDA_CENTER}
        zoom={9}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        {mapMode === "satellite" ? (
          <TileLayer
            attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        ) : (
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}
        <PlotMapViewportController
          plots={plots}
          focusPlot={focusPlot}
          hubTarget={hubTarget}
        />
        {plots.map((plot) => (
          <PlotMarkerItem
            key={plot.id}
            plot={plot}
            isSelected={plot.id === selectedPlotId}
            onSelectPlot={onSelectPlot}
            onRequestViewing={onRequestViewing}
            onRegisterMarker={handleRegisterMarker}
          />
        ))}
      </MapContainer>

      {/* Clean Legend */}
      <Box
        sx={(theme) => ({
          position: "absolute",
          bottom: 12,
          left: 12,
          zIndex: 999,
          px: 1.5,
          py: 0.85,
          borderRadius: 2,
          bgcolor:
            theme.palette.mode === "dark"
              ? "rgba(15, 23, 42, 0.9)"
              : "rgba(255, 255, 255, 0.94)",
          border: "1px solid",
          borderColor: "divider",
          backdropFilter: "blur(6px)",
        })}
      >
        <Typography variant="caption" fontWeight={700} sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
          <span style={{ color: "#137333" }}>● Residential</span>
          <span style={{ color: "#441da0" }}>● Commercial</span>
          <span style={{ color: "#b45309" }}>● Featured / Video</span>
          <span style={{ color: "#0284c7" }}>● Industrial</span>
        </Typography>
      </Box>
    </Box>
  );
};

export default IbibanzaMap;
