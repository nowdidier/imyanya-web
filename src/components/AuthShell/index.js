import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Divider,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import QrCode2Icon from '@mui/icons-material/QrCode2';

import { HELP_TO_APPLY_CONFIG, ROUTES } from '../../configs/constants';
import { useOptionalHelpToApply } from '../HelpToApply';

const PORTAL_CONTENT = {
  jobSeeker: {
    eyebrow: 'CANDIDATE PORTAL · IMYANYA.RW',
    headline: 'Your next career step in Rwanda starts here.',
    summary:
      'Sign in or create a free account to track vacancies, auto-fill our CV yo mu Rwanda builder, and apply directly to verified employers.',
    highlights: [
      'One-click profile sync into free Word (.docx) & PDF CV builders',
      'Track applications, saved jobs, and verified RPPA company listings',
      'Fast sign-in with email, Google, or Facebook',
    ],
    quickLinkLabel: 'Explore Free Career Tools & CV Builder',
    quickLinkTo: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
  },
  employer: {
    eyebrow: 'EMPLOYER PORTAL · EMPLOYERS.IMYANYA.RW',
    headline: 'Hire skilled talent across Kigali and all 30 districts.',
    summary:
      'Manage job postings, review candidate CVs, and build a verified company presence on Imyanya.',
    highlights: [
      'Publish vacancies to active candidates across Rwanda',
      'Pin your office on the map for local applicants',
      'Dedicated candidate pipeline & shortlist tools',
    ],
    quickLinkLabel: 'See Hiring & Shortlist Services',
    quickLinkTo: `/${ROUTES.EMPLOYER.SERVICE}`,
  },
};

const AuthShell = ({
  role = 'jobSeeker',
  mode = 'login',
  title,
  subtitle,
  maxWidth = 'lg',
  showModeTabs = true,
  querySuffix = '',
  children,
  footer,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const location = useLocation();
  const helpContext = useOptionalHelpToApply();
  const openHelp = helpContext?.openHelp;
  const portal = PORTAL_CONTENT[role] || PORTAL_CONTENT.jobSeeker;

  const loginTo = `/${ROUTES.AUTH.LOGIN}${querySuffix || location.search || ''}`;
  const registerTo = `/${ROUTES.AUTH.REGISTER}${querySuffix || location.search || ''}`;

  return (
    <Box
      sx={{
        py: { xs: 2.5, sm: 4, md: 6 },
        px: { xs: 0, sm: 2 },
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth={maxWidth}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: role === 'employer' && mode === 'signup' ? '5fr 7fr' : '5fr 6fr',
            },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: { xs: 2, md: 3 },
            overflow: 'hidden',
            bgcolor: 'background.paper',
          }}
        >
          {/* Left editorial column */}
          <Box
            sx={{
              order: { xs: 2, md: 1 },
              p: { xs: 3, sm: 4, md: 4.5 },
              bgcolor: isDark ? '#090d16' : '#0f172a',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRight: { md: '1px solid rgba(148, 163, 184, 0.2)' },
              borderTop: { xs: '1px solid rgba(148, 163, 184, 0.2)', md: 'none' },
            }}
          >
            <Stack spacing={3}>
              <Typography
                variant="caption"
                className="font-mono-label"
                sx={{
                  color: '#93c5fd',
                  fontWeight: 700,
                  letterSpacing: '0.09em',
                  display: 'block',
                }}
              >
                {portal.eyebrow}
              </Typography>

              <Box>
                <Typography
                  variant="h4"
                  component="p"
                  sx={{
                    fontFamily: '"Bricolage Grotesque", sans-serif',
                    fontWeight: 800,
                    lineHeight: 1.18,
                    letterSpacing: '-0.02em',
                    color: '#ffffff',
                    mb: 1.5,
                  }}
                >
                  {portal.headline}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: '#cbd5e1', lineHeight: 1.65 }}
                >
                  {portal.summary}
                </Typography>
              </Box>

              <Stack spacing={1.5} sx={{ pt: 1 }}>
                {portal.highlights.map((item) => (
                  <Stack
                    key={item}
                    direction="row"
                    spacing={1.25}
                    alignItems="flex-start"
                  >
                    <CheckCircleOutlineIcon
                      sx={{ fontSize: 18, color: '#34d399', mt: 0.2, flexShrink: 0 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: '#e2e8f0', lineHeight: 1.55 }}
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>

            <Stack spacing={2} sx={{ mt: { xs: 3.5, md: 5 } }}>
              {openHelp && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    border: '1px solid rgba(251, 191, 36, 0.45)',
                    bgcolor: 'rgba(245, 158, 11, 0.1)',
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <QrCode2Icon sx={{ fontSize: 17, color: '#fbbf24' }} />
                    <Typography
                      variant="caption"
                      fontWeight={800}
                      sx={{ color: '#fde68a', letterSpacing: '0.02em' }}
                    >
                      NEED HANDS-ON APPLICATION OR CV HELP?
                    </Typography>
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{ color: '#cbd5e1', display: 'block', lineHeight: 1.5, mb: 1 }}
                  >
                    Paid service starting at 1,000 RWF via MTN MoMo Pay{' '}
                    {HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID}. Pay first to unlock
                    same-day handling.
                  </Typography>
                  <Button
                    type="button"
                    size="small"
                    variant="contained"
                    color="warning"
                    onClick={() =>
                      openHelp({
                        mode: role === 'employer' ? 'employer' : 'applicant',
                        source: 'auth-portal',
                      })
                    }
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      fontSize: 12,
                      color: '#111827',
                      boxShadow: 'none',
                      borderRadius: 1.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Pay via MoMo 156833 &amp; Request Help
                  </Button>
                </Box>
              )}

              <Divider sx={{ borderColor: 'rgba(148, 163, 184, 0.2)' }} />

              <Button
                component={RouterLink}
                to={portal.quickLinkTo}
                variant="text"
                endIcon={<ArrowForwardIcon sx={{ fontSize: 16, flexShrink: 0 }} />}
                sx={{
                  alignSelf: 'flex-start',
                  px: 0,
                  textTransform: 'none',
                  textAlign: 'left',
                  fontWeight: 700,
                  whiteSpace: 'normal',
                  color: '#93c5fd',
                  '&:hover': { color: '#ffffff', bgcolor: 'transparent' },
                }}
              >
                {portal.quickLinkLabel}
              </Button>
            </Stack>
          </Box>

          {/* Right auth form workspace */}
          <Box
            sx={{
              order: { xs: 1, md: 2 },
              p: { xs: 2.5, sm: 4, md: 5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              minWidth: 0,
            }}
          >
            {showModeTabs && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 0.75,
                  p: 0.5,
                  mb: 3,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'action.hover',
                }}
              >
                <Button
                  component={RouterLink}
                  to={loginTo}
                  fullWidth
                  disableElevation
                  variant={mode === 'login' ? 'contained' : 'text'}
                  color={mode === 'login' ? 'primary' : 'inherit'}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                    py: 0.9,
                    whiteSpace: 'nowrap',
                    ...(mode !== 'login' && {
                      color: 'text.secondary',
                    }),
                  }}
                >
                  Sign in
                </Button>
                <Button
                  component={RouterLink}
                  to={registerTo}
                  fullWidth
                  disableElevation
                  variant={mode === 'signup' ? 'contained' : 'text'}
                  color={mode === 'signup' ? 'primary' : 'inherit'}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                    py: 0.9,
                    whiteSpace: 'nowrap',
                    ...(mode !== 'signup' && {
                      color: 'text.secondary',
                    }),
                  }}
                >
                  Create account
                </Button>
              </Box>
            )}

            <Box sx={{ mb: 3 }}>
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'text.primary',
                  mb: 0.75,
                }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>

            <Box sx={{ width: '100%' }}>{children}</Box>

            {footer && <Box sx={{ mt: 3 }}>{footer}</Box>}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default AuthShell;
