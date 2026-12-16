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
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BusinessCenterOutlinedIcon from '@mui/icons-material/BusinessCenterOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';

import { HELP_TO_APPLY_CONFIG, ROUTES } from '../../configs/constants';
import { useOptionalHelpToApply } from '../HelpToApply';

const UNIFIED_ACCESS_PILLARS = [
  {
    code: '01',
    name: "Imyanya y'akazi",
    detail: 'Apply to Rwanda jobs, scholarships & Give Directly',
    icon: WorkOutlineIcon,
    accent: '#93c5fd',
  },
  {
    code: '02',
    name: 'Free Career Tools & PAYE',
    detail: 'Save Word/PDF CVs, cover letters & RRA net-pay plans',
    icon: BuildOutlinedIcon,
    accent: '#6ee7b7',
  },
  {
    code: '03',
    name: 'Verified Employers & Talent',
    detail: 'Direct messaging, job alerts & RPPA business verification',
    icon: VerifiedUserOutlinedIcon,
    accent: '#fcd34d',
  },
];

const PORTAL_CONTENT = {
  jobSeeker: {
    eyebrow: 'SINGLE IMYANYA PASSPORT · RWANDA CAREERS',
    headline: 'One account unlocks jobs, CV tools & direct employer chat.',
    summary:
      'Sign up once with your Imyanya details to apply to Kigali & Rwanda vacancies, save CVs, publish your Give Directly talent card, and receive daily alerts.',
    quickLinkLabel: 'Explore Free Career Tools & CV Builder',
    quickLinkTo: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
  },
  employer: {
    eyebrow: 'EMPLOYER & PARTNER PORTAL · IMYANYA',
    headline: 'Recruit verified talent, publish roles & screen applicants.',
    summary:
      'One verified employer account manages job vacancies, candidate shortlists, direct applicant messaging, and optional MoMo-backed hiring assistance.',
    quickLinkLabel: 'View Employer & Recruitment Packages',
    quickLinkTo: `/${ROUTES.JOB_SEEKER.PAID_SERVICES}`,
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

  const activeSearch = querySuffix || location.search || '';
  const loginTo =
    role === 'employer'
      ? `/${ROUTES.AUTH.EMPLOYER_LOGIN}${activeSearch}`
      : `/${ROUTES.AUTH.LOGIN}${activeSearch}`;
  const registerTo =
    role === 'employer'
      ? `/${ROUTES.AUTH.EMPLOYER_REGISTER}${activeSearch}`
      : `/${ROUTES.AUTH.REGISTER}${activeSearch}`;

  return (
    <Box
      sx={{
        py: { xs: 2, sm: 2.5, md: 3 },
        px: { xs: 0, sm: 2 },
        minHeight: 'calc(100vh - 120px)',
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
            borderRadius: { xs: 2.5, md: 3 },
            overflow: 'hidden',
            bgcolor: 'background.paper',
            boxShadow: isDark
              ? '0 24px 60px -24px rgba(0,0,0,0.75)'
              : '0 24px 60px -28px rgba(15, 23, 42, 0.18)',
          }}
        >
          {/* Left Unified Visual Access Showcase */}
          <Box
            sx={{
              order: { xs: 2, md: 1 },
              p: { xs: 2.5, sm: 3.5, md: 3.75 },
              bgcolor: '#0b1120',
              backgroundImage:
                'linear-gradient(160deg, #0b1120 0%, #17113b 62%, #0f172a 100%)',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              borderRight: { md: '1px solid rgba(148, 163, 184, 0.22)' },
              borderTop: { xs: '1px solid rgba(148, 163, 184, 0.22)', md: 'none' },
            }}
          >
            <Stack spacing={2.1}>
              <Typography
                variant="caption"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  color: '#fbbf24',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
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
                    lineHeight: 1.14,
                    letterSpacing: '-0.025em',
                    color: '#ffffff',
                    mb: 1.25,
                    textWrap: 'balance',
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

              {/* Hairline 3-Service Unified Passport Matrix */}
              <Box
                sx={{
                  border: '1px solid rgba(148, 163, 184, 0.24)',
                  borderRadius: 2,
                  overflow: 'hidden',
                  bgcolor: 'rgba(15, 23, 42, 0.55)',
                }}
              >
                {UNIFIED_ACCESS_PILLARS.map((item, idx) => {
                  const IconComp = item.icon;
                  return (
                    <Stack
                      key={item.code}
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      sx={{
                        px: 1.75,
                        py: 1.35,
                        borderTop:
                          idx > 0 ? '1px solid rgba(148, 163, 184, 0.18)' : 'none',
                      }}
                    >
                      <Typography
                        sx={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: 12,
                          fontWeight: 700,
                          color: item.accent,
                          flexShrink: 0,
                        }}
                      >
                        {item.code}
                      </Typography>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={800}
                          sx={{ color: '#ffffff', lineHeight: 1.2 }}
                        >
                          {item.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: '#cbd5e1', display: 'block', lineHeight: 1.4 }}
                        >
                          {item.detail}
                        </Typography>
                      </Box>
                      <IconComp sx={{ fontSize: 19, color: item.accent, flexShrink: 0 }} />
                    </Stack>
                  );
                })}
              </Box>
            </Stack>

            <Stack spacing={1.5} sx={{ mt: { xs: 2.5, md: 3 } }}>
              {openHelp && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    border: '1px solid rgba(251, 191, 36, 0.4)',
                    bgcolor: 'rgba(245, 158, 11, 0.08)',
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <QrCode2Icon sx={{ fontSize: 17, color: '#fbbf24' }} />
                    <Typography
                      variant="caption"
                      fontWeight={800}
                      sx={{ color: '#fde68a', letterSpacing: '0.02em' }}
                    >
                      OPTIONAL CONCIERGE DESK · MOMO {HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{ color: '#cbd5e1', display: 'block', lineHeight: 1.5, mb: 1 }}
                  >
                    Accounts and direct job applications are always free. Need optional hands-on CV or shortlisting help? Confirm via MoMo Merchant ID{' '}
                    {HELP_TO_APPLY_CONFIG.MOMO_MERCHANT_ID} when booking.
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
                    Open MoMo 156833 Payment Desk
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

          {/* Right Form & Portal Controls */}
          <Box
            sx={{
              order: { xs: 1, md: 2 },
              p: { xs: 2.25, sm: 3.25, md: 3.75 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              minWidth: 0,
            }}
          >
            {/* Portal Role Switcher (Candidate vs Employer/Partner) */}
            <Stack
              direction="row"
              spacing={1}
              justifyContent="space-between"
              alignItems="center"
              sx={{
                mb: 2,
                pb: 1.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                flexWrap: 'wrap',
                rowGap: 1,
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                Account type
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 0.75,
                  width: { xs: '100%', sm: 'auto' },
                }}
              >
                <Button
                  component={RouterLink}
                  to={
                    mode === 'signup'
                      ? `/${ROUTES.AUTH.REGISTER}${activeSearch}`
                      : `/${ROUTES.AUTH.LOGIN}${activeSearch}`
                  }
                  size="small"
                  variant={role === 'jobSeeker' ? 'outlined' : 'text'}
                  color={role === 'jobSeeker' ? 'primary' : 'inherit'}
                  startIcon={<PersonOutlineIcon sx={{ fontSize: 15 }} />}
                  data-testid="portal-switch-personal"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: { xs: 11.75, sm: 12.5 },
                    borderRadius: 1.5,
                    whiteSpace: 'nowrap',
                    px: { xs: 1, sm: 1.25 },
                    flex: { xs: '1 1 auto', sm: '0 0 auto' },
                  }}
                >
                  Explorer &amp; Candidate
                </Button>
                <Button
                  component={RouterLink}
                  to={
                    mode === 'signup'
                      ? `/${ROUTES.AUTH.EMPLOYER_REGISTER}${activeSearch}`
                      : `/${ROUTES.AUTH.EMPLOYER_LOGIN}${activeSearch}`
                  }
                  size="small"
                  variant={role === 'employer' ? 'outlined' : 'text'}
                  color={role === 'employer' ? 'primary' : 'inherit'}
                  startIcon={<BusinessCenterOutlinedIcon sx={{ fontSize: 15 }} />}
                  data-testid="portal-switch-employer"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: { xs: 11.75, sm: 12.5 },
                    borderRadius: 1.5,
                    whiteSpace: 'nowrap',
                    px: { xs: 1, sm: 1.25 },
                    flex: { xs: '1 1 auto', sm: '0 0 auto' },
                  }}
                >
                  Employer &amp; Partner
                </Button>
              </Box>
            </Stack>

            {showModeTabs && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 0.75,
                  p: 0.5,
                  mb: 2,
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
                  data-testid="auth-mode-tab-login"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    borderRadius: 1.5,
                    py: 0.9,
                    px: { xs: 1, sm: 1.5 },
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
                  data-testid="auth-mode-tab-signup"
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                    borderRadius: 1.5,
                    py: 0.9,
                    px: { xs: 1, sm: 1.5 },
                    whiteSpace: 'nowrap',
                    ...(mode !== 'signup' && {
                      color: 'text.secondary',
                    }),
                  }}
                >
                  Create free account
                </Button>
              </Box>
            )}

            <Box sx={{ mb: 1.75 }}>
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontFamily: '"Bricolage Grotesque", sans-serif',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: 'text.primary',
                  mb: 0.65,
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
