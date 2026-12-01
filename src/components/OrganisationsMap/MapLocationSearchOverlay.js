import * as React from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  Paper,
  Typography,
} from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

import { geocodeRwandaLocation } from "./mapGeocodeUtils";

const MapLocationSearchOverlay = ({
  activeLocation,
  onLocate,
  onClear,
  inline = false,
}) => {
  const [inputValue, setInputValue] = React.useState("");
  const [isSearching, setIsSearching] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");
  const abortRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (abortRef.current) abortRef.current.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    setErrorMsg("");

    const result = await geocodeRwandaLocation(inputValue, {
      signal: controller.signal,
    });

    if (controller.signal.aborted) return;

    setIsSearching(false);

    if (!result.ok) {
      if (result.code !== "ABORTED") {
        setErrorMsg(result.message || "Unable to find that location in Rwanda.");
      }
      return;
    }

    onLocate?.({
      lat: result.lat,
      lng: result.lng,
      viewport: result.viewport,
      zoom: result.zoom,
      formattedAddress: result.formattedAddress,
      placeId: result.placeId,
      source: result.source,
      ts: Date.now(),
    });
  };

  const handleClear = () => {
    if (abortRef.current) abortRef.current.abort();
    setInputValue("");
    setErrorMsg("");
    setIsSearching(false);
    onClear?.();
  };

  const showClear = Boolean(inputValue.trim() || activeLocation || errorMsg);

  return (
    <Box
      data-testid="map-location-search-overlay"
      sx={
        inline
          ? {
              width: { xs: "100%", sm: 340 },
              maxWidth: "100%",
              pointerEvents: "auto",
            }
          : {
              position: "absolute",
              top: 12,
              right: 12,
              left: { xs: 56, sm: "auto" },
              width: { sm: 360 },
              maxWidth: { sm: "calc(100% - 72px)" },
              zIndex: 1000,
              pointerEvents: "auto",
            }
      }
    >
      <Paper
        component="form"
        role="search"
        aria-label="Center map on a city or district in Rwanda"
        onSubmit={handleSubmit}
        elevation={4}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          p: "4px 6px 4px 10px",
          borderRadius: 2.5,
          bgcolor: (t) =>
            t.palette.mode === "dark"
              ? "rgba(18, 24, 38, 0.96)"
              : "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(8px)",
          border: (t) =>
            t.palette.mode === "dark"
              ? "1px solid rgba(167, 139, 250, 0.35)"
              : "1px solid rgba(109, 40, 217, 0.28)",
          boxShadow: "0 8px 24px -6px rgba(34, 15, 92, 0.28)",
        }}
      >
        <TravelExploreIcon
          sx={{ fontSize: 19, color: "primary.main", flexShrink: 0 }}
          aria-hidden="true"
        />
        <InputBase
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder="Go to city or district (e.g. Musanze)…"
          inputProps={{
            "aria-label": "Search city or district in Rwanda",
            "data-testid": "map-location-search-input",
          }}
          sx={{
            flex: 1,
            fontSize: 13.5,
            fontWeight: 500,
            color: "text.primary",
            minWidth: 0,
            "& input::placeholder": {
              color: "text.secondary",
              opacity: 0.85,
            },
          }}
        />
        {showClear && (
          <IconButton
            type="button"
            size="small"
            onClick={handleClear}
            aria-label="Clear searched location"
            sx={{ color: "text.secondary", p: 0.5 }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}
        <Button
          type="submit"
          size="small"
          variant="contained"
          disabled={isSearching}
          aria-label="Center map on location"
          data-testid="map-location-search-submit"
          sx={{
            minWidth: 64,
            height: 32,
            px: 1.5,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
            fontSize: 13,
            "&&": {
              background: "#441da0",
              backgroundImage: "none",
              color: "#ffffff",
            },
            "&&:hover": {
              background: "#351680",
              backgroundImage: "none",
            },
            boxShadow: "none",
            flexShrink: 0,
          }}
        >
          {isSearching ? (
            <CircularProgress size={15} color="inherit" aria-label="Searching location" />
          ) : (
            "Go"
          )}
        </Button>
      </Paper>

      {(errorMsg || activeLocation) && (
        <Paper
          role="status"
          aria-live="polite"
          elevation={2}
          data-testid="map-location-search-status"
          sx={{
            mt: 0.75,
            px: 1.25,
            py: 0.65,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            bgcolor: (t) =>
              errorMsg
                ? t.palette.mode === "dark"
                  ? "rgba(185, 28, 28, 0.2)"
                  : "#fef2f2"
                : "background.paper",
            border: errorMsg
              ? "1px solid rgba(248, 113, 113, 0.45)"
              : "1px solid rgba(74, 222, 128, 0.35)",
            boxShadow: "0 4px 14px -4px rgba(20, 10, 60, 0.2)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
            {errorMsg ? (
              <ErrorOutlineIcon sx={{ fontSize: 16, color: "error.main", flexShrink: 0 }} />
            ) : (
              <CheckCircleOutlineIcon
                sx={{ fontSize: 16, color: "success.main", flexShrink: 0 }}
              />
            )}
            <Typography
              variant="caption"
              sx={{
                color: errorMsg ? "error.main" : "text.primary",
                fontWeight: 600,
                lineHeight: 1.35,
              }}
            >
              {errorMsg || `Centered on ${activeLocation.formattedAddress}`}
            </Typography>
          </Box>
          {activeLocation && !errorMsg && (
            <Button
              type="button"
              size="small"
              onClick={handleClear}
              sx={{
                minWidth: "auto",
                px: 0.75,
                py: 0.2,
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: "none",
                color: "primary.main",
                flexShrink: 0,
              }}
            >
              Reset
            </Button>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default MapLocationSearchOverlay;
