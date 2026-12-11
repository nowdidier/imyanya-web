import "leaflet/dist/leaflet.css";
import * as React from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import EditRoadIcon from "@mui/icons-material/EditRoad";
import SpeedIcon from "@mui/icons-material/Speed";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import {
  buildBusWhatsAppCheckoutUrl,
  buildDirectCallUrl,
  calculateRouteDistanceKm,
  formatBusRwf,
  formatReadablePhone,
} from "../../utils/busUtils";

const RWANDA_CENTER = [-1.95, 29.92];

const QUICK_CORRIDORS = [
  { id: "all", label: "All Corridors", center: [-1.95, 29.92], zoom: 9 },
  { id: "kigali", label: "Kigali Rapid", center: [-1.95, 30.08], zoom: 12 },
  { id: "musanze-rubavu", label: "Musanze / Rubavu", center: [-1.62, 29.62], zoom: 10 },
  { id: "muhanga-huye", label: "Muhanga / Huye", center: [-2.25, 29.75], zoom: 10 },
  { id: "kayonza", label: "Rwamagana / Kayonza", center: [-1.93, 30.36], zoom: 11 },
];

const getStatusPalette = (trip) => {
  const remaining = Number(trip?.seatsRemaining || 0);
  if (remaining <= 0 || trip?.statusBadge === "full") {
    return { bg: "#dc2626", border: "#fecaca", text: "FULL" };
  }
  if (trip?.statusBadge === "low" || remaining <= 5) {
    return { bg: "#d97706", border: "#fef3c7", text: `${remaining} Left` };
  }
  return { bg: "#059669", border: "#d1fae5", text: `${remaining} Seats` };
};

const getCorridorStroke = (trip, isSelected) => {
  const palette = getStatusPalette(trip);
  if (isSelected) return palette.bg;
  return "#441da0";
};

const createBusDivIcon = (trip, isSelected) => {
  const pal = getStatusPalette(trip);
  const scale = isSelected ? "scale(1.12)" : "scale(1)";
  const ring = isSelected ? "2px solid #fbbf24" : "2px solid #ffffff";

  return L.divIcon({
    className: "imyanya-bus-live-marker",
    html:
      `<div style="display:inline-flex;flex-direction:column;align-items:center;transform:${scale};transition:transform 0.16s ease;">` +
      `<div style="background:${pal.bg};color:#ffffff;font-weight:800;font-size:11px;line-height:1;padding:6px 8px;border-radius:8px;border:${ring};box-shadow:0 6px 16px rgba(15,23,42,0.34);white-space:nowrap;font-variant-numeric:tabular-nums;">` +
      `${trip.routeCode?.split("-").slice(0, 2).join("-")} · ${pal.text}` +
      `</div>` +
      `<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${pal.bg};margin-top:-1px;"></div>` +
      `</div>`,
    iconSize: [110, 34],
    iconAnchor: [55, 32],
    popupAnchor: [0, -30],
  });
};

const MapViewportController = ({ trips, selectedTripId, focusTrip, hubTarget }) => {
  const map = useMap();
  const initializedRef = React.useRef(false);
  const lastFocusRef = React.useRef("");
  const lastHubRef = React.useRef("");

  React.useEffect(() => {
    if (!initializedRef.current && trips.length > 0) {
      initializedRef.current = true;
      const pts = [];
      trips.forEach((t) => {
        (t.waypoints || []).forEach((w) => {
          if (Number.isFinite(w.lat) && Number.isFinite(w.lng)) pts.push([w.lat, w.lng]);
        });
      });
      if (pts.length > 1) {
        map.fitBounds(L.latLngBounds(pts), {
          paddingTopLeft: [28, 56],
          paddingBottomRight: [28, 48],
          maxZoom: 11,
        });
      }
    }
  }, [map, trips]);

  React.useEffect(() => {
    if (!focusTrip?.id) return;
    const key = `${focusTrip.id}-${focusTrip.ts || ""}`;
    if (lastFocusRef.current === key) return;
    lastFocusRef.current = key;
    const pts = (focusTrip.waypoints || [])
      .filter((w) => Number.isFinite(w.lat) && Number.isFinite(w.lng))
      .map((w) => [w.lat, w.lng]);
    if (pts.length > 1) {
      map.flyToBounds(L.latLngBounds(pts), {
        paddingTopLeft: [36, 56],
        paddingBottomRight: [36, 48],
        maxZoom: 12,
        duration: 0.75,
      });
    } else if (focusTrip.currentLat && focusTrip.currentLng) {
      map.flyTo([focusTrip.currentLat, focusTrip.currentLng], 12, { duration: 0.75 });
    }
  }, [map, focusTrip]);

  React.useEffect(() => {
    if (!hubTarget?.center) return;
    const key = `${hubTarget.id}-${hubTarget.ts || ""}`;
    if (lastHubRef.current === key) return;
    lastHubRef.current = key;
    map.flyTo(hubTarget.center, hubTarget.zoom || 10, { duration: 0.75 });
  }, [map, hubTarget]);

  React.useEffect(() => {
    // keep selectedTripId referenced without forcing unexpected re-zoom
  }, [selectedTripId]);

  return null;
};

const RouteDrawClickHandler = ({ drawingMode, onAddDrawnWaypoint }) => {
  useMapEvents({
    click(e) {
      if (!drawingMode || !e?.latlng) return;
      onAddDrawnWaypoint?.({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return null;
};

const BusRoutesMap = ({
  trips = [],
  selectedTripId = "",
  focusTrip = null,
  onSelectTrip,
  onOpenSeatCheckout,
  onOpenStopAlert,
  drawingMode = false,
  onToggleDrawingMode,
  drawnWaypoints = [],
  onAddDrawnWaypoint,
  onUndoDrawnWaypoint,
  onClearDrawnWaypoints,
  height = 460,
}) => {
  const [mapMode, setMapMode] = React.useState("street");
  const [hubTarget, setHubTarget] = React.useState(null);

  const selectedTrip = React.useMemo(
    () => trips.find((t) => t.id === selectedTripId) || trips[0] || null,
    [trips, selectedTripId]
  );

  const drawnDistanceKm = React.useMemo(
    () => calculateRouteDistanceKm(drawnWaypoints),
    [drawnWaypoints]
  );

  return (
    <Box
      data-testid="bus-routes-map"
      data-map-mode={mapMode}
      data-drawing-mode={String(drawingMode)}
      sx={{
        borderRadius: 2.5,
        overflow: "hidden",
        border: "1px solid",
        borderColor: drawingMode ? "warning.main" : "divider",
        bgcolor: "background.paper",
        display: "flex",
        flexDirection: "column",
        height,
      }}
    >
      {/* Clean Non-Overlapping Top Map Toolbar */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1}
        alignItems={{ sm: "center" }}
        justifyContent="space-between"
        sx={{
          px: 1.25,
          py: 0.9,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc"),
          flexShrink: 0,
        }}
      >
        <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button
            type="button"
            size="small"
            onClick={() => setMapMode("street")}
            data-testid="bus-map-street-btn"
            sx={{
              minWidth: 0,
              px: 1.15,
              py: 0.4,
              fontSize: 11.5,
              fontWeight: 800,
              textTransform: "none",
              whiteSpace: "nowrap",
              borderRadius: "6px !important",
              border: "1px solid",
              borderColor: mapMode === "street" ? "#441da0" : "divider",
              bgcolor: mapMode === "street" ? "#441da0" : "background.paper",
              color: mapMode === "street" ? "#ffffff" : "text.primary",
              "&:hover": { bgcolor: mapMode === "street" ? "#351580" : "action.hover" },
            }}
          >
            Street Map
          </Button>
          <Button
            type="button"
            size="small"
            onClick={() => setMapMode("satellite")}
            data-testid="bus-map-satellite-btn"
            sx={{
              minWidth: 0,
              px: 1.15,
              py: 0.4,
              fontSize: 11.5,
              fontWeight: 800,
              textTransform: "none",
              whiteSpace: "nowrap",
              borderRadius: "6px !important",
              border: "1px solid",
              borderColor: mapMode === "satellite" ? "#d97706" : "divider",
              bgcolor: mapMode === "satellite" ? "#fbbf24" : "background.paper",
              color: mapMode === "satellite" ? "#111827" : "text.primary",
              "&:hover": { bgcolor: mapMode === "satellite" ? "#f59e0b" : "action.hover" },
            }}
          >
            Satellite
          </Button>
          {onToggleDrawingMode && (
            <Button
              type="button"
              size="small"
              startIcon={<EditRoadIcon sx={{ fontSize: 14 }} />}
              onClick={onToggleDrawingMode}
              data-testid="bus-map-draw-toggle-btn"
              sx={{
                minWidth: 0,
                px: 1.15,
                py: 0.4,
                fontSize: 11.5,
                fontWeight: 800,
                textTransform: "none",
                whiteSpace: "nowrap",
                borderRadius: "6px !important",
                border: "1px solid",
                borderColor: drawingMode ? "#ea580c" : "divider",
                bgcolor: drawingMode ? "#f97316" : "background.paper",
                color: drawingMode ? "#ffffff" : "text.primary",
                "&:hover": { bgcolor: drawingMode ? "#ea580c" : "action.hover" },
              }}
            >
              {drawingMode ? "Drawing Route (On)" : "Draw Route"}
            </Button>
          )}
        </Stack>

        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {QUICK_CORRIDORS.map((hub) => {
            const active = hubTarget?.id === hub.id;
            return (
              <Button
                key={hub.id}
                type="button"
                size="small"
                variant={active ? "contained" : "outlined"}
                onClick={() => setHubTarget({ ...hub, ts: Date.now() })}
                sx={{
                  minWidth: 0,
                  px: 0.95,
                  py: 0.3,
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                  borderRadius: "6px !important",
                  boxShadow: "none",
                  bgcolor: active ? "#441da0" : "background.paper",
                  color: active ? "#ffffff" : "text.primary",
                  borderColor: active ? "#441da0" : "divider",
                }}
              >
                {hub.label}
              </Button>
            );
          })}
        </Stack>
      </Stack>

      <Box
        sx={{
          position: "relative",
          flex: 1,
          minHeight: 320,
          bgcolor: mapMode === "satellite" ? "#0b191e" : "#eef2f6",
          cursor: drawingMode ? "crosshair" : "grab",
        }}
      >

      {/* Draw Route Floating Status Bar */}
      {drawingMode && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
          data-testid="draw-route-hud"
          sx={{
            position: "absolute",
            bottom: 48,
            left: 12,
            right: 12,
            zIndex: 1002,
            p: 1.25,
            borderRadius: 2,
            bgcolor: "rgba(15, 23, 42, 0.92)",
            color: "#f8fafc",
            border: "1px solid #f59e0b",
            backdropFilter: "blur(6px)",
          }}
        >
          <Box>
            <Typography variant="caption" fontWeight={800} sx={{ color: "#fbbf24", display: "block" }}>
              DRAW MODE: CLICK ANY BUS STOP OR ROAD POINT ON THE MAP
            </Typography>
            <Typography variant="caption" sx={{ fontVariantNumeric: "tabular-nums" }}>
              {drawnWaypoints.length} stop(s) plotted · Est. {drawnDistanceKm} km
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.75}>
            <Button
              type="button"
              size="small"
              variant="outlined"
              disabled={drawnWaypoints.length === 0}
              onClick={onUndoDrawnWaypoint}
              sx={{
                color: "#f8fafc",
                borderColor: "rgba(255,255,255,0.35)",
                textTransform: "none",
                fontWeight: 700,
                fontSize: 11.5,
              }}
            >
              Undo Stop
            </Button>
            <Button
              type="button"
              size="small"
              variant="outlined"
              color="warning"
              disabled={drawnWaypoints.length === 0}
              onClick={onClearDrawnWaypoints}
              sx={{ textTransform: "none", fontWeight: 700, fontSize: 11.5 }}
            >
              Clear
            </Button>
          </Stack>
        </Stack>
      )}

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

        <MapViewportController
          trips={trips}
          selectedTripId={selectedTripId}
          focusTrip={focusTrip}
          hubTarget={hubTarget}
        />

        <RouteDrawClickHandler
          drawingMode={drawingMode}
          onAddDrawnWaypoint={onAddDrawnWaypoint}
        />

        {/* Drawn Corridor Polylines for Filtered Buses */}
        {trips.map((trip) => {
          const isSelected = trip.id === selectedTrip?.id;
          const coords = (trip.waypoints || [])
            .filter((w) => Number.isFinite(w.lat) && Number.isFinite(w.lng))
            .map((w) => [w.lat, w.lng]);
          if (coords.length < 2) return null;

          return (
            <Polyline
              key={`line-${trip.id}`}
              positions={coords}
              pathOptions={{
                color: getCorridorStroke(trip, isSelected),
                weight: isSelected ? 5.5 : 3,
                opacity: isSelected ? 0.92 : 0.45,
                dashArray: trip.statusBadge === "full" ? "8 6" : undefined,
              }}
              eventHandlers={{
                click: () => onSelectTrip?.(trip),
              }}
            />
          );
        })}

        {/* Clickable Bus-Stop Waypoints on Selected Corridor */}
        {selectedTrip &&
          (selectedTrip.waypoints || []).map((wp, idx) => (
            <CircleMarker
              key={wp.id || `${selectedTrip.id}-wp-${idx}`}
              center={[wp.lat, wp.lng]}
              radius={idx === 0 || idx === selectedTrip.waypoints.length - 1 ? 7 : 5.5}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: wp.passed ? "#441da0" : "#059669",
                fillOpacity: 0.95,
              }}
            >
              <Tooltip direction="top" offset={[0, -6]} opacity={0.95}>
                <span>
                  {wp.name} ({wp.city}) · +{wp.etaOffsetMin} min
                </span>
              </Tooltip>
              <Popup>
                <Box sx={{ minWidth: 225 }}>
                  <Typography variant="subtitle2" fontWeight={800}>
                    {wp.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                    {wp.city} · Stop {idx + 1} of {selectedTrip.waypoints.length} (+{wp.etaOffsetMin} min)
                  </Typography>
                  <Typography variant="caption" fontWeight={700} sx={{ display: "block", mb: 1 }}>
                    Holder: {selectedTrip.holderName || selectedTrip.driverName} ({formatReadablePhone(selectedTrip.whatsappDispatchPhone)})
                  </Typography>
                  <Stack spacing={0.75}>
                    <Button
                      type="button"
                      size="small"
                      variant="contained"
                      startIcon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 15 }} />}
                      onClick={() => onOpenSeatCheckout?.(selectedTrip, wp.name)}
                      sx={{ textTransform: "none", fontWeight: 700, bgcolor: "#441da0" }}
                    >
                      Pick Seat &amp; Contact Holder
                    </Button>
                    <Button
                      component="a"
                      href={buildBusWhatsAppCheckoutUrl({ trip: selectedTrip, boardingStop: wp.name })}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      variant="contained"
                      startIcon={<WhatsAppIcon sx={{ fontSize: 15 }} />}
                      sx={{ textTransform: "none", fontWeight: 700, bgcolor: "#25D366", color: "#052e16" }}
                    >
                      WhatsApp Holder Directly
                    </Button>
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      color="warning"
                      startIcon={<CampaignOutlinedIcon sx={{ fontSize: 15 }} />}
                      onClick={() => onOpenStopAlert?.(selectedTrip, wp.name)}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Post Ticket Offer / Request Here
                    </Button>
                  </Stack>
                </Box>
              </Popup>
            </CircleMarker>
          ))}

        {/* Live Bus Vehicle Markers */}
        {trips.map((trip) => {
          const isSelected = trip.id === selectedTrip?.id;
          return (
            <Marker
              key={`bus-${trip.id}`}
              position={[trip.currentLat, trip.currentLng]}
              icon={createBusDivIcon(trip, isSelected)}
              eventHandlers={{
                click: () => onSelectTrip?.(trip),
              }}
            >
              <Popup>
                <Box sx={{ minWidth: 245, maxWidth: 290 }}>
                  <Typography variant="subtitle2" fontWeight={800}>
                    {trip.operatorName} · {trip.routeCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                    {trip.originStop} -&gt; {trip.destinationStop}
                  </Typography>
                  <Stack spacing={0.4} sx={{ mb: 1 }}>
                    <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <DirectionsBusIcon sx={{ fontSize: 14, color: "#441da0" }} />
                      Plate: <strong>{trip.plateNumber}</strong> · {trip.coachModel}
                    </Typography>
                    <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <SpeedIcon sx={{ fontSize: 14, color: "#059669" }} />
                      Next: <strong>{trip.nextStopName}</strong> ({trip.etaMinutes} min · {trip.speedKmh} km/h)
                    </Typography>
                    <Typography variant="caption" fontWeight={800} color={trip.seatsRemaining > 0 ? "success.main" : "error.main"}>
                      {trip.seatsRemaining > 0
                        ? `${trip.seatsRemaining} seats left · Ref fare ${formatBusRwf(trip.fareRwf)}`
                        : "Coach Full (0 Seats Left)"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Holder: <strong>{trip.holderName || trip.driverName}</strong> ({formatReadablePhone(trip.whatsappDispatchPhone)})
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.65}>
                    <Button
                      type="button"
                      size="small"
                      variant="contained"
                      disabled={trip.seatsRemaining <= 0}
                      onClick={() => onOpenSeatCheckout?.(trip)}
                      sx={{ flex: 1, textTransform: "none", fontWeight: 700, bgcolor: "#441da0" }}
                    >
                      Pick Seat
                    </Button>
                    <Button
                      component="a"
                      href={buildBusWhatsAppCheckoutUrl({ trip })}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      variant="contained"
                      sx={{ textTransform: "none", fontWeight: 800, bgcolor: "#25D366", color: "#052e16" }}
                    >
                      WhatsApp
                    </Button>
                    <Button
                      component="a"
                      href={buildDirectCallUrl(trip.whatsappDispatchPhone)}
                      size="small"
                      variant="outlined"
                      color="success"
                      sx={{ minWidth: 0, px: 1 }}
                      aria-label="Call ticket holder"
                    >
                      <CallOutlinedIcon sx={{ fontSize: 16 }} />
                    </Button>
                  </Stack>
                </Box>
              </Popup>
            </Marker>
          );
        })}

        {/* Custom Drawn Waypoint Overlay */}
        {drawnWaypoints.length >= 2 && (
          <Polyline
            positions={drawnWaypoints.map((w) => [w.lat, w.lng])}
            pathOptions={{
              color: "#f97316",
              weight: 4.5,
              dashArray: "8 6",
            }}
          />
        )}
        {drawnWaypoints.map((wp, idx) => (
          <CircleMarker
            key={`drawn-${idx}`}
            center={[wp.lat, wp.lng]}
            radius={7}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#f97316",
              fillOpacity: 1,
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -8]}>
              <span style={{ fontWeight: 700 }}>
                {idx + 1}. {wp.name}
              </span>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Bottom Legend */}
      <Box
        sx={(theme) => ({
          position: "absolute",
          bottom: 10,
          left: 10,
          zIndex: 999,
          px: 1.35,
          py: 0.65,
          borderRadius: 1.75,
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
          <span style={{ color: "#059669" }}>● Open Seats</span>
          <span style={{ color: "#d97706" }}>● &lt;= 5 Seats Left</span>
          <span style={{ color: "#dc2626" }}>● Bus Full (0 Left)</span>
          <span style={{ color: "#f97316" }}>● Map-Drawn Stop</span>
        </Typography>
      </Box>
      </Box>
    </Box>
  );
};

export default BusRoutesMap;
