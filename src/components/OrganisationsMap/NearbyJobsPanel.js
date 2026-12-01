import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CloseIcon from "@mui/icons-material/Close";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";

import { NEARBY_RADIUS_OPTIONS_KM } from "./nearbyJobsUtils";

const RADIUS_LABEL = (km) => (km === null ? "All distances" : `${km} km`);

const NearbyJobsPanel = ({
  userLocation,
  isLocating = false,
  geoError = "",
  radiusKm,
  onChangeRadius,
  opportunities = { withinRadius: [], nearestAll: [], totalAvailable: 0 },
  isLoadingJobs = false,
  activeFlyKey = null,
  onFocusPin,
  onCenterOnUser,
  onRetryLocate,
  onClear,
}) => {
  if (!isLocating && !geoError && !userLocation) {
    return null;
  }

  const withinRadius = Array.isArray(opportunities?.withinRadius)
    ? opportunities.withinRadius
    : [];
  const nearestAll = Array.isArray(opportunities?.nearestAll)
    ? opportunities.nearestAll
    : [];

  const isShowingClosestFallback =
    Boolean(userLocation) &&
    !isLocating &&
    !geoError &&
    withinRadius.length === 0 &&
    nearestAll.length > 0;

  const displayedList =
    withinRadius.length > 0 ? withinRadius : nearestAll.slice(0, 6);

  return (
    <Card
      component="section"
      aria-label="Nearby job opportunities"
      aria-live="polite"
      data-testid="nearby-jobs-panel"
      variant="outlined"
      sx={{
        mt: 2,
        borderRadius: 3,
        overflow: "hidden",
        borderColor: geoError ? "error.main" : "rgba(74, 222, 128, 0.35)",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={(t) => ({
          p: 2,
          pb: 1.5,
          bgcolor: geoError
            ? t.palette.mode === "dark"
              ? "rgba(185, 28, 28, 0.16)"
              : "#fef2f2"
            : t.palette.mode === "dark"
              ? "rgba(22, 163, 74, 0.12)"
              : "#f7fbf8",
        })}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ xs: "flex-start", md: "center" }}
          justifyContent="space-between"
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              component="h3"
              variant="h6"
              fontWeight={800}
              sx={{
                fontSize: 17,
                color: geoError ? "error.main" : "text.primary",
                display: "flex",
                alignItems: "center",
                gap: 0.75,
              }}
            >
              {geoError ? (
                <ErrorOutlineIcon sx={{ fontSize: 20, color: "error.main" }} />
              ) : (
                <MyLocationIcon sx={{ fontSize: 20, color: "success.main" }} />
              )}
              {isLocating
                ? "Finding your current location…"
                : geoError
                ? "Unable to get your current location"
                : "Nearby job opportunities"}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                mt: 0.4,
                color: geoError ? "error.main" : "text.secondary",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {isLocating &&
                "Allow location access in your browser prompt to center the map near you."}
              {!isLocating && geoError && geoError}
              {!isLocating && !geoError && userLocation && (
                <>
                  {withinRadius.length} opportunit
                  {withinRadius.length === 1 ? "y" : "ies"}{" "}
                  {radiusKm === null ? "across Rwanda" : `within ${radiusKm} km`}{" "}
                  <Box component="span" aria-hidden="true">
                    ·
                  </Box>{" "}
                  Sorted closest first ({userLocation.lat.toFixed(3)},{" "}
                  {userLocation.lng.toFixed(3)})
                </>
              )}
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={0.75}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            {userLocation && !geoError && (
              <>
                <Box
                  role="group"
                  aria-label="Distance filter"
                  sx={(t) => ({
                    display: "inline-flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 0.5,
                    p: 0.4,
                    borderRadius: 2,
                    bgcolor:
                      t.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.06)"
                        : "#eaf3ed",
                  })}
                >
                  {NEARBY_RADIUS_OPTIONS_KM.map((optionKm) => {
                    const selected = radiusKm === optionKm;
                    return (
                      <Button
                        key={String(optionKm)}
                        type="button"
                        size="small"
                        aria-pressed={selected}
                        onClick={() => onChangeRadius?.(optionKm)}
                        sx={(t) => ({
                          minWidth: "auto",
                          minHeight: 30,
                          px: 1.25,
                          py: 0.35,
                          borderRadius: 1.5,
                          fontSize: 12.5,
                          fontWeight: 700,
                          textTransform: "none",
                          whiteSpace: "nowrap",
                          color: selected
                            ? t.palette.text.primary
                            : t.palette.text.secondary,
                          bgcolor: selected
                            ? t.palette.background.paper
                            : "transparent",
                          boxShadow: selected
                            ? "0 1px 3px rgba(15, 23, 42, 0.16)"
                            : "none",
                          "&:hover": {
                            bgcolor: selected
                              ? t.palette.background.paper
                              : t.palette.action.hover,
                          },
                        })}
                      >
                        {RADIUS_LABEL(optionKm)}
                      </Button>
                    );
                  })}
                </Box>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  onClick={onCenterOnUser}
                  sx={{
                    minHeight: 34,
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 12.5,
                    whiteSpace: "nowrap",
                    borderColor: "rgba(19, 115, 51, 0.4)",
                    color: "#137333",
                  }}
                >
                  Re-center
                </Button>
              </>
            )}

            {geoError && (
              <Button
                type="button"
                size="small"
                variant="contained"
                onClick={onRetryLocate}
                sx={{
                  minHeight: 34,
                  textTransform: "none",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  bgcolor: "#137333",
                  "&:hover": { bgcolor: "#0f5c28" },
                }}
              >
                Try again
              </Button>
            )}

            <Button
              type="button"
              size="small"
              variant="text"
              startIcon={<CloseIcon sx={{ fontSize: 15 }} />}
              onClick={onClear}
              aria-label="Clear nearby location results"
              sx={{
                minHeight: 34,
                textTransform: "none",
                fontWeight: 700,
                fontSize: 12.5,
                whiteSpace: "nowrap",
                color: "#475569",
              }}
            >
              Clear
            </Button>
          </Stack>
        </Stack>
      </Box>

      {(isLocating || (userLocation && isLoadingJobs && displayedList.length === 0)) && (
        <LinearProgress color="success" sx={{ height: 3 }} />
      )}

      {userLocation && !geoError && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            {isShowingClosestFallback && (
              <Box
                sx={{
                  mb: 2,
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "action.hover",
                  border: "1px solid",
                  borderColor: "divider",
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.25}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                >
                  <Typography variant="body2" color="text.primary">
                    No listed opportunities within {radiusKm} km. Closest
                    opportunities in Rwanda are shown below:
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    variant="outlined"
                    onClick={() => onChangeRadius?.(null)}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      borderColor: "success.main",
                      color: "success.main",
                    }}
                  >
                    Show all distances
                  </Button>
                </Stack>
              </Box>
            )}

            {displayedList.length === 0 ? (
              <Box sx={{ py: 3, textAlign: "center" }}>
                <WorkOutlineIcon sx={{ fontSize: 34, color: "#94a3b8" }} />
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {isLoadingJobs
                    ? "Loading open job opportunities near your location…"
                    : "No open job opportunities match your current map filters."}
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={1.5}>
                {displayedList.map((opp) => {
                  const isFocused = Boolean(
                    activeFlyKey && activeFlyKey === opp.pinKey
                  );
                  return (
                    <Grid item xs={12} sm={6} md={4} key={opp.id}>
                      <Card
                        data-testid="nearby-job-item"
                        variant="outlined"
                        sx={(t) => ({
                          height: "100%",
                          borderRadius: 2,
                          p: 1.75,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: 1.25,
                          borderColor: isFocused ? "success.main" : "divider",
                          bgcolor: isFocused
                            ? t.palette.mode === "dark"
                              ? "rgba(22, 163, 74, 0.14)"
                              : "#f7fbf8"
                            : "background.paper",
                          transition:
                            "border-color 0.15s ease, background-color 0.15s ease",
                          "&:hover": {
                            borderColor: "success.main",
                          },
                        })}
                      >
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              fontWeight: 700,
                              color: "success.main",
                              fontVariantNumeric: "tabular-nums",
                              mb: 0.4,
                            }}
                          >
                            {opp.distanceLabel}
                            {opp.cityName ? ` · ${opp.cityName}` : ""}
                          </Typography>
                          <Typography
                            component={RouterLink}
                            to={opp.linkTo}
                            variant="subtitle2"
                            sx={{
                              display: "block",
                              fontWeight: 800,
                              color: "text.primary",
                              textDecoration: "none",
                              lineHeight: 1.35,
                              "&:hover": {
                                color: "success.main",
                                textDecoration: "underline",
                              },
                            }}
                          >
                            {opp.title}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 0.35,
                              color: "text.secondary",
                              fontSize: 13,
                              fontWeight: 500,
                            }}
                          >
                            {opp.companyName}
                          </Typography>
                          {opp.address && (
                            <Typography
                              variant="caption"
                              sx={{
                                mt: 0.5,
                                color: "text.secondary",
                                display: "flex",
                                alignItems: "center",
                                gap: 0.35,
                              }}
                            >
                              <LocationOnIcon sx={{ fontSize: 13, flexShrink: 0 }} />
                              <Box
                                component="span"
                                sx={{
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {opp.address}
                              </Box>
                            </Typography>
                          )}
                        </Box>

                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          justifyContent="space-between"
                          sx={{ pt: 0.5 }}
                        >
                          <Button
                            type="button"
                            size="small"
                            variant="outlined"
                            onClick={() => onFocusPin?.(opp)}
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: 12.5,
                              borderRadius: 1.5,
                              whiteSpace: "nowrap",
                              borderColor: "divider",
                              color: "text.primary",
                              "&:hover": {
                                borderColor: "success.main",
                                color: "success.main",
                              },
                            }}
                          >
                            Focus on map
                          </Button>
                          <Button
                            component={RouterLink}
                            to={opp.linkTo}
                            size="small"
                            variant="text"
                            sx={{
                              textTransform: "none",
                              fontWeight: 700,
                              fontSize: 12.5,
                              whiteSpace: "nowrap",
                              color: "info.main",
                            }}
                          >
                            {opp.kind === "employer" ? "View company" : "View job"}
                          </Button>
                        </Stack>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        </>
      )}
    </Card>
  );
};

export default NearbyJobsPanel;
