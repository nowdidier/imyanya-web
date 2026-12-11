import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import AddLocationAltOutlinedIcon from "@mui/icons-material/AddLocationAltOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LandscapeOutlinedIcon from "@mui/icons-material/LandscapeOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import SatelliteAltOutlinedIcon from "@mui/icons-material/SatelliteAltOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";

import { ROUTES } from "../../configs/constants";
import {
  CURRENCY_FORMAT_RWF,
  IBIBANZA_SLOGAN,
  IBIBANZA_SLOGAN_SUB,
  formatCompactRwf,
} from "../../utils/ibibanzaUtils";
import {
  fetchAllLandPlots,
  getCachedLandPlots,
} from "../../services/ibibanzaService";
import kigaliSatellitePlotsImg from "../../assets/images/kigali_satellite_plots_1796982244223.jpg";

const IbibanzaPriorityBand = () => {
  const [plots, setPlots] = React.useState(() => getCachedLandPlots());
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetchAllLandPlots()
      .then((list) => {
        if (active && Array.isArray(list)) {
          setPlots(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const featuredPlots = React.useMemo(() => plots.slice(0, 3), [plots]);

  return (
    <Box
      component="section"
      aria-label="Imyanya y'ibibanza priority spotlight"
      data-testid="home-ibibanza-priority-band"
    >
      <Card
        variant="outlined"
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "background.paper",
          borderColor: "divider",
        }}
      >
        {/* Satellite Visual Header Split */}
        <Box
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "#0b1718" : "#f4fbf8",
          }}
        >
          <Grid container alignItems="stretch">
            <Grid item xs={12} md={7}>
              <Box
                sx={{
                  p: { xs: 2.25, sm: 3, md: 3.5 },
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      color: (theme) =>
                        theme.palette.mode === "dark" ? "#5eead4" : "#0f766e",
                      display: "block",
                      mb: 0.75,
                    }}
                  >
                    02. {IBIBANZA_SLOGAN} · Satellite Land &amp; Plots Marketplace
                  </Typography>
                  <Typography
                    variant="h5"
                    component="h2"
                    fontWeight={800}
                    color="text.primary"
                    sx={{ textWrap: "balance", lineHeight: 1.22, mb: 1 }}
                  >
                    {IBIBANZA_SLOGAN} — Verified Plots &amp; Commercial Spots in Rwanda
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.65, maxWidth: 620 }}
                  >
                    {IBIBANZA_SLOGAN_SUB} — Inspect satellite terrain over Kigali, Bugesera, and secondary hubs, compare district RWF/m² pricing, and simulate local bank mortgages.
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{ flexWrap: "wrap", rowGap: 1, alignItems: "center" }}
                >
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.IBIBANZA}`}
                    variant="contained"
                    size="small"
                    endIcon={<ArrowForwardIcon fontSize="small" />}
                    data-testid="home-ibibanza-open-btn"
                    sx={{
                      fontWeight: 800,
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      px: 2,
                      py: 0.9,
                      borderRadius: 1.5,
                      "&&": {
                        bgcolor: "#0f766e",
                        color: "#ffffff",
                        backgroundImage: "none",
                      },
                      "&&:hover": {
                        bgcolor: "#0d9488",
                        backgroundImage: "none",
                      },
                    }}
                  >
                    Open Satellite Plots Map ({plots.length})
                  </Button>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.IBIBANZA}?action=list`}
                    variant="outlined"
                    size="small"
                    startIcon={<AddLocationAltOutlinedIcon fontSize="small" />}
                    sx={{
                      fontWeight: 700,
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      px: 1.75,
                      py: 0.9,
                      borderRadius: 1.5,
                    }}
                  >
                    Pin Plot (0 RWF Upfront)
                  </Button>
                </Stack>
              </Box>
            </Grid>

            <Grid item xs={12} md={5}>
              <Box
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.IBIBANZA}`}
                aria-label="Open interactive Kigali satellite plots map"
                sx={{
                  position: "relative",
                  display: "block",
                  height: { xs: 210, sm: 240, md: "100%" },
                  minHeight: { md: 235 },
                  width: "100%",
                  overflow: "hidden",
                  textDecoration: "none",
                  background:
                    "linear-gradient(135deg, #0b2824 0%, #11443c 55%, #0b191e 100%)",
                  "&:hover img": {
                    transform: "scale(1.03)",
                  },
                }}
              >
                {!imgFailed ? (
                  <Box
                    component="img"
                    src={kigaliSatellitePlotsImg}
                    alt="Aerial satellite view of surveyed land plots and paved arterial roads in Kigali, Rwanda"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    data-testid="home-ibibanza-satellite-img"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                      transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  />
                ) : (
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    spacing={1}
                    sx={{ height: "100%", p: 3, color: "#ecfdf5" }}
                  >
                    <LandscapeOutlinedIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                    <Typography variant="subtitle2" fontWeight={800}>
                      Kigali &amp; Rwanda Satellite Parcels
                    </Typography>
                  </Stack>
                )}

                {/* Measured scrim ensuring 4.5:1 text contrast over satellite imagery */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(8,20,24,0.12) 0%, rgba(8,20,24,0.34) 55%, rgba(8,20,24,0.88) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    p: 2,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Box>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        sx={{ color: "#99f6e4", mb: 0.25 }}
                      >
                        <SatelliteAltOutlinedIcon sx={{ fontSize: 15 }} />
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          sx={{ letterSpacing: "0.02em" }}
                        >
                          Satellite Orthophoto · Road &amp; Roof Inspection
                        </Typography>
                      </Stack>
                      <Typography variant="subtitle2" fontWeight={800} sx={{ color: "#ffffff" }}>
                        {plots.length} Verified Plots Mapped Across Rwanda
                      </Typography>
                    </Box>
                    <ArrowForwardIcon sx={{ color: "#ffffff", fontSize: 20, flexShrink: 0 }} />
                  </Stack>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>

        <CardContent sx={{ p: { xs: 1.75, sm: 2.5, md: 3 } }}>
          <Grid container spacing={2}>
            {featuredPlots.map((plot) => (
              <Grid item xs={12} md={4} key={plot.id}>
                <Card
                  variant="outlined"
                  data-testid={`home-ibibanza-card-${plot.id}`}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 2.5,
                    transition: "transform 0.16s ease, border-color 0.16s ease",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      borderColor: "#0f766e",
                    },
                  }}
                >
                  <CardContent
                    sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontWeight: 700,
                          color: (theme) =>
                            theme.palette.mode === "dark" ? "#5eead4" : "#0f766e",
                        }}
                      >
                        {plot.district} · {plot.zoningType}
                      </Typography>
                      {plot.upiVerified && (
                        <Stack direction="row" spacing={0.35} alignItems="center">
                          <VerifiedOutlinedIcon sx={{ fontSize: 14, color: "success.main" }} />
                          <Typography variant="caption" fontWeight={700} color="success.main">
                            UPI
                          </Typography>
                        </Stack>
                      )}
                    </Stack>

                    <Typography
                      variant="subtitle1"
                      fontWeight={800}
                      sx={{
                        lineHeight: 1.3,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {plot.title}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                      >
                        <LocationOnIcon sx={{ fontSize: 14, color: "#0f766e" }} />
                        {plot.sectorAddress || plot.district}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                      >
                        <SquareFootOutlinedIcon sx={{ fontSize: 14 }} />
                        {Number(plot.plotSizeSqm || 0).toLocaleString("en-US")} m²
                      </Typography>
                    </Stack>

                    <Box
                      sx={{
                        mt: "auto",
                        pt: 1.25,
                        borderTop: "1px solid",
                        borderColor: "divider",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      <Box>
                        <Typography
                          variant="subtitle1"
                          fontWeight={900}
                          color="primary.main"
                          sx={{ lineHeight: 1.1 }}
                        >
                          {formatCompactRwf(plot.priceRwf)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {CURRENCY_FORMAT_RWF(plot.pricePerSqmRwf || 0)}/m²
                        </Typography>
                      </Box>
                      <Button
                        component={RouterLink}
                        to={`/${ROUTES.JOB_SEEKER.IBIBANZA}?focus=${encodeURIComponent(plot.id)}`}
                        size="small"
                        variant="outlined"
                        startIcon={<PaymentsOutlinedIcon sx={{ fontSize: 15 }} />}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: 1.5,
                          whiteSpace: "nowrap",
                        }}
                      >
                        Spot on Map
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default IbibanzaPriorityBand;
