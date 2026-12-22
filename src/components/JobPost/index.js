import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Box, Card, Divider, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Moment from 'react-moment';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalendarDays,
  faCircleDollarToSlot,
  faLocationDot,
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
  viewsTooltip,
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
  const isDark = theme.palette.mode === 'dark';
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
        boxShadow: 'none',
        cursor: isInteractive ? 'pointer' : 'default',
        px: 2,
        pt: 2,
        pb: 1.25,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        borderRadius: 2,
        border: '1px solid',
        borderColor: isUrgent ? 'warning.main' : 'divider',
        bgcolor: 'background.paper',
        position: 'relative',
        textDecoration: 'none',
        color: 'inherit',
        ...(isInteractive && {
          '&:hover': {
            borderColor: isUrgent ? 'warning.main' : 'primary.main',
            bgcolor: isDark ? 'rgba(148, 163, 184, 0.04)' : '#fafafe',
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      }}
    >
      <Box>
        {(isHot || isUrgent || categoryLabel) && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1 }}
          >
            <Typography
              variant="caption"
              noWrap
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                fontSize: 10.5,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: hasExternalLink
                  ? isDark
                    ? '#2dd4bf'
                    : '#0f766e'
                  : 'primary.main',
                minWidth: 0,
              }}
            >
              {categoryLabel || 'Open Vacancy'}
            </Typography>
            {(isUrgent || isHot) && (
              <Stack direction="row" spacing={1} alignItems="center" flexShrink={0}>
                {isUrgent && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.4,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontSize: 10.5,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      color: isDark ? '#fbbf24' : '#b45309',
                    }}
                  >
                    <FontAwesomeIcon icon={faBolt} />
                    Urgent
                  </Typography>
                )}
                {isHot && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontSize: 10.5,
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      color: isDark ? '#fca5a5' : '#b91c1c',
                    }}
                  >
                    Featured
                  </Typography>
                )}
              </Stack>
            )}
          </Stack>
        )}

        <Stack direction="row" spacing={1.75} alignItems="center">
          <Stack sx={{ flexShrink: 0 }}>
            {activeLogoSrc ? (
              <Box
                sx={{
                  width: 56,
                  height: 56,
                  border: '1px solid',
                  borderRadius: 1.5,
                  borderColor: 'divider',
                  p: 0.6,
                  backgroundColor: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src={activeLogoSrc}
                  alt={companyName || jobName || 'Employer logo'}
                  referrerPolicy="no-referrer"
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
                  width: 56,
                  height: 56,
                  border: '1px solid',
                  borderRadius: 1.5,
                  borderColor: 'divider',
                  bgcolor: isDark ? '#2e1065' : '#441da0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontWeight: 800,
                  fontSize: 17,
                  letterSpacing: 0.4,
                }}
              >
                {getCompanyInitials(companyName)}
              </Box>
            )}
          </Stack>
          <Stack spacing={0.35} sx={{ flex: 1, minWidth: 0 }}>
            <Tooltip followCursor title={jobName}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: 15.5,
                  fontWeight: 700,
                  lineHeight: 1.28,
                  color: 'text.primary',
                }}
                noWrap
              >
                {jobName}
              </Typography>
            </Tooltip>
            <Tooltip
              followCursor
              title={
                companyProfilePath
                  ? `${companyName} — View organisation profile`
                  : companyName
              }
            >
              <Typography
                variant="body2"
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
                  color: companyProfilePath ? 'primary.main' : 'text.secondary',
                  fontWeight: companyProfilePath ? 600 : 500,
                  cursor: companyProfilePath ? 'pointer' : 'inherit',
                  '&:hover': companyProfilePath
                    ? { textDecoration: 'underline' }
                    : undefined,
                }}
              >
                {companyName}
              </Typography>
            </Tooltip>
          </Stack>
        </Stack>

        <Stack
          direction="row"
          spacing={1.5}
          useFlexGap
          flexWrap="wrap"
          sx={{ mt: 1.75, rowGap: 0.75, fontVariantNumeric: 'tabular-nums' }}
          justifyContent="flex-start"
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.65,
              color: 'text.primary',
            }}
          >
            <FontAwesomeIcon
              icon={faCircleDollarToSlot}
              style={{ opacity: 0.75 }}
              color={theme.palette.primary.main}
            />
            <Typography sx={{ fontWeight: 600, fontSize: 12.5 }} variant="body2">
              {salaryLabel || salaryString(salaryMin, salaryMax)}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.65,
              color: 'text.secondary',
            }}
          >
            <FontAwesomeIcon
              icon={faLocationDot}
              style={{ opacity: 0.7 }}
              color={theme.palette.text.secondary}
            />
            <Typography sx={{ fontWeight: 500, fontSize: 12.5 }} variant="body2">
              {locationLabel || allConfig?.cityDict?.[cityId] || 'Rwanda'}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.65,
              color: 'text.secondary',
            }}
          >
            <FontAwesomeIcon
              icon={faCalendarDays}
              style={{ opacity: 0.7 }}
              color={theme.palette.text.secondary}
            />
            <Typography sx={{ fontWeight: 500, fontSize: 12.5 }} variant="body2">
              {deadlineText}
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Box>
        <Divider sx={{ mt: 1.5, mb: 0.9, borderColor: 'divider' }} />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {typeof viewsCount === 'number' && viewsCount > 0 ? (
            <Tooltip title={viewsTooltip || ''} disableHoverListener={!viewsTooltip} arrow>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6,
                  color: 'text.secondary',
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
                    color: 'text.secondary',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {viewsCount} {viewsCount === 1 ? 'view' : 'views'}
                </Typography>
              </Box>
            </Tooltip>
          ) : (
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: 11.5,
                color: 'text.secondary',
              }}
            >
              Active listing
            </Typography>
          )}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.65,
              color: 'text.secondary',
            }}
          >
            <FontAwesomeIcon
              icon={faClock}
              style={{ fontSize: '12px' }}
              color={theme.palette.text.disabled}
            />
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: 12,
                color: 'text.secondary',
              }}
              variant="body2"
            >
              {metaLabel ||
                (deadline ? (
                  <>
                    Expires in <Moment fromNow ago>{deadline}</Moment>
                  </>
                ) : (
                  'Open now'
                ))}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Card>
  );
};

const Loading = () => (
  <Card variant="outlined" sx={{ p: 2, boxShadow: 'none', borderRadius: 2 }}>
    <Stack direction="row" spacing={1.75} alignItems="center">
      <Skeleton variant="rounded" width={56} height={56} />
      <Box flex={1}>
        <Skeleton height={24} width="80%" />
        <Skeleton height={18} width="55%" />
      </Box>
    </Stack>
    <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
      <Skeleton width={90} height={18} />
      <Skeleton width={80} height={18} />
      <Skeleton width={80} height={18} />
    </Stack>
  </Card>
);

JobPost.Loading = Loading;

export default JobPost;
