import "leaflet/dist/leaflet.css";
import * as React from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import EventIcon from "@mui/icons-material/Event";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";

import { formatTicketsRwf, getLowestEventPriceRwf } from "../../utils/ticketsUtils";

const RWANDA_CENTER = [-1.95, 30.06];

const createVenueDivIcon = (evt, isSelected) => {
  const lowest = getLowestEventPriceRwf(evt);
  const priceTag =
    lowest === 0
      ? "FREE"
      : `${Math.round(lowest / 1000)}K`;
  const bg = evt?.isFeatured ? "#441da0" : "#0f172a";
  const ring = evt?.isFeatured ? "2px solid #fbbf24" : "2px solid #ffffff";
  const scale = isSelected ? "scale(1.12)" : "scale(1)";

  return L.divIcon({
    className: "imyanya-ticket-venue-marker",
    html:
      `<div style="display:inline-flex;flex-direction:column;align-items:center;transform:${scale};transition:transform 0.16s ease;">` +
      `<div style="background:${bg};color:#ffffff;font-weight:800;font-size:11.5px;line-height:1;padding:6px 9px;border-radius:8px;border:${ring};box-shadow:0 6px 16px rgba(15,23,42,0.34);white-space:nowrap;font-variant-numeric:tabular-nums;">` +
      `${priceTag}` +
      `</div>` +
      `<div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${bg};margin-top:-1px;"></div>` +
      `</div>`,
    iconSize: [70, 34],
    iconAnchor: [35, 32],
    popupAnchor: [0, -30],
  });
};

const VenueViewportController = ({ events, focusEvent }) => {
  const map = useMap();
  const initializedRef = React.useRef(false);
  const lastFocusRef = React.useRef("");

  React.useEffect(() => {
    if (!initializedRef.current && events.length > 0) {
      initializedRef.current = true;
      const bounds = L.latLngBounds(events.map((e) => [e.lat, e.lng]));
      map.fitBounds(bounds, {
        paddingTopLeft: [28, 40],
        paddingBottomRight: [28, 40],
        maxZoom: 12,
      });
    }
  }, [map, events]);

  React.useEffect(() => {
    if (!focusEvent?.lat || !focusEvent?.lng) return;
    const key = `${focusEvent.id}-${focusEvent.ts || ""}`;
    if (lastFocusRef.current === key) return;
    lastFocusRef.current = key;
    map.flyTo([focusEvent.lat, focusEvent.lng], 14, { duration: 0.7 });
  }, [map, focusEvent]);

  return null;
};

const TicketsMap = ({
  events = [],
  selectedEventId = "",
  focusEvent = null,
  onSelectEvent,
  onBuyEvent,
  height = 360,
}) => {
  return (
    <Box
      data-testid="tickets-venues-map"
      sx={{
        position: "relative",
        borderRadius: 2.5,
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        height,
      }}
    >
      <MapContainer
        center={RWANDA_CENTER}
        zoom={10}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <VenueViewportController events={events} focusEvent={focusEvent} />
        {events.map((evt) => (
          <Marker
            key={evt.id}
            position={[evt.lat, evt.lng]}
            icon={createVenueDivIcon(evt, evt.id === selectedEventId)}
            eventHandlers={{
              click: () => onSelectEvent?.(evt),
            }}
          >
            <Popup>
              <Box sx={{ minWidth: 225, maxWidth: 270 }}>
                <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.35, mb: 0.5 }}>
                  {evt.title}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "flex", alignItems: "center", gap: 0.4, mb: 0.5 }}
                >
                  <LocationOnIcon sx={{ fontSize: 14 }} />
                  {evt.venueName}, {evt.city}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "flex", alignItems: "center", gap: 0.4, mb: 1 }}
                >
                  <EventIcon sx={{ fontSize: 14 }} />
                  {evt.dateLabel}
                </Typography>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="caption" fontWeight={800} color="primary.main">
                    From {formatTicketsRwf(getLowestEventPriceRwf(evt))}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {evt.ticketsSold} sold
                  </Typography>
                </Stack>
                <Button
                  type="button"
                  size="small"
                  variant="contained"
                  fullWidth
                  startIcon={<ConfirmationNumberOutlinedIcon sx={{ fontSize: 15 }} />}
                  onClick={() => onBuyEvent?.(evt)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 800,
                    borderRadius: "8px !important",
                    bgcolor: "#441da0",
                  }}
                >
                  Buy Tickets
                </Button>
              </Box>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </Box>
  );
};

export default TicketsMap;
