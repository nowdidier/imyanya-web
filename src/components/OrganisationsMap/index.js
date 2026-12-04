import "leaflet/dist/leaflet.css";
import "./styles.css";
import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BusinessIcon from "@mui/icons-material/Business";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import PublicIcon from "@mui/icons-material/Public";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { FaWhatsapp } from "react-icons/fa";

import jobService from "../../services/jobService";
import { IMAGES } from "../../configs/constants";
import { isInRwandaBounds } from "../../data/countryCapitals";
import ClaimOrganisationButton, { buildClaimUrl } from "../ClaimOrganisationButton";
import TalentContactDialog from "../TalentContactDialog";
import { getSynchronizedPublicProfiles } from "../../services/publicProfilesService";
import {
  formatRwandaWhatsappDigits,
  getInitials,
  pickGradientForName,
  sanitizeProfileMediaUrl,
} from "../../utils/publicProfilesUtils";
import MarkerClusterGroup from "./MarkerClusterGroup";
import JobCategoryFilter from "./JobCategoryFilter";
import MapLocationSearchOverlay from "./MapLocationSearchOverlay";
import NearbyJobsPanel from "./NearbyJobsPanel";
import {
  DEFAULT_NEARBY_RADIUS_KM,
  extractNearbyOpportunities,
  requestBrowserLocation,
} from "./nearbyJobsUtils";
import {
  classifyJobCategories,
  classifyOrgCategories,
  computeCategoryCounts,
  filterJobSpotByCategories,
  matchesJobCategories,
} from "./categoryFilterUtils";
import useOrganisations, { colorFor } from "./useOrganisations";
import useOrgFilters from "./useOrgFilters";
import {
  countPinnedJobs,
  filterVisibleJobSpotsForMap,
  filterVisibleOrgsForMap,
  resolveEffectiveMapShow,
} from "./mapScopeUtils";

const formatSpotLocation = (spot) => {
  if (!spot) return "Rwanda";
  if (spot.address) return spot.address;
  if (spot.country && spot.country !== "Rwanda") {
    return spot.cityName ? `${spot.cityName}, ${spot.country}` : spot.country;
  }
  return spot.cityName ? `${spot.cityName}, Rwanda` : "Rwanda";
};

const RWANDA_CENTER = [-1.9441, 30.0619];

const escapeAttr = (value = "") => String(value || "").replace(/"/g, "&quot;");

const initialsOf = (name = "") =>
  String(name || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "IM";

// Pro pin: logo in a ring coloured by sector + open-roles badge +
// Imyanya profile badge (profiled employers carry the green check).
const orgPin = (org) => {
  const color = colorFor(org.sector);
  const badge =
    org.jobPostNumber > 0
      ? `<span class="org-pin-badge">${org.jobPostNumber > 9 ? "9+" : org.jobPostNumber}</span>`
      : "";
  const profileBadge = org.hasProfile
    ? `<span class="org-pin-profile">✓</span>`
    : "";
  // Sample directory logos are placeholder paths that may not ship in
  // public/ — render initials underneath and hide a broken img gracefully.
  const hasLogo = Boolean(org.logo);
  const inner =
    `<span class="org-pin-initials">${escapeAttr(initialsOf(org.companyName))}</span>` +
    (hasLogo
      ? `<img src="${escapeAttr(org.logo)}" alt="${escapeAttr(org.companyName)}" loading="lazy" onerror="this.style.display='none'" />`
      : "");
  return L.divIcon({
    className: "org-pin",
    html:
      `<div class="org-pin-circle" style="--pin:${color}">` +
      inner +
      `</div>` +
      `<div class="org-pin-tail" style="--pin:${color}"></div>` +
      badge +
      profileBadge,
    iconSize: [46, 56],
    iconAnchor: [23, 52],
    popupAnchor: [0, -52],
  });
};

// Green briefcase pin for individual job opportunities posted with a
// pinned address — shops and self-employers included.
const jobSpotPin = (spot) => {
  const count = spot.jobs.length;
  const badge = count > 1 ? `<span class="org-pin-badge">${count > 9 ? "9+" : count}</span>` : "";
  return L.divIcon({
    className: "org-pin job-pin",
    html:
      `<div class="org-pin-circle job-pin-circle">` +
      `<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff"><path d="M20 6h-3V4a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM9 4h6v2H9V4zm11 15H4V8h3v2h2V8h6v2h2V8h3v11z"/></svg>` +
      `</div>` +
      `<div class="org-pin-tail" style="--pin:#137333"></div>` +
      badge,
    iconSize: [46, 56],
    iconAnchor: [23, 52],
    popupAnchor: [0, -52],
  });
};

// Popup for a job spot: every opportunity posted at that address (opens natively on JobDetailPage).
const JobSpotPopup = ({ spot }) => (
  <Box sx={{ minWidth: 230, maxWidth: 290 }}>
    <Typography fontWeight={800} sx={{ color: "text.primary" }}>
      {spot.jobs.length > 1 ? `${spot.jobs.length} opportunities here` : spot.jobs[0]?.jobName}
    </Typography>
    <Typography
      variant="caption"
      sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary", mt: 0.25 }}
    >
      <LocationOnIcon sx={{ fontSize: 14 }} />
      {formatSpotLocation(spot)}
    </Typography>
    <Stack spacing={0.5} sx={{ mt: 1, mb: 0.5 }}>
      {spot.jobs.slice(0, 4).map((job) => (
        <Box key={job.slug}>
          <Typography
            component={RouterLink}
            to={`/viec-lam/${job.slug}`}
            variant="body2"
            fontWeight={700}
            sx={{ color: "info.main", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
          >
            {job.jobName}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block" }}
          >
            {job.companySlug ? (
              <Typography
                component={RouterLink}
                to={`/companies/${job.companySlug}`}
                variant="caption"
                sx={{ color: "success.main", textDecoration: "none", fontWeight: 700 }}
              >
                {job.companyName}
              </Typography>
            ) : (
              job.companyName
            )}
            {job.sourceName ? ` · ${job.sourceName}` : ""}
          </Typography>
        </Box>
      ))}
      {spot.jobs.length > 4 && (
        <Typography variant="caption" color="text.secondary">
          + {spot.jobs.length - 4} more at this location
        </Typography>
      )}
    </Stack>
  </Box>
);

const OrgPinMarker = React.memo(function OrgPinMarker({ org, onRegisterMarker }) {
  const position = React.useMemo(() => [org.lat, org.lng], [org.lat, org.lng]);
  const icon = React.useMemo(
    () => orgPin(org),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [org.key, org.companyName, org.sector, org.logo, org.jobPostNumber, org.hasProfile]
  );
  const pinMeta = React.useMemo(
    () => ({
      kind: "org",
      openRoles: org.jobPostNumber || 0,
      color: colorFor(org.sector),
    }),
    [org.jobPostNumber, org.sector]
  );

  const setMarkerRef = React.useCallback(
    (instance) => {
      onRegisterMarker?.(org.key, instance);
    },
    [onRegisterMarker, org.key]
  );

  return (
    <Marker ref={setMarkerRef} position={position} icon={icon} pinMeta={pinMeta}>
      <Popup>
        <OrgPinPopup org={org} />
      </Popup>
    </Marker>
  );
});

const talentSpotPin = (person) => {
  const initials = escapeAttr(getInitials(person?.fullName || "RW"));
  const safeAvatar = sanitizeProfileMediaUrl(person?.avatarUrl);
  const safeLogo = sanitizeProfileMediaUrl(person?.logoUrl);
  const photoImg = safeAvatar
    ? `<img class="talent-pin-photo" src="${escapeAttr(safeAvatar)}" alt="${escapeAttr(person?.fullName || "")}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'" />`
    : "";
  const logoBadge = safeLogo
    ? `<img class="talent-pin-logo-badge" src="${escapeAttr(safeLogo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'" />`
    : "";

  return L.divIcon({
    className: "org-pin talent-pin",
    html:
      `<div class="org-pin-circle talent-pin-circle">` +
      `<span class="talent-pin-initials">${initials}</span>` +
      photoImg +
      `</div>` +
      `<div class="org-pin-tail" style="--pin:#0284c7"></div>` +
      `<span class="talent-pin-status" title="Available"></span>` +
      logoBadge,
    iconSize: [46, 56],
    iconAnchor: [23, 52],
    popupAnchor: [0, -52],
  });
};

const TalentPinPopup = ({ person, onContact }) => {
  const phoneDigits = formatRwandaWhatsappDigits(person?.whatsappPhone);
  const safeAvatar = sanitizeProfileMediaUrl(person?.avatarUrl);
  const safeLogo = sanitizeProfileMediaUrl(person?.logoUrl);

  return (
    <Box sx={{ minWidth: 245, maxWidth: 300 }} data-testid={`talent-popup-${person.slug}`}>
      <Stack direction="row" spacing={1.2} alignItems="center">
        <Box sx={{ position: "relative", width: 40, height: 40, flexShrink: 0 }}>
          <Avatar
            src={safeAvatar || undefined}
            alt={person.fullName}
            imgProps={{ referrerPolicy: "no-referrer" }}
            sx={{
              width: 40,
              height: 40,
              backgroundImage: pickGradientForName(person.fullName),
              color: "#ffffff",
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            {getInitials(person.fullName)}
          </Avatar>
          {safeLogo && (
            <Box
              component="img"
              src={safeLogo}
              alt=""
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              sx={{
                position: "absolute",
                right: -3,
                bottom: -2,
                width: 16,
                height: 16,
                borderRadius: "50%",
                objectFit: "cover",
                bgcolor: "#ffffff",
                border: "1.5px solid #ffffff",
                boxShadow: "0 1px 4px rgba(15, 23, 42, 0.25)",
              }}
            />
          )}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography fontWeight={800} noWrap sx={{ color: "text.primary" }}>
            {person.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
            {person.headline}
          </Typography>
        </Box>
      </Stack>

      <Typography
        variant="caption"
        sx={{ display: "block", fontWeight: 700, color: "#0284c7", mt: 0.9 }}
      >
        {person.category} · {person.availability}
      </Typography>

      <Typography
        variant="caption"
        sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary", mt: 0.35 }}
      >
        <LocationOnIcon sx={{ fontSize: 14 }} />
        {person.sectorAddress || `${person.district}, Rwanda`}
      </Typography>

      {Array.isArray(person.skills) && person.skills.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.6 }}>
          {person.skills.slice(0, 3).join(" · ")}
        </Typography>
      )}

      {(phoneDigits || person.whatsappUrl) && (
        <Stack direction="row" spacing={0.75} sx={{ mt: 1.25 }}>
          {phoneDigits && (
            <Button
              component="a"
              href={`tel:+${phoneDigits}`}
              size="small"
              variant="contained"
              color="info"
              startIcon={<PhoneOutlinedIcon sx={{ fontSize: 15 }} />}
              data-testid={`talent-popup-call-${person.slug}`}
              sx={{
                textTransform: "none",
                fontWeight: 800,
                fontSize: 12,
                borderRadius: 1.5,
                whiteSpace: "nowrap",
                flex: 1,
                "&&": { bgcolor: "#0284c7", color: "#ffffff", backgroundImage: "none" },
                "&&:hover": { bgcolor: "#0369a1", backgroundImage: "none" },
              }}
            >
              Call
            </Button>
          )}
          {person.whatsappUrl && (
            <Button
              component="a"
              href={person.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              variant="contained"
              startIcon={<FaWhatsapp />}
              sx={{
                textTransform: "none",
                fontWeight: 800,
                fontSize: 12,
                borderRadius: 1.5,
                whiteSpace: "nowrap",
                flex: 1,
                "&&": { bgcolor: "#25D366", color: "#052e16", backgroundImage: "none" },
                "&&:hover": { bgcolor: "#1ebe5d", backgroundImage: "none" },
              }}
            >
              WhatsApp
            </Button>
          )}
        </Stack>
      )}

      <Stack direction="row" spacing={0.75} sx={{ mt: 0.75 }}>
        <Button
          component={RouterLink}
          to={`/talent/${person.slug}`}
          size="small"
          variant="outlined"
          fullWidth
          sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: 1.5 }}
        >
          View profile
        </Button>
        <Button
          type="button"
          size="small"
          variant="outlined"
          onClick={() => onContact?.(person)}
          sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, borderRadius: 1.5, flexShrink: 0 }}
        >
          Contact
        </Button>
      </Stack>
    </Box>
  );
};

const TalentPinMarker = React.memo(function TalentPinMarker({
  person,
  onRegisterMarker,
  onContact,
}) {
  const position = React.useMemo(
    () => [person.lat, person.lng],
    [person.lat, person.lng]
  );
  const icon = React.useMemo(
    () => talentSpotPin(person),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [person.key, person.fullName, person.avatarUrl, person.logoUrl]
  );
  const pinMeta = React.useMemo(
    () => ({
      kind: "talent",
      openRoles: 0,
      color: "#0284c7",
    }),
    []
  );

  const setMarkerRef = React.useCallback(
    (instance) => {
      onRegisterMarker?.(person.key, instance);
    },
    [onRegisterMarker, person.key]
  );

  return (
    <Marker ref={setMarkerRef} position={position} icon={icon} pinMeta={pinMeta}>
      <Popup>
        <TalentPinPopup person={person} onContact={onContact} />
      </Popup>
    </Marker>
  );
});

const JobSpotPinMarker = React.memo(function JobSpotPinMarker({ spot, onRegisterMarker }) {
  const position = React.useMemo(() => [spot.lat, spot.lng], [spot.lat, spot.lng]);
  const jobCount = spot.jobs?.length || 0;
  const icon = React.useMemo(
    () => jobSpotPin(spot),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [spot.key, jobCount]
  );
  const pinMeta = React.useMemo(
    () => ({
      kind: "job",
      openRoles: jobCount,
      color: "#137333",
    }),
    [jobCount]
  );

  const setMarkerRef = React.useCallback(
    (instance) => {
      onRegisterMarker?.(spot.key, instance);
    },
    [onRegisterMarker, spot.key]
  );

  return (
    <Marker ref={setMarkerRef} position={position} icon={icon} pinMeta={pinMeta}>
      <Popup>
        <JobSpotPopup spot={spot} />
      </Popup>
    </Marker>
  );
});

const FitPins = ({ pins, filterKey, resetKey, fitWorld = false }) => {
  const map = useMap();
  const flyingRef = React.useRef(null);
  const latestPinsRef = React.useRef(pins);
  latestPinsRef.current = pins;
  const latestFitWorldRef = React.useRef(fitWorld);
  latestFitWorldRef.current = fitWorld;
  const lastFitTriggerRef = React.useRef(null);

  const fitAll = React.useCallback(() => {
    const currentPins = latestPinsRef.current;
    if (currentPins.length === 0) {
      map.setView(RWANDA_CENTER, 8, { animate: true });
      return;
    }
    const rwandaOnly = currentPins.filter((p) => isInRwandaBounds(p.lat, p.lng));
    const targetPins =
      latestFitWorldRef.current || rwandaOnly.length === 0
        ? currentPins
        : rwandaOnly;

    if (targetPins.length === 1) {
      map.flyTo([targetPins[0].lat, targetPins[0].lng], 11, { duration: 0.8 });
      return;
    }
    const bounds = L.latLngBounds(targetPins.map((p) => [p.lat, p.lng]));
    map.flyToBounds(bounds.pad(0.22), { duration: 0.8 });
  }, [map]);

  React.useEffect(() => {
    const trigger = `${filterKey}::${resetKey}::${fitWorld}`;
    if (lastFitTriggerRef.current === trigger) return;
    lastFitTriggerRef.current = trigger;
    fitAll();
  }, [fitAll, filterKey, resetKey, fitWorld]);

  React.useEffect(() => {
    flyingRef.current = fitAll;
    map.fitAllPins = fitAll;
    return () => {
      if (map.fitAllPins === flyingRef.current) delete map.fitAllPins;
    };
  }, [fitAll, map]);

  return null;
};

const FlyController = ({ target, clusterGroupRef, markersByKeyRef }) => {
  const map = useMap();
  React.useEffect(() => {
    if (!target) return;
    const marker = target.key ? markersByKeyRef.current?.get(target.key) : null;
    const clusterGroup = clusterGroupRef.current;
    if (clusterGroup && marker && typeof clusterGroup.zoomToShowLayer === "function") {
      clusterGroup.zoomToShowLayer(marker, () => {
        if (typeof marker.openPopup === "function") {
          marker.openPopup();
        }
      });
      return;
    }
    map.flyTo([target.lat, target.lng], 15, { duration: 0.8 });
  }, [map, target, clusterGroupRef, markersByKeyRef]);
  return null;
};

const searchedLocationPin = L.divIcon({
  className: "map-focus-pin",
  html: '<div class="map-focus-pin-wrap"><span class="map-focus-pin-ring"></span><span class="map-focus-pin-dot"></span></div>',
  iconSize: [34, 34],
  iconAnchor: [17, 17],
  popupAnchor: [0, -18],
});

const userLocationPin = L.divIcon({
  className: "map-user-location-pin",
  html: '<div class="map-user-location-wrap"><span class="map-user-location-ring"></span><span class="map-user-location-dot"></span></div>',
  iconSize: [38, 38],
  iconAnchor: [19, 19],
  popupAnchor: [0, -20],
});

const LocationFocusController = ({ location }) => {
  const map = useMap();
  const lastTsRef = React.useRef(null);

  React.useEffect(() => {
    if (!location) {
      if (lastTsRef.current !== null) {
        lastTsRef.current = null;
        if (typeof map.fitAllPins === "function") {
          map.fitAllPins();
        }
      }
      return;
    }
    if (lastTsRef.current === location.ts) return;
    lastTsRef.current = location.ts;

    const vp = location.viewport;
    if (vp?.low && vp?.high) {
      const bounds = L.latLngBounds(
        [vp.low.latitude, vp.low.longitude],
        [vp.high.latitude, vp.high.longitude]
      );
      map.flyToBounds(bounds, { padding: [36, 36], maxZoom: 13, duration: 0.9 });
      return;
    }

    map.flyTo([location.lat, location.lng], location.zoom || 12, { duration: 0.9 });
  }, [map, location]);

  return null;
};

const UserLocationController = ({ userLocation, hasSearchFocus }) => {
  const map = useMap();
  const lastTsRef = React.useRef(null);

  React.useEffect(() => {
    if (!userLocation) {
      if (lastTsRef.current !== null) {
        lastTsRef.current = null;
        if (!hasSearchFocus && typeof map.fitAllPins === "function") {
          map.fitAllPins();
        }
      }
      return;
    }
    if (lastTsRef.current === userLocation.ts) return;
    lastTsRef.current = userLocation.ts;

    map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 0.9 });
  }, [map, userLocation, hasSearchFocus]);

  return null;
};

// Lazy active roles per pin so the map stays fast with 50+ orgs.
const OrgPinPopup = ({ org }) => {
  const [jobs, setJobs] = React.useState([]);
  const [loading, setLoading] = React.useState(Boolean(org.id));

  React.useEffect(() => {
    let mounted = true;
    if (!org.id) {
      setLoading(false);
      return undefined;
    }
    jobService
      .getJobPosts({ companyId: org.id, page: 1, pageSize: 3 })
      .then((res) => {
        if (!mounted) return;
        const results = res?.data?.results || res?.data || res?.results || [];
        setJobs(Array.isArray(results) ? results : []);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [org.id]);

  return (
    <Box sx={{ minWidth: 230, maxWidth: 280 }}>
      <Stack direction="row" spacing={1.2} alignItems="center">
        <Box
          component="img"
          src={org.logo}
          alt={org.companyName}
          loading="lazy"
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            objectFit: "cover",
            border: `2px solid ${colorFor(org.sector)}`,
            bgcolor: "#fff",
          }}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={800} noWrap sx={{ color: "text.primary" }}>
            {org.companyName}
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap", rowGap: 0.5 }}>
            <Chip
              label={org.sector}
              size="small"
              sx={{
                height: 20,
                fontSize: 11,
                fontWeight: 700,
                bgcolor: `${colorFor(org.sector)}14`,
                color: colorFor(org.sector),
                border: `1px solid ${colorFor(org.sector)}33`,
              }}
            />
            <Chip
              label={org.hasProfile ? "✓ On Imyanya" : "No profile yet"}
              size="small"
              sx={{
                height: 20,
                fontSize: 11,
                fontWeight: 700,
                bgcolor: org.hasProfile ? "success.background" : "primary.background",
                color: org.hasProfile ? "success.main" : "primary.main",
                border: `1px solid ${org.hasProfile ? "#13733333" : "#441da033"}`,
              }}
            />
          </Stack>
        </Box>
      </Stack>
      <Typography
        variant="caption"
        sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary", mt: 1 }}
      >
        <LocationOnIcon sx={{ fontSize: 14 }} />
        {org.address || `${org.cityName}, Rwanda`}
      </Typography>
      <Typography variant="caption" fontWeight={800} sx={{ display: "block", mt: 0.75, color: "primary.main" }}>
        {org.jobPostNumber > 0
          ? `${org.jobPostNumber} open role${org.jobPostNumber === 1 ? "" : "s"}`
          : "Explore employer profile"}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width="75%" />
      ) : (
        jobs.length > 0 && (
          <Stack spacing={0.25} sx={{ mt: 0.5, mb: 0.5 }}>
            {jobs.map((job) => (
              <Typography
                key={job.slug || job.id}
                component={RouterLink}
                to={`/viec-lam/${job.slug}`}
                variant="caption"
                noWrap
                sx={{ color: "#1a73e8", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
              >
                • {job.jobName}
              </Typography>
            ))}
          </Stack>
        )
      )}
      <Button
        component={RouterLink}
        to={`/companies/${org.slug}`}
        size="small"
        variant="contained"
        fullWidth
        sx={{ mt: 1, textTransform: "none", fontWeight: 700, borderRadius: 2, bgcolor: "#441da0" }}
      >
        View organisation & roles
      </Button>
      {!org.hasProfile && (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: "1px dashed #dadce0" }}>
          <ClaimOrganisationButton
            companyName={org.companyName}
            address={org.address}
            lat={org.lat}
            lng={org.lng}
            fullWidth
          />
        </Box>
      )}
    </Box>
  );
};

const OrganisationsMap = ({
  title,
  subtitle,
  compact = false,
  hideHeader = false,
  hideFilters = false,
  hideDirectory = false,
  hideOrganisations = false,
  jobSpotFilter = "all",
  includeTalent = false,
  defaultShow = "all",
  focusPin = null,
}) => {
  const { orgs, jobSpots, talentPins, isLoadingJobs } = useOrganisations({
    includeTalent,
    includeOrgs: !hideOrganisations,
  });
  // Shared URL-synced filters so /companies and /rwanda-career-guide
  // always meet on the same query/sector/district/hiring state.
  const {
    query,
    draftQuery,
    setDraftQuery,
    setQuery,
    sector,
    setSector,
    district,
    setDistrict,
    hiringOnly,
    setHiringOnly,
    show,
    setShow,
    categories,
    setCategories,
    toggleCategory,
    reset: resetSharedFilters,
  } = useOrgFilters({ defaultShow });
  const [flyTarget, setFlyTarget] = React.useState(null);
  const [contactTarget, setContactTarget] = React.useState(null);
  const [searchedLocation, setSearchedLocation] = React.useState(null);
  const [userLocation, setUserLocation] = React.useState(null);
  const [isLocatingUser, setIsLocatingUser] = React.useState(false);
  const [geoError, setGeoError] = React.useState("");
  const [nearbyRadiusKm, setNearbyRadiusKm] = React.useState(DEFAULT_NEARBY_RADIUS_KM);
  const [regionView, setRegionView] = React.useState("rwanda");
  const [resetKey, setResetKey] = React.useState(0);
  const mapCardRef = React.useRef(null);
  const clusterGroupRef = React.useRef(null);
  const markersByKeyRef = React.useRef(new Map());

  React.useEffect(() => {
    if (focusPin?.lat && focusPin?.lng && focusPin?.key) {
      setFlyTarget({ ...focusPin, ts: focusPin.ts || Date.now() });
      mapCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusPin]);

  const handleOpenTalentContact = React.useCallback((pin) => {
    const full =
      getSynchronizedPublicProfiles().find((p) => p.slug === pin?.slug) || pin;
    setContactTarget(full);
  }, []);

  const handleRegisterMarker = React.useCallback((key, instance) => {
    if (!key) return;
    if (instance) {
      markersByKeyRef.current.set(key, instance);
    } else {
      markersByKeyRef.current.delete(key);
    }
  }, []);

  // Debounce typing -> URL so both pages stay in sync without
  // pushing a history entry per keystroke.
  const commitTimer = React.useRef(null);
  const handleQueryChange = (value) => {
    setDraftQuery(value);
    if (commitTimer.current) clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => setQuery(value), 350);
  };
  React.useEffect(
    () => () => {
      if (commitTimer.current) clearTimeout(commitTimer.current);
    },
    []
  );

  const handleReset = () => {
    if (commitTimer.current) clearTimeout(commitTimer.current);
    resetSharedFilters();
    setFlyTarget(null);
    setSearchedLocation(null);
    setUserLocation(null);
    setGeoError("");
    setIsLocatingUser(false);
    setRegionView("rwanda");
    setResetKey((k) => k + 1);
  };

  const flyToOrg = (org) => {
    setFlyTarget({ lat: org.lat, lng: org.lng, key: org.key, ts: Date.now() });
    mapCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleLocateCity = (location) => {
    setUserLocation(null);
    setGeoError("");
    setSearchedLocation(location);
  };

  const handleFindJobsNearMe = async () => {
    setGeoError("");
    setIsLocatingUser(true);
    const result = await requestBrowserLocation();
    setIsLocatingUser(false);

    if (!result.ok) {
      setGeoError(result.message);
      return;
    }

    setSearchedLocation(null);
    setFlyTarget(null);
    setUserLocation({
      lat: result.lat,
      lng: result.lng,
      accuracy: result.accuracy,
      ts: Date.now(),
    });
  };

  const handleCenterOnUser = () => {
    if (!userLocation) return;
    setSearchedLocation(null);
    setFlyTarget(null);
    setUserLocation((prev) => (prev ? { ...prev, ts: Date.now() } : prev));
  };

  const handleClearUserLocation = () => {
    setUserLocation(null);
    setGeoError("");
    setIsLocatingUser(false);
  };

  const handleFocusNearbyOpp = (opp) => {
    if (!opp) return;
    setFlyTarget({
      lat: opp.lat,
      lng: opp.lng,
      key: opp.pinKey,
      ts: Date.now(),
    });
    mapCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const sectors = React.useMemo(() => {
    const set = new Set(orgs.map((o) => o.sector).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [orgs]);

  const districts = React.useMemo(() => {
    const set = new Set();
    for (const o of orgs) {
      const label = o.cityName || o.district;
      if (label) set.add(label);
    }
    for (const s of jobSpots) {
      if (s.isCapitalPin && s.country && s.country !== "Rwanda") {
        set.add(s.cityName ? `${s.cityName}, ${s.country}` : s.country);
      } else {
        const label = s.cityName || s.district;
        if (label) set.add(label);
      }
    }
    for (const p of talentPins) {
      if (p.district) set.add(p.district);
    }
    return ["All", ...Array.from(set).sort()];
  }, [orgs, jobSpots, talentPins]);

  const orgCategoriesByKey = React.useMemo(() => {
    const linkedBySlug = new Map();
    for (const spot of jobSpots) {
      for (const job of spot.jobs || []) {
        if (!job?.companySlug) continue;
        const list = linkedBySlug.get(job.companySlug) || [];
        for (const cat of classifyJobCategories(job)) {
          if (!list.includes(cat)) list.push(cat);
        }
        linkedBySlug.set(job.companySlug, list);
      }
    }
    const map = new Map();
    for (const org of orgs) {
      const linked = org.slug ? linkedBySlug.get(org.slug) || [] : [];
      map.set(org.key, classifyOrgCategories(org, linked));
    }
    return map;
  }, [orgs, jobSpots]);

  const baseFilteredOrgs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return orgs.filter((o) => {
      if (sector !== "All" && o.sector !== sector) return false;
      if (district !== "All" && (o.cityName !== district && o.district !== district)) return false;
      if (hiringOnly && !(o.jobPostNumber > 0)) return false;
      if (!q) return true;
      return [o.companyName, o.sector, o.cityName, o.district, o.address]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [orgs, query, sector, district, hiringOnly]);

  const effectiveShow = React.useMemo(
    () =>
      resolveEffectiveMapShow({
        show,
        hideOrganisations,
        includeTalent,
      }),
    [show, hideOrganisations, includeTalent]
  );

  const scopedJobSpots = React.useMemo(
    () =>
      filterVisibleJobSpotsForMap({
        jobSpots,
        show: effectiveShow,
        jobSpotFilter,
      }),
    [jobSpots, effectiveShow, jobSpotFilter]
  );

  const jobCount = React.useMemo(() => countPinnedJobs(scopedJobSpots), [scopedJobSpots]);

  const baseFilteredJobs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedJobSpots.filter((spot) => {
      if (district !== "All") {
        const capitalLabel =
          spot.cityName && spot.country && spot.country !== "Rwanda"
            ? `${spot.cityName}, ${spot.country}`
            : "";
        const matchesPlace =
          spot.cityName === district ||
          spot.district === district ||
          spot.country === district ||
          (capitalLabel && capitalLabel === district);
        if (!matchesPlace) return false;
      }
      if (!q) return true;
      const haystack = [
        spot.address,
        spot.cityName,
        spot.district,
        spot.country,
        ...spot.jobs.flatMap((j) => [j.jobName, j.companyName, j.sourceName]),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [scopedJobSpots, query, district]);

  const categoryCounts = React.useMemo(
    () =>
      computeCategoryCounts({
        orgs: hideOrganisations ? [] : baseFilteredOrgs,
        jobSpots: baseFilteredJobs,
        show: effectiveShow,
        orgCategoriesByKey,
      }),
    [hideOrganisations, baseFilteredOrgs, baseFilteredJobs, effectiveShow, orgCategoriesByKey]
  );

  const filtered = React.useMemo(() => {
    if (hideOrganisations) return [];
    if (categories.length === 0) return baseFilteredOrgs;
    return baseFilteredOrgs.filter((o) =>
      matchesJobCategories(orgCategoriesByKey.get(o.key), categories)
    );
  }, [hideOrganisations, baseFilteredOrgs, orgCategoriesByKey, categories]);

  const filteredJobs = React.useMemo(() => {
    if (categories.length === 0) return baseFilteredJobs;
    return baseFilteredJobs
      .map((spot) => filterJobSpotByCategories(spot, categories))
      .filter(Boolean);
  }, [baseFilteredJobs, categories]);

  const filteredTalent = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return talentPins.filter((person) => {
      if (
        district !== "All" &&
        String(person.district || "").toLowerCase() !== district.toLowerCase() &&
        String(person.cityName || "").toLowerCase() !== district.toLowerCase()
      ) {
        return false;
      }
      if (categories.length > 0 && !matchesJobCategories([person.category], categories)) {
        return false;
      }
      if (!q) return true;
      return [
        person.fullName,
        person.headline,
        person.category,
        person.district,
        person.cityName,
        person.sectorAddress,
        ...(person.skills || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [talentPins, query, district, categories]);

  const visibleOrgs = React.useMemo(
    () =>
      filterVisibleOrgsForMap({
        orgs: filtered,
        show: effectiveShow,
        hideOrganisations,
      }),
    [filtered, effectiveShow, hideOrganisations]
  );
  const visibleJobs = React.useMemo(
    () =>
      filterVisibleJobSpotsForMap({
        jobSpots: filteredJobs,
        show: effectiveShow,
        jobSpotFilter,
      }),
    [filteredJobs, effectiveShow, jobSpotFilter]
  );
  const visibleTalent = React.useMemo(
    () =>
      includeTalent && (effectiveShow === "all" || effectiveShow === "talent")
        ? filteredTalent
        : [],
    [includeTalent, effectiveShow, filteredTalent]
  );
  const visiblePins = React.useMemo(
    () => [
      ...visibleOrgs.map((o) => ({ lat: o.lat, lng: o.lng })),
      ...visibleJobs.map((s) => ({ lat: s.lat, lng: s.lng })),
      ...visibleTalent.map((p) => ({ lat: p.lat, lng: p.lng })),
    ],
    [visibleOrgs, visibleJobs, visibleTalent]
  );
  const globalCapitalCount = React.useMemo(
    () =>
      visibleJobs
        .filter((s) => !isInRwandaBounds(s.lat, s.lng))
        .reduce((sum, s) => sum + (s.jobs?.length || 0), 0),
    [visibleJobs]
  );
  const shouldFitWorld =
    regionView === "world" ||
    Boolean(query.trim()) ||
    district !== "All";
  const nearbyOpportunities = React.useMemo(
    () =>
      extractNearbyOpportunities({
        userLocation,
        jobSpots: filteredJobs,
        orgs: hideOrganisations ? [] : filtered,
        radiusKm: nearbyRadiusKm,
      }),
    [userLocation, filteredJobs, hideOrganisations, filtered, nearbyRadiusKm]
  );
  const filterKey = `${query}|${sector}|${district}|${hiringOnly}|${effectiveShow}|${jobSpotFilter}|${categories.join(",")}`;
  const showingJobs = effectiveShow === "jobs";
  const showingTalent = effectiveShow === "talent";

  return (
    <Box>
      {!hideHeader && (
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "flex-end" }} justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Box>
          <Typography
            variant="h4"
            component="h2"
            fontWeight={800}
            gutterBottom
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              background: "linear-gradient(120deg, #2f1578 20%, #6d28d9 60%, #b45309 110%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            <LocationOnIcon color="primary" sx={{ color: "#6d28d9" }} />
            {title || "Explore Organisations on the Map"}
          </Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 760, lineHeight: 1.7 }}>
            {subtitle ||
              "Every pin is a real opportunity place in Rwanda — organisations, shops and self-employers. Search, filter by sector, then click a pin to see open roles."}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: "wrap", rowGap: 0.5, fontVariantNumeric: "tabular-nums" }}>
          {!includeTalent && !hideOrganisations && (
            <Typography variant="body2" fontWeight={700} color="primary.main" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
              <BusinessIcon sx={{ fontSize: 16 }} />
              {orgs.length} organisations
            </Typography>
          )}
          {!includeTalent && (
            <Typography variant="body2" fontWeight={700} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "#137333" }}>
              <WorkOutlineIcon sx={{ fontSize: 16 }} />
              {jobCount} pinned opportunities
            </Typography>
          )}
          {includeTalent && (
            <Typography variant="body2" fontWeight={700} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "#0284c7" }}>
              <PersonPinCircleIcon sx={{ fontSize: 16 }} />
              {talentPins.length} public profiles
            </Typography>
          )}
        </Stack>
      </Stack>
      )}

      {!hideFilters && (
      <Card
        variant="outlined"
        sx={{
          borderRadius: 3,
          p: { xs: 1.5, md: 2 },
          mb: 2,
          backgroundImage: (t) =>
            t.palette.mode === "dark"
              ? "linear-gradient(180deg, #121826 0%, #171f33 100%)"
              : "linear-gradient(180deg, #fbfaff 0%, #f6f1ff 100%)",
          borderColor: (t) =>
            t.palette.mode === "dark"
              ? "rgba(167, 139, 250, 0.25)"
              : "rgba(109, 40, 217, 0.22)",
        }}
      >
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={hideOrganisations ? 5 : 2.5}>
            <TextField
              fullWidth
              size="small"
              placeholder={
                hideOrganisations
                  ? "Search job title, skill, city or district…"
                  : "Search place, job, profile, district…"
              }
              value={draftQuery}
              onChange={(e) => handleQueryChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          {!hideOrganisations && (
            <Grid item xs={6} md={2}>
              <TextField fullWidth size="small" select label="Show" value={effectiveShow} onChange={(e) => setShow(e.target.value)}>
                <MenuItem value="all">
                  {includeTalent ? "Places, jobs & talent" : "Organisations & jobs"}
                </MenuItem>
                {includeTalent && <MenuItem value="talent">Public Profiles (Talent)</MenuItem>}
                <MenuItem value="orgs">Organisations</MenuItem>
                <MenuItem value="jobs">Jobs</MenuItem>
              </TextField>
            </Grid>
          )}
          {!hideOrganisations && (
            <Grid item xs={6} md={2}>
              <TextField fullWidth size="small" select label="Sector" value={sector} onChange={(e) => setSector(e.target.value)} disabled={effectiveShow === "jobs" || effectiveShow === "talent"}>
                {sectors.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          )}
          <Grid item xs={6} md={hideOrganisations ? 3.5 : 2}>
            <TextField fullWidth size="small" select label="District / City" value={district} onChange={(e) => setDistrict(e.target.value)}>
              {districts.map((d) => (
                <MenuItem key={d} value={d}>
                  {d}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          {!hideOrganisations && (
            <Grid item xs={6} md={2}>
              <FormControlLabel
                control={<Switch checked={hiringOnly} onChange={(e) => setHiringOnly(e.target.checked)} color="success" />}
                label="Hiring only"
              />
            </Grid>
          )}
          <Grid item xs={6} md={hideOrganisations ? 2 : 1.5}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<MyLocationIcon />}
              onClick={handleReset}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              Reset
            </Button>
          </Grid>
        </Grid>
        <Divider sx={{ my: 1.5, borderColor: "rgba(109, 40, 217, 0.14)" }} />
        <JobCategoryFilter
          selectedCategories={categories}
          onToggleCategory={toggleCategory}
          onClear={() => setCategories([])}
          counts={categoryCounts}
        />
      </Card>
      )}

      <Card
        ref={mapCardRef}
        variant="outlined"
        sx={{
          position: "relative",
          borderRadius: 4,
          overflow: "hidden",
          height: compact ? 480 : 620,
          border: "1px solid rgba(109, 40, 217, 0.2)",
          boxShadow: (theme) => theme.customShadows.glow,
          scrollMarginTop: 80,
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            left: { xs: 56, sm: "auto" },
            maxWidth: { sm: "calc(100% - 76px)" },
            zIndex: 1000,
            display: "flex",
            flexDirection: "column",
            alignItems: { xs: "stretch", sm: "flex-end" },
            gap: 0.75,
            pointerEvents: "none",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            alignItems={{ xs: "stretch", sm: "flex-start" }}
            sx={{ pointerEvents: "auto" }}
          >
            <Button
              type="button"
              color="success"
              variant={userLocation ? "contained" : "outlined"}
              disabled={isLocatingUser}
              onClick={handleFindJobsNearMe}
              data-testid="find-jobs-near-me-btn"
              aria-label="Find jobs near me"
              startIcon={
                isLocatingUser ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <MyLocationIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={(t) => ({
                "&&": {
                  height: 42,
                  minHeight: 42,
                  px: 2,
                  borderRadius: "10px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13.5,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  backgroundColor: userLocation
                    ? "#137333"
                    : t.palette.mode === "dark"
                      ? "rgba(18, 24, 38, 0.94)"
                      : "rgba(255, 255, 255, 0.96)",
                  backgroundImage: "none",
                  color: userLocation
                    ? "#ffffff"
                    : t.palette.mode === "dark"
                      ? "#4ade80"
                      : "#137333",
                  border: userLocation
                    ? "1px solid #137333"
                    : t.palette.mode === "dark"
                      ? "1px solid rgba(74, 222, 128, 0.5)"
                      : "1px solid rgba(19, 115, 51, 0.45)",
                  boxShadow: "0 8px 24px -6px rgba(20, 40, 28, 0.24)",
                  backdropFilter: "blur(8px)",
                },
                "&&:hover": {
                  backgroundColor: userLocation
                    ? "#0f5c28"
                    : t.palette.mode === "dark"
                      ? "rgba(30, 41, 59, 0.98)"
                      : "#f0faf3",
                  backgroundImage: "none",
                  borderColor: "#137333",
                  boxShadow: "0 8px 24px -6px rgba(20, 40, 28, 0.3)",
                },
              })}
            >
              {isLocatingUser ? "Locating…" : "Find jobs near me"}
            </Button>
            {globalCapitalCount > 0 && (
              <Button
                type="button"
                variant={regionView === "world" ? "contained" : "outlined"}
                onClick={() =>
                  setRegionView((prev) => (prev === "world" ? "rwanda" : "world"))
                }
                startIcon={<PublicIcon sx={{ fontSize: 18 }} />}
                sx={(t) => ({
                  "&&": {
                    height: 42,
                    minHeight: 42,
                    px: 2,
                    borderRadius: "10px",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 13.5,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    backgroundColor:
                      regionView === "world"
                        ? "#441da0"
                        : t.palette.mode === "dark"
                          ? "rgba(18, 24, 38, 0.94)"
                          : "rgba(255, 255, 255, 0.96)",
                    backgroundImage: "none",
                    color:
                      regionView === "world"
                        ? "#ffffff"
                        : t.palette.mode === "dark"
                          ? "#c4b5fd"
                          : "#441da0",
                    border:
                      t.palette.mode === "dark"
                        ? "1px solid rgba(167, 139, 250, 0.45)"
                        : "1px solid rgba(68, 29, 160, 0.35)",
                    boxShadow: "0 8px 24px -6px rgba(68, 29, 160, 0.22)",
                    backdropFilter: "blur(8px)",
                  },
                  "&&:hover": {
                    backgroundColor:
                      regionView === "world"
                        ? "#351580"
                        : t.palette.mode === "dark"
                          ? "rgba(30, 41, 59, 0.98)"
                          : "#f6f2ff",
                    backgroundImage: "none",
                    borderColor: "#441da0",
                  },
                })}
              >
                {regionView === "world"
                  ? "Focus Rwanda"
                  : `World capitals (${globalCapitalCount})`}
              </Button>
            )}
            <MapLocationSearchOverlay
              inline
              activeLocation={searchedLocation}
              onLocate={handleLocateCity}
              onClear={() => setSearchedLocation(null)}
            />
          </Stack>
        </Box>
        <MapContainer
          center={RWANDA_CENTER}
          zoom={8}
          scrollWheelZoom={false}
          zoomAnimation
          markerZoomAnimation
          fadeAnimation
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitPins
            pins={visiblePins}
            filterKey={filterKey}
            resetKey={resetKey}
            fitWorld={shouldFitWorld}
          />
          <FlyController
            target={flyTarget}
            clusterGroupRef={clusterGroupRef}
            markersByKeyRef={markersByKeyRef}
          />
          <LocationFocusController location={searchedLocation} />
          <UserLocationController
            userLocation={userLocation}
            hasSearchFocus={Boolean(searchedLocation)}
          />
          {searchedLocation && (
            <Marker
              position={[searchedLocation.lat, searchedLocation.lng]}
              icon={searchedLocationPin}
            >
              <Popup>
                <Box sx={{ minWidth: 160 }}>
                  <Typography variant="subtitle2" fontWeight={800} sx={{ color: "#441da0" }}>
                    {searchedLocation.formattedAddress}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Centered via location search
                  </Typography>
                </Box>
              </Popup>
            </Marker>
          )}
          {userLocation && (
            <>
              {nearbyRadiusKm !== null && (
                <Circle
                  center={[userLocation.lat, userLocation.lng]}
                  radius={nearbyRadiusKm * 1000}
                  pathOptions={{
                    color: "#137333",
                    weight: 1.5,
                    dashArray: "6 6",
                    fillColor: "#137333",
                    fillOpacity: 0.06,
                  }}
                />
              )}
              <Marker
                position={[userLocation.lat, userLocation.lng]}
                icon={userLocationPin}
              >
                <Popup>
                  <Box sx={{ minWidth: 170 }}>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ color: "#137333" }}>
                      Your current location
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {nearbyOpportunities.withinRadius.length} nearby job opportunit
                      {nearbyOpportunities.withinRadius.length === 1 ? "y" : "ies"}
                      {nearbyRadiusKm === null ? "" : ` within ${nearbyRadiusKm} km`}
                    </Typography>
                  </Box>
                </Popup>
              </Marker>
            </>
          )}
          <MarkerClusterGroup ref={clusterGroupRef}>
            {visibleOrgs.map((org) => (
              <OrgPinMarker
                key={org.key}
                org={org}
                onRegisterMarker={handleRegisterMarker}
              />
            ))}
            {visibleJobs.map((spot) => (
              <JobSpotPinMarker
                key={spot.key}
                spot={spot}
                onRegisterMarker={handleRegisterMarker}
              />
            ))}
            {visibleTalent.map((person) => (
              <TalentPinMarker
                key={person.key}
                person={person}
                onRegisterMarker={handleRegisterMarker}
                onContact={handleOpenTalentContact}
              />
            ))}
          </MarkerClusterGroup>
        </MapContainer>
      </Card>
      <NearbyJobsPanel
        userLocation={userLocation}
        isLocating={isLocatingUser}
        geoError={geoError}
        radiusKm={nearbyRadiusKm}
        onChangeRadius={setNearbyRadiusKm}
        opportunities={nearbyOpportunities}
        isLoadingJobs={isLoadingJobs}
        activeFlyKey={flyTarget?.key || null}
        onFocusPin={handleFocusNearbyOpp}
        onCenterOnUser={handleCenterOnUser}
        onRetryLocate={handleFindJobsNearMe}
        onClear={handleClearUserLocation}
      />
      <Stack direction="row" spacing={1.5} sx={{ mt: 1.5, flexWrap: "wrap", rowGap: 0.75 }} alignItems="center">
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          Map key:
        </Typography>
        {!hideOrganisations &&
          sectors.slice(1, 7).map((s) => (
            <Stack
              key={s}
              direction="row"
              spacing={0.5}
              alignItems="center"
              sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}
            >
              <Box
                component="span"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: colorFor(s),
                  display: "inline-block",
                }}
              />
              <span>{s}</span>
            </Stack>
          ))}
        {!hideOrganisations && (
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{ fontSize: 12, fontWeight: 700, color: "#137333" }}
          >
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "#137333",
                display: "inline-block",
              }}
            />
            <span>Verified Imyanya profile</span>
          </Stack>
        )}
        {hideOrganisations && (
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{ fontSize: 12, fontWeight: 700, color: "#137333" }}
          >
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "#137333",
                display: "inline-block",
              }}
            />
            <span>
              {jobSpotFilter === "rwanda"
                ? "Pinned Rwanda vacancies"
                : "Pinned open opportunities"}
            </span>
          </Stack>
        )}
        {includeTalent && (
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            sx={{ fontSize: 12, fontWeight: 700, color: "#0284c7" }}
          >
            <PersonPinCircleIcon sx={{ fontSize: 14, color: "#0284c7" }} />
            <span>Public candidate profile</span>
          </Stack>
        )}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ ml: "auto", fontVariantNumeric: "tabular-nums" }}
        >
          Showing{" "}
          {!hideOrganisations ? `${visibleOrgs.length} organisations · ` : ""}
          {visibleJobs.length} job location{visibleJobs.length === 1 ? "" : "s"} (
          {countPinnedJobs(visibleJobs)} roles)
          {includeTalent ? ` · ${visibleTalent.length} talent` : ""}
          {((!hideOrganisations && visibleOrgs.length !== orgs.length) ||
            visibleJobs.length !== scopedJobSpots.length ||
            categories.length > 0)
            ? " — zoom auto-fits your filter"
            : ""}
        </Typography>
      </Stack>

      {!hideDirectory && (
      <Card variant="outlined" sx={{ borderRadius: 3, mt: 2, overflow: "hidden" }}>
        <Box sx={{ p: 2, pb: 1 }}>
          <Typography fontWeight={800}>
            {showingTalent
              ? `Public profiles on map (${visibleTalent.length})`
              : showingJobs && visibleOrgs.length === 0
                ? `Job opportunities (${filteredJobs.reduce((n, s) => n + s.jobs.length, 0)})`
                : `Organisations ${filtered.length > 0 ? `(${filtered.length})` : ""}`}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {showingTalent
              ? "Click a candidate card to fly the map directly to their location pin and open contact details."
              : "Click a place to fly the map to its pin."}
          </Typography>
        </Box>
        <Divider />
        <Box sx={{ p: 1.5 }}>
          {showingTalent ? (
            <>
              {visibleTalent.length === 0 && (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <PersonPinCircleIcon sx={{ fontSize: 36, color: "grey.300" }} />
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    No public profiles match your filter.
                  </Typography>
                </Box>
              )}
              <Grid container spacing={1.5}>
                {visibleTalent.slice(0, 30).map((person) => {
                  const phoneDigits = formatRwandaWhatsappDigits(person.whatsappPhone);
                  const safeAvatar = sanitizeProfileMediaUrl(person.avatarUrl);
                  const safeLogo = sanitizeProfileMediaUrl(person.logoUrl);
                  return (
                    <Grid item xs={12} sm={6} md={4} key={person.key}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: "100%",
                          borderRadius: 2,
                          cursor: "pointer",
                          borderColor: flyTarget?.key === person.key ? "#0284c7" : "divider",
                          boxShadow: flyTarget?.key === person.key ? "0 4px 16px rgba(2,132,199,0.22)" : 0,
                          "&:hover": { borderColor: "#0284c7", boxShadow: "0 4px 16px rgba(2,132,199,0.16)" },
                        }}
                        onClick={() => flyToOrg(person)}
                      >
                        <Stack spacing={0.75} sx={{ p: 1.5 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Box sx={{ position: "relative", width: 38, height: 38, flexShrink: 0 }}>
                              <Avatar
                                src={safeAvatar || undefined}
                                alt={person.fullName}
                                imgProps={{ referrerPolicy: "no-referrer" }}
                                sx={{
                                  width: 38,
                                  height: 38,
                                  backgroundImage: pickGradientForName(person.fullName),
                                  color: "#fff",
                                  fontWeight: 800,
                                  fontSize: 13,
                                }}
                              >
                                {getInitials(person.fullName)}
                              </Avatar>
                              {safeLogo && (
                                <Box
                                  component="img"
                                  src={safeLogo}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                  sx={{
                                    position: "absolute",
                                    right: -3,
                                    bottom: -2,
                                    width: 16,
                                    height: 16,
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    bgcolor: "#ffffff",
                                    border: "1.5px solid #ffffff",
                                    boxShadow: "0 1px 4px rgba(15, 23, 42, 0.25)",
                                  }}
                                />
                              )}
                            </Box>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography fontWeight={700} noWrap sx={{ fontSize: 14 }}>
                                {person.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
                                {person.headline}
                              </Typography>
                            </Box>
                          </Stack>
                          <Stack direction="row" spacing={0.75} alignItems="center" justifyContent="space-between">
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                              <LocationOnIcon sx={{ fontSize: 12 }} />
                              {person.district}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                              <VisibilityOutlinedIcon sx={{ fontSize: 12 }} />
                              {person.viewsCount}
                            </Typography>
                          </Stack>
                          <Stack direction="row" spacing={0.75} onClick={(e) => e.stopPropagation()}>
                            {phoneDigits && (
                              <Button
                                component="a"
                                href={`tel:+${phoneDigits}`}
                                size="small"
                                variant="contained"
                                startIcon={<PhoneOutlinedIcon sx={{ fontSize: 15 }} />}
                                sx={{
                                  textTransform: "none",
                                  fontWeight: 700,
                                  borderRadius: 1.5,
                                  whiteSpace: "nowrap",
                                  "&&": { bgcolor: "#0284c7", color: "#fff", backgroundImage: "none" },
                                }}
                              >
                                Call
                              </Button>
                            )}
                            <Button
                              component={RouterLink}
                              to={`/talent/${person.slug}`}
                              size="small"
                              variant="outlined"
                              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5, flex: 1 }}
                            >
                              Profile
                            </Button>
                            <Button
                              type="button"
                              size="small"
                              variant="outlined"
                              onClick={() => handleOpenTalentContact(person)}
                              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5, flex: 1 }}
                            >
                              Contact
                            </Button>
                          </Stack>
                        </Stack>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </>
          ) : showingJobs && visibleOrgs.length === 0 ? (
            <>
              {filteredJobs.length === 0 && (
                <Box sx={{ p: 3, textAlign: "center" }}>
                  <WorkOutlineIcon sx={{ fontSize: 36, color: "grey.300" }} />
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    No jobs match your filter. Try clearing search or district.
                  </Typography>
                </Box>
              )}
              <Grid container spacing={1.5}>
                {filteredJobs.slice(0, 30).map((spot) => (
                  <Grid item xs={12} sm={6} md={4} key={spot.key}>
                    <Card
                      variant="outlined"
                      sx={{
                        height: "100%",
                        borderRadius: 2,
                        cursor: "pointer",
                        borderColor: flyTarget?.key === spot.key ? "#137333" : "grey.200",
                        boxShadow: flyTarget?.key === spot.key ? "0 4px 16px #13733333" : 0,
                        "&:hover": { borderColor: "#137333", boxShadow: "0 4px 16px #13733322" },
                      }}
                      onClick={() => flyToOrg(spot)}
                    >
                      <Stack spacing={0.75} sx={{ p: 1.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              bgcolor: "#137333",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#fff",
                              fontWeight: 800,
                              flexShrink: 0,
                            }}
                          >
                            {spot.jobs.length}
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography fontWeight={700} noWrap sx={{ fontSize: 14 }}>
                              {spot.jobs.length > 1
                                ? `${spot.jobs.length} jobs at this address`
                                : spot.jobs[0]?.jobName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                              <LocationOnIcon sx={{ fontSize: 12 }} />
                              {formatSpotLocation(spot)}
                            </Typography>
                          </Box>
                        </Stack>
                        <Stack spacing={0.25}>
                          {spot.jobs.slice(0, 3).map((job) => (
                            <Typography
                              key={job.slug}
                              component={RouterLink}
                              to={`/viec-lam/${job.slug}`}
                              variant="caption"
                              noWrap
                              sx={{ color: "#1a73e8", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                            >
                              • {job.jobName} — {job.companyName}
                            </Typography>
                          ))}
                        </Stack>
                      </Stack>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </>
          ) : (
          <>
          {filtered.length === 0 && (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <BusinessIcon sx={{ fontSize: 36, color: "grey.300" }} />
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                No organisations match your filter. Try clearing search or sector.
              </Typography>
            </Box>
          )}
          <Grid container spacing={1.5}>
              {filtered.slice(0, 60).map((org) => {
                const sectorColor = colorFor(org.sector);
                const hasRealLogo =
                  Boolean(org.logo) &&
                  org.logo !== IMAGES.coverImageDefault &&
                  !/company_logo_default|default_avatar|cover/i.test(org.logo);
                return (
                <Grid item xs={12} sm={6} md={4} key={org.key}>
                <Card
                  variant="outlined"
                  sx={{
                    height: "100%",
                    borderRadius: 2,
                    cursor: "pointer",
                    borderColor: flyTarget?.key === org.key ? sectorColor : "divider",
                    "&:hover": { borderColor: sectorColor },
                  }}
                  onClick={() => flyToOrg(org)}
                >
                  <Stack direction="row" spacing={1.25} sx={{ p: 1.5 }} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2,
                        border: `1.5px solid ${sectorColor}55`,
                        bgcolor: `${sectorColor}14`,
                        color: sectorColor,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: 14,
                        flexShrink: 0,
                        overflow: "hidden",
                      }}
                    >
                      {hasRealLogo ? (
                        <Box
                          component="img"
                          src={org.logo}
                          alt={org.companyName}
                          loading="lazy"
                          sx={{ width: "100%", height: "100%", objectFit: "cover", bgcolor: "#fff" }}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        initialsOf(org.companyName)
                      )}
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography fontWeight={700} noWrap sx={{ fontSize: 14 }}>
                        {org.companyName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                        <LocationOnIcon sx={{ fontSize: 12 }} />
                        {org.address || `${org.cityName}, Rwanda`}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          mt: 0.5,
                          display: "block",
                          fontWeight: 600,
                          color: "text.secondary",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        <Box component="span" sx={{ color: sectorColor, fontWeight: 700 }}>
                          {org.sector}
                        </Box>
                        {" · "}
                        <Box component="span" sx={{ color: org.hasProfile ? "#137333" : "text.secondary" }}>
                          {org.hasProfile ? "Verified on Imyanya" : org.cityName || "Rwanda"}
                        </Box>
                        {org.jobPostNumber > 0
                          ? ` · ${org.jobPostNumber} open role${org.jobPostNumber === 1 ? "" : "s"}`
                          : ""}
                      </Typography>
                      {!org.hasProfile && org.jobPostNumber === 0 && (
                        <Button
                          component="a"
                          href={buildClaimUrl({
                            companyName: org.companyName,
                            address: org.address,
                            lat: org.lat,
                            lng: org.lng,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          variant="text"
                          size="small"
                          sx={{
                            mt: 0.5,
                            p: 0,
                            minWidth: 0,
                            textTransform: "none",
                            fontWeight: 700,
                            fontSize: 12,
                          }}
                        >
                          Own this? Create profile →
                        </Button>
                      )}
                    </Box>
                  </Stack>
                </Card>
                </Grid>
                );
              })}
              {filtered.length > 60 && (
                <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center", py: 1 }}>
                  Showing first 60 — refine search to narrow down.
                </Typography>
                </Grid>
              )}
          </Grid>
          </>
          )}
        </Box>
            {(!hideOrganisations || includeTalent) && (
              <>
                <Divider />
                <Box sx={{ p: 1.5 }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                    {!hideOrganisations && (
                      <Button component={RouterLink} to="/companies" variant="text" fullWidth sx={{ textTransform: "none", fontWeight: 700 }}>
                        View all companies hiring in Rwanda →
                      </Button>
                    )}
                    {includeTalent && (
                      <Button component={RouterLink} to="/talent" variant="text" fullWidth sx={{ textTransform: "none", fontWeight: 700 }}>
                        View all public candidate profiles →
                      </Button>
                    )}
                  </Stack>
                </Box>
              </>
            )}
          </Card>
      )}

      <TalentContactDialog
        open={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        profile={contactTarget}
      />
    </Box>
  );
};

export default OrganisationsMap;
