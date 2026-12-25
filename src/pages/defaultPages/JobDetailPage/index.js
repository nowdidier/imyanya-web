import React from "react";
import { useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Card,
  Dialog,
  DialogContent,
  Divider,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { LoadingButton } from "@mui/lab";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDay,
  faEye,
  faClockFour,
} from "@fortawesome/free-solid-svg-icons";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShareIcon from "@mui/icons-material/Share";
import LoginIcon from "@mui/icons-material/Login";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SearchIcon from "@mui/icons-material/Search";
import MapIcon from "@mui/icons-material/Map";

import { QRCode, Space } from "antd";

import { TabTitle } from "../../../utils/generalFunction";
import toastMessages from "../../../utils/toastMessages";
import errorHandling from "../../../utils/errorHandling";
import RichHtmlContent from "../../../components/controls/RichHtmlContent";
import { salaryString } from "../../../utils/customData";
import NoDataCard from "../../../components/NoDataCard";
import Map from "../../../components/Map";
import jobService from "../../../services/jobService";
import companyService from "../../../services/companyService";
import {
  getAggregatedOpportunityBySlug,
  incrementAggregatedOpportunityView,
  isAggregatedOpportunitySaved,
  toggleSavedAggregatedOpportunity,
} from "../../../services/opportunitiesAggregatorService";
import { recordPostView, usePostViews } from "../../../services/postViewsService";
import {
  buildPerPostViewsTooltip,
  resolvePerPostViewCount,
} from "../../../utils/postViewsUtils";
import { opportunityToJobDetail } from "../../../components/RwandaOpportunitiesHub/opportunitiesAggregatorUtils";
import ApplyCard from "../../../components/ApplyCard";
import OrganisationImagesCard from "../../../components/OrganisationImagesCard";
import SocialNetworkSharingPopup from "../../../components/SocialNetworkSharingPopup/SocialNetworkSharingPopup";
import FilterJobPostCard from "../../components/defaults/FilterJobPostCard";
import { ROLES_NAME, ROUTES } from "../../../configs/constants";
import {
  getRedirectParam,
  toWwwUrl,
  buildJobApplicationMessage,
  buildMailtoUrl,
} from "../../../utils/funcUtils";
import { buildJobShareData } from "../../../utils/shareUtils";
import useJobImage from "../../../hooks/useJobImage";
import { searchImagesMulti } from "../../../utils/jobImageSearch";
import HiringCTA from "../../../components/HiringCTA";
import SeoBreadcrumbs from "../../../components/SeoBreadcrumbs";
import SignupNudge from "../../../components/SignupNudge";
import { useHelpToApply } from "../../../components/HelpToApply";
import { setContentNoindex } from "../../../components/SeoManager/contentFlag";
import { setJobSeo } from "../../../components/SeoManager/jobSeoFlag";
import { buildJobDetailSeo } from "../../../components/SeoManager/jobSeoUtils";
import { rwandaCareerCategoryGuides } from "../../../data/rwandaCareerContent";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";

const getOrgInitials = (value = "") => {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OP";
  return parts.slice(0, 2).map((p) => p[0]).join("").toUpperCase();
};

const Loading = (
  <>
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={12} md={8} lg={8} xl={8}>
          {/* Start: thong tin chung */}
          <Card sx={{ py: 2, px: 4 }}>
            <Stack>
              <Box>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Skeleton variant="circular" width={65} height={65} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6">
                      <Skeleton />
                    </Typography>
                    <Typography variant="subtitle2" gutterBottom>
                      <Skeleton width={200} />
                    </Typography>
                  </Box>
                </Stack>
              </Box>
              <Box sx={{ my: 1 }}></Box>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h5">
                    <Skeleton height={50} />
                  </Typography>
                </Box>
                <Stack direction="row" spacing={3}>
                  <Typography variant="subtitle2" sx={{ flex: 1 }}>
                    <Skeleton />
                  </Typography>
                  <Typography variant="subtitle2" sx={{ flex: 1 }}>
                    <Skeleton />
                  </Typography>
                  <Typography variant="subtitle2" sx={{ flex: 1 }}>
                    <Skeleton />
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={2}>
                  <Skeleton variant="rounded" width={100} height={40} />
                  <Skeleton variant="rounded" width={100} height={40} />
                  <Skeleton variant="rounded" width={100} height={40} />
                </Stack>
              </Stack>
              <Box sx={{ my: 1 }}></Box>
              <Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={12} md={6} lg={3} xl={3}>
                    <Skeleton />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3} xl={3}>
                    <Skeleton />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3} xl={3}>
                    <Skeleton />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3} xl={3}>
                    <Skeleton />
                  </Grid>
                </Grid>
              </Box>
              <Box sx={{ my: 1 }}></Box>
              <Box>
                <Stack>
                  <Typography variant="h5" gutterBottom>
                    <Skeleton />
                  </Typography>
                  <Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                      <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Skeleton />
                      </Grid>
                    </Grid>
                  </Box>
                </Stack>
              </Box>
              <Box></Box>
            </Stack>
          </Card>
          {/* End: thong tin chung */}

          {/* Start: mo ta chi tiet */}
          <Card sx={{ p: 4, mt: 3 }}>
            <Stack spacing={4}>
              <Box>
                <Typography variant="h5">
                  <Skeleton />
                </Typography>
                <Box sx={{ pt: 1 }}>
                  <Skeleton variant="rounded" height={100} />
                </Box>
              </Box>
              <Box>
                <Typography variant="h5">
                  <Skeleton />
                </Typography>
                <Box sx={{ pt: 1 }}>
                  <Skeleton variant="rounded" height={100} />
                </Box>
              </Box>
              <Box>
                <Typography variant="h5">
                  <Skeleton />
                </Typography>
                <Box sx={{ pt: 1 }}>
                  <Skeleton variant="rounded" height={100} />
                </Box>
              </Box>
            </Stack>
            <Box sx={{ my: 1 }}></Box>
            <Stack direction="row" spacing={2}>
              <Skeleton variant="rounded" width={100} height={40} />
              <Skeleton variant="rounded" width={100} height={40} />
              <Skeleton variant="rounded" width={100} height={40} />
            </Stack>
          </Card>
          {/* End: mo ta chi tiet */}

          {/* Start: thong tin lien he */}
          <Card sx={{ p: 4, mt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={8}>
                <Box>
                  <Typography variant="h5">
                    <Skeleton />
                  </Typography>
                  <Stack sx={{ pt: 1 }} spacing={2}>
                    <Skeleton />
                    <Skeleton />
                    <Skeleton />
                    <Skeleton />
                  </Stack>
                </Box>
              </Grid>
              <Grid item xs={4}>
                <Box>
                  <Typography variant="h5">
                    <Skeleton />
                  </Typography>
                  <Stack sx={{ pt: 1 }} spacing={2}>
                    <Skeleton />
                    <Skeleton />
                    <Skeleton />
                    <Skeleton />
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          </Card>
          {/* End: thong tin lien he */}
        </Grid>
      </Grid>
    </Box>
  </>
);

const daysUntil = (deadline) => {
  if (!deadline) return null;
  return dayjs(deadline).startOf('day').diff(dayjs().startOf('day'), 'day');
};

const DeadlineBadge = ({ deadline }) => {
  const days = daysUntil(deadline);
  if (days === null || days < 0) return null;

  const color =
    days === 0 ? 'error.main' : days <= 3 ? 'warning.main' : 'success.main';
  const label =
    days === 0
      ? 'Closes today'
      : days === 1
        ? 'Closes tomorrow'
        : `Closes in ${days} days`;

  return (
    <Box
      component="span"
      sx={{
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 12,
        fontWeight: 700,
        color,
      }}
    >
      {label}
    </Box>
  );
};

const item = (title, value) => {
  return (
    <Box>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: "normal", pb: 1 }}
      >
        {title}
      </Typography>
      <Typography variant="body1" gutterBottom sx={{ textAlign: "justify" }}>
        {value ? (
          <span style={{ fontWeight: "bold" }}>{value}</span>
        ) : (
          <Typography
            component="span"
            variant="body2"
            color="text.disabled"
            sx={{ fontStyle: "italic", fontSize: 13 }}
          >
            Not updated
          </Typography>
        )}
      </Typography>
    </Box>
  );
};

// Single shared contact row: icon badge + label/value + actions.
const ContactRow = ({ icon, label, value, actions }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 2,
      p: 2,
      borderRadius: 2,
      border: "1px solid",
      borderColor: "divider",
      bgcolor: "background.paper",
      flexWrap: "wrap",
      transition: "border-color 0.2s",
      "&:hover": { borderColor: "primary.main" },
    }}
  >
    <Box
      sx={{
        width: 42,
        height: 42,
        borderRadius: 2,
        bgcolor: (theme) =>
          theme.palette.mode === "dark" ? "rgba(96, 165, 250, 0.16)" : "#e8f0fe",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icon}
    </Box>
    <Box sx={{ flex: 1, minWidth: 170 }}>
      <Typography
        variant="caption"
        sx={{
          display: "block",
          fontWeight: 700,
          fontSize: 11,
          letterSpacing: 0.6,
          textTransform: "uppercase",
          color: "text.secondary",
          mb: 0.25,
        }}
      >
        {label}
      </Typography>
      <Typography
        variant="body1"
        fontWeight={600}
        sx={{ color: "text.primary", wordBreak: "break-word" }}
      >
        {value || "Not updated"}
      </Typography>
    </Box>
    {actions && (
      <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: "wrap", rowGap: 1 }}>
        {actions}
      </Stack>
    )}
  </Box>
);

// Single shared section heading so every card on the page looks organized.
const SectionTitle = ({ children, sx = {} }) => (
  <Typography
    variant="h2"
    sx={{
      fontFamily: '"Bricolage Grotesque", sans-serif',
      fontSize: "1.2rem",
      fontWeight: 700,
      letterSpacing: "-0.02em",
      color: "text.primary",
      mb: 2,
      "&::after": {
        content: '""',
        display: "block",
        width: "40px",
        height: "2px",
        background: "#1a73e8",
        borderRadius: "2px",
        mt: 1,
      },
      ...sx,
    }}
  >
    {children}
  </Typography>
);

const ActionComponent = ({
  isAggregated = false,
  isApplied,
  isSaved,
  isLoadingSave,
  handleSave,
  handleShowApplyForm,
  handleSignIn,
  handleOpenHelp,
  companyWebsiteUrl,
  imageSearchName,
  companyName = "",
  employerImages = [],
  setOpenSharePopup,
  isAuthenticated,
  currentUser,
  shareLabel = "Share job",
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isJobSeeker =
    isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER;
  const actionBlue = isDark ? "#60a5fa" : "#1a73e8";

  return (
    <Stack spacing={1.5}>
      {!isJobSeeker && (
        <OrganisationImagesCard
          name={imageSearchName}
          secondaryName={companyName}
          employerImages={employerImages}
        />
      )}

      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: "text.secondary",
          fontSize: 11,
        }}
      >
        Choose how to apply
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.25}
        sx={{ flexWrap: "wrap", rowGap: 1.25, alignItems: { xs: "stretch", sm: "center" } }}
        data-testid="job-apply-options"
      >
        {/* Option 1: Sign in to apply (guest) OR Apply on Imyanya (signed-in job seeker on direct job) */}
        {isJobSeeker && !isAggregated ? (
          <Button
            variant="contained"
            size="large"
            data-testid="apply-option-direct"
            sx={{
              textTransform: "none",
              borderRadius: 1.5,
              px: 3,
              fontWeight: 700,
              backgroundColor: "#1a73e8",
              backgroundImage: "none",
              color: "#ffffff",
              boxShadow: "none",
              "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
              "&.Mui-disabled": {
                backgroundColor: isDark ? "rgba(96, 165, 250, 0.16)" : "#e8f0fe",
                color: actionBlue,
              },
            }}
            disabled={isApplied}
            onClick={handleShowApplyForm}
          >
            {isApplied ? "Applied" : "Apply on Imyanya"}
          </Button>
        ) : !isJobSeeker ? (
          <Button
            variant="contained"
            size="large"
            startIcon={<LoginIcon />}
            data-testid="apply-option-signin"
            sx={{
              textTransform: "none",
              borderRadius: 1.5,
              px: 3,
              fontWeight: 700,
              backgroundColor: "#1a73e8",
              backgroundImage: "none",
              color: "#ffffff",
              boxShadow: "none",
              "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
            }}
            onClick={handleSignIn}
          >
            Sign in to apply
          </Button>
        ) : null}

        {/* Option 2: Apply via official link */}
        {companyWebsiteUrl && (
          <Button
            variant={isAggregated && isJobSeeker ? "contained" : "outlined"}
            size="large"
            component="a"
            href={companyWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="apply-option-official"
            endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
            sx={{
              textTransform: "none",
              borderRadius: 1.5,
              px: 3,
              fontWeight: 700,
              ...(isAggregated && isJobSeeker
                ? {
                    backgroundColor: "#1a73e8",
                    backgroundImage: "none",
                    color: "#ffffff",
                    boxShadow: "none",
                    "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
                  }
                : {
                    borderColor: actionBlue,
                    color: actionBlue,
                    "&:hover": { borderColor: actionBlue, bgcolor: "action.hover" },
                  }),
            }}
          >
            Apply via official link
          </Button>
        )}

        {/* Option 3: Get help applying (optional paid MoMo Pay 156833 service) */}
        <Button
          variant="outlined"
          size="large"
          data-testid="apply-option-help"
          sx={{
            textTransform: "none",
            borderRadius: 1.5,
            px: 3,
            fontWeight: 600,
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            "&:hover": { borderColor: actionBlue, color: actionBlue, bgcolor: "action.hover" },
          }}
          onClick={handleOpenHelp}
        >
          Get help applying
        </Button>

        {(isJobSeeker || isAggregated) && (
          <LoadingButton
            onClick={handleSave}
            startIcon={isSaved ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            loading={isLoadingSave}
            loadingPosition="start"
            variant="outlined"
            size="large"
            sx={{
              textTransform: "none",
              borderRadius: 1.5,
              px: 2.5,
              fontWeight: 600,
              borderColor: "divider",
              color: isSaved ? actionBlue : "text.primary",
              backgroundColor: isSaved
                ? isDark
                  ? "rgba(96, 165, 250, 0.16)"
                  : "#e8f0fe"
                : "background.paper",
              "&:hover": { borderColor: actionBlue, bgcolor: "action.hover" },
            }}
          >
            <span>{isSaved ? "Saved" : "Save"}</span>
          </LoadingButton>
        )}

        <Button
          variant="text"
          size="large"
          startIcon={<ShareIcon />}
          sx={{
            textTransform: "none",
            borderRadius: 1.5,
            px: 2,
            fontWeight: 600,
            color: actionBlue,
            "&:hover": { bgcolor: "action.hover" },
          }}
          onClick={() => setOpenSharePopup(true)}
        >
          {shareLabel}
        </Button>
      </Stack>
    </Stack>
  );
};

// Website resolution: the Job Post's own website (typed in the job form)
// wins; the company profile website is only a fallback.
const fetchCompanyWebsiteUrl = async (jobData) => {
  const directUrl =
    toWwwUrl(jobData?.websiteUrl) ||
    toWwwUrl(jobData?.companyDict?.websiteUrl);
  if (directUrl) return directUrl;

  if (!jobData?.companyDict?.slug) return null;

  try {
    const resData = await companyService.getCompanyDetailById(
      jobData.companyDict.slug
    );
    return toWwwUrl(resData.data?.websiteUrl) || null;
  } catch (error) {
    return null;
  }
};

const JobDetailPage = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const linkBlue = isDark ? "#60a5fa" : "#1a73e8";
  const { slug } = useParams();
  const nav = useNavigate();
  const location = useLocation();
  const { allConfig } = useSelector((state) => state.config);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const { openHelp } = useHelpToApply();
  const [openSharePopup, setOpenSharePopup] = React.useState(false);
  const [openCoverLightbox, setOpenCoverLightbox] = React.useState(false);
  const [openPopup, setOpenPopup] = React.useState(false);
  const [isApplySucces, setIsApplySuccess] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingSave, setIsLoadingSave] = React.useState(false);
  const [jobPostDetail, setJobPostDetail] = React.useState(null);
  const [companyWebsiteUrl, setCompanyWebsiteUrl] = React.useState(null);
  const [activeTab, setActiveTab] = React.useState(0);
  const [logoImages, setLogoImages] = React.useState([]);
  const [isLoadingLogos, setIsLoadingLogos] = React.useState(false);
  const [headerLogoAttempt, setHeaderLogoAttempt] = React.useState(0);
  const incrementedSlugRef = React.useRef("");
  const postViewsMap = usePostViews();

  const displayedJobViews = React.useMemo(
    () =>
      resolvePerPostViewCount({
        slug: slug || jobPostDetail?.slug || jobPostDetail?.id || "",
        itemViewsCount: jobPostDetail?.views,
        postViewsMap,
      }),
    [slug, jobPostDetail, postViewsMap]
  );
  const displayedJobViewsTooltip = React.useMemo(
    () => buildPerPostViewsTooltip(displayedJobViews),
    [displayedJobViews]
  );

  const headerLogoCandidates = React.useMemo(
    () =>
      [
        jobPostDetail?.companyDict?.companyImageUrl,
        jobPostDetail?.companyDict?.fallbackLogoUrl,
        jobPostDetail?.imageUrl,
      ]
        .map((src) => String(src || "").trim())
        .filter((src, idx, arr) => src.length > 0 && arr.indexOf(src) === idx),
    [jobPostDetail]
  );

  React.useEffect(() => {
    setHeaderLogoAttempt(0);
  }, [headerLogoCandidates]);

  const activeHeaderLogoSrc = headerLogoCandidates[headerLogoAttempt] || null;
  const coverSrc = useJobImage({
    title: jobPostDetail?.jobName,
    coverImageUrl: jobPostDetail?.imageUrl,
    description: jobPostDetail?.jobDescription,
  });
  // Search-engine queries: the job title first, then the company / contact
  // person name — so previews relate to both, never just one generic term.
  const logoQuery = React.useMemo(
    () => String(jobPostDetail?.jobName || "").trim(),
    [jobPostDetail]
  );
  const secondaryLogoQuery = React.useMemo(
    () =>
      String(
        jobPostDetail?.companyDict?.companyName ||
          jobPostDetail?.contactPersonName ||
          ""
      ).trim(),
    [jobPostDetail]
  );

  // Employer-uploaded assets shown first in the Logos tab.
  const employerLogos = React.useMemo(() => {
    const list = [];
    if (jobPostDetail?.companyDict?.companyImageUrl) {
      list.push({
        thumbUrl: jobPostDetail.companyDict.companyImageUrl,
        pageUrl: companyWebsiteUrl || "",
        label: "Company logo",
      });
    }
    if (jobPostDetail?.imageUrl && jobPostDetail.imageUrl !== jobPostDetail?.companyDict?.companyImageUrl) {
      list.push({
        thumbUrl: jobPostDetail.imageUrl,
        pageUrl: "",
        label: "Job cover",
      });
    }
    return list;
  }, [jobPostDetail, companyWebsiteUrl]);

  // Fetch all related logos/images from free search engines (Wikimedia Commons + Openverse).
  React.useEffect(() => {
    if (!logoQuery && !secondaryLogoQuery) {
      setLogoImages([]);
      return undefined;
    }
    let isMounted = true;
    setIsLoadingLogos(true);
    searchImagesMulti([logoQuery, secondaryLogoQuery], 10)
      .then((results) => {
        if (isMounted) setLogoImages(Array.isArray(results) ? results : []);
      })
      .catch(() => {
        if (isMounted) setLogoImages([]);
      })
      .finally(() => {
        if (isMounted) setIsLoadingLogos(false);
      });
    return () => {
      isMounted = false;
    };
  }, [logoQuery, secondaryLogoQuery]);

  const googleImagesUrl = logoQuery
    ? `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(logoQuery)}`
    : "";

  // Frontend-only expiry status for banner + sticky bar (no backend change).
  const daysLeft = React.useMemo(() => {
    if (!jobPostDetail?.deadline) return null;
    return dayjs(jobPostDetail.deadline).endOf("day").diff(dayjs().startOf("day"), "day");
  }, [jobPostDetail]);
  const isExpired = daysLeft !== null && daysLeft < 0;
  const isClosingSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 3;

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareData = React.useMemo(
    () =>
      buildJobShareData({
        url: shareUrl,
        jobName: jobPostDetail?.jobName,
        companyName: jobPostDetail?.companyDict?.companyName,
        locationName:
          allConfig?.cityDict?.[jobPostDetail?.location?.city] ||
          jobPostDetail?.location?.address ||
          "",
        deadline: jobPostDetail?.deadline,
        salaryLabel:
          jobPostDetail?.salaryLabel ||
          salaryString(jobPostDetail?.salaryMin, jobPostDetail?.salaryMax),
        jobTypeLabel:
          jobPostDetail?.opportunityMeta?.kindLabel ||
          allConfig?.jobTypeDict?.[jobPostDetail?.jobType],
      }),
    [allConfig, jobPostDetail, shareUrl]
  );

  React.useEffect(() => {
    let active = true;
    setIsLoading(true);
    setCompanyWebsiteUrl(null);

    const getJobPostDetail = async (jobPostSlug) => {
      try {
        let data = null;
        const isPrefixedAggregated = String(jobPostSlug || "").startsWith("opp-");

        if (!isPrefixedAggregated) {
          try {
            const resData = await jobService.getJobPostDetailById(jobPostSlug);
            data = resData?.data || null;
          } catch (primaryErr) {
            data = null;
          }
        }

        if (!data) {
          const aggItem = await getAggregatedOpportunityBySlug(jobPostSlug, {
            cityDict: allConfig?.cityDict || {},
          });
          if (aggItem) {
            const detail = opportunityToJobDetail(aggItem);
            let nextViews = detail.views || 0;
            if (incrementedSlugRef.current !== jobPostSlug) {
              nextViews = incrementAggregatedOpportunityView(
                jobPostSlug,
                nextViews
              );
              incrementedSlugRef.current = jobPostSlug;
              recordPostView(jobPostSlug);
            }
            data = {
              ...detail,
              views: nextViews,
              isSaved: isAggregatedOpportunitySaved(jobPostSlug),
            };
          }
        }

        if (!active) return;

        setJobPostDetail(data);

        if (data && jobPostSlug && incrementedSlugRef.current !== jobPostSlug) {
          incrementedSlugRef.current = jobPostSlug;
          recordPostView(jobPostSlug);
        }

        if (!data) {
          setContentNoindex("not-found");
          setJobSeo(null);
          TabTitle("Opportunity not found | Imyanya");
        } else if (data?.deadline && dayjs(data.deadline).endOf("day").isBefore(dayjs())) {
          setContentNoindex("expired");
        } else {
          setContentNoindex(null);
        }

        fetchCompanyWebsiteUrl(data).then((websiteUrl) => {
          if (active && websiteUrl) setCompanyWebsiteUrl(websiteUrl);
        });

        if (data) {
          const cityName =
            allConfig?.cityDict?.[data?.location?.city] ||
            data?.location?.address ||
            "Rwanda";

          const seoPayload = {
            slug: data?.slug || jobPostSlug,
            jobName: data?.jobName || "",
            companyName: data?.companyDict?.companyName || "",
            description:
              (data?.jobDescription
                ?.replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim() || "") +
              " " +
              (data?.jobRequirement
                ?.replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim() || ""),
            location: cityName,
            salaryLabel:
              data?.salaryLabel || salaryString(data?.salaryMin, data?.salaryMax),
            imageUrl: data?.imageUrl || data?.companyDict?.companyImageUrl || "",
            deadline: data?.deadline || "",
            jobType:
              data?.opportunityMeta?.kindLabel ||
              allConfig?.jobTypeDict?.[data?.jobType] ||
              "",
            experience:
              data?.opportunityMeta?.sourceName ||
              allConfig?.experienceDict?.[data?.experience] ||
              "",
            academicLevel: allConfig?.academicLevelDict?.[data?.academicLevel] || "",
            career:
              data?.opportunityMeta?.scopeLabel ||
              allConfig?.careerDict?.[data?.career] ||
              "",
          };

          setJobSeo(seoPayload);
          const builtSeo = buildJobDetailSeo(seoPayload, {
            pathname: location.pathname,
          });
          TabTitle(builtSeo.title);
        }
      } catch (error) {
        console.error(error);
        if (!active) return;
        setJobPostDetail(null);
        setContentNoindex("not-found");
        setJobSeo(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    getJobPostDetail(slug);
    return () => {
      active = false;
    };
  }, [slug, allConfig, location.pathname]);

  React.useEffect(() => {
    if (isApplySucces) {
      setJobPostDetail((prev) =>
        prev ? { ...prev, isApplied: true } : prev
      );
    }
  }, [isApplySucces]);

  React.useEffect(() => {
    return () => {
      setJobSeo(null);
    };
  }, []);

  // Google for Jobs structured data. Must satisfy required properties:
  // title, description (full), datePosted, hiringOrganization, jobLocation.
  // See https://developers.google.com/search/docs/appearance/structured-data/job-posting
  React.useEffect(() => {
    if (!jobPostDetail) return undefined;

    const isExpired = Boolean(
      jobPostDetail?.deadline &&
        dayjs(jobPostDetail.deadline).endOf("day").isBefore(dayjs())
    );
    if (isExpired) {
      document.getElementById("imyanya-jobposting-schema")?.remove();
      document.getElementById("imyanya-job-breadcrumb-schema")?.remove();
      return undefined;
    }

    const stripHtml = (html = "") =>
      String(html || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    // Google Jobs accepts only these employmentType values. Return undefined
    // when unknown so we don't emit a misleading type.
    const mapJobTypeToGoogleSchema = (label = "") => {
      const normalized = String(label || "").toUpperCase().replace(/[\s-]+/g, "_");
      if (!normalized) return undefined;
      if (normalized.includes("FULL") || normalized.includes("PERMANENT"))
        return "FULL_TIME";
      if (normalized.includes("PART")) return "PART_TIME";
      if (normalized.includes("CONTRACT") || normalized.includes("FREELANCE"))
        return "CONTRACTOR";
      if (normalized.includes("TEMP")) return "TEMPORARY";
      if (normalized.includes("INTERN")) return "INTERN";
      if (normalized.includes("VOLUNT")) return "VOLUNTEER";
      if (normalized.includes("PER_DIEM") || normalized.includes("PERDIEM") || normalized.includes("CASUAL"))
        return "PER_DIEM";
      return undefined;
    };

    const toDateOnly = (value) => {
      if (!value) return undefined;
      const d = dayjs(value);
      return d.isValid() ? d.format("YYYY-MM-DD") : undefined;
    };

    const cityName =
      allConfig?.cityDict?.[jobPostDetail?.location?.city] ||
      jobPostDetail?.location?.address ||
      "Rwanda";
    const streetAddress = String(jobPostDetail?.location?.address || "").trim() || undefined;
    const countryName = String(jobPostDetail?.location?.country || "Rwanda").trim();

    // Do NOT overwrite address: keep locality + country (required by Google).
    const jobLocation = {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        ...(streetAddress ? { streetAddress } : {}),
        addressLocality: cityName,
        addressRegion: cityName,
        addressCountry: countryName === "Rwanda" ? "RW" : countryName,
      },
      ...(jobPostDetail?.location?.lat && jobPostDetail?.location?.lng
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: Number(jobPostDetail.location.lat),
              longitude: Number(jobPostDetail.location.lng),
            },
          }
        : {}),
    };

    // Full description: Google requires the complete job description,
    // including requirements and benefits - not a truncated summary.
    const fullDescription = [
      stripHtml(jobPostDetail?.jobDescription),
      stripHtml(jobPostDetail?.jobRequirement)
        ? `Requirements: ${stripHtml(jobPostDetail.jobRequirement)}`
        : "",
      stripHtml(jobPostDetail?.benefitsEnjoyed)
        ? `Benefits: ${stripHtml(jobPostDetail.benefitsEnjoyed)}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const canonicalJobUrl = `https://imyanya.rw/viec-lam/${jobPostDetail?.slug || slug}`;
    const employmentType = mapJobTypeToGoogleSchema(
      allConfig?.jobTypeDict?.[jobPostDetail?.jobType] || jobPostDetail?.opportunityMeta?.kindLabel
    );
    const workplaceLabel = String(
      allConfig?.typeOfWorkplaceDict?.[jobPostDetail?.typeOfWorkplace] ||
        jobPostDetail?.opportunityMeta?.scopeLabel ||
        ""
    ).toLowerCase();
    const isRemote = workplaceLabel.includes("remote") || workplaceLabel.includes("home");

    const schema = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: String(jobPostDetail?.jobName || "").trim() || undefined,
      description: fullDescription || undefined,
      inLanguage: "en",
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": canonicalJobUrl,
      },
      identifier: {
        "@type": "PropertyValue",
        name: "Imyanya",
        value: String(jobPostDetail?.id || jobPostDetail?.slug || slug),
      },
      datePosted: toDateOnly(jobPostDetail?.createAt),
      ...(jobPostDetail?.deadline
        ? { validThrough: dayjs(jobPostDetail.deadline).format("YYYY-MM-DDTHH:mm:ssZ") }
        : {}),
      ...(employmentType ? { employmentType } : {}),
      ...(isRemote ? { jobLocationType: "TELECOMMUTE" } : {}),
      hiringOrganization: {
        "@type": "Organization",
        name: String(jobPostDetail?.companyDict?.companyName || "").trim() || "Employer",
        ...(jobPostDetail?.companyDict?.companyImageUrl
          ? { logo: jobPostDetail.companyDict.companyImageUrl }
          : {}),
        ...(jobPostDetail?.companyDict?.slug
          ? { sameAs: `https://imyanya.rw/companies/${jobPostDetail.companyDict.slug}` }
          : {}),
      },
      jobLocation,
      applicantLocationRequirements: {
        "@type": "Country",
        name: "Rwanda",
      },
      ...(jobPostDetail?.salaryMin || jobPostDetail?.salaryMax
        ? {
            baseSalary: {
              "@type": "MonetaryAmount",
              currency: "RWF",
              value: {
                "@type": "QuantitativeValue",
                ...(jobPostDetail?.salaryMin ? { minValue: Number(jobPostDetail.salaryMin) } : {}),
                ...(jobPostDetail?.salaryMax ? { maxValue: Number(jobPostDetail.salaryMax) } : {}),
                unitText: "MONTH",
              },
            },
          }
        : {}),
      ...(stripHtml(jobPostDetail?.jobRequirement)
        ? { qualifications: stripHtml(jobPostDetail.jobRequirement) }
        : {}),
      ...(stripHtml(jobPostDetail?.benefitsEnjoyed)
        ? { benefits: stripHtml(jobPostDetail.benefitsEnjoyed) }
        : {}),
      ...(jobPostDetail?.experience && allConfig?.experienceDict?.[jobPostDetail.experience]
        ? {
            experienceRequirements: {
              "@type": "OccupationalExperience",
              monthsOfExperience: undefined,
              description: allConfig.experienceDict[jobPostDetail.experience],
            },
          }
        : {}),
      ...(jobPostDetail?.academicLevel && allConfig?.academicLevelDict?.[jobPostDetail.academicLevel]
        ? {
            educationRequirements: {
              "@type": "EducationalOccupationalCredential",
              credentialCategory: allConfig.academicLevelDict[jobPostDetail.academicLevel],
            },
          }
        : {}),
      ...(jobPostDetail?.career && allConfig?.careerDict?.[jobPostDetail.career]
        ? { occupationalCategory: allConfig.careerDict[jobPostDetail.career] }
        : {}),
      directApply: Boolean(jobPostDetail?.id),
    };

    const upsertSchema = (id, data) => {
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement("script");
        el.type = "application/ld+json";
        el.id = id;
        document.head.appendChild(el);
      }
      el.textContent = JSON.stringify(data);
    };

    upsertSchema("imyanya-jobposting-schema", schema);

    // BreadcrumbList helps Google understand page hierarchy.
    upsertSchema("imyanya-job-breadcrumb-schema", {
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
          name: "Jobs in Rwanda",
          item: "https://imyanya.rw/jobs-in-rwanda",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: String(jobPostDetail?.jobName || "Job"),
          item: canonicalJobUrl,
        },
      ],
    });

    return () => {
      document.getElementById("imyanya-jobposting-schema")?.remove();
      document.getElementById("imyanya-job-breadcrumb-schema")?.remove();
    };
  }, [jobPostDetail, allConfig, slug]);

  const handleSave = () => {
    if (jobPostDetail?.isAggregated) {
      const nextSaved = toggleSavedAggregatedOpportunity(slug);
      setJobPostDetail((prev) => (prev ? { ...prev, isSaved: nextSaved } : prev));
      toastMessages.success(
        nextSaved ? "Saved to your opportunities list." : "Removed from saved list."
      );
      return;
    }

    const saveJobPost = async () => {
      setIsLoadingSave(true);
      try {
        const resData = await jobService.saveJobPost(slug);
        const isSaved = resData.data.isSaved;

        setJobPostDetail({ ...jobPostDetail, isSaved: isSaved });
        toastMessages.success(
          isSaved ? "Saved successfully." : "Removed from saved list."
        );
      } catch (error) {
        errorHandling(error);
      } finally {
        setIsLoadingSave(false);
      }
    };

    saveJobPost();
  };

  const handleShowApplyForm = () => {
    setOpenPopup(true);
  };

  const handleSignIn = () => {
    nav(`/${ROUTES.AUTH.LOGIN}${getRedirectParam(location.pathname)}`);
  };

  const handleOpenHelpToApply = () => {
    openHelp({
      source: "job-detail",
      jobTitle: jobPostDetail?.jobName || "",
      jobUrl: shareUrl,
    });
  };

  const isJobSeekerUser =
    isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER;

  const applicationMessage = buildJobApplicationMessage({
    jobTitle: jobPostDetail?.jobName,
    jobUrl: shareUrl,
    fullName: isJobSeekerUser ? currentUser?.fullName : "",
    email: isJobSeekerUser ? currentUser?.email : "",
    phone: isJobSeekerUser ? currentUser?.jobSeekerProfile?.phone : "",
  });

  const handleSendApplicationToEmail = () => {
    const url = buildMailtoUrl(
      jobPostDetail?.contactPersonEmail,
      `Job application: ${jobPostDetail?.jobName || "this job"}`,
      applicationMessage
    );

    if (!url) {
      toastMessages.warn(
        "This job has no contact email address for email applications."
      );
      return;
    }

    window.location.href = url;
  };

  const googlePositionSearchUrl = React.useMemo(() => {
    const query = (jobPostDetail?.jobName || "").trim();
    return query
      ? `https://www.google.com/search?q=${encodeURIComponent(query)}`
      : "";
  }, [jobPostDetail?.jobName]);

  const handleCopyText = async (text, label = "Copied") => {
    if (!text) {
      toastMessages.warn("Nothing to copy yet.");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      toastMessages.success(`${label} copied to clipboard.`);
    } catch (error) {
      toastMessages.warn("Copy failed. Please copy it manually.");
    }
  };

  const googleMapsDirectionsUrl = React.useMemo(() => {
    const jobLocation = jobPostDetail?.location;
    const query =
      jobLocation?.lat && jobLocation?.lng
        ? `${jobLocation.lat},${jobLocation.lng}`
        : jobLocation?.address || "";
    return query
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          query
        )}`
      : "";
  }, [jobPostDetail?.location]);

  return (
    <>
      {isLoading ? (
        Loading
      ) : jobPostDetail === null ? (
        <NoDataCard />
      ) : (
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={12} md={8} lg={8} xl={8}>
              {/* Breadcrumb: helps users + Google understand hierarchy */}
              <SeoBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Jobs in Rwanda", href: `/${ROUTES.JOB_SEEKER.JOBS_EN}` },
                  { label: jobPostDetail?.jobName || "Job details" },
                ]}
              />
              {/* Expiry / closing banner: frontend-only miss, no backend change */}
              {isExpired && (
                <Alert severity="error" sx={{ mb: 1.5, borderRadius: 2 }}>
                  <AlertTitle>Applications closed</AlertTitle>
                  This post closed on {dayjs(jobPostDetail?.deadline).format("DD MMM YYYY")}.
                  Explore similar jobs in the sidebar.
                </Alert>
              )}
              {!isExpired && isClosingSoon && (
                <Alert severity="warning" sx={{ mb: 1.5, borderRadius: 2 }}>
                  <AlertTitle>
                    {daysLeft === 0 ? "Closes today — apply now" : `Closes in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`}
                  </AlertTitle>
                  Deadline {dayjs(jobPostDetail?.deadline).format("DD MMM YYYY")}. Submit early;
                  late applications are rarely considered.
                </Alert>
              )}
              {/* Start: thong tin chung - Google Jobs style header */}
              <Card
                component="article"
                sx={{
                  py: 3,
                  px: { xs: 2, sm: 2.5, md: 3, lg: 3.5, xl: 3.5 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Stack>
                  <Box>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems="flex-start"
                      spacing={{ xs: 2, sm: 2.5 }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
                        <Typography
                          variant="h1"
                          sx={{
                            fontFamily: '"Bricolage Grotesque", sans-serif',
                            fontSize: { xs: 24, sm: 26, md: 28 },
                            fontWeight: 700,
                            letterSpacing: "-0.02em",
                            color: "text.primary",
                            lineHeight: 1.25,
                            mb: 0.75,
                          }}
                        >
                          {jobPostDetail?.jobName}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{ color: "text.secondary", fontSize: 15, mb: 0.5 }}
                        >
                          {jobPostDetail?.companyDict?.slug ? (
                            <Box
                              component={Link}
                              to={`/companies/${jobPostDetail.companyDict.slug}`}
                              sx={{
                                color: linkBlue,
                                textDecoration: "none",
                                fontWeight: 600,
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {jobPostDetail?.companyDict?.companyName}
                            </Box>
                          ) : (
                            <Box component="span" sx={{ color: linkBlue, fontWeight: 600 }}>
                              {jobPostDetail?.companyDict?.companyName}
                            </Box>
                          )}
                          {" · "}
                          <Box
                            component={Link}
                            to={
                              jobPostDetail?.isAggregated
                                ? `/${ROUTES.JOB_SEEKER.OPPORTUNITIES}`
                                : `/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`
                            }
                            sx={{
                              color: linkBlue,
                              textDecoration: "none",
                              "&:hover": { textDecoration: "underline" },
                            }}
                          >
                            {allConfig?.cityDict?.[jobPostDetail?.location?.city] ||
                              jobPostDetail?.location?.address ||
                              "Rwanda"}
                          </Box>
                        </Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary", fontSize: 13 }}>
                          {allConfig?.employeeSizeDict?.[jobPostDetail?.companyDict?.employeeSize]
                            ? `${allConfig.employeeSizeDict[jobPostDetail.companyDict.employeeSize]} · `
                            : ""}
                          Posted {dayjs(jobPostDetail?.createAt).isValid() ? dayjs(jobPostDetail.createAt).format("DD MMM YYYY") : "Current"}
                          {displayedJobViews > 0
                            ? ` · ${displayedJobViews} ${displayedJobViews === 1 ? "view" : "views"}`
                            : ""}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "row", sm: "column" },
                          alignItems: "center",
                          justifyContent: { xs: "flex-start", sm: "center" },
                          flexWrap: "wrap",
                          gap: 1.5,
                          width: { xs: "100%", sm: "auto" },
                          flexShrink: 0,
                        }}
                      >
                        <Box
                          {...(jobPostDetail?.companyDict?.slug
                            ? {
                                component: Link,
                                to: `/companies/${jobPostDetail.companyDict.slug}`,
                                "aria-label": `View ${jobPostDetail?.companyDict?.companyName || "organisation"} profile`,
                              }
                            : {})}
                          sx={{
                            display: "inline-flex",
                            textDecoration: "none",
                          }}
                        >
                          {activeHeaderLogoSrc ? (
                            <Box
                              sx={{
                                width: { xs: 72, sm: 104 },
                                height: { xs: 72, sm: 104 },
                                borderRadius: 2,
                                border: "1px solid",
                                borderColor: "divider",
                                bgcolor: "#ffffff",
                                p: 1,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                overflow: "hidden",
                              }}
                            >
                              <Box
                                component="img"
                                src={activeHeaderLogoSrc}
                                alt={jobPostDetail?.companyDict?.companyName || "Employer"}
                                referrerPolicy="no-referrer"
                                onError={() => setHeaderLogoAttempt((prev) => prev + 1)}
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "contain",
                                }}
                              />
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                width: { xs: 72, sm: 104 },
                                height: { xs: 72, sm: 104 },
                                borderRadius: 2,
                                border: "1px solid",
                                borderColor: "divider",
                                background: "linear-gradient(135deg, #441da0 0%, #6d28d9 100%)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#fff",
                                fontWeight: 800,
                                fontSize: { xs: 22, sm: 28 },
                                letterSpacing: 0.5,
                              }}
                            >
                              {getOrgInitials(jobPostDetail?.companyDict?.companyName)}
                            </Box>
                          )}
                        </Box>
                        <Box sx={{ textAlign: { xs: "left", sm: "center" } }}>
                          <Box sx={{ display: { xs: "none", sm: "block" } }}>
                            <Space direction="vertical" align="center">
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
                                <QRCode value={shareUrl || "-"} size={120} bordered={false} />
                              </Box>
                            </Space>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: "block", mt: 0.5, fontSize: 11 }}
                            >
                              Scan to open this job
                            </Typography>
                          </Box>
                          {googlePositionSearchUrl && (
                            <Button
                              size="small"
                              variant="outlined"
                              component="a"
                              href={googlePositionSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              startIcon={<SearchIcon sx={{ fontSize: 14 }} />}
                              sx={{
                                mt: { xs: 0, sm: 1 },
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: 1.5,
                                borderColor: "divider",
                              }}
                            >
                              Search this position online
                            </Button>
                          )}
                        </Box>
                      </Box>
                    </Stack>
                  </Box>
                  {coverSrc && (
                    <Box
                      onClick={() => setOpenCoverLightbox(true)}
                      sx={{
                        cursor: "zoom-in",
                        overflow: "hidden",
                        mt: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        boxShadow: "none",
                        "& img": {
                          width: "100%",
                          maxHeight: 320,
                          objectFit: "cover",
                          transition: "transform 0.35s ease",
                        },
                        "&:hover img": {
                          transform: "scale(1.04)",
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={coverSrc}
                        alt={jobPostDetail?.jobName}
                        referrerPolicy="no-referrer"
                      />
                    </Box>
                  )}
                  <Dialog
                    open={openCoverLightbox}
                    onClose={() => setOpenCoverLightbox(false)}
                    maxWidth="lg"
                    fullWidth
                    PaperProps={{
                      sx: {
                        bgcolor: "transparent",
                        boxShadow: "none",
                        overflow: "visible",
                      },
                    }}
                  >
                    <IconButton
                      onClick={() => setOpenCoverLightbox(false)}
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        bgcolor: "rgba(0,0,0,0.55)",
                        color: "white",
                        "&:hover": { bgcolor: "rgba(0,0,0,0.75)" },
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                    <DialogContent sx={{ p: 0 }}>
                      <Box
                        component="img"
                        src={coverSrc}
                        alt={jobPostDetail?.jobName}
                        referrerPolicy="no-referrer"
                        sx={{
                          width: "100%",
                          maxHeight: "85vh",
                          objectFit: "contain",
                          borderRadius: 2,
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                  <Divider sx={{ my: 2 }} />
                  <Box>
                    {/* Unboxed JetBrains Mono attribute line */}
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        columnGap: 2,
                        rowGap: 0.75,
                        mb: 1.5,
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: 12.5,
                      }}
                    >
                      {(allConfig?.jobTypeDict?.[jobPostDetail?.jobType] ||
                        jobPostDetail?.opportunityMeta?.kindLabel) && (
                        <Box
                          component="span"
                          sx={{ color: linkBlue, fontWeight: 700 }}
                        >
                          {allConfig?.jobTypeDict?.[jobPostDetail?.jobType] ||
                            jobPostDetail?.opportunityMeta?.kindLabel}
                        </Box>
                      )}
                      {(allConfig?.typeOfWorkplaceDict?.[jobPostDetail?.typeOfWorkplace] ||
                        jobPostDetail?.opportunityMeta?.scopeLabel) && (
                        <Box
                          component="span"
                          sx={{
                            color: isDark ? "#4ade80" : "#137333",
                            fontWeight: 700,
                          }}
                        >
                          {allConfig?.typeOfWorkplaceDict?.[jobPostDetail?.typeOfWorkplace] ||
                            jobPostDetail?.opportunityMeta?.scopeLabel}
                        </Box>
                      )}
                      {allConfig?.careerDict?.[jobPostDetail?.career] && (
                        <Box
                          component={Link}
                          to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
                          sx={{
                            color: "text.primary",
                            fontWeight: 600,
                            textDecoration: "none",
                            "&:hover": { color: linkBlue, textDecoration: "underline" },
                          }}
                        >
                          {allConfig.careerDict[jobPostDetail.career]}
                        </Box>
                      )}
                      {((jobPostDetail?.deadline && dayjs(jobPostDetail.deadline).isValid()) ||
                        jobPostDetail?.deadlineLabel) && (
                        <Box
                          component="span"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            color: "text.secondary",
                            fontWeight: 600,
                          }}
                        >
                          <FontAwesomeIcon icon={faCalendarDay} style={{ fontSize: 12 }} />
                          {jobPostDetail?.deadline && dayjs(jobPostDetail.deadline).isValid()
                            ? `Apply by ${dayjs(jobPostDetail.deadline).format("DD MMM YYYY")}`
                            : jobPostDetail.deadlineLabel}
                        </Box>
                      )}
                      <DeadlineBadge deadline={jobPostDetail?.deadline} />
                    </Box>

                    <Stack direction="row" spacing={2.5} sx={{ mb: 2, flexWrap: "wrap", rowGap: 0.5 }}>
                      {displayedJobViews > 0 && (
                        <Tooltip title={displayedJobViewsTooltip} arrow>
                          <Typography
                            variant="body2"
                            sx={{ display: "flex", alignItems: "center", color: "text.secondary", fontSize: 13, fontVariantNumeric: "tabular-nums" }}
                          >
                            <FontAwesomeIcon icon={faEye} style={{ marginRight: 6, fontSize: 13 }} />
                            {displayedJobViews} {displayedJobViews === 1 ? "view" : "views"}
                          </Typography>
                        </Tooltip>
                      )}
                      <Typography
                        variant="body2"
                        sx={{ display: "flex", alignItems: "center", color: "text.secondary", fontSize: 13 }}
                      >
                        <FontAwesomeIcon icon={faClockFour} style={{ marginRight: 6, fontSize: 13 }} />
                        Posted{" "}
                        {dayjs(jobPostDetail?.createAt).isValid()
                          ? dayjs(jobPostDetail.createAt).format("DD MMM YYYY")
                          : "Current"}
                      </Typography>
                    </Stack>

                    <ActionComponent
                      isAggregated={Boolean(jobPostDetail?.isAggregated)}
                      isApplied={jobPostDetail.isApplied}
                      isSaved={jobPostDetail.isSaved}
                      isLoadingSave={isLoadingSave}
                      handleSave={handleSave}
                      handleShowApplyForm={handleShowApplyForm}
                      handleSignIn={handleSignIn}
                      handleOpenHelp={handleOpenHelpToApply}
                      companyWebsiteUrl={
                        companyWebsiteUrl ||
                        toWwwUrl(jobPostDetail?.websiteUrl) ||
                        toWwwUrl(jobPostDetail?.companyDict?.websiteUrl) ||
                        null
                      }
                      imageSearchName={jobPostDetail?.jobName || ""}
                      companyName={
                        jobPostDetail?.companyDict?.companyName ||
                        jobPostDetail?.contactPersonName ||
                        ""
                      }
                      employerImages={employerLogos}
                      setOpenSharePopup={setOpenSharePopup}
                      isAuthenticated={isAuthenticated}
                      currentUser={currentUser}
                      shareLabel="Share job"
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Job highlights - native highlights grid */}
                  <Box
                    sx={{
                      bgcolor: isDark ? "rgba(148, 163, 184, 0.08)" : "#f8f9fa",
                      borderRadius: 2,
                      p: 2,
                      border: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, color: "text.primary", mb: 1.5, fontSize: 14 }}
                    >
                      Job highlights
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6} md={3}>
                        {item(
                          jobPostDetail?.isAggregated ? "Salary / Award" : "Salary",
                          jobPostDetail?.salaryLabel ||
                            (jobPostDetail?.isAggregated
                              ? "See official call"
                              : salaryString(
                                  jobPostDetail?.salaryMin,
                                  jobPostDetail?.salaryMax
                                ))
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        {item(
                          jobPostDetail?.isAggregated ? "Organisation" : "Experience",
                          jobPostDetail?.companyDict?.companyName ||
                            allConfig?.experienceDict?.[jobPostDetail?.experience]
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        {item(
                          jobPostDetail?.isAggregated ? "Eligibility Scope" : "Level",
                          jobPostDetail?.opportunityMeta?.scopeLabel ||
                            allConfig?.positionDict?.[jobPostDetail?.position]
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        {item(
                          jobPostDetail?.isAggregated ? "Opportunity Type" : "Job Type",
                          jobPostDetail?.opportunityMeta?.kindLabel ||
                            allConfig?.jobTypeDict?.[jobPostDetail?.jobType]
                        )}
                      </Grid>
                    </Grid>
                  </Box>
                </Stack>
              </Card>
              {/* End: thong tin chung */}

              {/* Start: Details / Logos tabs - Google Jobs style underline tabs */}
              <Card
                sx={{
                  mt: 2,
                  px: { xs: 1, sm: 1.5, md: 2, lg: 2, xl: 2 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                  position: "sticky",
                  top: 8,
                  zIndex: 500,
                  bgcolor: "background.paper",
                }}
              >
                <Tabs
                  value={activeTab}
                  onChange={(_, value) => setActiveTab(value)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    "& .MuiTab-root": {
                      textTransform: "none",
                      fontWeight: 600,
                      color: "text.secondary",
                      minHeight: 48,
                    },
                    "& .Mui-selected": { color: linkBlue },
                    "& .MuiTabs-indicator": { backgroundColor: linkBlue },
                  }}
                >
                  <Tab label="Job details" />
                  <Tab
                    label={`Logos${logoImages.length + employerLogos.length ? ` (${logoImages.length + employerLogos.length})` : ""}`}
                  />
                </Tabs>
              </Card>
              {/* End: Details / Logos tabs */}

              {activeTab === 0 ? (
              <>
              {/* Start: mo ta chi tiet */}
              <Card
                sx={{
                  p: { xs: 2, md: 3 },
                  mt: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Stack spacing={4}>
                  {/* Job Description */}
                  <Box>
                    <SectionTitle>Job Description</SectionTitle>
                    <RichHtmlContent html={jobPostDetail?.jobDescription} />
                  </Box>

                  {/* Job Requirements */}
                  <Box>
                    <SectionTitle>Job Requirements</SectionTitle>
                    <RichHtmlContent html={jobPostDetail?.jobRequirement} />
                  </Box>

                  {/* Benefits */}
                  <Box>
                    <SectionTitle>Benefits</SectionTitle>
                    <RichHtmlContent html={jobPostDetail?.benefitsEnjoyed} />
                  </Box>

                  {/* Additional Information */}
                  <Box sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        {item(
                          jobPostDetail?.isAggregated ? "Category" : "Occupation",
                          allConfig?.careerDict?.[jobPostDetail?.career] ? (
                            <Typography
                              component={Link}
                              to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
                              sx={{
                                fontWeight: "bold",
                                color: "primary.main",
                                textDecoration: "none",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {allConfig.careerDict[jobPostDetail?.career]}
                            </Typography>
                          ) : (
                            jobPostDetail?.opportunityMeta?.kindLabel || null
                          )
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        {item(
                          "Work Location",
                          allConfig?.typeOfWorkplaceDict?.[
                            jobPostDetail?.typeOfWorkplace
                          ] || jobPostDetail?.opportunityMeta?.scopeLabel
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        {item(
                          jobPostDetail?.isAggregated ? "Application Mode" : "Education",
                          jobPostDetail?.isAggregated
                            ? "Official Application Portal"
                            : allConfig?.academicLevelDict?.[
                                jobPostDetail?.academicLevel
                              ]
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        {item(
                          jobPostDetail?.isAggregated ? "Deadline / Call" : "Vacancies",
                          jobPostDetail?.quantity || jobPostDetail?.deadlineLabel
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        {item(
                          "Hiring Area",
                          allConfig?.cityDict?.[jobPostDetail?.location?.city] ? (
                            <Typography
                              component={Link}
                              to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`}
                              sx={{
                                fontWeight: "bold",
                                color: "primary.main",
                                textDecoration: "none",
                                "&:hover": { textDecoration: "underline" },
                              }}
                            >
                              {allConfig.cityDict[jobPostDetail?.location?.city]}
                            </Typography>
                          ) : (
                            jobPostDetail?.location?.address || null
                          )
                        )}
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        {item(
                          jobPostDetail?.isAggregated ? "Country / Capital" : "Gender Requirement",
                          allConfig?.genderDict?.[jobPostDetail?.genderRequired] ||
                            (jobPostDetail?.location?.country
                              ? `${jobPostDetail.location.capital || ""}${
                                  jobPostDetail.location.capital ? ", " : ""
                                }${jobPostDetail.location.country}`
                              : null)
                        )}
                      </Grid>
                    </Grid>
                  </Box>
                </Stack>
              </Card>
              {/* End: mo ta chi tiet */}

              {jobPostDetail?.companyDict?.companyName && (
                <Card
                  sx={{
                    p: { xs: 2, md: 3 },
                    mt: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    boxShadow: "none",
                  }}
                >
                  <SectionTitle>Hiring Organisation</SectionTitle>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    justifyContent="space-between"
                  >
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                      {activeHeaderLogoSrc ? (
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "#ffffff",
                            p: 0.75,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Box
                            component="img"
                            src={activeHeaderLogoSrc}
                            alt={jobPostDetail.companyDict.companyName}
                            referrerPolicy="no-referrer"
                            onError={() => setHeaderLogoAttempt((prev) => prev + 1)}
                            sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                          />
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            background: "linear-gradient(135deg, #441da0 0%, #6d28d9 100%)",
                            color: "#fff",
                            fontWeight: 800,
                            fontSize: 20,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {getOrgInitials(jobPostDetail.companyDict.companyName)}
                        </Box>
                      )}
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            fontFamily: '"Bricolage Grotesque", sans-serif',
                            fontWeight: 700,
                            lineHeight: 1.3,
                          }}
                        >
                          {jobPostDetail.companyDict.companyName}
                        </Typography>
                        {(jobPostDetail.companyDict.sector ||
                          jobPostDetail?.opportunityMeta?.organizationSector ||
                          jobPostDetail.companyDict.domain ||
                          jobPostDetail?.opportunityMeta?.organizationDomain) && (
                          <Stack
                            direction="row"
                            spacing={1}
                            useFlexGap
                            flexWrap="wrap"
                            alignItems="center"
                            divider={
                              <Box component="span" sx={{ color: "text.disabled", fontSize: 12 }}>
                                ·
                              </Box>
                            }
                            sx={{
                              mt: 0.4,
                              fontFamily: '"JetBrains Mono", monospace',
                              fontSize: 12,
                            }}
                          >
                            {(jobPostDetail.companyDict.sector ||
                              jobPostDetail?.opportunityMeta?.organizationSector) && (
                              <Box component="span" sx={{ color: linkBlue, fontWeight: 700 }}>
                                {jobPostDetail.companyDict.sector ||
                                  jobPostDetail.opportunityMeta.organizationSector}
                              </Box>
                            )}
                            {(jobPostDetail.companyDict.domain ||
                              jobPostDetail?.opportunityMeta?.organizationDomain) && (
                              <Box component="span" sx={{ color: "text.secondary" }}>
                                {jobPostDetail.companyDict.domain ||
                                  jobPostDetail.opportunityMeta.organizationDomain}
                              </Box>
                            )}
                          </Stack>
                        )}
                        {(jobPostDetail.companyDict.description ||
                          jobPostDetail?.opportunityMeta?.organizationAbout) && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 1, lineHeight: 1.6 }}
                          >
                            {jobPostDetail.companyDict.description ||
                              jobPostDetail.opportunityMeta.organizationAbout}
                          </Typography>
                        )}
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: "wrap" }} useFlexGap>
                      {jobPostDetail.companyDict.slug && (
                        <Button
                          component={Link}
                          to={`/companies/${jobPostDetail.companyDict.slug}`}
                          variant="contained"
                          startIcon={<BusinessOutlinedIcon />}
                          sx={{
                            textTransform: "none",
                            fontWeight: 700,
                            borderRadius: 1.5,
                            boxShadow: "none",
                          }}
                        >
                          Organisation profile
                        </Button>
                      )}
                      {companyWebsiteUrl && (
                        <Button
                          component="a"
                          href={companyWebsiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="outlined"
                          endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                          sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 1.5,
                          }}
                        >
                          Official link
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </Card>
              )}

              {/* Start: thong tin lien he */}
              <Card
                sx={{
                  p: { xs: 2, md: 3 },
                  mt: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Grid container spacing={4}>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Box>
                      <SectionTitle>Contact Information</SectionTitle>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: -1, mb: 2.5 }}>
                        Use these details to contact the employer or submit your application.
                      </Typography>

                      <Stack spacing={1.5}>
                        <ContactRow
                          icon={<PersonIcon sx={{ color: linkBlue, fontSize: 22 }} />}
                          label="Contact Person"
                          value={jobPostDetail?.contactPersonName || "Not updated"}
                          actions={
                            companyWebsiteUrl ? (
                              <Button
                                size="small"
                                variant="contained"
                                component="a"
                                href={companyWebsiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                endIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
                                sx={{
                                  textTransform: "none",
                                  fontWeight: 700,
                                  borderRadius: 1.5,
                                  boxShadow: "none",
                                  backgroundColor: "#1a73e8",
                                  backgroundImage: "none",
                                  color: "#ffffff",
                                  "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
                                }}
                              >
                                Apply on official website
                              </Button>
                            ) : null
                          }
                        />

                        <ContactRow
                          icon={<EmailIcon sx={{ color: linkBlue, fontSize: 22 }} />}
                          label="Contact Email"
                          value={
                            jobPostDetail?.contactPersonEmail ? (
                              <Box
                                component="a"
                                href={`mailto:${jobPostDetail.contactPersonEmail}`}
                                sx={{ color: linkBlue, fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                              >
                                {jobPostDetail.contactPersonEmail}
                              </Box>
                            ) : (
                              "Not updated"
                            )
                          }
                          actions={
                            <>
                              {jobPostDetail?.contactPersonEmail && (
                                <IconButton
                                  size="small"
                                  onClick={() => handleCopyText(jobPostDetail.contactPersonEmail, "Email")}
                                  sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                                  aria-label="Copy email"
                                >
                                  <ContentCopyIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              )}
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={handleSendApplicationToEmail}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                              >
                                Email application
                              </Button>
                            </>
                          }
                        />

                        <ContactRow
                          icon={<PhoneIcon sx={{ color: linkBlue, fontSize: 22 }} />}
                          label="Phone Number"
                          value={
                            jobPostDetail?.contactPersonPhone ? (
                              <Box
                                component="a"
                                href={`tel:${String(jobPostDetail.contactPersonPhone).replace(/\s+/g, "")}`}
                                sx={{ color: linkBlue, fontWeight: 600, textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                              >
                                {jobPostDetail.contactPersonPhone}
                              </Box>
                            ) : (
                              "Not updated"
                            )
                          }
                          actions={
                            <>
                              {jobPostDetail?.contactPersonPhone && (
                                <IconButton
                                  size="small"
                                  onClick={() => handleCopyText(jobPostDetail.contactPersonPhone, "Phone number")}
                                  sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                                  aria-label="Copy phone number"
                                >
                                  <ContentCopyIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              )}
                              {jobPostDetail?.contactPersonPhone && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  component="a"
                                  href={`tel:${String(jobPostDetail.contactPersonPhone).replace(/\s+/g, "")}`}
                                  sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                                >
                                  Call
                                </Button>
                              )}
                            </>
                          }
                        />

                        <ContactRow
                          icon={<LocationOnIcon sx={{ color: linkBlue, fontSize: 22 }} />}
                          label="Address"
                          value={jobPostDetail?.location?.address || "Not updated"}
                          actions={
                            jobPostDetail?.location?.address && (
                              <IconButton
                                size="small"
                                onClick={() => handleCopyText(jobPostDetail.location.address, "Address")}
                                sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                                aria-label="Copy address"
                              >
                                <ContentCopyIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            )
                          }
                        />
                      </Stack>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 2.5, flexWrap: "wrap", rowGap: 1.25 }}>
                        {!isJobSeekerUser && (
                          <Button
                            variant="contained"
                            startIcon={<LoginIcon />}
                            onClick={handleSignIn}
                            sx={{
                              textTransform: "none",
                              borderRadius: 1.5,
                              fontWeight: 700,
                              backgroundColor: "#1a73e8",
                              backgroundImage: "none",
                              color: "#ffffff",
                              boxShadow: "none",
                              "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
                            }}
                          >
                            Sign in to apply
                          </Button>
                        )}
                        {(companyWebsiteUrl ||
                          toWwwUrl(jobPostDetail?.websiteUrl) ||
                          toWwwUrl(jobPostDetail?.companyDict?.websiteUrl)) && (
                          <Button
                            variant="outlined"
                            startIcon={<OpenInNewIcon />}
                            component="a"
                            href={
                              companyWebsiteUrl ||
                              toWwwUrl(jobPostDetail?.websiteUrl) ||
                              toWwwUrl(jobPostDetail?.companyDict?.websiteUrl)
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              textTransform: "none",
                              borderRadius: 1.5,
                              fontWeight: 700,
                              borderColor: linkBlue,
                              color: linkBlue,
                              "&:hover": { bgcolor: "action.hover", borderColor: linkBlue },
                            }}
                          >
                            Apply via official link
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          onClick={handleOpenHelpToApply}
                          sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            fontWeight: 600,
                            borderColor: "primary.main",
                            color: "primary.main",
                            bgcolor: "background.paper",
                            "&:hover": { bgcolor: "action.hover", borderColor: "primary.main" },
                          }}
                        >
                          Get help applying
                        </Button>
                      </Stack>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Box>
                      <SectionTitle sx={{ mb: 3 }}>Map</SectionTitle>
                      <Box sx={{
                        borderRadius: 2,
                        overflow: "hidden",
                        border: "1px solid",
                        borderColor: "divider",
                      }}>
                        <Map
                          title={jobPostDetail?.jobName}
                          subTitle={jobPostDetail?.location?.address}
                          latitude={jobPostDetail?.location?.lat}
                          longitude={jobPostDetail?.location?.lng}
                          addressForGeocode={jobPostDetail?.location?.address || ""}
                          fallbackQuery={[
                            jobPostDetail?.location?.address,
                            jobPostDetail?.location?.district,
                            allConfig?.cityDict?.[jobPostDetail?.location?.city],
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          zoom={jobPostDetail?.location?.precision === "capital" ? 11 : 15}
                          fallbackZoom={jobPostDetail?.location?.precision === "capital" ? 10 : 12}
                          height={420}
                        />
                      </Box>
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 2,
                          borderRadius: 2,
                          border: "1px solid",
                          borderColor: "divider",
                          bgcolor: "background.paper",
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                          justifyContent="space-between"
                          sx={{ flexWrap: "wrap", rowGap: 1 }}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, minWidth: 180 }}>
                            <LocationOnIcon sx={{ color: linkBlue, fontSize: 22 }} />
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  display: "block",
                                  fontWeight: 700,
                                  fontSize: 11,
                                  letterSpacing: 0.6,
                                  textTransform: "uppercase",
                                  color: "text.secondary",
                                }}
                              >
                                Work location
                              </Typography>
                              <Typography variant="body2" fontWeight={600} sx={{ color: "text.primary" }}>
                                {jobPostDetail?.location?.address || "Not updated"}
                                {allConfig?.cityDict?.[jobPostDetail?.location?.city]
                                  ? ` · ${allConfig.cityDict[jobPostDetail.location.city]}`
                                  : ""}
                              </Typography>
                            </Box>
                          </Stack>
                          <Stack direction="row" spacing={1}>
                            {jobPostDetail?.location?.address && (
                              <IconButton
                                size="small"
                                onClick={() => handleCopyText(jobPostDetail.location.address, "Address")}
                                sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                                aria-label="Copy address"
                              >
                                <ContentCopyIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            )}
                            {googleMapsDirectionsUrl && (
                              <Button
                                size="small"
                                variant="outlined"
                                component="a"
                                href={googleMapsDirectionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<MapIcon sx={{ fontSize: 16 }} />}
                                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 1.5 }}
                              >
                                Get directions
                              </Button>
                            )}
                          </Stack>
                        </Stack>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Card>
              {/* End: thong tin lien he */}

              {/* Start: Editorial Note */}
              {(() => {
                const careerName = allConfig?.careerDict?.[jobPostDetail?.career];
                const guide = careerName
                  ? rwandaCareerCategoryGuides.find((g) =>
                      g.title.toLowerCase().includes(careerName.toLowerCase()) ||
                      careerName.toLowerCase().includes(g.title.split(",")[0]?.toLowerCase())
                    )
                  : null;
                if (!guide && !careerName) return null;
                return (
                  <Card
                    sx={{
                      mt: 2,
                      p: { xs: 2, md: 3 },
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                      boxShadow: "none",
                      bgcolor: isDark ? "rgba(56, 189, 248, 0.08)" : "#f6fafe",
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Typography variant="h6" fontWeight={700}>
                        Editorial Note
                      </Typography>
                      {careerName && (
                        <Typography variant="body2" color="primary" fontWeight={600}>
                          Career field: {careerName}
                        </Typography>
                      )}
                      {guide ? (
                        <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                          {guide.body}
                        </Typography>
                      ) : (
                        <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                          This role is in the {careerName} field. Before
                          applying, review the job requirements carefully and
                          tailor your CV to highlight the specific skills and
                          experience mentioned in the description. Research the
                          employer and prepare questions that show your
                          understanding of the role and sector.
                        </Typography>
                      )}
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
                        This note is provided by our editorial team to help you
                        evaluate this opportunity.
                      </Typography>
                    </Stack>
                  </Card>
                );
              })()}
              {/* End: Editorial Note */}

              {/* Start: Application Tips */}
              <Card
                sx={{
                  p: { xs: 2, md: 3 },
                  mt: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <SectionTitle>Application Tips</SectionTitle>
                <Stack spacing={2}>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    Before applying, read the requirements carefully and tailor
                    your CV to highlight the skills and experience mentioned in
                    the job description. Use the same role title from the listing
                    in your application so the recruiter can match your profile
                    quickly.
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    If the listing includes a deadline, submit your application
                    before the closing date. Late applications are rarely
                    considered. Prepare your documents in advance so you are not
                    rushing at the last minute.
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    After submitting, consider following up with the employer
                    within a few business days if a contact is provided. A brief,
                    professional email confirming your application shows
                    initiative and attention to detail.
                  </Typography>
                </Stack>
              </Card>
              {/* End: Application Tips */}

              {/* Start: Career Context */}
              <Card
                sx={{
                  p: { xs: 2, md: 3 },
                  mt: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <SectionTitle>Salary and Career Context</SectionTitle>
                <Stack spacing={2}>
                  {jobPostDetail?.salaryMin || jobPostDetail?.salaryMax ? (
                    <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                      The salary range shown is based on information provided by
                      the employer. Compare it with similar roles in the same
                      sector and location to assess whether it aligns with your
                      expectations. Remember that total compensation may include
                      benefits such as health insurance, transport allowance, or
                      professional development support.
                    </Typography>
                  ) : (
                    <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                      This listing does not include a specific salary figure.
                      Consider researching typical pay ranges for similar roles
                      in Rwanda before your interview, so you can negotiate from
                      an informed position if you receive an offer.
                    </Typography>
                  )}
                  <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                    If you are early in your career, focus on roles that offer
                    growth opportunities, mentorship, and skill development
                    rather than salary alone. A role with strong learning
                    potential can lead to better opportunities in the long term.
                  </Typography>
                </Stack>
              </Card>
              {/* End: Career Context */}
              </>
              ) : (
              <>
              {/* Start: Logos tab - all logos from search engine */}
              <Card
                sx={{
                  mt: 2,
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={2}
                    sx={{ flexWrap: "wrap", rowGap: 1 }}
                  >
                    <Box>
                      <Typography variant="h5" sx={{ fontFamily: '"Bricolage Grotesque", sans-serif', fontSize: "1.3rem", fontWeight: 700 }}>
                        Logos related to {logoQuery ? `"${logoQuery}"` : "this job"}
                        {secondaryLogoQuery ? ` & "${secondaryLogoQuery}"` : ""}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Related to the job title
                        {secondaryLogoQuery ? " and the company / contact person" : ""} —
                        fetched from free image search engines for this job post.
                      </Typography>
                    </Box>
                    {googleImagesUrl && (
                      <Button
                        size="small"
                        variant="outlined"
                        component="a"
                        href={googleImagesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<OpenInNewIcon />}
                        sx={{ textTransform: "none", fontWeight: 600 }}
                      >
                        Open in Google Images
                      </Button>
                    )}
                  </Stack>

                  {isLoadingLogos ? (
                    <Grid container spacing={2}>
                      {Array.from({ length: 8 }).map((_, index) => (
                        <Grid item xs={6} sm={4} md={3} key={index}>
                          <Skeleton variant="rounded" height={120} />
                        </Grid>
                      ))}
                    </Grid>
                  ) : employerLogos.length + logoImages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      No logos found for this job yet.
                      {googleImagesUrl && " Try Google Images for the full result."}
                    </Typography>
                  ) : (
                    <>
                      <Grid container spacing={2}>
                        {employerLogos.map((logo) => (
                          <Grid item xs={6} sm={4} md={3} key={`employer-${logo.thumbUrl}`}>
                            <Box
                              component={logo.pageUrl ? "a" : "div"}
                              {...(logo.pageUrl
                                ? { href: logo.pageUrl, target: "_blank", rel: "noopener noreferrer" }
                                : {})}
                              sx={{
                                display: "block",
                                borderRadius: 2,
                                overflow: "hidden",
                                border: "1px solid",
                                borderColor: "divider",
                                bgcolor: isDark ? "#182235" : "#ffffff",
                                p: 1,
                                textAlign: "center",
                              }}
                            >
                              <Box
                                component="img"
                                src={logo.thumbUrl}
                                alt={logo.label || logoQuery}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                sx={{ width: "100%", height: 120, objectFit: "contain" }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {logo.label}
                              </Typography>
                            </Box>
                          </Grid>
                        ))}
                        {logoImages.map((image) => (
                          <Grid item xs={6} sm={4} md={3} key={image.thumbUrl}>
                            <Box
                              component="a"
                              href={image.pageUrl || googleImagesUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`${logoQuery} — preview image`}
                              sx={{
                                display: "block",
                                borderRadius: 2,
                                overflow: "hidden",
                                border: "1px solid",
                                borderColor: "divider",
                                bgcolor: isDark ? "#182235" : "#ffffff",
                                p: 1,
                                textAlign: "center",
                                "&:hover": { borderColor: linkBlue },
                              }}
                            >
                              <Box
                                component="img"
                                src={image.thumbUrl}
                                alt={logoQuery}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                onError={() =>
                                  setLogoImages((current) =>
                                    current.filter((item) => item.thumbUrl !== image.thumbUrl)
                                  )
                                }
                                sx={{ width: "100%", height: 120, objectFit: "contain" }}
                              />
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                      <Typography variant="caption" color="text.secondary">
                        Search previews from free image libraries (Wikimedia
                        Commons, Openverse). Click a logo to open its source page.
                      </Typography>
                    </>
                  )}
                </Stack>
              </Card>
              {/* End: Logos tab */}
              </>
              )}
            </Grid>

            <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
              <Box sx={{ mb: 2 }}>
                <HiringCTA variant="card" />
              </Box>
              <Card
                sx={{
                  p: { xs: 2, md: 3 },
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  boxShadow: "none",
                }}
              >
                <Stack spacing={2}>
                  <SectionTitle sx={{ mb: 0 }}>Similar Jobs in Rwanda</SectionTitle>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    Related roles from other employers hiring in similar fields.
                  </Typography>
                  <Box>
                    {/* Start: FilterJobPostCard */}
                    <FilterJobPostCard
                      params={{
                        excludeSlug: jobPostDetail?.slug,
                        careerId: jobPostDetail?.career,
                        cityId: jobPostDetail?.location?.city,
                      }}
                      fullWidth={true}
                    />
                    {/* End: FilterJobPostCard */}
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Typography
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                      sx={{ fontSize: 13, fontWeight: 600 }}
                    >
                      All jobs in Rwanda
                    </Typography>
                    <Typography
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`}
                      sx={{ fontSize: 13, fontWeight: 600 }}
                    >
                      Companies hiring
                    </Typography>
                    <Typography
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
                      sx={{ fontSize: 13, fontWeight: 600 }}
                    >
                      Jobs by career
                    </Typography>
                  </Stack>
                  <Box sx={{ mt: 3 }}>
                    <Button
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`}
                      variant="contained"
                      fullWidth
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        borderRadius: 1.5,
                        backgroundColor: "#1a73e8",
                        boxShadow: "none",
                        mb: 1.5,
                        "&:hover": { backgroundColor: "#1b66c9", boxShadow: "none" },
                      }}
                    >
                      CV yo mu Rwanda — Free Builders
                    </Button>
                    <Button
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
                      variant="outlined"
                      fullWidth
                      sx={{ textTransform: "none", borderRadius: 1.5 }}
                    >
                      Browse Career Advice Articles
                    </Button>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          </Grid>
          {!isAuthenticated && (
            <Box sx={{ mt: 3 }}>
              <SignupNudge variant="banner" />
            </Box>
          )}
        </Box>
      )}
      {/* Start: ApplyCard */}
      {!jobPostDetail?.isAggregated && (
        <ApplyCard
          title={jobPostDetail?.jobName}
          jobPostId={jobPostDetail?.id}
          openPopup={openPopup}
          setOpenPopup={setOpenPopup}
          setIsApplySuccess={setIsApplySuccess}
          contactPhone={jobPostDetail?.contactPersonPhone}
          contactEmail={jobPostDetail?.contactPersonEmail}
          jobUrl={shareUrl}
        />
      )}
      {/* End: ApplyCard */}

      {/* Start: SocialNetworkSharingPopup */}
      <SocialNetworkSharingPopup
        open={openSharePopup}
        onClose={() => setOpenSharePopup(false)}
        shareData={shareData}
      />
      {/* End: SocialNetworkSharingPopup */}

      {/* Sticky mobile apply bar */}
      {!isLoading && jobPostDetail && !isExpired && (
        <Box
          sx={{
            display: { xs: "flex", md: "none" },
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1100,
            gap: 1,
            alignItems: "center",
            px: 1.5,
            py: 1,
            pb: "calc(8px + env(safe-area-inset-bottom))",
            bgcolor: "background.paper",
            borderTop: "1px solid",
            borderColor: "divider",
            boxShadow: "0 -2px 12px rgba(0,0,0,0.16)",
          }}
        >
          {!isJobSeekerUser ? (
            <Button
              variant="contained"
              size="medium"
              onClick={handleSignIn}
              sx={{
                flex: 1,
                minWidth: 0,
                textTransform: "none",
                borderRadius: 1.5,
                fontWeight: 700,
                fontSize: 12.5,
                px: 1,
                backgroundColor: "#1a73e8",
                backgroundImage: "none",
                color: "#ffffff",
                boxShadow: "none",
                "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
              }}
            >
              Sign in
            </Button>
          ) : !jobPostDetail?.isAggregated ? (
            <Button
              variant="contained"
              size="medium"
              disabled={jobPostDetail?.isApplied}
              onClick={handleShowApplyForm}
              sx={{
                flex: 1,
                minWidth: 0,
                textTransform: "none",
                borderRadius: 1.5,
                fontWeight: 700,
                fontSize: 12.5,
                px: 1,
                backgroundColor: "#1a73e8",
                backgroundImage: "none",
                color: "#ffffff",
                boxShadow: "none",
                "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
              }}
            >
              {jobPostDetail?.isApplied ? "Applied" : "Apply"}
            </Button>
          ) : null}
          {(companyWebsiteUrl ||
            toWwwUrl(jobPostDetail?.websiteUrl) ||
            toWwwUrl(jobPostDetail?.companyDict?.websiteUrl)) && (
            <Button
              variant={isJobSeekerUser && jobPostDetail?.isAggregated ? "contained" : "outlined"}
              size="medium"
              component="a"
              href={
                companyWebsiteUrl ||
                toWwwUrl(jobPostDetail?.websiteUrl) ||
                toWwwUrl(jobPostDetail?.companyDict?.websiteUrl)
              }
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
              sx={{
                flex: 1.15,
                minWidth: 0,
                textTransform: "none",
                borderRadius: 1.5,
                fontWeight: 700,
                fontSize: 12.5,
                px: 1,
                whiteSpace: "nowrap",
                ...(isJobSeekerUser && jobPostDetail?.isAggregated
                  ? {
                      backgroundColor: "#1a73e8",
                      backgroundImage: "none",
                      color: "#ffffff",
                      boxShadow: "none",
                      "&:hover": { backgroundColor: "#1b66c9", backgroundImage: "none", boxShadow: "none" },
                    }
                  : {
                      borderColor: linkBlue,
                      color: linkBlue,
                    }),
              }}
            >
              Official link
            </Button>
          )}
          <Button
            variant="outlined"
            size="medium"
            onClick={handleOpenHelpToApply}
            sx={{
              flex: 1,
              minWidth: 0,
              textTransform: "none",
              borderRadius: 1.5,
              fontWeight: 700,
              fontSize: 12.5,
              px: 1,
              whiteSpace: "nowrap",
              borderColor: "divider",
              color: "text.primary",
              bgcolor: "background.paper",
            }}
          >
            Get help
          </Button>
        </Box>
      )}
    </>
  );
};

export default JobDetailPage;
