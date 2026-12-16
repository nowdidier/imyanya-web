import React from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ConstructionOutlinedIcon from "@mui/icons-material/ConstructionOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LoginIcon from "@mui/icons-material/Login";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SearchIcon from "@mui/icons-material/Search";
import VerifiedIcon from "@mui/icons-material/Verified";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import { FaWhatsapp } from "react-icons/fa";

import { APP_NAME, ROLES_NAME, ROUTES } from "../../../configs/constants";
import { useLanguage } from "../../../contexts/LanguageContext";
import { TabTitle } from "../../../utils/generalFunction";
import {
  AVAILABILITY_OPTIONS,
  TALENT_CATEGORY_OPTIONS,
  buildCandidateWhatsAppUrl,
  filterPublicProfiles,
  formatRwandaWhatsappDigits,
  getInitials,
  isNoDegreeProfile,
  pickGradientForName,
  sanitizeProfileMediaUrl,
  toTalentMapPin,
} from "../../../utils/publicProfilesUtils";
import {
  TALENT_PROFILES_UPDATED_EVENT,
  fetchAllPublicProfiles,
  getSynchronizedPublicProfiles,
  subscribePublicProfiles,
} from "../../../services/publicProfilesService";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import {
  UnifiedAccountBanner,
  UnifiedAccountGateDialog,
  useUnifiedAccountGate,
} from "../../../components/UnifiedAccountGate";
import OrganisationsMap from "../../../components/OrganisationsMap";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";
import TalentContactDialog from "../../../components/TalentContactDialog";
import ManpowerQuickModal from "../../../components/ManpowerQuickModal";

const TalentPage = () => {
  const { t } = useLanguage();
  TabTitle(`${t("talent.title")} | ${APP_NAME}`);
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated = false, currentUser = null } = useSelector(
    (state) => state.user || {}
  );
  const { allConfig } = useSelector((state) => state.config || {});
  const { requireAccount, gateDialogProps } = useUnifiedAccountGate();

  const [profiles, setProfiles] = React.useState(() =>
    getSynchronizedPublicProfiles()
  );
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [district, setDistrict] = React.useState("All");
  const [availability, setAvailability] = React.useState("All");
  const [noDegreeOnly, setNoDegreeOnly] = React.useState(false);
  const [manpowerModalOpen, setManpowerModalOpen] = React.useState(false);
  const [contactProfile, setContactProfile] = React.useState(null);
  const [focusPin, setFocusPin] = React.useState(null);

  const handleOpenManpowerModal = React.useCallback(() => {
    requireAccount("publish your Manpower / No-Degree profile", () => {
      setManpowerModalOpen(true);
    });
  }, [requireAccount]);

  const handledRegisterParamRef = React.useRef(false);
  React.useEffect(() => {
    if (searchParams.get("register") === "manpower" && !handledRegisterParamRef.current) {
      handledRegisterParamRef.current = true;
      handleOpenManpowerModal();
    }
  }, [searchParams, handleOpenManpowerModal]);

  const isJobSeeker =
    Boolean(isAuthenticated) && currentUser?.roleName === ROLES_NAME.JOB_SEEKER;

  React.useEffect(() => {
    let mounted = true;
    fetchAllPublicProfiles({ allConfig, currentUser, isAuthenticated })
      .then((list) => {
        if (mounted && Array.isArray(list)) {
          setProfiles(list);
        }
      })
      .catch(() => {});

    const unsubscribe = subscribePublicProfiles((liveList) => {
      if (mounted && Array.isArray(liveList)) {
        setProfiles(liveList);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [allConfig, currentUser, isAuthenticated]);

  React.useEffect(() => {
    const sync = () => {
      setProfiles(getSynchronizedPublicProfiles());
    };
    window.addEventListener(TALENT_PROFILES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(TALENT_PROFILES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const districtOptions = React.useMemo(() => {
    const set = new Set(profiles.map((p) => p.district).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [profiles]);

  const filteredProfiles = React.useMemo(
    () =>
      filterPublicProfiles(profiles, {
        query,
        category,
        district,
        availability,
        noDegreeOnly,
      }),
    [profiles, query, category, district, availability, noDegreeOnly]
  );

  const hasActiveFilter =
    Boolean(query.trim()) ||
    category !== "All" ||
    district !== "All" ||
    availability !== "All" ||
    noDegreeOnly;

  const handleResetFilters = () => {
    setQuery("");
    setCategory("All");
    setDistrict("All");
    setAvailability("All");
    setNoDegreeOnly(false);
  };

  const handleCloseManpowerModal = () => {
    setManpowerModalOpen(false);
    if (searchParams.get("register") === "manpower") {
      const next = new URLSearchParams(searchParams);
      next.delete("register");
      setSearchParams(next, { replace: true });
    }
  };

  const handleLocateOnMap = (person) => {
    const pin = toTalentMapPin(person);
    if (pin) {
      setFocusPin({ ...pin, ts: Date.now() });
    }
  };

  return (
    <Box sx={{ mt: 2 }} data-testid="talent-directory-page">
      <SeoBreadcrumbs
        items={[
          { label: t("jobsPage.breadcrumbHome"), href: "/" },
          { label: t("nav.talent") },
        ]}
      />

      <UnifiedAccountBanner
        featureName="Give Directly Manpower & Talent Directory"
        sx={{ mb: 2 }}
      />

      {/* Editorial Page Intro + Account Action */}
      <Stack
        direction="column"
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h3" component="h1" fontWeight={800} sx={{ mb: 0.5 }}>
            {t("talent.title")}
          </Typography>
          <Typography color="text.secondary" sx={{ lineHeight: 1.68, maxWidth: 820 }}>
            {t("talent.subtitle")}
          </Typography>
        </Box>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          sx={{ flexShrink: 0, flexWrap: "wrap", rowGap: 1 }}
        >
          <Button
            type="button"
            variant="contained"
            size="medium"
            startIcon={<ConstructionOutlinedIcon />}
            onClick={handleOpenManpowerModal}
            data-testid="open-manpower-profile-btn"
            sx={{
              borderRadius: 2,
              fontWeight: 800,
              textTransform: "none",
              whiteSpace: "nowrap",
              "&&": { bgcolor: "#0d9488", color: "#ffffff", backgroundImage: "none" },
              "&&:hover": { bgcolor: "#0f766e", backgroundImage: "none" },
            }}
          >
            {t("talent.addManpowerBtn") || "Add Manpower / No-Degree Profile"}
          </Button>
          {isJobSeeker ? (
            <Button
              component={RouterLink}
              to={`/${ROUTES.JOB_SEEKER.DASHBOARD}/${ROUTES.JOB_SEEKER.PROFILE}`}
              variant="contained"
              size="medium"
              startIcon={<ManageAccountsOutlinedIcon />}
              data-testid="talent-manage-profile-btn"
              sx={{
                borderRadius: 2,
                fontWeight: 800,
                textTransform: "none",
                whiteSpace: "nowrap",
                "&&": { bgcolor: "#0284c7", color: "#ffffff", backgroundImage: "none" },
                "&&:hover": { bgcolor: "#0369a1", backgroundImage: "none" },
              }}
            >
              {t("talent.manageProfileBtn")}
            </Button>
          ) : (
            !isAuthenticated && (
              <Button
                component={RouterLink}
                to={`/${ROUTES.AUTH.REGISTER}`}
                variant="outlined"
                size="medium"
                startIcon={<HowToRegIcon />}
                data-testid="talent-signup-btn"
                sx={{
                  borderRadius: 2,
                  fontWeight: 800,
                  textTransform: "none",
                  whiteSpace: "nowrap",
                }}
              >
                {t("talent.signUpBtn")}
              </Button>
            )
          )}
          <Button
            component="a"
            href="#direct-jobs-community"
            variant="outlined"
            size="medium"
            startIcon={<ForumOutlinedIcon />}
            sx={{
              borderRadius: 2,
              fontWeight: 700,
              textTransform: "none",
              whiteSpace: "nowrap",
            }}
          >
            {t("talent.joinDirectBtn")}
          </Button>
        </Stack>
      </Stack>

      {/* Interactive Talent Map */}
      <Box sx={{ mb: 4 }} data-testid="talent-map-section">
        <OrganisationsMap
          compact
          hideDirectory
          includeTalent
          defaultShow="talent"
          focusPin={focusPin}
          title={t("talent.mapTitle")}
          subtitle={t("talent.mapSubtitle")}
        />
      </Box>

      {/* Directory Filters */}
      <Card variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 3, mb: 3 }}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={3.5}>
            <TextField
              fullWidth
              size="small"
              placeholder={t("talent.searchPlaceholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              inputProps={{ "data-testid": "talent-search-input" }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} sm={4} md={2.5}>
            <TextField
              select
              fullWidth
              size="small"
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <MenuItem value="All">{t("talent.allCategories")}</MenuItem>
              {TALENT_CATEGORY_OPTIONS.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="District"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              {districtOptions.map((d) => (
                <MenuItem key={d} value={d}>
                  {d === "All" ? t("talent.allDistricts") : d}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <TextField
              select
              fullWidth
              size="small"
              label="Availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <MenuItem value="All">{t("talent.allAvailability")}</MenuItem>
              {AVAILABILITY_OPTIONS.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              disabled={!hasActiveFilter}
              onClick={handleResetFilters}
              startIcon={<RestartAltIcon />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: 2,
                whiteSpace: "nowrap",
              }}
            >
              {t("opp.resetFilters")}
            </Button>
          </Grid>
        </Grid>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.25}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
          sx={{ mt: 1.5, pt: 1.5, borderTop: "1px solid", borderColor: "divider" }}
        >
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: "wrap", rowGap: 1 }}>
            <Button
              type="button"
              size="small"
              variant={noDegreeOnly ? "contained" : "outlined"}
              startIcon={<ConstructionOutlinedIcon fontSize="small" />}
              onClick={() => setNoDegreeOnly((prev) => !prev)}
              data-testid="filter-no-degree-btn"
              sx={{
                borderRadius: 1.5,
                textTransform: "none",
                fontWeight: 800,
                whiteSpace: "nowrap",
                ...(noDegreeOnly
                  ? {
                      "&&": { bgcolor: "#0d9488", color: "#ffffff", backgroundImage: "none" },
                      "&&:hover": { bgcolor: "#0f766e", backgroundImage: "none" },
                    }
                  : {}),
              }}
            >
              {t("talent.noDegreeOnlyLabel") || "No Degree / Manpower Only"}
            </Button>
            <Typography variant="caption" color="text.secondary">
              Covers manpower helpers, builders, drivers, cleaners, security guards, cooks &amp; vocational trades.
            </Typography>
          </Stack>
          <Button
            type="button"
            size="small"
            variant="text"
            onClick={handleOpenManpowerModal}
            sx={{ textTransform: "none", fontWeight: 800, whiteSpace: "nowrap", color: "#0d9488" }}
          >
            + Post Manpower Profile Without Degree →
          </Button>
        </Stack>
      </Card>

      {/* Signed-Up Public Profiles Directory Grid */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2, flexWrap: "wrap", gap: 1 }}
      >
        <Typography variant="h5" fontWeight={800} data-testid="talent-results-count">
          {t("talent.resultsFound", { count: filteredProfiles.length })}
        </Typography>
        <Button
          variant="text"
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
          sx={{ textTransform: "none", fontWeight: 700 }}
        >
          Looking for jobs instead? Browse Jobs in Rwanda →
        </Button>
      </Stack>

      {filteredProfiles.length === 0 ? (
        <Card
          variant="outlined"
          sx={{ p: 4, textAlign: "center", borderRadius: 3, mb: 4 }}
          data-testid="talent-empty-state"
        >
          <PersonPinCircleIcon sx={{ fontSize: 44, color: "info.main" }} />
          {profiles.length === 0 ? (
            <>
              <Typography variant="h6" fontWeight={800} sx={{ mt: 1 }}>
                {t("talent.emptySignedUpTitle")}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.75, maxWidth: 520, mx: "auto", lineHeight: 1.65 }}
              >
                {t("talent.emptySignedUpSubtitle")}
              </Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.25}
                justifyContent="center"
                sx={{ mt: 2.5 }}
              >
                <Button
                  type="button"
                  variant="contained"
                  startIcon={<ConstructionOutlinedIcon />}
                  onClick={handleOpenManpowerModal}
                  sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 800,
                    whiteSpace: "nowrap",
                    "&&": { bgcolor: "#0d9488", color: "#ffffff", backgroundImage: "none" },
                    "&&:hover": { bgcolor: "#0f766e", backgroundImage: "none" },
                  }}
                >
                  {t("talent.addManpowerBtn") || "Add Manpower / No-Degree Profile"}
                </Button>
                {!isAuthenticated && (
                  <>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.AUTH.REGISTER}`}
                      variant="contained"
                      startIcon={<HowToRegIcon />}
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 800,
                        whiteSpace: "nowrap",
                        "&&": { bgcolor: "#0284c7", color: "#ffffff", backgroundImage: "none" },
                      }}
                    >
                      {t("talent.signUpBtn")}
                    </Button>
                    <Button
                      component={RouterLink}
                      to={`/${ROUTES.AUTH.LOGIN}`}
                      variant="outlined"
                      startIcon={<LoginIcon />}
                      sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                    >
                      {t("nav.login")}
                    </Button>
                  </>
                )}
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>
                {t("talent.noMatch")}
              </Typography>
              <Button
                variant="outlined"
                onClick={handleResetFilters}
                sx={{ mt: 2, borderRadius: 2, textTransform: "none", fontWeight: 700 }}
              >
                {t("opp.resetFilters")}
              </Button>
            </>
          )}
        </Card>
      ) : (
        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          {filteredProfiles.map((person) => {
            const whatsappUrl = buildCandidateWhatsAppUrl(person);
            const phoneDigits = formatRwandaWhatsappDigits(person.whatsappPhone);
            return (
              <Grid item xs={12} sm={6} md={4} key={person.slug}>
                <Card
                  variant="outlined"
                  data-testid={`talent-card-${person.slug}`}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3,
                    transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      borderColor: "#0284c7",
                      boxShadow: (theme) => theme.customShadows.medium,
                    },
                  }}
                >
                  <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", p: 2.25 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      {(() => {
                        const safeAvatar = sanitizeProfileMediaUrl(person.avatarUrl);
                        const safeLogo = sanitizeProfileMediaUrl(person.logoUrl);
                        return (
                          <Box sx={{ position: "relative", width: 48, height: 48, flexShrink: 0 }}>
                            <Avatar
                              src={safeAvatar || undefined}
                              alt={person.fullName}
                              imgProps={{ referrerPolicy: "no-referrer" }}
                              sx={{
                                width: 48,
                                height: 48,
                                backgroundImage: pickGradientForName(person.fullName),
                                color: "#ffffff",
                                fontWeight: 800,
                                fontSize: 16,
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
                                  right: -4,
                                  bottom: -2,
                                  width: 20,
                                  height: 20,
                                  borderRadius: "50%",
                                  objectFit: "cover",
                                  bgcolor: "#ffffff",
                                  border: "2px solid #ffffff",
                                  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.22)",
                                }}
                              />
                            )}
                          </Box>
                        );
                      })()}
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Typography
                            component={RouterLink}
                            to={`/talent/${person.slug}`}
                            variant="subtitle1"
                            fontWeight={800}
                            noWrap
                            sx={{
                              color: "text.primary",
                              textDecoration: "none",
                              "&:hover": { color: "primary.main", textDecoration: "underline" },
                            }}
                          >
                            {person.fullName}
                          </Typography>
                          {person.verified && (
                            <VerifiedIcon sx={{ fontSize: 16, color: "#0284c7", flexShrink: 0 }} />
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {person.headline}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.35, flexWrap: "wrap", rowGap: 0.5 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color: "info.main",
                        }}
                      >
                        {person.category} · {person.availability} · Signed up
                      </Typography>
                      {isNoDegreeProfile(person) && (
                        <Box
                          component="span"
                          sx={{
                            px: 0.85,
                            py: 0.2,
                            borderRadius: 1,
                            border: "1px solid rgba(13, 148, 136, 0.35)",
                            bgcolor: "rgba(13, 148, 136, 0.1)",
                            color: (theme) =>
                              theme.palette.mode === "dark" ? "#5eead4" : "#0f766e",
                            fontSize: 11,
                            fontWeight: 700,
                            fontFamily: "'JetBrains Mono', monospace",
                            whiteSpace: "nowrap",
                          }}
                        >
                          No Degree · Manpower / Trade
                        </Box>
                      )}
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={1.25}
                      sx={{ mt: 0.75, flexWrap: "wrap", rowGap: 0.4 }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                      >
                        <LocationOnIcon sx={{ fontSize: 14, color: "info.main" }} />
                        {person.sectorAddress || person.district}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                      >
                        <WorkHistoryOutlinedIcon sx={{ fontSize: 14 }} />
                        {person.experienceLabel}
                      </Typography>
                    </Stack>

                    {person.bio && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 1.15,
                          lineHeight: 1.55,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {person.bio}
                      </Typography>
                    )}

                    {Array.isArray(person.skills) && person.skills.length > 0 && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          mt: 1.15,
                          fontWeight: 600,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {person.skills.slice(0, 4).join(" · ")}
                      </Typography>
                    )}

                    <Box sx={{ mt: "auto", pt: 1.75 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 1.15 }}
                      >
                        {Number(person.viewsCount || 0) > 0 ? (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                          >
                            <VisibilityOutlinedIcon sx={{ fontSize: 14 }} />
                            {person.viewsCount} {t("opp.viewsLabel")}
                          </Typography>
                        ) : (
                          <Typography
                            variant="caption"
                            color="success.main"
                            sx={{ fontWeight: 700 }}
                          >
                            {person.availability || "Open to work"}
                          </Typography>
                        )}
                        <Button
                          type="button"
                          size="small"
                          onClick={() => handleLocateOnMap(person)}
                          startIcon={<PersonPinCircleIcon sx={{ fontSize: 16 }} />}
                          sx={{ textTransform: "none", fontWeight: 700, fontSize: 12, p: 0 }}
                        >
                          {t("talent.locateOnMapBtn")}
                        </Button>
                      </Stack>

                      {(phoneDigits || whatsappUrl) && (
                        <Stack direction="row" spacing={1} sx={{ mb: 0.85 }}>
                          {phoneDigits && (
                            <Button
                              component="a"
                              href={`tel:+${phoneDigits}`}
                              size="small"
                              variant="contained"
                              startIcon={<PhoneOutlinedIcon sx={{ fontSize: 16 }} />}
                              data-testid={`talent-call-${person.slug}`}
                              sx={{
                                borderRadius: 2,
                                fontWeight: 800,
                                textTransform: "none",
                                whiteSpace: "nowrap",
                                flex: 1,
                                "&&": {
                                  bgcolor: "#0284c7",
                                  color: "#ffffff",
                                  backgroundImage: "none",
                                },
                                "&&:hover": {
                                  bgcolor: "#0369a1",
                                  backgroundImage: "none",
                                },
                              }}
                            >
                              {t("talent.callNow")}
                            </Button>
                          )}
                          {whatsappUrl && (
                            <Button
                              component="a"
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              variant="contained"
                              startIcon={<FaWhatsapp />}
                              sx={{
                                borderRadius: 2,
                                fontWeight: 800,
                                textTransform: "none",
                                whiteSpace: "nowrap",
                                flex: 1,
                                "&&": {
                                  bgcolor: "#25D366",
                                  color: "#052e16",
                                  backgroundImage: "none",
                                },
                                "&&:hover": {
                                  bgcolor: "#1ebe5d",
                                  backgroundImage: "none",
                                },
                              }}
                            >
                              WhatsApp
                            </Button>
                          )}
                        </Stack>
                      )}

                      <Stack direction="row" spacing={1}>
                        <Button
                          component={RouterLink}
                          to={`/talent/${person.slug}`}
                          size="small"
                          variant="outlined"
                          data-testid={`talent-view-${person.slug}`}
                          sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                            textTransform: "none",
                            flex: 1,
                          }}
                        >
                          {t("talent.viewProfileBtn")}
                        </Button>
                        <Button
                          type="button"
                          size="small"
                          variant="outlined"
                          onClick={() => setContactProfile(person)}
                          data-testid={`talent-contact-${person.slug}`}
                          sx={{
                            borderRadius: 2,
                            fontWeight: 700,
                            textTransform: "none",
                            flex: 1,
                          }}
                        >
                          {t("talent.contactBtn")}
                        </Button>
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Encourage Users to Join WhatsApp & Telegram for Direct Jobs */}
      <Box id="direct-jobs-community" sx={{ mb: 4 }}>
        <DirectJobsCommunityBanner />
      </Box>

      <TalentContactDialog
        open={Boolean(contactProfile)}
        onClose={() => setContactProfile(null)}
        profile={contactProfile}
      />

      <ManpowerQuickModal
        open={manpowerModalOpen}
        onClose={handleCloseManpowerModal}
        currentUser={currentUser}
      />

      <UnifiedAccountGateDialog {...gateDialogProps} />
    </Box>
  );
};

export default TalentPage;
