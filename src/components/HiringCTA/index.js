import * as React from 'react';
import { Box, Button, Card, Grid, Stack, Typography } from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HowToRegIcon from '@mui/icons-material/HowToReg';

import { HOST_NAME, ROUTES, isEmployerHost } from '../../configs/constants';
import homeEmployerHiringImg from '../../assets/images/home_employer_hiring_1796380083536.jpg';

const EMPLOYER_ORIGIN = `https://${HOST_NAME.EMPLOYER_MYJOB}`;

const POST_JOB_URL = `${EMPLOYER_ORIGIN}/${ROUTES.EMPLOYER.JOB_POST}`;
const REGISTER_URL = `${EMPLOYER_ORIGIN}/${ROUTES.AUTH.REGISTER}`;

const BannerCTA = () => (
  <Box
    sx={{
      borderRadius: 3,
      overflow: 'hidden',
      bgcolor: (theme) =>
        theme.palette.mode === 'dark' ? '#0f172a' : '#17113b',
      color: 'white',
      border: '1px solid',
      borderColor: (theme) =>
        theme.palette.mode === 'dark'
          ? 'rgba(148,163,184,0.22)'
          : 'rgba(255,255,255,0.1)',
    }}
  >
    <Grid container alignItems="stretch">
      <Grid item xs={12} md={7} sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Box sx={{ px: { xs: 3, sm: 5 }, py: { xs: 4, md: 5 } }}>
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: '#fbbf24',
              mb: 1,
            }}
          >
            FOR EMPLOYERS IN RWANDA
          </Typography>
          <Typography variant="h4" component="h2" fontWeight={800} color="#ffffff" gutterBottom>
            Hiring in Rwanda? Post your job on Imyanya.
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 600, lineHeight: 1.65 }}>
            Reach thousands of active candidates in Kigali and across Rwanda. Create your
            employer profile and publish your vacancy in minutes.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }}>
            <Button
              variant="contained"
              size="large"
              href={POST_JOB_URL}
              endIcon={<ArrowForwardIcon />}
              sx={{
                fontWeight: 700,
                '&&': {
                  color: '#17113b',
                  backgroundColor: '#ffffff',
                  backgroundImage: 'none',
                  boxShadow: 'none',
                },
                '&&:hover': {
                  backgroundColor: '#f1f5f9',
                },
              }}
            >
              Post a Job
            </Button>
            <Button
              variant="outlined"
              size="large"
              href={REGISTER_URL}
              startIcon={<HowToRegIcon />}
              sx={{
                fontWeight: 700,
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.55)',
                '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255,255,255,0.08)' },
              }}
            >
              Create Employer Account
            </Button>
          </Stack>
        </Box>
      </Grid>
      <Grid item xs={12} md={5}>
        <Box
          sx={{
            position: 'relative',
            height: '100%',
            minHeight: { xs: 220, md: 280 },
            bgcolor: '#1e1b4b',
          }}
        >
          <Box
            component="img"
            src={homeEmployerHiringImg}
            alt="Rwandan hiring manager welcoming candidate in Kigali office"
            loading="lazy"
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: {
                xs: 'linear-gradient(180deg, rgba(23,17,59,0.2) 0%, rgba(23,17,59,0.72) 100%)',
                md: 'linear-gradient(90deg, rgba(23,17,59,0.82) 0%, rgba(23,17,59,0.12) 45%, transparent 100%)',
              },
              pointerEvents: 'none',
            }}
          />
        </Box>
      </Grid>
    </Grid>
  </Box>
);

const CardCTA = () => (
  <Card
    sx={{
      p: { xs: 2, md: 2.5 },
      bgcolor: '#17113b',
      color: 'white',
      borderRadius: 2.5,
      border: '1px solid rgba(255,255,255,0.12)',
    }}
  >
    <Stack spacing={2}>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(255,255,255,0.12)',
        }}
      >
        <WorkOutlineIcon />
      </Box>
      <Typography variant="h5" color="#ffffff">Are you hiring?</Typography>
      <Typography variant="body2" sx={{ lineHeight: 1.6, color: 'rgba(255,255,255,0.86)' }}>
        Post your job on Imyanya and reach thousands of job seekers across Kigali and
        the rest of Rwanda.
      </Typography>
      <Button
        variant="contained"
        fullWidth
        href={POST_JOB_URL}
        endIcon={<ArrowForwardIcon />}
        sx={{
          fontWeight: 700,
          '&&': {
            color: '#17113b',
            backgroundColor: '#ffffff',
            backgroundImage: 'none',
            boxShadow: 'none',
          },
          '&&:hover': {
            backgroundColor: '#f1f5f9',
          },
        }}
      >
        Post a Job
      </Button>
      <Button
        variant="outlined"
        fullWidth
        href={REGISTER_URL}
        sx={{
          color: '#ffffff',
          borderColor: 'rgba(255,255,255,0.55)',
          '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255,255,255,0.08)' },
        }}
      >
        Create Employer Account
      </Button>
    </Stack>
  </Card>
);

const InlineCTA = () => (
  <Box
    role="note"
    aria-label="Employers can post jobs on Imyanya"
    sx={{
      my: 2,
      p: 2,
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      flexWrap: { xs: 'wrap', sm: 'nowrap' },
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        flexShrink: 0,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'primary.main',
        color: 'white',
      }}
    >
      <WorkOutlineIcon fontSize="small" />
    </Box>
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <Typography variant="subtitle2" fontWeight={700}>
        Hiring? Post your vacancy on Imyanya.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Reach thousands of job seekers across Rwanda — start receiving applications today.
      </Typography>
    </Box>
    <Button
      variant="contained"
      size="small"
      href={POST_JOB_URL}
      endIcon={<ArrowForwardIcon />}
      sx={{ fontWeight: 700, flexShrink: 0 }}
    >
      Post a Job
    </Button>
  </Box>
);

const VARIANTS = {
  banner: BannerCTA,
  card: CardCTA,
  inline: InlineCTA,
};

const HiringCTA = ({ variant = 'banner' }) => {
  if (isEmployerHost()) return null;

  const VariantComponent = VARIANTS[variant] || BannerCTA;

  return <VariantComponent />;
};

export default HiringCTA;
