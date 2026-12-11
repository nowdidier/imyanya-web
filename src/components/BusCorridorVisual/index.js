import * as React from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import DirectionsBusIcon from "@mui/icons-material/DirectionsBus";
import PersonPinCircleOutlinedIcon from "@mui/icons-material/PersonPinCircleOutlined";
import SmsOutlinedIcon from "@mui/icons-material/SmsOutlined";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import {
  buildBusWhatsAppCheckoutUrl,
  buildDirectCallUrl,
  buildDirectSmsUrl,
  formatBusRwf,
  formatReadablePhone,
} from "../../utils/busUtils";

const getCapacityPalette = (trip) => {
  const remaining = Math.max(0, Number(trip?.seatsRemaining || 0));
  if (remaining === 0 || trip?.statusBadge === "full") {
    return {
      accent: "#dc2626",
      trackBg: "rgba(220,38,38,0.12)",
      label: "Bus Full · 0 Seats Left",
    };
  }
  if (trip?.statusBadge === "low" || remaining <= 5) {
    return {
      accent: "#d97706",
      trackBg: "rgba(217,119,6,0.14)",
      label: `Only ${remaining} Seat(s) Left`,
    };
  }
  return {
    accent: "#059669",
    trackBg: "rgba(5,150,105,0.12)",
    label: `${remaining} of ${trip?.capacityTotal || 40} Open`,
  };
};

const BusCorridorVisual = ({
  trip,
  compact = false,
  onSelectStopForCheckout,
}) => {
  if (!trip) return null;

  const waypoints = Array.isArray(trip.waypoints) ? trip.waypoints : [];
  const cap = Math.max(1, Number(trip.capacityTotal || 40));
  const remaining = Math.max(0, Math.min(cap, Number(trip.seatsRemaining || 0)));
  const takenPct = Math.round(((cap - remaining) / cap) * 100);
  const progressPct = Math.max(4, Math.min(96, Number(trip.routeProgressPct || 35)));
  const palette = getCapacityPalette(trip);

  const holderName = trip.holderName || trip.driverName || "Stage Ticket Holder";
  const holderRole = trip.holderRole || "Route Ticket Holder";
  const readablePhone = formatReadablePhone(trip.whatsappDispatchPhone);
  const waUrl = buildBusWhatsAppCheckoutUrl({ trip });
  const callUrl = buildDirectCallUrl(trip.whatsappDispatchPhone);
  const smsUrl = buildDirectSmsUrl({
    phone: trip.whatsappDispatchPhone,
    message: `Hello ${holderName}, checking seat availability on ${trip.routeCode} (${trip.operatorName} · ${trip.plateNumber}).`,
  });

  return (
    <Box data-testid={compact ? "bus-corridor-visual-compact" : "bus-corridor-visual"} sx={{ width: "100%" }}>
      {/* 1. Live Route Schematic & Coach Position Track */}
      <Paper
        variant="outlined"
        sx={{
          p: compact ? 1.5 : 2,
          borderRadius: 2.5,
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc"),
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <DirectionsBusIcon sx={{ fontSize: 18, color: "primary.main" }} />
            <Typography variant="caption" fontWeight={900} sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Live Route Track · {trip.distanceKm} km ({trip.durationMinutes} min)
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            fontWeight={800}
            sx={{ color: palette.accent, fontFamily: "'JetBrains Mono', monospace", fontVariantNumeric: "tabular-nums" }}
          >
            {progressPct}% · {trip.speedKmh} km/h
          </Typography>
        </Stack>

        {/* Horizontal Progress Bar + Coach Indicator */}
        <Box sx={{ position: "relative", pt: 3.2, pb: 1, px: 1 }}>
          {/* Active Coach Indicator Pill */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: `${progressPct}%`,
              transform: "translateX(-50%)",
              display: "inline-flex",
              alignItems: "center",
              gap: 0.45,
              px: 1,
              py: 0.25,
              borderRadius: 1.25,
              bgcolor: "#441da0",
              color: "#ffffff",
              fontSize: 10.5,
              fontWeight: 800,
              whiteSpace: "nowrap",
              boxShadow: "0 4px 10px rgba(68,29,160,0.28)",
              zIndex: 3,
            }}
          >
            <DirectionsBusIcon sx={{ fontSize: 13 }} />
            <span>Next: {trip.nextStopName} ({trip.etaMinutes}m)</span>
          </Box>

          {/* Base Rail & Active Segment */}
          <Box
            sx={{
              position: "relative",
              height: 6,
              borderRadius: 999,
              bgcolor: "divider",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 0,
                left: 0,
                bottom: 0,
                width: `${progressPct}%`,
                bgcolor: "#441da0",
                borderRadius: 999,
              }}
            />
          </Box>

          {/* Clickable Stop Nodes Row */}
          {waypoints.length > 0 && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${waypoints.length}, minmax(0, 1fr))`,
                gap: 0.5,
                mt: -1.1,
                position: "relative",
                zIndex: 2,
              }}
            >
              {waypoints.map((wp, idx) => {
                const clickable = Boolean(onSelectStopForCheckout) && idx < waypoints.length - 1 && remaining > 0;
                return (
                  <Box
                    key={wp.id || `${wp.name}-${idx}`}
                    onClick={() => clickable && onSelectStopForCheckout?.(trip, wp.name)}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: idx === 0 ? "flex-start" : idx === waypoints.length - 1 ? "flex-end" : "center",
                      cursor: clickable ? "pointer" : "default",
                      "&:hover .stop-node-label": clickable ? { color: "primary.main" } : undefined,
                    }}
                  >
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        bgcolor: wp.passed ? "#441da0" : "#059669",
                        border: "2px solid",
                        borderColor: "background.paper",
                      }}
                    />
                    <Typography
                      className="stop-node-label"
                      variant="caption"
                      sx={{
                        mt: 0.5,
                        fontSize: 10.5,
                        fontWeight: 800,
                        lineHeight: 1.15,
                        textAlign: idx === 0 ? "left" : idx === waypoints.length - 1 ? "right" : "center",
                        maxWidth: "100%",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={`${wp.name} (+${wp.etaOffsetMin} min)`}
                    >
                      {wp.name.replace(" Bus Park", "").replace(" Main Stage", "").replace(" Terminal", "")}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: 9.5, fontVariantNumeric: "tabular-nums" }}
                    >
                      +{wp.etaOffsetMin}m
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>

        {/* 2. Visual Seat Occupancy Fill Meter */}
        <Box sx={{ mt: 1.25, pt: 1.25, borderTop: "1px dashed", borderColor: "divider" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
            <Typography variant="caption" fontWeight={800} sx={{ color: palette.accent }}>
              {palette.label}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: "tabular-nums", fontWeight: 700 }}>
              {cap - remaining} Taken · {remaining} Open ({takenPct}% full)
            </Typography>
          </Stack>
          <Box
            sx={{
              height: 8,
              borderRadius: 999,
              bgcolor: palette.trackBg,
              overflow: "hidden",
              display: "flex",
            }}
          >
            <Box
              sx={{
                width: `${takenPct}%`,
                bgcolor: palette.accent,
                transition: "width 0.25s ease",
              }}
            />
          </Box>
        </Box>
      </Paper>

      {/* 3. Direct Peer-to-Peer Ticket Holder <-> Traveler Contact Bridge */}
      {!compact && (
        <Paper
          variant="outlined"
          sx={{
            mt: 1.5,
            p: 1.75,
            borderRadius: 2.5,
            borderColor: "success.main",
            bgcolor: (theme) => (theme.palette.mode === "dark" ? "rgba(5,150,105,0.08)" : "rgba(5,150,105,0.04)"),
          }}
        >
          <Stack spacing={1.25}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  bgcolor: "#059669",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <PersonPinCircleOutlinedIcon fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                  <Typography variant="caption" fontWeight={900} color="success.main" sx={{ textTransform: "uppercase", whiteSpace: "nowrap" }}>
                    Ticket Holder
                  </Typography>
                  <SwapHorizIcon sx={{ fontSize: 14, color: "text.secondary" }} />
                  <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                    Direct Traveler Contact (0 Site Fee)
                  </Typography>
                </Stack>
                <Typography variant="subtitle2" fontWeight={900} sx={{ lineHeight: 1.3 }}>
                  {holderName} · {holderRole}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, display: "block" }}
                >
                  {readablePhone} · Corridor Ref: {formatBusRwf(trip.fareRwf)}
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.75}>
              <Button
                component="a"
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="contained"
                startIcon={<WhatsAppIcon sx={{ fontSize: 15 }} />}
                data-testid="corridor-whatsapp-holder-btn"
                sx={{
                  flex: 1.35,
                  textTransform: "none",
                  fontWeight: 800,
                  bgcolor: "#25D366",
                  color: "#052e16",
                  whiteSpace: "nowrap",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#1ebe5d" },
                }}
              >
                WhatsApp Holder
              </Button>
              <Button
                component="a"
                href={callUrl}
                size="small"
                variant="outlined"
                color="success"
                startIcon={<CallOutlinedIcon sx={{ fontSize: 15 }} />}
                data-testid="corridor-call-holder-btn"
                sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
              >
                Call
              </Button>
              <Button
                component="a"
                href={smsUrl}
                size="small"
                variant="outlined"
                startIcon={<SmsOutlinedIcon sx={{ fontSize: 15 }} />}
                sx={{ flex: 1, textTransform: "none", fontWeight: 800, whiteSpace: "nowrap" }}
              >
                SMS
              </Button>
            </Stack>
          </Stack>
        </Paper>
      )}
    </Box>
  );
};

export default BusCorridorVisual;
