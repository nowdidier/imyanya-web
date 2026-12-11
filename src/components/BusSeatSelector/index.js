import * as React from "react";
import { Box, Stack, Typography } from "@mui/material";
import AirlineSeatReclineNormalIcon from "@mui/icons-material/AirlineSeatReclineNormal";

import { generateCoachSeatDeck } from "../../utils/busUtils";

const BusSeatSelector = ({
  capacityTotal = 40,
  occupiedSeats = [],
  selectedSeats = [],
  maxSelectable = 6,
  onToggleSeat,
}) => {
  const deck = React.useMemo(
    () => generateCoachSeatDeck(capacityTotal, occupiedSeats),
    [capacityTotal, occupiedSeats]
  );

  const selectedSet = React.useMemo(() => new Set(selectedSeats), [selectedSeats]);

  return (
    <Box
      data-testid="bus-seat-deck"
      sx={{
        p: 2,
        borderRadius: 2.5,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: (theme) => (theme.palette.mode === "dark" ? "#0f172a" : "#f8fafc"),
      }}
    >
      {/* Legend */}
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
        <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>
          2x2 Coach Schematic ({capacityTotal} Seats)
        </Typography>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: 0.75, border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }} />
            <Typography variant="caption">Open</Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: 0.75, bgcolor: "#441da0" }} />
            <Typography variant="caption">Selected</Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: 0.75, bgcolor: "action.disabledBackground" }} />
            <Typography variant="caption">Taken</Typography>
          </Stack>
        </Stack>
      </Stack>

      {/* Driver Cabin & Front Boarding Door Cue */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          px: 1.5,
          py: 0.75,
          mb: 1.25,
          borderRadius: 1.5,
          bgcolor: (theme) => (theme.palette.mode === "dark" ? "rgba(255,255,255,0.05)" : "#eef2ff"),
          border: "1px dashed",
          borderColor: "divider",
        }}
      >
        <Typography variant="caption" fontWeight={800} color="primary.main">
          Driver Cabin (Front)
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          Front Entry Door
        </Typography>
      </Stack>

      {/* Rows */}
      <Stack spacing={0.75}>
        {deck.map((row) => (
          <Box
            key={row.row}
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 22px 1fr 1fr",
              gap: 0.75,
              alignItems: "center",
            }}
          >
            {row.seats.map((seat, colIdx) => {
              const spacer =
                colIdx === 2 ? (
                  <Typography
                    key={`aisle-${row.row}`}
                    variant="caption"
                    align="center"
                    color="text.disabled"
                    sx={{ fontSize: 10, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}
                  >
                    {row.row}
                  </Typography>
                ) : null;

              if (!seat) {
                return (
                  <React.Fragment key={`empty-${row.row}-${colIdx}`}>
                    {spacer}
                    <Box />
                  </React.Fragment>
                );
              }

              const isSelected = selectedSet.has(seat.label);
              const isDisabled = seat.isOccupied || (!isSelected && selectedSeats.length >= maxSelectable);

              return (
                <React.Fragment key={seat.label}>
                  {spacer}
                  <Box
                    component="button"
                    type="button"
                    disabled={isDisabled}
                    data-testid={`seat-btn-${seat.label}`}
                    onClick={() => onToggleSeat?.(seat.label)}
                    aria-pressed={isSelected}
                    aria-label={`Seat ${seat.label} (${seat.isWindow ? "Window" : "Aisle"}) - ${
                      seat.isOccupied ? "Occupied" : isSelected ? "Selected" : "Available"
                    }`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.35,
                      py: 0.65,
                      px: 0.5,
                      borderRadius: 1.25,
                      border: "1px solid",
                      cursor: seat.isOccupied ? "not-allowed" : "pointer",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11.5,
                      fontWeight: 800,
                      transition: "all 0.14s ease",
                      bgcolor: seat.isOccupied
                        ? "action.disabledBackground"
                        : isSelected
                          ? "#441da0"
                          : "background.paper",
                      color: seat.isOccupied
                        ? "text.disabled"
                        : isSelected
                          ? "#ffffff"
                          : "text.primary",
                      borderColor: isSelected ? "#441da0" : seat.isWindow ? "primary.light" : "divider",
                      "&:hover": !isDisabled
                        ? {
                            borderColor: "#441da0",
                            bgcolor: isSelected ? "#351580" : "action.hover",
                          }
                        : undefined,
                    }}
                  >
                    <AirlineSeatReclineNormalIcon sx={{ fontSize: 14 }} />
                    <span>{seat.label}</span>
                  </Box>
                </React.Fragment>
              );
            })}
          </Box>
        ))}
      </Stack>

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.25 }}>
        Columns A &amp; D are window seats. Selected:{" "}
        <strong style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          {selectedSeats.length > 0 ? selectedSeats.join(", ") : "None"}
        </strong>
      </Typography>
    </Box>
  );
};

export default BusSeatSelector;
