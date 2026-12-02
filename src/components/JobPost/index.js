import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Box, Card, Chip, Divider, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Moment from 'react-moment';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarDays,
  faCircleDollarToSlot,
  faLocationDot,
  faFire,
  faBolt,
  faClock,
  faEye,
} from '@fortawesome/free-solid-svg-icons';
import { salaryString } from '../../utils/customData';
import { formatRoute } from '../../utils/funcUtils';
import { ROUTES } from '../../configs/constants';

const getCompanyInitials = (value = '') => {
  const parts = String(value)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return 'JB';

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
};

const JobPost = ({
  slug,
  href,
  target = '_blank',
  rel = 'noopener noreferrer',
  companyImageUrl,
  fallbackLogoUrl,
  companySlug,
  companyName,
  jobName,
  categoryLabel,
  locationLabel,
  cityId,
  deadline,
  dateLabel,
  metaLabel,
  salaryLabel,
  viewsCount,
  isUrgent,
  isHot,
  salaryMin,
  salaryMax,
  imageUrl,
  onSelect,
}) => {
  const nav = useNavigate();
  const { allConfig } = useSelector((state) => state.config);
  const theme = useTheme();
  const jobDetailPath = slug ? `/${formatRoute(ROUTES.JOB_SEEKER.JOB_DETAIL, slug)}` : null;
  const companyProfilePath = companySlug ? `/companies/${companySlug}` : null;
  const hasCustomSelect = typeof onSelect === 'function';
  const hasExternalLink = Boolean(href) && !hasCustomSelect;
  const isInteractive = hasCustomSelect || hasExternalLink || Boolean(jobDetailPath);
  const deadlineText =
    dateLabel ||
    (deadline && dayjs(deadline).isValid()
      ? dayjs(deadline).format('DD/MM/YYYY')
      : 'Open now');

  const logoCandidates = React.useMemo(
    () =>
      [imageUrl, companyImageUrl, fallbackLogoUrl]
        .map((src) => String(src || '').trim())
        .filter((src, idx, arr) => src.length > 0 && arr.indexOf(src) === idx),
    [imageUrl, companyImageUrl, fallbackLogoUrl]
  );
  const [logoAttempt, setLogoAttempt] = React.useState(0);

  React.useEffect(() => {
    setLogoAttempt(0);
  }, [logoCandidates]);

  const activeLogoSrc = logoCandidates[logoAttempt] || null;

  const handleCardClick = (event) => {
    if (hasCustomSelect) {
      onSelect(event);
      return;
    }
    if (jobDetailPath) {
      nav(jobDetailPath);
    }
  };

  const handleCardKeyDown = (event) => {
    if (!hasCustomSelect && !jobDetailPath) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (hasCustomSelect) {
        onSelect(event);
      } else if (jobDetailPath) {
        nav(jobDetailPath);
      }
    }
  };

  const handleOpenCompany = (event) => {
    if (!companyProfilePath) return;
    event.preventDefault();
    event.stopPropagation();
    nav(companyProfilePath);
  };

  return (
    <Card
      variant="outlined"
      {...(hasExternalLink
        ? {
            component: 'a',
            href,
            target,
            rel,
          }
        : {
            role: isInteractive ? (hasCustomSelect ? 'button' : 'link') : undefined,
            tabIndex: isInteractive ? 0 : undefined,
            onClick: isInteractive ? handleCardClick : undefined,
            onKeyDown: isInteractive ? handleCardKeyDown : undefined,
          })}
      sx={{
        boxShadow: 0,
        cursor: isInteractive ? 'pointer' : 'default',
        px: 2,
        pt: 2,
        pb: 1,
        transition: 'all 0.3s ease',
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        position: 'relative',
        overflow: 'hidden',
        textDecoration: 'none',
        color: 'inherit',
        ...(isUrgent && {
          borderLeft: 'none',
          backgroundColor: theme.palette.secondary.background,
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '4px',
            background: theme.palette.secondary.main,
            borderRadius: '4px',
            boxShadow: `0 0 8px ${theme.palette.secondary.main}40`,
          },
        }),
        ...(!isUrgent && {
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '4px',
            background: 'linear-gradient(180deg, #441da0 0%, #8b5cf6 100%)',
            borderRadius: '4px',
            opacity: 0.3,
            transition: 'opacity 0.3s ease',
          },
        }),
        ...(isInteractive && {
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: theme.customShadows.glow,
            '&::before': {
              opacity: 1,
            },
            ...(isUrgent
              ? {
                  borderColor: theme.palette.secondary.main,
                  borderLeft: 'none',
                  backgroundColor: theme.palette.secondary.backgroundHover,
                }
              : {
                  borderColor: theme.palette.primary.main,
                }),
          },
        }),
      }}
    >
      {isHot && (
        <Tooltip title="Hot" placement="top">
          <Box
            sx={{
              position: 'absolute',
              top: 5,
              right: 6,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              backgroundImage:
                'linear-gradient(135deg, #ff3b3b 0%, #ff6b6b 60%, #ff9800 100%)',
              padding: '4px 8px',
              borderRadius: '999px',
              boxShadow: '0 4px 12px -4px rgba(255, 59, 59, 0.55)',
              zIndex: 1,
            }}
          >
            <FontAwesomeIcon
              icon={faFire}
              style={{
                fontSize: '14px',
                color: '#ffffff',
              }}
            />
            <Typography
              sx={{
                fontSize: '12px',
                color: '#ffffff',
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              HOT
            </Typography>
          </Box>
        </Tooltip>
      )}

      <Stack direction="row" spacing={2} alignItems="center">
        <Stack sx={{ flexShrink: 0 }}>
          <Box sx={{ position: 'relative' }}>
            {activeLogoSrc ? (
              <Box
                sx={{
                  width: 65,
                  height: 65,
                  border: 1,
                  borderRadius: 2,
                  borderColor: theme.palette.divider,
                  p: 0.75,
                  backgroundColor: theme.palette.common.white,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
              >
                <Box
                  component="img"
                  src={activeLogoSrc}
                  alt={companyName || jobName || 'Employer logo'}
                  loading="lazy"
                  onError={() => setLogoAttempt((prev) => prev + 1)}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  width: 65,
                  height: 65,
                  border: 1,
                  borderRadius: 2,
                  borderColor: theme.palette.divider,
                  p: 1,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: theme.palette.common.white,
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  transition: 'transform 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
              >
                {getCompanyInitials(companyName)}
              </Box>
            )}
            {isUrgent && (
              <Tooltip title="Urgent Hiring" placement="top">
                <Box
                  sx={{
                    position: 'absolute',
                    top: -6,
                    left: -6,
                    backgroundColor: theme.palette.background.paper,
                    borderRadius: '50%',
                    width: 20,
                    height: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: theme.customShadows.small,
                    zIndex: 1,
                  }}
                >
                  <FontAwesomeIcon
                    icon={faBolt}
                    style={{
                      fontSize: '12px',
                      color: theme.palette.warning.main,
                    }}
                  />
                </Box>
              </Tooltip>
            )}
          </Box>
        </Stack>
        <Stack
          spacing={0.5}
          sx={{ flex: 1, minWidth: 0 }}
        >
          <Stack
            direction="row"
            alignItems="center"
            style={{ overflow: 'hidden' }}
            spacing={1.25}
          >
            <Tooltip followCursor title={jobName}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: 'Open Sans',
                  color: theme.palette.text.primary,
                }}
                noWrap
                style={{
                  textOverflow: 'ellipsis',
                }}
                flex={1}
              >
                {jobName}
              </Typography>
            </Tooltip>
          </Stack>
          <Tooltip followCursor title={companyProfilePath ? `${companyName} — View organisation profile` : companyName}>
            <Typography
              variant="subtitle2"
              role={companyProfilePath ? 'button' : undefined}
              tabIndex={companyProfilePath ? 0 : undefined}
              onClick={companyProfilePath ? handleOpenCompany : undefined}
              onKeyDown={
                companyProfilePath
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleOpenCompany(e);
                      }
                    }
                  : undefined
              }
              sx={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                fontSize: 13,
                color: companyProfilePath ? theme.palette.primary.main : theme.palette.text.secondary,
                fontWeight: companyProfilePath ? 600 : 500,
                cursor: companyProfilePath ? 'pointer' : 'inherit',
                '&:hover': companyProfilePath ? { textDecoration: 'underline' } : undefined,
              }}
            >
              {companyName}
            </Typography>
          </Tooltip>
          {categoryLabel && (
            <Chip
              label={categoryLabel}
              size="small"
              variant="outlined"
              color="primary"
              sx={{
                alignSelf: 'flex-start',
                height: 22,
                mt: 0.25,
                '& .MuiChip-label': {
                  px: 1,
                  fontSize: 11,
                  fontWeight: 600,
                },
              }}
            />
          )}
        </Stack>
      </Stack>

      <Stack
        direction="row"
        spacing={1.5}
        useFlexGap
        flexWrap="wrap"
        sx={{ mt: 2, rowGap: 0.75 }}
        justifyContent="flex-start"
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            color: theme.palette.text.secondary,
          }}
        >
          <FontAwesomeIcon icon={faCircleDollarToSlot} color={theme.palette.primary.main} />
          <Typography sx={{ fontWeight: 500, fontSize: 13 }} variant="body2">
            {salaryLabel || salaryString(salaryMin, salaryMax)}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            color: theme.palette.text.secondary,
          }}
        >
          <FontAwesomeIcon icon={faLocationDot} color={theme.palette.primary.main} />
          <Typography sx={{ fontWeight: 500, fontSize: 13 }} variant="body2">
            {locationLabel || allConfig?.cityDict?.[cityId] || (
              <span style={{ fontStyle: 'italic', color: theme.palette.text.disabled }}>
                Not updated
              </span>
            )}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            color: theme.palette.text.secondary,
          }}
        >
          <FontAwesomeIcon icon={faCalendarDays} color={theme.palette.primary.main} />
          <Typography sx={{ fontWeight: 500, fontSize: 13 }} variant="body2">
            {deadlineText}
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ mt: 1, mb: 0.75, borderColor: theme.palette.divider }} />

      <Box sx={{ display: 'flex', justifyContent: typeof viewsCount === 'number' ? 'space-between' : 'flex-end', alignItems: 'center', gap: 1 }}>
        {typeof viewsCount === 'number' && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              color: theme.palette.text.secondary,
            }}
          >
            <FontAwesomeIcon
              icon={faEye}
              style={{ fontSize: '12px' }}
              color={theme.palette.text.disabled}
            />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: 12,
                color: theme.palette.text.secondary,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {viewsCount} {viewsCount === 1 ? 'view' : 'views'}
            </Typography>
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            color: theme.palette.text.secondary,
          }}
        >
          <FontAwesomeIcon
            icon={faClock}
            style={{ fontSize: '14px' }}
            color={theme.palette.text.disabled}
          />
          <Typography
            sx={{
              fontWeight: 500,
              fontSize: 13,
              color: theme.palette.text.secondary,
            }}
            variant="body2"
          >
            {metaLabel || (deadline ? (
              <>
                Expires in <Moment fromNow ago>{deadline}</Moment>
              </>
            ) : 'Open now')}
          </Typography>
        </Box>
      </Box>

    </Card>
  );
};

const Loading = () => (
  <>
    <Card sx={{ p: 1, boxShadow: 0 }}>
      <Stack direction="row" spacing={1}>
        <Box>
          <Skeleton variant="rounded" width={60} height={60} />
        </Box>
        <Box flex={1}>
          <Typography variant="subtitle2" sx={{ fontSize: 15 }} gutterBottom>
            <Skeleton height={30} />
          </Typography>
          <Typography variant="subtitle2" color="gray">
            <Skeleton />
          </Typography>
        </Box>
        <Box>
          <Skeleton height={30} width={60} />
        </Box>
      </Stack>
      <Stack
        direction="row"
        spacing={1}
        sx={{ mt: 0.75 }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1} justifyContent="space-between">
          <Skeleton width={80} />
          <Skeleton width={80} />
          <Skeleton width={80} />
        </Stack>
      </Stack>
    </Card>
  </>
);

JobPost.Loading = Loading;

export default JobPost;
