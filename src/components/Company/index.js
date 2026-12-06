import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBriefcase,
  faFontAwesome,
  faMapLocation,
} from '@fortawesome/free-solid-svg-icons';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import VerifiedIcon from '@mui/icons-material/Verified';
import CloseIcon from '@mui/icons-material/Close';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';

import { IMAGES, ROLES_NAME } from '../../configs/constants';
import MuiImageCustom from '../MuiImageCustom';
import CompanyGoogleProfileCard from '../CompanyGoogleProfileCard';
import {
  normalizeCompanyForGoogleProfile,
  sanitizeCoverImageUrl,
} from '../CompanyGoogleProfileCard/googleProfileUtils';
import { sanitizeEmployerLogoUrl } from '../JobsInRwandaExplorer/jobsExplorerUtils';

import companyService from '../../services/companyService';
import toastMessages from '../../utils/toastMessages';
import errorHandling from '../../utils/errorHandling';

const FollowComponent = ({ slug, isFollowed }) => {
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const [isLoadingFollow, setIsLoadingFollow] = React.useState(false);
  const [followed, setFollowed] = React.useState(isFollowed);

  const handleFollow = (companySlug) => {
    const follow = async () => {
      setIsLoadingFollow(true);
      try {
        const resData = await companyService.followCompany(companySlug);
        const nextFollowed = resData.data.isFollowed;

        setFollowed(nextFollowed);
        toastMessages.success(
          nextFollowed ? 'Follow successfully.' : 'Cancel follow successfully.'
        );
      } catch (error) {
        errorHandling(error);
      } finally {
        setIsLoadingFollow(false);
      }
    };

    follow();
  };

  if (!isAuthenticated || currentUser?.roleName !== ROLES_NAME.JOB_SEEKER) {
    return null;
  }

  return (
    <LoadingButton
      fullWidth
      size="small"
      onClick={() => handleFollow(slug)}
      startIcon={
        followed ? (
          <BookmarkIcon sx={{ color: 'common.white' }} />
        ) : (
          <BookmarkBorderIcon />
        )
      }
      loading={isLoadingFollow}
      loadingPosition="start"
      variant={followed ? 'contained' : 'outlined'}
      color="primary"
      sx={{
        textTransform: 'none',
        fontWeight: 700,
        borderRadius: 1.5,
        boxShadow: 'none',
      }}
    >
      <span>{followed ? 'Following' : 'Follow'}</span>
    </LoadingButton>
  );
};

const Company = ({
  slug,
  companyImageUrl,
  fallbackLogoUrl,
  companyCoverImageUrl,
  companyName,
  employeeSize,
  fieldOperation,
  city,
  cityName,
  sizeName,
  claimAddress,
  claimLat,
  claimLng,
  followNumber,
  jobPostNumber,
  isFollowed,
  isSignedUp = true,
  isOpenSourceSynced = false,
  sourceName = '',
  isDirectory = false,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { allConfig } = useSelector((state) => state.config);
  const [openGoogleProfile, setOpenGoogleProfile] = React.useState(false);
  const resolvedCity = allConfig?.cityDict?.[city] || cityName || '';
  const resolvedSize =
    allConfig?.employeeSizeDict?.[employeeSize] || sizeName || '';

  const logoCandidates = React.useMemo(() => {
    const primary = sanitizeEmployerLogoUrl(companyImageUrl);
    const secondary = sanitizeEmployerLogoUrl(fallbackLogoUrl);
    return [primary, secondary].filter(
      (src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx
    );
  }, [companyImageUrl, fallbackLogoUrl]);

  const [logoAttempt, setLogoAttempt] = React.useState(0);
  React.useEffect(() => {
    setLogoAttempt(0);
  }, [logoCandidates]);
  const activeLogoSrc = logoCandidates[logoAttempt] || null;

  const effectiveSignedUp = Boolean(isSignedUp) && !isDirectory;

  const googleProfileData = React.useMemo(
    () =>
      normalizeCompanyForGoogleProfile({
        companyDetail: effectiveSignedUp
          ? {
              slug,
              companyName,
              fieldOperation,
              companyImageUrl: activeLogoSrc || companyImageUrl,
              companyCoverImageUrl,
              jobPostNumber,
              location: {
                address: claimAddress || '',
                lat: claimLat ?? null,
                lng: claimLng ?? null,
              },
            }
          : null,
        directoryCompany: !effectiveSignedUp
          ? {
              slug,
              companyName,
              industry: fieldOperation,
              companySize: resolvedSize,
              headquarters: {
                city: resolvedCity,
                address: claimAddress || '',
                latitude: claimLat ?? null,
                longitude: claimLng ?? null,
              },
            }
          : null,
        cityName: resolvedCity,
        employeeSizeLabel: resolvedSize,
      }),
    [
      effectiveSignedUp,
      slug,
      companyName,
      fieldOperation,
      activeLogoSrc,
      companyImageUrl,
      companyCoverImageUrl,
      jobPostNumber,
      claimAddress,
      claimLat,
      claimLng,
      resolvedCity,
      resolvedSize,
    ]
  );

  const initials = String(companyName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        height: '100%',
        borderRadius: 2,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: 'none',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        '&:hover': {
          borderColor: 'primary.main',
          bgcolor: isDark ? 'rgba(148, 163, 184, 0.04)' : '#fafafe',
        },
      }}
    >
      <Stack
        sx={{ height: '100%' }}
        direction="column"
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Box sx={{ position: 'relative' }}>
            <MuiImageCustom
              width="100%"
              height={148}
              fit="cover"
              src={
                sanitizeCoverImageUrl(companyCoverImageUrl) ||
                IMAGES.coverImageDefault
              }
              sx={{
                borderRadius: 1.5,
                filter: isDark ? 'brightness(0.85)' : 'brightness(0.95)',
              }}
              duration={1200}
            />
            <Box
              component={Link}
              to={`/companies/${slug}`}
              sx={{
                position: 'absolute',
                bottom: -32,
                left: 14,
                display: 'inline-flex',
              }}
            >
              {activeLogoSrc ? (
                <Box
                  component="img"
                  src={activeLogoSrc}
                  alt={companyName}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setLogoAttempt((prev) => prev + 1)}
                  sx={{
                    width: 68,
                    height: 68,
                    objectFit: 'contain',
                    bgcolor: '#ffffff',
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 0.75,
                    borderRadius: 1.5,
                  }}
                />
              ) : (
                <Avatar
                  sx={{
                    width: 68,
                    height: 68,
                    bgcolor: 'primary.main',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: 22,
                    border: '2px solid',
                    borderColor: 'background.paper',
                    borderRadius: 1.5,
                  }}
                  variant="rounded"
                >
                  {initials || '?'}
                </Avatar>
              )}
            </Box>
          </Box>

          <Box sx={{ pt: 5.25, px: 0.5 }}>
            <Typography
              variant="h6"
              component={Link}
              to={`/companies/${slug}`}
              sx={{
                display: 'block',
                textDecoration: 'none',
                color: 'text.primary',
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 700,
                fontSize: 17.5,
                lineHeight: 1.3,
                mb: 0.5,
                '&:hover': {
                  color: 'primary.main',
                },
              }}
            >
              {companyName?.slice(0, 58)}
              {companyName?.length > 58 ? '…' : ''}
              {(effectiveSignedUp || isOpenSourceSynced) && (
                <VerifiedIcon
                  sx={{
                    fontSize: 18,
                    color: 'success.main',
                    ml: 0.65,
                    verticalAlign: 'text-bottom',
                  }}
                  titleAccess={
                    effectiveSignedUp
                      ? 'Signed-up employer on Imyanya'
                      : 'Verified organisation posting open-source jobs'
                  }
                />
              )}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                letterSpacing: '0.02em',
                mb: 1.5,
              }}
            >
              {effectiveSignedUp
                ? `${followNumber || 0} followers`
                : isOpenSourceSynced
                  ? sourceName || 'Open-Source Feed'
                  : 'Rwanda Employer'}
              {resolvedSize ? ` · ${resolvedSize}` : ''}
            </Typography>

            <Stack spacing={0.9}>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <FontAwesomeIcon
                  icon={faFontAwesome}
                  style={{ width: 14, opacity: 0.7 }}
                />
                <span>{fieldOperation || 'Operating Business in Rwanda'}</span>
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <FontAwesomeIcon
                  icon={faMapLocation}
                  style={{ width: 14, opacity: 0.7 }}
                />
                <span>{resolvedCity || 'Rwanda / Remote'}</span>
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  color: 'primary.main',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <FontAwesomeIcon icon={faBriefcase} style={{ width: 14 }} />
                <span>
                  {Number(jobPostNumber || 0) > 0
                    ? `${jobPostNumber} open role${Number(jobPostNumber) === 1 ? '' : 's'}`
                    : 'Registered & operating in Rwanda'}
                </span>
              </Typography>
            </Stack>
          </Box>
        </Box>

        <Stack spacing={1} sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            type="button"
            fullWidth
            variant="outlined"
            size="small"
            startIcon={<TravelExploreIcon sx={{ fontSize: 16 }} />}
            onClick={() => setOpenGoogleProfile(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 1.5,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: isDark
                  ? 'rgba(96, 165, 250, 0.08)'
                  : 'rgba(68, 29, 160, 0.04)',
              },
            }}
          >
            View Google profile
          </Button>
          {effectiveSignedUp ? (
            <FollowComponent slug={slug} isFollowed={isFollowed} />
          ) : (
            <Button
              component={Link}
              to={`/companies/${slug}`}
              variant="contained"
              size="small"
              fullWidth
              sx={{
                textTransform: 'none',
                fontWeight: 700,
                borderRadius: 1.5,
                boxShadow: 'none',
              }}
            >
              View Profile &amp; Open Jobs
            </Button>
          )}
        </Stack>
      </Stack>

      <Dialog
        open={openGoogleProfile}
        onClose={() => setOpenGoogleProfile(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby={`google-profile-dialog-${slug}`}
      >
        <DialogTitle
          id={`google-profile-dialog-${slug}`}
          component="div"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
          }}
        >
          <Typography component="h3" variant="subtitle1" fontWeight={700}>
            {companyName} — Google Profile
          </Typography>
          <IconButton
            aria-label="Close Google profile"
            onClick={() => setOpenGoogleProfile(false)}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <CompanyGoogleProfileCard
            profile={googleProfileData}
            compact
            showImyanyaLink
          />
        </DialogContent>
      </Dialog>
    </Card>
  );
};

const Loading = () => (
  <Card variant="outlined" sx={{ p: 2, boxShadow: 0, borderRadius: 2 }}>
    <Stack>
      <Skeleton variant="rounded" height={148} />
      <Box sx={{ px: 1, mt: -4, mb: 1.5 }}>
        <Skeleton
          variant="rounded"
          sx={{ width: 68, height: 68, border: '2px solid', borderColor: 'background.paper' }}
        />
      </Box>
      <Stack spacing={1} sx={{ px: 0.5 }}>
        <Skeleton height={24} width="75%" />
        <Skeleton height={16} width="50%" />
        <Skeleton height={18} width="65%" />
        <Skeleton height={18} width="45%" />
      </Stack>
      <Box sx={{ mt: 2 }}>
        <Skeleton variant="rounded" height={34} />
      </Box>
    </Stack>
  </Card>
);

Company.Loading = Loading;

export default Company;
