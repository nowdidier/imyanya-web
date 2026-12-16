import React from "react";
import { Link as RouterLink, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PersonPinCircleIcon from "@mui/icons-material/PersonPinCircle";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import SendIcon from "@mui/icons-material/Send";
import TranslateIcon from "@mui/icons-material/Translate";
import VerifiedIcon from "@mui/icons-material/Verified";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import { FaTelegramPlane, FaWhatsapp } from "react-icons/fa";

import { APP_NAME, ROUTES } from "../../../configs/constants";
import { useLanguage } from "../../../contexts/LanguageContext";
import { TabTitle } from "../../../utils/generalFunction";
import {
  buildCandidateMailtoUrl,
  buildCandidateTelegramUrl,
  buildCandidateWhatsAppUrl,
  formatRwandaWhatsappDigits,
  getInitials,
  isNoDegreeProfile,
  pickGradientForName,
  sanitizeProfileMediaUrl,
} from "../../../utils/publicProfilesUtils";
import {
  TALENT_PROFILES_UPDATED_EVENT,
  fetchPublicProfileBySlug,
  getPublicProfileBySlug,
  incrementPublicProfileView,
} from "../../../services/publicProfilesService";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import Map from "../../../components/Map";
import DirectJobsCommunityBanner from "../../../components/DirectJobsCommunityBanner";
import TalentContactDialog from "../../../components/TalentContactDialog";

const TalentDetailPage = () => {
  const { slug } = useParams();
  const { t } = useLanguage();
  const [profile, setProfile] = React.useState(() =>
    getPublicProfileBySlug(slug)
  );
  const [contactOpen, setContactOpen] = React.useState(false);
  const countedSlugRef = React.useRef(null);

  React.useEffect(() => {
    let mounted = true;
    const cached = getPublicProfileBySlug(slug);
    setProfile(cached);

    fetchPublicProfileBySlug(slug)
      .then((remote) => {
        if (!mounted) return;
        setProfile(remote);
        if (slug && remote && countedSlugRef.current !== slug) {
          countedSlugRef.current = slug;
          incrementPublicProfileView(slug);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [slug]);

  React.useEffect(() => {
    const sync = () => {
      setProfile(getPublicProfileBySlug(slug));
    };
    window.addEventListener(TALENT_PROFILES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(TALENT_PROFILES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  TabTitle(
    profile
      ? `${profile.fullName} — ${profile.headline} | ${APP_NAME}`
      : `${t("nav.talent")} | ${APP_NAME}`
  );

  if (!profile) {
    return (
      <Box sx={{ mt: 3, mb: 5 }}>
        <Card variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
          <PersonPinCircleIcon sx={{ fontSize: 48, color: "text.disabled" }} />
          <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
            Public profile not found
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75, mb: 2.5 }}>
            This candidate profile may have been updated or moved. Explore all available public candidate profiles on our directory and map.
          </Typography>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TALENT}`}
            variant="contained"
            startIcon={<ArrowBackIcon />}
            sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
          >
            Back to Public Profiles
          </Button>
        </Card>
        <Box sx={{ mt: 3 }}>
          <DirectJobsCommunityBanner />
        </Box>
      </Box>
    );
  }

  const whatsappUrl = buildCandidateWhatsAppUrl(profile);
  const telegramUrl = buildCandidateTelegramUrl(profile);
  const mailtoUrl = buildCandidateMailtoUrl(profile);
  const phoneDigits = formatRwandaWhatsappDigits(profile.whatsappPhone);
  const safeAvatar = sanitizeProfileMediaUrl(profile.avatarUrl);
  const safeLogo = sanitizeProfileMediaUrl(profile.logoUrl);

  return (
    <Box sx={{ mt: 2, mb: 5 }} data-testid="talent-detail-page">
      <SeoBreadcrumbs
        items={[
          { label: t("jobsPage.breadcrumbHome"), href: "/" },
          { label: t("nav.talent"), href: `/${ROUTES.JOB_SEEKER.TALENT}` },
          { label: profile.fullName },
        ]}
      />

      <Button
        component={RouterLink}
        to={`/${ROUTES.JOB_SEEKER.TALENT}`}
        size="small"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2, textTransform: "none", fontWeight: 700 }}
      >
        Back to all public profiles &amp; talent map
      </Button>

      {/* Profile Header Card */}
      <Card
        variant="outlined"
        sx={{
          mb: 3,
          borderRadius: 4,
          overflow: "hidden",
          borderColor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(56, 189, 248, 0.28)"
              : "rgba(2, 132, 199, 0.22)",
          backgroundImage: (theme) =>
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #0f172a 0%, #0f263e 100%)"
              : "linear-gradient(135deg, #f0f9ff 0%, #ffffff 55%, #f5f3ff 100%)",
        }}
      >
        <Box
          sx={{
            height: 5,
            background: "linear-gradient(90deg, #0284c7 0%, #25D366 55%, #6d28d9 100%)",
          }}
        />
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2.5}
            alignItems={{ sm: "center" }}
            justifyContent="space-between"
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2.25} alignItems={{ sm: "center" }}>
              <Box sx={{ position: "relative", width: 80, height: 80, flexShrink: 0 }}>
                <Avatar
                  src={safeAvatar || undefined}
                  alt={profile.fullName}
                  imgProps={{ referrerPolicy: "no-referrer" }}
                  sx={{
                    width: 80,
                    height: 80,
                    backgroundImage: pickGradientForName(profile.fullName),
                    color: "#ffffff",
                    fontWeight: 800,
                    fontSize: 26,
                    boxShadow: "0 10px 24px -8px rgba(2, 132, 199, 0.45)",
                  }}
                >
                  {getInitials(profile.fullName)}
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
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      objectFit: "cover",
                      bgcolor: "#ffffff",
                      border: "2.5px solid #ffffff",
                      boxShadow: "0 3px 10px rgba(15, 23, 42, 0.25)",
                    }}
                  />
                )}
              </Box>
              <Box>
                <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexWrap: "wrap" }}>
                  <Typography variant="h4" component="h1" fontWeight={800}>
                    {profile.fullName}
                  </Typography>
                  {profile.verified && (
                    <Chip
                      icon={<VerifiedIcon sx={{ fontSize: 15 }} />}
                      label="Verified Profile"
                      size="small"
                      color="info"
                      sx={{ fontWeight: 700, height: 24 }}
                    />
                  )}
                </Stack>
                <Typography variant="h6" color="text.secondary" fontWeight={600} sx={{ mt: 0.25 }}>
                  {profile.headline}
                </Typography>

                <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: "wrap", rowGap: 0.75 }}>
                  <Chip
                    icon={<LocationOnIcon sx={{ fontSize: 15 }} />}
                    label={profile.sectorAddress}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    icon={<WorkHistoryOutlinedIcon sx={{ fontSize: 15 }} />}
                    label={profile.experienceLabel}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip
                    label={profile.availability}
                    size="small"
                    color="success"
                    sx={{ fontWeight: 800 }}
                  />
                  {Number(profile.viewsCount || 0) > 0 && (
                    <Chip
                      icon={<VisibilityOutlinedIcon sx={{ fontSize: 15 }} />}
                      label={`${profile.viewsCount} ${t("opp.viewsLabel")}`}
                      size="small"
                      data-testid="talent-detail-views"
                      variant="outlined"
                      sx={{ fontWeight: 700 }}
                    />
                  )}
                </Stack>
              </Box>
            </Stack>

            <Button
              type="button"
              variant="contained"
              size="large"
              startIcon={<SendIcon />}
              onClick={() => setContactOpen(true)}
              data-testid="talent-detail-contact-btn"
              sx={{
                borderRadius: 999,
                fontWeight: 800,
                textTransform: "none",
                px: 3,
                flexShrink: 0,
              }}
            >
              {t("talent.contactBtn")}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Main Profile Info */}
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  About {profile.fullName}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                  {profile.bio ||
                    `${profile.fullName} is a ${profile.headline} based in ${profile.district}, Rwanda and open to relevant job opportunities.`}
                </Typography>

                <Divider sx={{ my: 2.5 }} />

                <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                  Core Skills &amp; Expertise
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
                  {(profile.skills || []).map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      color="primary"
                      variant="outlined"
                      sx={{ fontWeight: 700 }}
                    />
                  ))}
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <SchoolOutlinedIcon color="primary" sx={{ mt: 0.25 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={800}>
                          Education &amp; Credentials
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {profile.education ||
                            (isNoDegreeProfile(profile)
                              ? "No Degree Required — Hands-On / Manpower"
                              : "Available upon request")}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <TranslateIcon color="primary" sx={{ mt: 0.25 }} />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={800}>
                          Languages Spoken
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {(profile.languages || []).join(" · ")}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  {profile.salaryExpectation && (
                    <Grid item xs={12}>
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <PaymentsOutlinedIcon color="primary" sx={{ mt: 0.25 }} />
                        <Box>
                          <Typography variant="subtitle2" fontWeight={800}>
                            Expected Compensation
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {profile.salaryExpectation}
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            {/* Candidate Map Location */}
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 3 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 1.5, flexWrap: "wrap", gap: 1 }}
                >
                  <Box>
                    <Typography variant="h6" fontWeight={800}>
                      Candidate Location in Rwanda
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {profile.sectorAddress} ({profile.district})
                    </Typography>
                  </Box>
                  <Button
                    component={RouterLink}
                    to={`/${ROUTES.JOB_SEEKER.TALENT}`}
                    size="small"
                    variant="outlined"
                    startIcon={<PersonPinCircleIcon />}
                    sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
                  >
                    Open Full Talent Map
                  </Button>
                </Stack>
                <Map
                  latitude={profile.lat}
                  longitude={profile.lng}
                  title={profile.fullName}
                  subTitle={`${profile.headline} · ${profile.sectorAddress}`}
                  zoom={13}
                  height={280}
                />
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Direct Contact Sidebar + Community Banner */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  Contact {profile.fullName} Directly
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                  Interested in hiring {profile.fullName}? Reach out directly via WhatsApp, Telegram, email, phone, or send an interview request.
                </Typography>

                <Stack spacing={1.25}>
                  {whatsappUrl && (
                    <Button
                      component="a"
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="contained"
                      fullWidth
                      startIcon={<FaWhatsapp size={18} />}
                      data-testid="detail-whatsapp-btn"
                      sx={{
                        borderRadius: 999,
                        fontWeight: 800,
                        textTransform: "none",
                        "&&": {
                          bgcolor: "#25D366",
                          color: "#052e16",
                          backgroundImage: "none",
                        },
                        "&&:hover": { bgcolor: "#1ebe5d", backgroundImage: "none" },
                      }}
                    >
                      {t("talent.whatsappDirect")}
                    </Button>
                  )}

                  {telegramUrl && (
                    <Button
                      component="a"
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="contained"
                      fullWidth
                      startIcon={<FaTelegramPlane size={18} />}
                      data-testid="detail-telegram-btn"
                      sx={{
                        borderRadius: 999,
                        fontWeight: 800,
                        textTransform: "none",
                        "&&": {
                          bgcolor: "#229ED9",
                          color: "#ffffff",
                          backgroundImage: "none",
                        },
                        "&&:hover": { bgcolor: "#1b89be", backgroundImage: "none" },
                      }}
                    >
                      {t("talent.telegramDirect")}
                    </Button>
                  )}

                  {mailtoUrl && (
                    <Button
                      component="a"
                      href={mailtoUrl}
                      variant="outlined"
                      fullWidth
                      startIcon={<EmailOutlinedIcon />}
                      sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
                    >
                      {t("talent.emailDirect")}
                    </Button>
                  )}

                  {phoneDigits && (
                    <Button
                      component="a"
                      href={`tel:+${phoneDigits}`}
                      variant="outlined"
                      fullWidth
                      startIcon={<PhoneOutlinedIcon />}
                      sx={{ borderRadius: 999, fontWeight: 700, textTransform: "none" }}
                    >
                      {t("talent.callDirect")} ({profile.whatsappPhone})
                    </Button>
                  )}

                  <Divider sx={{ my: 0.5 }} />

                  <Button
                    type="button"
                    variant="contained"
                    color="primary"
                    fullWidth
                    startIcon={<SendIcon />}
                    onClick={() => setContactOpen(true)}
                    sx={{ borderRadius: 999, fontWeight: 800, textTransform: "none" }}
                  >
                    Send Job Offer / Inquiry
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            <DirectJobsCommunityBanner variant="compact" />
          </Stack>
        </Grid>
      </Grid>

      <TalentContactDialog
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        profile={profile}
      />
    </Box>
  );
};

export default TalentDetailPage;
