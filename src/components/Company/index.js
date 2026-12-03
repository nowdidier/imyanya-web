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
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBriefcase,
  faFontAwesome,
  faMapLocation,
  faUser,
  faUsers,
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

  const handleFollow = (slug) => {
    const follow = async (slugCompany) => {
      setIsLoadingFollow(true);
     try {
        const resData = await companyService.followCompany(slugCompany);
        const isFollowed = resData.data.isFollowed;

        setFollowed(isFollowed);
        toastMessages.success(
          isFollowed ? 'Follow successfully.' : 'Cancel follow successfully.'
        );
      } catch (error) {
        errorHandling(error);
      } finally {
        setIsLoadingFollow(false);
      }
    };

    follow(slug);
  };

  return (
    <>
      {isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER && (
        <Stack justifyContent="flex-end" sx={{ py: 1, px: 2, height: '100%' }}>
          <LoadingButton
            fullWidth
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
            color="warning"
            sx={{ textTransform: 'inherit' }}
          >
            <span>
              {followed ? (
                <span style={{ color: 'white' }}>Following</span>
              ) : (
                'Follow'
              )}
            </span>
          </LoadingButton>
        </Stack>
      )}
    </>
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
  const { allConfig } = useSelector((state) => state.config);
  const { isAuthenticated, currentUser } = useSelector((state) => state.user);
  const [openGoogleProfile, setOpenGoogleProfile] = React.useState(false);
  const resolvedCity = allConfig?.cityDict?.[city] || cityName || '';
  const resolvedSize = allConfig?.employeeSizeDict?.[employeeSize] || sizeName || '';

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
      sx={{
        p: 2,
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease-in-out',
        '&:before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: 'linear-gradient(90deg, #441da0 0%, #6d28d9 50%, #ff9800 100%)',
          opacity: 0,
          transition: 'opacity 0.3s ease',
        },
        '&:hover': {
          borderColor: (theme) => theme.palette.primary.main,
          transform: 'translateY(-4px)',
          boxShadow: (theme) => theme.customShadows.glow,
          '&:before': {
            opacity: 1,
          },
        },
      }}
      variant="outlined"
    >
      <Stack
        sx={{
          minHeight:
            isAuthenticated && currentUser?.roleName === ROLES_NAME.JOB_SEEKER
              ? 480
              : 420,
          height: '100%',
        }}
        direction="column"
        justifyContent={'space-between'}
      >
        <Box>
          <Box sx={{ position: 'relative' }}>
            <MuiImageCustom
              width="100%"
              height={180}
              fit="cover"
              src={sanitizeCoverImageUrl(companyCoverImageUrl) || IMAGES.coverImageDefault}
              sx={{
                borderRadius: 2,
                filter: 'brightness(0.9)',
              }}
              duration={1500}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: -40,
                left: 16,
                width: 85,
                height: 85,
                transition: 'transform 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
              }}
              component={Link}
              to={`/companies/${slug}`}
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
                    width: 80,
                    height: 80,
                    objectFit: 'contain',
                    bgcolor: 'white',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    p: 0.75,
                    borderRadius: 3,
                  }}
                />
              ) : (
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    bgcolor: 'primary.main',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: 28,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    borderRadius: 3,
                  }}
                  variant="rounded"
                >
                  {initials || '?'}
                </Avatar>
              )}
            </Box>
            {effectiveSignedUp ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  bgcolor: 'rgba(255,255,255,0.92)',
                  borderRadius: 2,
                  px: 1.5,
                  py: 0.5,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  <FontAwesomeIcon
                    icon={faUsers}
                    style={{ marginRight: 4 }}
                  />
                  {followNumber || 0} followers
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  bgcolor: 'rgba(19,115,51,0.92)',
                  color: 'white',
                  borderRadius: 2,
                  px: 1.5,
                  py: 0.5,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  {isOpenSourceSynced ? sourceName || 'Verified Open Source' : 'Hiring Employer'}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ p: 2, pt: 5, width: '100%' }}>
            <Box mb={2}>
              <Typography
                variant="h6"
                component={Link}
                to={`/companies/${slug}`}
                sx={{
                  textDecoration: 'none',
                  color: 'inherit',
                  fontWeight: 600,
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: (theme) => theme.palette.primary.main,
                  },
                }}
              >
                {companyName.substr(0, 55)}
                {companyName.length > 55 && '...'}
                {(effectiveSignedUp || isOpenSourceSynced) && (
                  <VerifiedIcon
                    sx={{
                      fontSize: 20,
                      color: 'success.main',
                      ml: 0.75,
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
            </Box>

            <Stack spacing={1.5}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FontAwesomeIcon
                  icon={faFontAwesome}
                  style={{ width: 16 }}
                  sx={{ color: 'grey.600' }}
                />
                {fieldOperation || (
                  <span style={{ color: '#9e9e9e', fontStyle: 'italic', fontSize: 13 }}>
                    Verified employer
                  </span>
                )}
              </Typography>

              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FontAwesomeIcon
                  icon={faMapLocation}
                  style={{ width: 16 }}
                  sx={{ color: 'grey.600' }}
                />
                {resolvedCity || (
                  <span style={{ color: '#9e9e9e', fontStyle: 'italic', fontSize: 13 }}>
                    Rwanda / Remote
                  </span>
                )}
              </Typography>

              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FontAwesomeIcon
                  icon={faUser}
                  style={{ width: 16 }}
                  sx={{ color: 'grey.600' }}
                />
                {resolvedSize || (
                  <span style={{ color: '#9e9e9e', fontStyle: 'italic', fontSize: 13 }}>
                    Hiring team
                  </span>
                )}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  color: 'primary.main',
                  fontWeight: 600,
                }}
              >
                <FontAwesomeIcon
                  icon={faBriefcase}
                  style={{ width: 16 }}
                  sx={{ color: 'primary.main' }}
                />
                {Number(jobPostNumber || 0) > 0
                  ? `${jobPostNumber} open role${Number(jobPostNumber) === 1 ? '' : 's'}`
                  : 'Signed up on Imyanya'}
              </Typography>
            </Stack>
          </Box>
        </Box>

        <Stack justifyContent="flex-end" spacing={1} sx={{ py: 1, px: 2 }}>
          <Button
            type="button"
            fullWidth
            variant="outlined"
            size="small"
            startIcon={<TravelExploreIcon sx={{ fontSize: 17 }} />}
            onClick={() => setOpenGoogleProfile(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 2,
              borderColor: '#dadce0',
              color: '#1a73e8',
              background: '#ffffff',
              backgroundImage: 'none',
              '&:hover': {
                borderColor: '#1a73e8',
                background: '#f4f8fe',
                backgroundImage: 'none',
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
                borderRadius: 2,
                boxShadow: 'none',
              }}
            >
              View Profile & Open Jobs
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
  <>
    <Card
      sx={{
        p: 2,
        boxShadow: 0,
      }}
    >
      <Stack>
        <Box>
          <Skeleton variant="rounded" height={150} />
        </Box>
        <Box sx={{ px: 2 }}>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Avatar
              sx={{
                width: 85,
                height: 85,
                marginTop: -5,
                backgroundColor: 'white',
              }}
              variant="rounded"
            >
              <Skeleton variant="rounded" sx={{ width: 85, height: 85 }} />
            </Avatar>
            <Box flex={1} sx={{ py: 1 }}>
              <Typography variant="caption" display="block">
                <Skeleton />
              </Typography>
            </Box>
          </Stack>
        </Box>
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            <Skeleton />
          </Typography>
          <Typography variant="body2" gutterBottom>
            <Skeleton />
          </Typography>
          <Typography variant="body2" gutterBottom>
            <Skeleton />
          </Typography>
          <Typography variant="body2" gutterBottom>
            <Skeleton />
          </Typography>
          <Typography variant="body2" gutterBottom>
            <Skeleton />
          </Typography>
        </Box>
        <Box sx={{ px: 2 }}>
          <Skeleton variant="rounded" height={30} />
        </Box>
      </Stack>
    </Card>
  </>
);

Company.Loading = Loading;

export default Company;
