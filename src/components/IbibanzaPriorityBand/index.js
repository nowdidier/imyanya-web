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

const IbibanzaPriorityBand = () => {
  const [plots, setPlots] = React.useState(() => getCachedLandPlots());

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
    <Box component="section" aria-label="Imyanya y'ibibanza priority spotlight" data-testid="home-ibibanza-priority-band">
      <Card
        variant="outlined"
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "background.paper",
          borderColor: "divider",
        }}
      >
        <Box
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2.25,
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: (theme) =>
              theme.palette.mode === "dark" ? "#0b1718" : "#f0fdf9",
            display: "flex",
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            flexDirection: { xs: "column", md: "row" },
            gap: 1.5,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(16, 185, 129, 0.16)"
                    : "#ccfbf1",
                border: "1px solid rgba(13, 148, 136, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#0f766e",
                flexShrink: 0,
              }}
            >
              <LandscapeOutlinedIcon />
            </Box>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: (theme) =>
                    theme.palette.mode === "dark" ? "#5eead4" : "#0f766e",
                  display: "block",
                }}
              >
                02 · {IBIBANZA_SLOGAN.toUpperCase()} · DIRECTLY AFTER IMYANYA Y&apos;AKAZI
              </Typography>
              <Typography variant="h5" component="h2" fontWeight={800} color="text.primary">
                Imyanya y&apos;ibibanza — Verified Plots &amp; Commercial Spots in Rwanda
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {IBIBANZA_SLOGAN_SUB} — Spot land on satellite maps, compare district RWF/m² rates &amp; simulate mortgages.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: "wrap", rowGap: 1 }}>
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
              Explore Plots Map ({plots.length})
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
                borderRadius: 1.5,
              }}
            >
              Pin Plot (0 RWF Upfront)
            </Button>
          </Stack>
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
                  <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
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
                        {plot.district?.toUpperCase()} · {plot.zoningType}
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

                    <Stack direction="row" spacing={1.5} sx={{ fontVariantNumeric: "tabular-nums" }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}>
                        <LocationOnIcon sx={{ fontSize: 14, color: "#0f766e" }} />
                        {plot.sectorAddress || plot.district}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}>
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
                        <Typography variant="subtitle1" fontWeight={900} color="primary.main" sx={{ lineHeight: 1.1 }}>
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
