import React from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import {
  Avatar,
  Box,
  Card,
  Grid,
  IconButton,
  Link,
  Stack,
  Typography,
  Button,
  Skeleton,
} from "@mui/material";
import { LoadingButton } from "@mui/lab";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBriefcase,
  faUsers,
  faCalendarDays,
  faGlobe,
  faEnvelope,
  faPhoneVolume,
  faHashtag,
  faLocationDot,
} from "@fortawesome/free-solid-svg-icons";

import { QRCode } from "antd";

import { TabTitle } from "../../../utils/generalFunction";
import { ICONS, IMAGES, ROLES_NAME, ROUTES } from "../../../configs/constants";
import { sampleCompanies } from "../../../data/content/companies";
import errorHandling from "../../../utils/errorHandling";
import toastMessages from "../../../utils/toastMessages";
import Map from "../../../components/Map";
import SocialNetworkSharingPopup from "../../../components/SocialNetworkSharingPopup/SocialNetworkSharingPopup";
import ShareIcon from "@mui/icons-material/Share";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import MuiImageCustom from "../../../components/MuiImageCustom";
import RichHtmlContent from "../../../components/controls/RichHtmlContent";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import ClaimOrganisationButton from "../../../components/ClaimOrganisationButton";
import NoDataCard from "../../../components/NoDataCard";
import ImageGalleryCustom from "../../../components/ImageGalleryCustom";
import JobPostLarge from "../../../components/JobPostLarge";
import companyService from "../../../services/companyService";
import {
  OPPS_VIEWS_UPDATED_EVENT,
  getAggregatedOrganizationBySlug,
  incrementAggregatedOpportunityView,
} from "../../../services/opportunitiesAggregatorService";
import { recordPostView, usePostViews } from "../../../services/postViewsService";
import {
  buildPerPostViewsTooltip,
  resolvePerPostViewCount,
} from "../../../utils/postViewsUtils";
import { KIND_LABEL_MAP, SCOPE_LABEL_MAP } from "../../../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils";
import { buildCompanyShareData } from "../../../utils/shareUtils";
import { setContentNoindex } from "../../../components/SeoManager/contentFlag";
import { setCompanySeo } from "../../../components/SeoManager/companySeoFlag";
import CompanyOpenInfo from "../../../components/CompanyOpenInfo";
import CompanyGoogleProfileCard from "../../../components/CompanyGoogleProfileCard";
import {
  normalizeCompanyForGoogleProfile,
  sanitizeCoverImageUrl,
} from "../../../components/CompanyGoogleProfileCard/googleProfileUtils";
import { sanitizeEmployerLogoUrl } from "../../../components/JobsInRwandaExplorer/jobsExplorerUtils";
import { sanitizeCompanyMediaUrl } from "../../../utils/companyDirectoryUtils";
import { toWwwUrl } from "../../../utils/funcUtils";
import {
  COMPANY_PROFILES_UPDATED_EVENT,
  fetchPublicCompanyBySlug,
  getSynchronizedPublicCompanies,
} from "../../../services/companyProfileSyncService";

import FilterJobPostCard from "../../components/defaults/FilterJobPostCard";
import HiringCTA from "../../../components/HiringCTA";
import RppaCertificationCard from "../../../components/RppaCertificationCard";
import RppaCompanyView from "../../../components/RppaCompanyView";
import {
  findRppaCompanyBySlug,
  loadRppaDirectory,
} from "../../../utils/rppaDirectoryUtils";

const LoadingComponent = () => {
  return (
    <Stack>
      <Card>
        <Box height={250}>
          <Skeleton variant="rounded" width={"100%"} height={"100%"} />
        </Box>
        <Box sx={{ p: 3, pt: 1 }}>
          <Stack
            direction={{
              xs: "column",
              sm: "column",
              md: "row",
              lg: "row",
              xl: "row",
            }}
            spacing={2}
            alignItems="center"
          >
            <Box>
              <Skeleton variant="rounded" width={120} height={120} />
            </Box>
            <Stack flex={1} spacing={2}>
              <Skeleton variant="rounded" />
              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                  md: "row",
                  lg: "row",
                  xl: "row",
                }}
                spacing={{ xs: 0.5, sm: 2, md: 3, lg: 3, xl: 3 }}
              >
                <Skeleton variant="rounded" width={"100%"} />
                <Skeleton variant="rounded" width={"100%"} />
                <Skeleton variant="rounded" width={"100%"} />
              </Stack>
            </Stack>
            <Skeleton height={80} width={80} variant="rounded" />
          </Stack>
        </Box>
      </Card>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={12} md={8} lg={8} xl={8}>
          <Card sx={{ p: { xs: 2, sm: 2, md: 3, lg: 3, xl: 3 } }}>
            <Stack spacing={2}>
              <Skeleton variant="rounded" />
              <Skeleton height={150} variant="rounded" />
              <Skeleton variant="rounded" />
              <Skeleton height={300} variant="rounded" />
            </Stack>
          </Card>
        </Grid>
        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
          <Card sx={{ p: { xs: 2, sm: 2, md: 3, lg: 3, xl: 3 } }}>
            <Stack spacing={3}>
              <Box>
                <Skeleton variant="rounded" />
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
              </Box>
              <Box>
                <Skeleton variant="rounded" />
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
              </Box>
              <Box>
                <Skeleton variant="rounded" />
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
                <Box sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" />
                </Box>
              </Box>
              <Box>
                <Skeleton variant="rounded" />
                <Box sx={{ mt: 1, height: 200 }}>
                  <Skeleton variant="rounded" height="100%" />
                </Box>
              </Box>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};

const stripHtml = (html = "") =>
  String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const toDateOnly = (value) => {
  if (!value) return null;
  const date = dayjs(value);
  if (!date.isValid()) return null;
  return date.format("YYYY-MM-DD");
};

const upsertSchema = (id, data) => {
  let element = document.getElementById(id);

  if (!element) {
    element = document.createElement("script");
    element.id = id;
    element.type = "application/ld+json";
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(data);
};

const removeSchema = (id) => {
  const element = document.getElementById(id);
  if (element) {
    element.remove();
  }
};

const normalizeSlug = (value) => String(value || "").trim().toLowerCase();

const findDirectoryCompany = (companySlug) => {
  const needle = normalizeSlug(companySlug);
  if (!needle) return null;
  return (
    (sampleCompanies || []).find(
      (c) =>
        normalizeSlug(c.slug) === needle || normalizeSlug(c.id) === needle
    ) || null
  );
};

// Profile for organisations found on the map that haven't created an
// Imyanya profile yet: shows the curated culture snapshot, but the jobs
// section tells the visitor to come back soon. Related places link back to
// /companies.
const DirectoryCompanyView = ({ company }) => {
  const nav = useNavigate();
  const hq = company.headquarters || {};
  const reviews = company.employeeReviews || {};
  const initials = String(company.companyName || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const related = React.useMemo(() => {
    const district = hq.district || hq.city || "";
    const industry = company.industry || "";
    return (sampleCompanies || [])
      .filter((c) => c.slug !== company.slug)
      .filter(
        (c) =>
          (industry && c.industry === industry) ||
          (district &&
            (c.headquarters?.district === district ||
              c.headquarters?.city === district))
      )
      .slice(0, 3);
  }, [company, hq.district, hq.city]);

  return (
    <Box>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Companies in Rwanda", href: "/companies" },
          { label: company.companyName },
        ]}
      />
      <Stack spacing={2.5}>
        <Card variant="outlined" sx={{ overflow: "visible", boxShadow: "none", borderRadius: 2 }}>
          <Box sx={{ overflow: "hidden", borderTopLeftRadius: 8, borderTopRightRadius: 8 }}>
            <MuiImageCustom
              src={IMAGES.coverImageDefault}
              sx={{ maxHeight: 240, minHeight: 180 }}
              duration={1500}
              width="100%"
              fit="cover"
            />
          </Box>
          <Box sx={{ p: 3, pt: 1.5 }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems="center">
              <Avatar
                sx={{
                  width: 112,
                  height: 112,
                  mt: -7,
                  bgcolor: "primary.main",
                  color: "white",
                  fontWeight: 800,
                  fontSize: 38,
                  border: "3px solid",
                  borderColor: "background.paper",
                  borderRadius: 2,
                }}
                variant="rounded"
              >
                {initials || "?"}
              </Avatar>
              <Stack flex={1} spacing={0.75} alignItems={{ xs: "center", md: "flex-start" }}>
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 700,
                    fontSize: { xs: 24, sm: 28, md: 32 },
                    letterSpacing: "-0.02em",
                    lineHeight: 1.2,
                  }}
                >
                  {company.companyName}
                </Typography>
                {company.tagline && (
                  <Typography color="text.secondary">{company.tagline}</Typography>
                )}
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  flexWrap="wrap"
                  alignItems="center"
                  divider={<Box component="span" sx={{ color: "text.disabled" }}>·</Box>}
                  sx={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 12,
                  }}
                >
                  {company.industry && (
                    <Box component="span" sx={{ color: "primary.main", fontWeight: 700 }}>
                      {company.industry}
                    </Box>
                  )}
                  <Box component="span" sx={{ color: "text.secondary", fontWeight: 600 }}>
                    Directory Profile
                  </Box>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {[hq.address, hq.city, "Rwanda"].filter(Boolean).join(", ")}
                  {company.companySize ? ` · ${company.companySize} employees` : ""}
                  {company.foundedYear ? ` · Founded ${company.foundedYear}` : ""}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Card>

        <CompanyGoogleProfileCard
          profile={normalizeCompanyForGoogleProfile({
            directoryCompany: { ...company, employeeReviews: undefined },
          })}
        />

        <Grid container spacing={2.5}>
          <Grid item xs={12} md={8}>
            <Card variant="outlined" sx={{ p: { xs: 2, md: 3 }, boxShadow: "none", borderRadius: 2 }}>
              <Stack spacing={3}>
                {company.description && (
                  <Box>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                    >
                      About
                    </Typography>
                    <Box sx={{ color: "text.secondary", lineHeight: 1.8 }}>
                      <RichHtmlContent html={company.description} />
                    </Box>
                  </Box>
                )}
                {company.cultureDescription && (
                  <Box>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                    >
                      Company culture
                    </Typography>
                    <Box sx={{ color: "text.secondary", lineHeight: 1.8 }}>
                      <RichHtmlContent html={company.cultureDescription} />
                    </Box>
                  </Box>
                )}
                {(reviews.pros || []).length > 0 && (
                  <Box>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                    >
                      Employer &amp; workplace highlights
                    </Typography>
                    <Stack spacing={0.5}>
                      {(reviews.pros || []).slice(0, 4).map((pro) => (
                        <Typography key={pro} variant="body2" color="text.secondary">
                          · {pro}
                        </Typography>
                      ))}
                    </Stack>
                  </Box>
                )}
                <Box
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                    textAlign: "center",
                  }}
                >
                  <Typography
                    variant="h5"
                    sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                    gutterBottom
                  >
                    Come back soon
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 2 }}>
                    {company.companyName} hasn&apos;t created its Imyanya profile yet,
                    so there are no positions to show right now. When this organisation
                    posts a job, its open roles will appear here.
                  </Typography>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
                    <Button
                      variant="contained"
                      sx={{ borderRadius: 1.5, boxShadow: "none", textTransform: "none", fontWeight: 700 }}
                      onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
                    >
                      Browse open jobs
                    </Button>
                    <Button
                      variant="outlined"
                      sx={{ borderRadius: 1.5, textTransform: "none", fontWeight: 600 }}
                      onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}`)}
                    >
                      View all companies
                    </Button>
                  </Stack>
                  <Box sx={{ mt: 2, display: "flex", justifyContent: "center" }}>
                    <ClaimOrganisationButton
                      companyName={company.companyName}
                      address={hq.address}
                      lat={hq.latitude}
                      lng={hq.longitude}
                      variant="outlined"
                    />
                  </Box>
                </Box>
              </Stack>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ mb: 2 }}>
              <RppaCertificationCard companyName={company.companyName} />
            </Box>
            <Card variant="outlined" sx={{ p: 2.5, boxShadow: "none", borderRadius: 2, mb: 2 }}>
              <Typography
                variant="h6"
                sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, mb: 2 }}
              >
                Location
              </Typography>
              <Map
                title={company.companyName}
                subTitle={[hq.address, hq.city].filter(Boolean).join(", ")}
                latitude={hq.latitude}
                longitude={hq.longitude}
                fallbackQuery={[hq.address, hq.district, hq.city]
                  .filter(Boolean)
                  .join(" ")}
                height={220}
              />
            </Card>
            {company.website && (
              <Card variant="outlined" sx={{ p: 2.5, boxShadow: "none", borderRadius: 2, mb: 2 }}>
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, mb: 1 }}
                >
                  Website
                </Typography>
                <Link
                  href={toWwwUrl(company.website) || company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ wordBreak: "break-word" }}
                >
                  {company.website}
                </Link>
              </Card>
            )}
            <Card variant="outlined" sx={{ p: 2.5, boxShadow: "none", borderRadius: 2 }}>
              <Typography
                variant="h6"
                sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, mb: 1 }}
              >
                Explore more
              </Typography>
              <Stack spacing={1}>
                <Button
                  variant="text"
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}`)}
                  sx={{ textTransform: "none", fontWeight: 700, justifyContent: "flex-start", p: 0 }}
                >
                  View all companies hiring in Rwanda →
                </Button>
                <Button
                  variant="text"
                  onClick={() =>
                    nav(
                      `/${ROUTES.JOB_SEEKER.COMPANY_EN}?q=${encodeURIComponent(company.companyName || "")}`
                    )
                  }
                  sx={{ textTransform: "none", fontWeight: 700, justifyContent: "flex-start", p: 0 }}
                >
                  Find {company.companyName} on the companies map →
                </Button>
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    component={RouterLink}
                    to={`/companies/${rel.slug}`}
                    variant="body2"
                    sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                  >
                    · {rel.companyName}
                  </Link>
                ))}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

const AggregatedOrganizationView = ({ org, onShare }) => {
  const nav = useNavigate();
  const postViewsMap = usePostViews();
  const matchedTotalViews = React.useMemo(() => {
    if (!Array.isArray(org?.opportunities) || org.opportunities.length === 0) {
      return Number(org?.totalViews || 0);
    }
    return org.opportunities.reduce((sum, item) => {
      const oppSlug =
        item?.slug ||
        (item?.internalPath
          ? item.internalPath.replace(/^\/viec-lam\//, "")
          : "");
      return (
        sum +
        resolvePerPostViewCount({
          slug: oppSlug,
          itemViewsCount: item?.viewsCount,
          postViewsMap,
        })
      );
    }, 0);
  }, [org, postViewsMap]);
  const logoCandidates = React.useMemo(
    () =>
      [org?.logoUrl, org?.fallbackLogoUrl]
        .map((src) => String(src || "").trim())
        .filter((src, idx, arr) => src.length > 0 && arr.indexOf(src) === idx),
    [org]
  );
  const [logoAttempt, setLogoAttempt] = React.useState(0);

  React.useEffect(() => {
    setLogoAttempt(0);
  }, [logoCandidates]);

  const activeLogoSrc = logoCandidates[logoAttempt] || null;
  const initials =
    String(org?.companyName || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "OR";

  return (
    <Box>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          {
            label: "Jobs & Opportunities",
            href: `/${ROUTES.JOB_SEEKER.OPPORTUNITIES}`,
          },
          { label: org.companyName },
        ]}
      />
      <Stack spacing={2.5}>
        <Card
          variant="outlined"
          sx={{
            overflow: "hidden",
            boxShadow: "none",
            borderRadius: 2,
            borderColor: "divider",
          }}
        >
          <Box sx={{ position: "relative" }}>
            <MuiImageCustom
              src={IMAGES.coverImageDefault}
              sx={{ maxHeight: 220, minHeight: 160 }}
              duration={1200}
              width="100%"
              fit="cover"
            />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(15,23,42,0) 35%, rgba(15,23,42,0.42) 100%)",
                pointerEvents: "none",
              }}
            />
          </Box>
          <Box sx={{ p: 3, pt: 1.5 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={3}
              alignItems={{ xs: "center", md: "flex-end" }}
            >
              <Box sx={{ position: "relative", zIndex: 1, flexShrink: 0 }}>
                {activeLogoSrc ? (
                  <Box
                    sx={{
                      width: 112,
                      height: 112,
                      mt: -7,
                      borderRadius: 2,
                      border: "3px solid",
                      borderColor: "background.paper",
                      bgcolor: "#ffffff",
                      p: 1.25,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      component="img"
                      src={activeLogoSrc}
                      alt={org.companyName}
                      referrerPolicy="no-referrer"
                      onError={() => setLogoAttempt((prev) => prev + 1)}
                      sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </Box>
                ) : (
                  <Avatar
                    variant="rounded"
                    sx={{
                      width: 112,
                      height: 112,
                      mt: -7,
                      bgcolor: "primary.main",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 36,
                      border: "3px solid",
                      borderColor: "background.paper",
                      borderRadius: 2,
                    }}
                  >
                    {initials}
                  </Avatar>
                )}
              </Box>

              <Stack flex={1} spacing={0.75} alignItems={{ xs: "center", md: "flex-start" }}>
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 700,
                    fontSize: { xs: 24, sm: 28, md: 32 },
                    letterSpacing: "-0.02em",
                    color: "text.primary",
                    lineHeight: 1.2,
                  }}
                >
                  {org.companyName}
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  flexWrap="wrap"
                  alignItems="center"
                  justifyContent={{ xs: "center", md: "flex-start" }}
                  divider={<Box component="span" sx={{ color: "text.disabled" }}>·</Box>}
                  sx={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 12,
                  }}
                >
                  {org.sector && (
                    <Box component="span" sx={{ color: "primary.main", fontWeight: 700 }}>
                      {org.sector}
                    </Box>
                  )}
                  <Box
                    component="span"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.5,
                      color: "success.main",
                      fontWeight: 700,
                    }}
                  >
                    <VerifiedOutlinedIcon sx={{ fontSize: 14 }} />
                    {org.sourceName}
                  </Box>
                  {org.domain && (
                    <Box component="span" sx={{ color: "text.secondary" }}>
                      {org.domain}
                    </Box>
                  )}
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {org.headquarters} · {org.openOpportunitiesCount}{" "}
                  {org.openOpportunitiesCount === 1
                    ? "open opportunity"
                    : "open opportunities"}
                  {matchedTotalViews > 0 && (
                    <>
                      {" · "}
                      {matchedTotalViews}{" "}
                      {matchedTotalViews === 1 ? "view" : "views"}
                    </>
                  )}
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1.25} flexShrink={0} flexWrap="wrap" useFlexGap>
                {org.homepageUrl && (
                  <Button
                    component="a"
                    href={org.homepageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                    sx={{
                      textTransform: "none",
                      fontWeight: 700,
                      borderRadius: 1.5,
                    }}
                  >
                    Official Website
                  </Button>
                )}
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<ShareIcon />}
                  onClick={onShare}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    borderRadius: 1.5,
                    boxShadow: "none",
                  }}
                >
                  Share
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Card>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Stack spacing={2.5}>
              <Card
                variant="outlined"
                sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, boxShadow: "none" }}
              >
                <Typography
                  variant="h5"
                  sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                  gutterBottom
                >
                  About {org.companyName}
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                  {org.description}
                </Typography>
              </Card>

              <Card
                variant="outlined"
                sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, boxShadow: "none" }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  sx={{ mb: 2 }}
                >
                  <Typography
                    variant="h5"
                    sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700 }}
                  >
                    Open Opportunities from {org.companyName} (
                    {org.opportunities.length})
                  </Typography>
                  <Button
                    size="small"
                    variant="text"
                    onClick={() =>
                      nav(`/${ROUTES.JOB_SEEKER.OPPORTUNITIES}`)
                    }
                    sx={{ textTransform: "none", fontWeight: 700 }}
                  >
                    Browse all opportunities →
                  </Button>
                </Stack>

                {org.opportunities.length === 0 ? (
                  <NoDataCard title="No active aggregated listings at the moment" />
                ) : (
                  <Stack spacing={2}>
                    {org.opportunities.map((item) => {
                      const oppSlug =
                        item.slug ||
                        (item.internalPath
                          ? item.internalPath.replace(/^\/viec-lam\//, "")
                          : "");
                      const postViews = resolvePerPostViewCount({
                        slug: oppSlug,
                        itemViewsCount: item.viewsCount,
                        postViewsMap,
                      });
                      const viewsTooltip = buildPerPostViewsTooltip(postViews);
                      return (
                        <JobPostLarge
                          key={item.id || oppSlug}
                          slug={oppSlug || undefined}
                          companySlug={org.slug}
                          companyName={org.companyName}
                          companyImageUrl={item.companyImageUrl || org.logoUrl}
                          fallbackLogoUrl={
                            item.fallbackLogoUrl || org.fallbackLogoUrl
                          }
                          imageUrl={item.imageUrl}
                          jobName={item.title}
                          categoryLabel={
                            KIND_LABEL_MAP[item.kind] || "Opportunity"
                          }
                          sourceLabel={item.sourceName}
                          locationLabel={item.locationLabel}
                          dateLabel={item.deadlineLabel || "Active"}
                          salaryLabel={
                            item.salaryLabel ||
                            SCOPE_LABEL_MAP[item.scope] ||
                            "Open"
                          }
                          viewsCount={postViews > 0 ? postViews : undefined}
                          viewsTooltip={postViews > 0 ? viewsTooltip : undefined}
                          summary={item.summary}
                          applyUrl={item.url || undefined}
                          applyButtonLabel="Open official link"
                          onExternalAction={(clickedSlug) => {
                            recordPostView(clickedSlug || oppSlug);
                            return incrementAggregatedOpportunityView(
                              clickedSlug,
                              item.viewsCount
                            );
                          }}
                          isUrgent={item.isUrgent}
                          isHot={item.isHot}
                        />
                      );
                    })}
                  </Stack>
                )}
              </Card>
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}>
            <Stack spacing={2.5}>
              <HiringCTA variant="card" />
              <RppaCertificationCard companyName={org.companyName} />

              <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
                <Typography variant="h6" fontWeight={700} color="primary.main" gutterBottom>
                  Organisation Profile
                </Typography>
                <Stack spacing={1.25}>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Location:</strong> {org.headquarters}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Sector:</strong> {org.sector}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Verified feed:</strong> {org.sourceName}
                  </Typography>
                  {org.homepageUrl && (
                    <Box>
                      <Typography variant="body2" fontWeight={700} gutterBottom>
                        Website
                      </Typography>
                      <Link
                        href={org.homepageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ wordBreak: "break-word" }}
                      >
                        {org.homepageUrl}
                      </Link>
                    </Box>
                  )}
                </Stack>
              </Card>

              {org.lat !== null && org.lng !== null && (
                <Card variant="outlined" sx={{ p: 2.5, borderRadius: 2.5 }}>
                  <Typography variant="h6" fontWeight={700} color="primary.main" gutterBottom>
                    Location Map
                  </Typography>
                  <Box
                    sx={{
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Map
                      title={org.companyName}
                      subTitle={org.headquarters}
                      latitude={org.lat}
                      longitude={org.lng}
                      height={220}
                    />
                  </Box>
                </Card>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
};

const CompanyDetailPage = () => {
  const { slug } = useParams();
  const { allConfig } = useSelector((state) => state.config);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const [openSharePopup, setOpenSharePopup] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingFollow, setIsLoadingFollow] = React.useState(false);
  const [companyDetail, setCompanyDetail] = React.useState(null);
  const [directoryCompany, setDirectoryCompany] = React.useState(null);
  const [aggregatedOrg, setAggregatedOrg] = React.useState(null);
  const [rppaCompany, setRppaCompany] = React.useState(null);
  const [imageList, setImageList] = React.useState([]);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareData = React.useMemo(
    () =>
      buildCompanyShareData({
        url: shareUrl,
        companyName:
          companyDetail?.companyName ||
          directoryCompany?.companyName ||
          aggregatedOrg?.companyName ||
          rppaCompany?.record?.companyName,
        fieldOperation:
          companyDetail?.fieldOperation ||
          directoryCompany?.industry ||
          aggregatedOrg?.sector ||
          rppaCompany?.record?.categoryLabels?.join(", "),
        locationName:
          companyDetail?.location?.address ||
          allConfig?.cityDict?.[companyDetail?.location?.city] ||
          aggregatedOrg?.headquarters ||
          (rppaCompany ? "Rwanda" : ""),
        jobPostNumber:
          companyDetail?.jobPostNumber ?? aggregatedOrg?.openOpportunitiesCount,
      }),
    [allConfig, companyDetail, directoryCompany, aggregatedOrg, rppaCompany, shareUrl]
  );

  React.useEffect(() => {
    let active = true;
    const immediateDirectory = findDirectoryCompany(slug);
    setCompanyDetail(null);
    setAggregatedOrg(null);
    setRppaCompany(null);

    if (immediateDirectory) {
      setDirectoryCompany(immediateDirectory);
      TabTitle(immediateDirectory.companyName);
      setContentNoindex(null);
      const immHq = immediateDirectory.headquarters || {};
      setCompanySeo({
        companyName: immediateDirectory.companyName,
        slug: immediateDirectory.slug,
        description: stripHtml(
          immediateDirectory.description ||
            immediateDirectory.cultureDescription ||
            immediateDirectory.tagline ||
            ""
        ),
        location:
          [immHq.address, immHq.city].filter(Boolean).join(", ") || "Rwanda",
        imageUrl: null,
        websiteUrl: immediateDirectory.website || null,
      });
      setIsLoading(false);
    } else {
      setDirectoryCompany(null);
      setIsLoading(true);
    }

    const resolveFallbackOrganisation = async (companySlug) => {
      const directory = findDirectoryCompany(companySlug);
      if (!active) return;

      if (directory) {
        setDirectoryCompany(directory);
        TabTitle(directory.companyName);
        setContentNoindex(null);
        const dirHq = directory.headquarters || {};
        setCompanySeo({
          companyName: directory.companyName,
          slug: directory.slug,
          description: stripHtml(
            directory.description ||
              directory.cultureDescription ||
              directory.tagline ||
              ""
          ),
          location:
            [dirHq.address, dirHq.city].filter(Boolean).join(", ") || "Rwanda",
          imageUrl: null,
          websiteUrl: directory.website || null,
        });
        return;
      }

      const isRppaDirectSlug =
        /-tin-[a-z0-9]+$/i.test(String(companySlug || "")) ||
        /^rppa-[a-z0-9]+$/i.test(String(companySlug || ""));

      if (!isRppaDirectSlug) {
        const aggProfile = await getAggregatedOrganizationBySlug(companySlug, {
          cityDict: allConfig?.cityDict || {},
        });
        if (!active) return;

        if (aggProfile) {
          setAggregatedOrg(aggProfile);
          TabTitle(aggProfile.companyName);
          setContentNoindex(null);
          setCompanySeo({
            companyName: aggProfile.companyName,
            slug: aggProfile.slug,
            description: stripHtml(aggProfile.description || ""),
            location: aggProfile.headquarters || "Rwanda",
            hasActiveVacancies: Number(aggProfile.openOpportunitiesCount || 0) > 0,
            isVerifiedEmployer: true,
            imageUrl: aggProfile.logoUrl || null,
            websiteUrl: aggProfile.homepageUrl || null,
          });
          return;
        }
      }

      const rppaDataset = await loadRppaDirectory().catch(() => null);
      if (!active) return;

      const rppaMatch = rppaDataset
        ? findRppaCompanyBySlug(rppaDataset, companySlug)
        : null;

      if (rppaMatch) {
        setRppaCompany({ record: rppaMatch, dataset: rppaDataset });
        TabTitle(`${rppaMatch.companyName} (TIN ${rppaMatch.tin})`);
        setContentNoindex("rppa-directory-stub");
        setCompanySeo({
          companyName: rppaMatch.companyName,
          slug: rppaMatch.slug,
          tin: rppaMatch.tin,
          registryNo: rppaMatch.no,
          categoryShorts: rppaMatch.categoryShorts,
          categoryLabels: rppaMatch.categoryLabels,
          isRppaRegistered: true,
          noindex: true,
          location: "Rwanda",
          description: `${rppaMatch.companyName} (RRA TIN ${rppaMatch.tin}, Registry #${rppaMatch.no}) is an officially registered Rwanda business listed under RPPA Category F/E (${(rppaMatch.categoryLabels || []).join(", ")}).`,
        });
      } else {
        setContentNoindex("not-found");
        setCompanySeo(null);
      }
    };

    const getCompanyDetail = async (companySlug) => {
      try {
        const slugText = String(companySlug || "");
        const isPrefixedOrg = slugText.startsWith("org-");
        const isRppaSlug =
          /-tin-[a-z0-9]+$/i.test(slugText) || /^rppa-[a-z0-9]+$/i.test(slugText);
        let data = null;

        if (!isPrefixedOrg && !isRppaSlug) {
          const resData = await companyService.getCompanyDetailById(companySlug);
          data = resData?.data || null;
        }

        if (!active) return;

        if (!data) {
          await resolveFallbackOrganisation(companySlug);
          return;
        }

        const syncedRemote = await fetchPublicCompanyBySlug(companySlug).catch(
          () => null
        );
        if (!active) return;

        const mergedData = syncedRemote
          ? {
              ...data,
              companyImageUrl:
                sanitizeCompanyMediaUrl(syncedRemote.companyImageUrl) ||
                data.companyImageUrl,
              companyCoverImageUrl:
                sanitizeCompanyMediaUrl(syncedRemote.companyCoverImageUrl) ||
                data.companyCoverImageUrl,
            }
          : data;

        const companyImages = mergedData?.companyImages || [];
        setCompanyDetail(mergedData);
        TabTitle(mergedData?.companyName);

        const plainDescription = stripHtml(mergedData.description);
        const hasDescription = plainDescription.length > 0;
        const hasJobs = Number(mergedData.jobPostNumber || 0) > 0;

        setContentNoindex(!hasDescription && !hasJobs ? "thin-company" : null);

        const cityName =
          mergedData.location?.address ||
          allConfig?.cityDict?.[mergedData.location?.city] ||
          "Rwanda";

        setCompanySeo({
          companyName: mergedData.companyName,
          slug: companySlug,
          description: plainDescription,
          location: cityName,
          hasActiveVacancies: hasJobs,
          isVerifiedEmployer: hasDescription || hasJobs,
          imageUrl:
            mergedData.companyImageUrl ||
            mergedData.companyCoverImageUrl ||
            null,
          websiteUrl: mergedData.websiteUrl || null,
        });

        const imagelistNew = companyImages.map((img) => ({
          original: img.imageUrl,
          thumbnail: img.imageUrl,
        }));
        setImageList(imagelistNew);
      } catch (error) {
        console.error(error);
        await resolveFallbackOrganisation(companySlug);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    getCompanyDetail(slug);

    const onCompaniesUpdated = () => {
      const hit = getSynchronizedPublicCompanies().find(
        (item) => item.slug === slug
      );
      if (!hit || !active) return;
      setCompanyDetail((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          companyImageUrl:
            sanitizeCompanyMediaUrl(hit.companyImageUrl) ||
            prev.companyImageUrl,
          companyCoverImageUrl:
            sanitizeCompanyMediaUrl(hit.companyCoverImageUrl) ||
            prev.companyCoverImageUrl,
        };
      });
    };
    window.addEventListener(
      COMPANY_PROFILES_UPDATED_EVENT,
      onCompaniesUpdated
    );

    return () => {
      active = false;
      window.removeEventListener(
        COMPANY_PROFILES_UPDATED_EVENT,
        onCompaniesUpdated
      );
      setCompanySeo(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Keep aggregated org job view counters synchronized
  React.useEffect(() => {
    if (!aggregatedOrg || typeof window === "undefined") return undefined;

    const handleViewUpdate = (event) => {
      const { slug: updatedSlug, count } = event?.detail || {};
      if (!updatedSlug) return;
      setAggregatedOrg((prev) => {
        if (!prev) return prev;
        let changed = false;
        const nextOpps = prev.opportunities.map((opp) => {
          if (opp.slug === updatedSlug) {
            changed = true;
            return { ...opp, viewsCount: count };
          }
          return opp;
        });
        if (!changed) return prev;
        const nextTotal = nextOpps.reduce(
          (sum, opp) => sum + Number(opp.viewsCount || 0),
          0
        );
        return {
          ...prev,
          totalViews: nextTotal,
          opportunities: nextOpps,
        };
      });
    };

    window.addEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewUpdate);
    return () =>
      window.removeEventListener(OPPS_VIEWS_UPDATED_EVENT, handleViewUpdate);
  }, [aggregatedOrg]);

  // Organization + breadcrumb structured data so Google understands
  // this page as an employer offering jobs on Imyanya.
  React.useEffect(() => {
    if (!companyDetail) {
      return undefined;
    }

    const canonicalUrl = `https://imyanya.rw/companies/${slug}`;
    const cityName =
      companyDetail.location?.address ||
      allConfig?.cityDict?.[companyDetail.location?.city] ||
      "Rwanda";
    const plainDescription = stripHtml(companyDetail.description);
    const sameAs = [
      companyDetail.websiteUrl,
      companyDetail.facebookUrl,
      companyDetail.youtubeUrl,
      companyDetail.linkedinUrl,
    ].filter(Boolean);

    upsertSchema("imyanya-company-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": canonicalUrl,
      name: companyDetail.companyName,
      url: canonicalUrl,
      ...(companyDetail.companyImageUrl
        ? { logo: companyDetail.companyImageUrl }
        : {}),
      ...(companyDetail.companyCoverImageUrl || companyDetail.companyImageUrl
        ? {
            image:
              companyDetail.companyCoverImageUrl ||
              companyDetail.companyImageUrl,
          }
        : {}),
      ...(plainDescription
        ? { description: plainDescription.slice(0, 500) }
        : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: cityName,
        addressCountry: "RW",
        ...(companyDetail.location?.address
          ? { streetAddress: companyDetail.location.address }
          : {}),
      },
      ...(toDateOnly(companyDetail.since)
        ? { foundingDate: toDateOnly(companyDetail.since) }
        : {}),
    });

    upsertSchema("imyanya-company-breadcrumb-schema", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://imyanya.rw/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Companies in Rwanda",
          item: "https://imyanya.rw/companies",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: companyDetail.companyName,
          item: canonicalUrl,
        },
      ],
    });

    return () => {
      removeSchema("imyanya-company-schema");
      removeSchema("imyanya-company-breadcrumb-schema");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyDetail, slug]);

  // Organization + breadcrumb structured data for directory-only
  // organisations, so Google indexes them as real employer entities
  // (name, location, website) even before they claim a profile.
  React.useEffect(() => {
    if (!directoryCompany) {
      return undefined;
    }

    const hq = directoryCompany.headquarters || {};
    const canonicalUrl = `https://imyanya.rw/companies/${directoryCompany.slug}`;
    const locality =
      [hq.address, hq.city].filter(Boolean).join(", ") || "Rwanda";
    const plainDescription = stripHtml(
      directoryCompany.description ||
        directoryCompany.cultureDescription ||
        directoryCompany.tagline ||
        ""
    );

    upsertSchema("imyanya-directory-company-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": canonicalUrl,
      name: directoryCompany.companyName,
      url: canonicalUrl,
      ...(plainDescription
        ? { description: plainDescription.slice(0, 500) }
        : {}),
      ...(directoryCompany.website
        ? { sameAs: [directoryCompany.website] }
        : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: locality,
        addressCountry: "RW",
        ...(hq.address ? { streetAddress: hq.address } : {}),
      },
      ...(directoryCompany.foundedYear
        ? { foundingDate: String(directoryCompany.foundedYear) }
        : {}),
    });

    upsertSchema("imyanya-directory-company-breadcrumb-schema", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://imyanya.rw/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Companies in Rwanda",
          item: "https://imyanya.rw/companies",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: directoryCompany.companyName,
          item: canonicalUrl,
        },
      ],
    });

    return () => {
      removeSchema("imyanya-directory-company-schema");
      removeSchema("imyanya-directory-company-breadcrumb-schema");
    };
  }, [directoryCompany]);

  React.useEffect(() => {
    if (!aggregatedOrg) return undefined;

    const canonicalUrl = `https://imyanya.rw/companies/${aggregatedOrg.slug}`;
    upsertSchema("imyanya-agg-company-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": canonicalUrl,
      name: aggregatedOrg.companyName,
      url: canonicalUrl,
      ...(aggregatedOrg.logoUrl ? { logo: aggregatedOrg.logoUrl } : {}),
      ...(aggregatedOrg.description
        ? { description: stripHtml(aggregatedOrg.description).slice(0, 500) }
        : {}),
      ...(aggregatedOrg.homepageUrl
        ? { sameAs: [aggregatedOrg.homepageUrl] }
        : {}),
    });

    return () => {
      removeSchema("imyanya-agg-company-schema");
    };
  }, [aggregatedOrg]);

  React.useEffect(() => {
    if (!rppaCompany?.record) return undefined;

    const { record, dataset } = rppaCompany;
    const canonicalUrl = `https://imyanya.rw/companies/${record.slug}`;
    const catSummary = (record.categoryLabels || []).join(", ");

    upsertSchema("imyanya-rppa-company-schema", {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": canonicalUrl,
      name: record.companyName,
      url: canonicalUrl,
      taxID: record.tin,
      identifier: {
        "@type": "PropertyValue",
        propertyID: "RRA TIN",
        value: record.tin,
      },
      description: `${record.companyName} (RRA TIN ${record.tin}, Registry #${record.no}) is an officially registered Rwanda business listed under RPPA Category F/E (${catSummary}).`,
      areaServed: {
        "@type": "Country",
        name: "Rwanda",
      },
      address: {
        "@type": "PostalAddress",
        addressCountry: "RW",
      },
      ...(record.categoryLabels?.length
        ? { knowsAbout: record.categoryLabels }
        : {}),
      ...(dataset?.pdfUrl ? { isBasedOn: dataset.pdfUrl } : {}),
    });

    upsertSchema("imyanya-rppa-company-breadcrumb-schema", {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://imyanya.rw/",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Companies in Rwanda",
          item: "https://imyanya.rw/companies",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "RPPA Registered Businesses",
          item: "https://imyanya.rw/companies?view=rppa",
        },
        {
          "@type": "ListItem",
          position: 4,
          name: record.companyName,
          item: canonicalUrl,
        },
      ],
    });

    return () => {
      removeSchema("imyanya-rppa-company-schema");
      removeSchema("imyanya-rppa-company-breadcrumb-schema");
    };
  }, [rppaCompany]);

  const handleFollow = () => {
    const follow = async () => {
      setIsLoadingFollow(true);
     try {
        const resData = await companyService.followCompany(slug);
        const isFollowed = resData.data.isFollowed;
        setCompanyDetail({
          ...companyDetail,
          isFollowed: isFollowed,
          followNumber: isFollowed
            ? companyDetail.followNumber + 1
            : companyDetail.followNumber - 1,
        });
        toastMessages.success(
          isFollowed ? "Follow successfully." : "Cancel follow successfully."
        );
      } catch (error) {
        console.error(error);
        errorHandling(error);
      } finally {
        setIsLoadingFollow(false);
      }
    };

    follow();
  };

  return isLoading ? (
    <LoadingComponent />
  ) : companyDetail === null ? (
    directoryCompany ? (
      <DirectoryCompanyView company={directoryCompany} />
    ) : aggregatedOrg ? (
      <>
        <AggregatedOrganizationView
          org={aggregatedOrg}
          onShare={() => setOpenSharePopup(true)}
        />
        <SocialNetworkSharingPopup
          open={openSharePopup}
          onClose={() => setOpenSharePopup(false)}
          shareData={shareData}
        />
      </>
    ) : rppaCompany ? (
      <>
        <RppaCompanyView
          record={rppaCompany.record}
          dataset={rppaCompany.dataset}
          onShare={() => setOpenSharePopup(true)}
        />
        <SocialNetworkSharingPopup
          open={openSharePopup}
          onClose={() => setOpenSharePopup(false)}
          shareData={shareData}
        />
      </>
    ) : (
      <NoDataCard />
    )
  ) : (
    <>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Companies in Rwanda", href: "/companies" },
          { label: companyDetail?.companyName || "Company profile" },
        ]}
      />
      <Box>
        <Stack spacing={2}>
          <Card
            variant="outlined"
            sx={{
              overflow: "hidden",
              boxShadow: "none",
              borderRadius: 2,
              borderColor: "divider",
            }}
          >
            <Box sx={{ position: "relative" }}>
              <MuiImageCustom
                src={
                  sanitizeCoverImageUrl(companyDetail?.companyCoverImageUrl) ||
                  IMAGES.coverImageDefault
                }
                sx={{
                  maxHeight: 240,
                  minHeight: 180,
                }}
                duration={1500}
                width="100%"
                fit="cover"
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(15,23,42,0) 45%, rgba(15,23,42,0.4) 100%)",
                  pointerEvents: "none",
                }}
              />
            </Box>
            <Box sx={{ p: 3, pt: 1.5 }}>
              <Stack
                direction={{
                  xs: "column",
                  sm: "column",
                  md: "row",
                  lg: "row",
                  xl: "row",
                }}
                spacing={3}
                alignItems="center"
              >
                <Box sx={{ position: "relative", zIndex: 1 }}>
                  {sanitizeEmployerLogoUrl(companyDetail.companyImageUrl) ? (
                    <MuiImageCustom
                      src={sanitizeEmployerLogoUrl(companyDetail.companyImageUrl)}
                      sx={{
                        borderRadius: 2,
                        mt: -7,
                        p: 1,
                        bgcolor: "#ffffff",
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                      duration={1500}
                      width={112}
                      height={112}
                    />
                  ) : (
                    <Avatar
                      variant="rounded"
                      sx={{
                        width: 112,
                        height: 112,
                        mt: -7,
                        bgcolor: "primary.main",
                        color: "white",
                        fontWeight: 800,
                        fontSize: 38,
                        border: "3px solid",
                        borderColor: "background.paper",
                        borderRadius: 2,
                      }}
                    >
                      {String(companyDetail.companyName || "")
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase() || "?"}
                    </Avatar>
                  )}
                </Box>
                <Box flex={1}>
                  <Box>
                    <Typography
                      variant="h3"
                      component="h1"
                      gutterBottom
                      sx={{
                        fontFamily: '"Bricolage Grotesque", sans-serif',
                        fontSize: { xs: 24, sm: 28, md: 32 },
                        letterSpacing: "-0.02em",
                        textAlign: {
                          xs: "center",
                          sm: "center",
                          md: "left",
                        },
                        color: "text.primary",
                        fontWeight: 700,
                        lineHeight: 1.2,
                      }}
                    >
                      {companyDetail.companyName}
                    </Typography>
                  </Box>
                  <Stack
                    direction={{
                      xs: "column",
                      sm: "row",
                    }}
                    spacing={2.5}
                    sx={{
                      "& .MuiTypography-root": {
                        color: "text.secondary",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        "& svg": {
                          color: "primary.main",
                          fontSize: "1rem",
                        },
                      },
                    }}
                  >
                    <Typography variant="body2" fontWeight={600}>
                      <FontAwesomeIcon icon={faBriefcase} />
                      {companyDetail.fieldOperation}
                    </Typography>
                    <Typography variant="body2">
                      <FontAwesomeIcon icon={faUsers} />
                      {allConfig?.employeeSizeDict[
                        companyDetail.employeeSize
                      ] || (
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.disabled"
                          sx={{
                            fontStyle: "italic",
                            fontSize: 13,
                          }}
                        >
                          Not updated
                        </Typography>
                      )}
                    </Typography>
                    <Typography variant="body2">
                      <FontAwesomeIcon icon={faCalendarDays} />
                      {dayjs(companyDetail?.since).format("DD/MM/YYYY")}
                    </Typography>
                  </Stack>
                </Box>
                <Box
                  sx={{
                    p: 0.75,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "#ffffff",
                    display: "inline-flex",
                  }}
                >
                  <QRCode value={shareUrl || "-"} size={72} bordered={false} />
                </Box>
                <Stack spacing={1.5} justifyContent="center">
                  {isAuthenticated &&
                    currentUser?.roleName === ROLES_NAME.JOB_SEEKER && (
                      <LoadingButton
                        onClick={handleFollow}
                        startIcon={
                          companyDetail.isFollowed ? (
                            <BookmarkIcon />
                          ) : (
                            <BookmarkBorderIcon />
                          )
                        }
                        loading={isLoadingFollow}
                        loadingPosition="start"
                        variant={
                          companyDetail.isFollowed ? "contained" : "outlined"
                        }
                        color="primary"
                        sx={{
                          minWidth: 160,
                          borderRadius: 1.5,
                          boxShadow: "none",
                        }}
                      >
                        <span>
                          {companyDetail.isFollowed
                            ? "Following"
                            : "Follow"}{" "}
                          ({companyDetail.followNumber})
                        </span>
                      </LoadingButton>
                    )}
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<ShareIcon />}
                    onClick={() => setOpenSharePopup(true)}
                    sx={{
                      minWidth: 160,
                      borderRadius: 1.5,
                      px: 2.5,
                      fontWeight: 700,
                      boxShadow: "none",
                    }}
                  >
                    Share company
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Card>

          <CompanyGoogleProfileCard
            profile={normalizeCompanyForGoogleProfile({
              companyDetail,
              cityName:
                allConfig?.cityDict?.[companyDetail?.location?.city] || "",
              employeeSizeLabel:
                allConfig?.employeeSizeDict?.[companyDetail?.employeeSize] || "",
            })}
          />

          <Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Card
                  variant="outlined"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    boxShadow: "none",
                  }}
                >
                  <Stack spacing={4}>
                    <Box>
                      <Typography
                        variant="h5"
                        gutterBottom
                        sx={{
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          mb: 2,
                        }}
                      >
                        About the Company
                      </Typography>
                      <Box
                        sx={{
                          textAlign: "justify",
                          color: "text.secondary",
                          lineHeight: 1.8,
                        }}
                      >
                        {companyDetail?.description ? (
                          <RichHtmlContent html={companyDetail?.description} />
                        ) : (
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.disabled"
                            sx={{
                              fontStyle: "italic",
                              fontSize: 13,
                            }}
                          >
                            Not updated
                          </Typography>
                        )}
                      </Box>
                    </Box>

                    <CompanyOpenInfo
                      companyName={companyDetail?.companyName}
                      websiteUrl={companyDetail?.websiteUrl}
                      locationName={
                        companyDetail?.location?.address ||
                        allConfig?.cityDict?.[companyDetail?.location?.city] ||
                        ""
                      }
                    />

                    <Box>
                      <Typography
                        variant="h5"
                        gutterBottom
                        sx={{
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          mb: 2,
                        }}
                      >
                        Jobs hiring
                      </Typography>
                      <FilterJobPostCard
                        params={{
                          companyId: companyDetail.id,
                        }}
                      />
                    </Box>
                  </Stack>
                </Card>
              </Grid>

              <Grid item xs={12} md={4}>
                <Box sx={{ mb: 2 }}>
                  <HiringCTA variant="card" />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <RppaCertificationCard
                    companyName={companyDetail.companyName}
                    taxCode={companyDetail.taxCode}
                  />
                </Box>
                <Card
                  variant="outlined"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    boxShadow: "none",
                  }}
                >
                  <Stack spacing={3}>
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          mb: 1.5,
                        }}
                      >
                        Website
                      </Typography>
                      <Typography
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          color: "text.secondary",
                          "& svg": {
                            color: "primary.main",
                          },
                        }}
                      >
                        <FontAwesomeIcon icon={faGlobe} />
                        {companyDetail.websiteUrl ? (
                          <Link
                            target="_blank"
                            rel="noopener noreferrer"
                            href={toWwwUrl(companyDetail.websiteUrl) || companyDetail.websiteUrl}
                            sx={{
                              color: "primary.main",
                              textDecoration: "none",
                              wordBreak: "break-word",
                              "&:hover": {
                                textDecoration: "underline",
                              },
                            }}
                          >
                            {companyDetail.websiteUrl}
                          </Link>
                        ) : (
                          <Typography
                            component="span"
                            variant="body2"
                            color="text.disabled"
                            sx={{
                              fontStyle: "italic",
                              fontSize: 13,
                            }}
                          >
                            Not updated
                          </Typography>
                        )}
                      </Typography>
                    </Box>

                    {/* Social Media Links */}
                    {(companyDetail?.facebookUrl ||
                      companyDetail?.youtubeUrl ||
                      companyDetail?.linkedinUrl) && (
                      <Box>
                        <Typography
                          variant="h6"
                          sx={{
                            fontFamily: '"Bricolage Grotesque", sans-serif',
                            fontWeight: 700,
                            mb: 1.5,
                          }}
                        >
                          Follow on
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            "& .MuiIconButton-root": {
                              bgcolor: "action.hover",
                              transition: "transform 0.2s",
                              "&:hover": {
                                transform: "translateY(-2px)",
                              },
                            },
                          }}
                        >
                          {companyDetail?.facebookUrl && (
                            <IconButton
                              color="primary"
                              aria-label="facebook"
                              component="a"
                              href={toWwwUrl(companyDetail.facebookUrl) || companyDetail.facebookUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img width="30" src={ICONS.FACEBOOK} alt="Facebook" />
                            </IconButton>
                          )}
                          {companyDetail?.youtubeUrl && (
                            <IconButton
                              color="primary"
                              aria-label="youtube"
                              component="a"
                              href={toWwwUrl(companyDetail.youtubeUrl) || companyDetail.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img width="30" src={ICONS.YOUTUBE} alt="YouTube" />
                            </IconButton>
                          )}
                          {companyDetail?.linkedinUrl && (
                            <IconButton
                              color="primary"
                              aria-label="linkedin"
                              component="a"
                              href={toWwwUrl(companyDetail.linkedinUrl) || companyDetail.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <img width="30" src={ICONS.LINKEDIN} alt="LinkedIn" />
                            </IconButton>
                          )}
                        </Stack>
                      </Box>
                    )}

                    {/* Company Info */}
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          mb: 1.5,
                        }}
                      >
                        General Information
                      </Typography>
                      <Stack
                        spacing={1.5}
                        sx={{
                          "& .MuiTypography-root": {
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            color: "text.secondary",
                            "& svg": {
                              color: "primary.main",
                            },
                          },
                        }}
                      >
                        <Typography variant="body2">
                          <FontAwesomeIcon
                            icon={faEnvelope}
                            style={{ marginRight: 6 }}
                          />{" "}
                          {companyDetail.companyEmail || (
                            <Box component="span" sx={{ color: "text.disabled", fontStyle: "italic", fontSize: 13 }}>
                              Not updated
                            </Box>
                          )}
                        </Typography>
                        <Typography variant="body2">
                          <FontAwesomeIcon
                            icon={faPhoneVolume}
                            style={{ marginRight: 6 }}
                          />{" "}
                          {companyDetail.companyPhone || (
                            <Box component="span" sx={{ color: "text.disabled", fontStyle: "italic", fontSize: 13 }}>
                              Not updated
                            </Box>
                          )}
                        </Typography>
                        <Typography variant="body2">
                          <FontAwesomeIcon
                            icon={faHashtag}
                            style={{ marginRight: 6 }}
                          />{" "}
                          {companyDetail.taxCode || (
                            <Box component="span" sx={{ color: "text.disabled", fontStyle: "italic", fontSize: 13 }}>
                              Not updated
                            </Box>
                          )}
                        </Typography>
                        <Typography variant="body2">
                          <FontAwesomeIcon
                            icon={faLocationDot}
                            style={{ marginRight: 6 }}
                          />{" "}
                          {companyDetail.location?.address || (
                            <Box component="span" sx={{ color: "text.disabled", fontStyle: "italic", fontSize: 13 }}>
                              Not updated
                            </Box>
                          )}
                        </Typography>
                      </Stack>
                    </Box>

                    {/* Map */}
                    <Box>
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          mb: 1.5,
                        }}
                      >
                        Map
                      </Typography>
                      <Box
                        sx={{
                          borderRadius: 2,
                          overflow: "hidden",
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <Map
                          title={companyDetail?.companyName}
                          subTitle={companyDetail?.location?.address}
                          latitude={companyDetail?.location?.lat}
                          longitude={companyDetail?.location?.lng}
                          addressForGeocode={companyDetail?.location?.address || ""}
                          fallbackQuery={[
                            companyDetail?.location?.address,
                            allConfig?.cityDict?.[companyDetail?.location?.city],
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        />
                      </Box>
                    </Box>

                    {/* Image Gallery */}
                    {imageList.length > 0 && (
                      <Box>
                        <Typography
                          variant="h6"
                          sx={{
                            color: "primary.main",
                            mb: 2,
                          }}
                        >
                          Images
                        </Typography>
                        <Box
                          sx={{
                            borderRadius: 2,
                            overflow: "hidden",
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <ImageGalleryCustom images={imageList} />
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </Box>

      {/* Start: SocialNetworkSharingPopup */}
      <SocialNetworkSharingPopup
        open={openSharePopup}
        onClose={() => setOpenSharePopup(false)}
        shareData={shareData}
      />
      {/* End: SocialNetworkSharingPopup */}
    </>
  );
};

export default CompanyDetailPage;
