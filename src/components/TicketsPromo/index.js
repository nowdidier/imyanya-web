import * as React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import EventIcon from '@mui/icons-material/Event';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { ROUTES, isEmployerHost } from '../../configs/constants';

const Banner = () => (
  <Card
    variant="outlined"
    sx={{
      borderRadius: 3,
      bgcolor: 'background.paper',
      borderColor: 'divider',
    }}
  >
    <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={3}
        alignItems={{ md: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Box
            sx={{
              width: 48,
              height: 48,
              flexShrink: 0,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => theme.palette.primary.background,
              color: 'primary.main',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <ConfirmationNumberOutlinedIcon />
          </Box>
          <Box>
            <Typography
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'primary.main',
              }}
            >
              IMYANYA TICKETS · TICKETS.IMYANYA.RW
            </Typography>
            <Typography variant="h5" component="h2" fontWeight={700} color="text.primary" sx={{ mt: 0.25 }}>
              Events, concerts &amp; sports across Rwanda
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 640, mt: 0.5, lineHeight: 1.6 }}>
              Discover concerts, tech summits &amp; expos in Kigali, pay via MoMo Pay 156833, get your instant Digital QR Pass, or host events with 0 RWF upfront.
            </Typography>
          </Box>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ flexShrink: 0 }}>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TICKETS}`}
            variant="contained"
            color="primary"
            startIcon={<EventIcon />}
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 700, textTransform: 'none' }}
          >
            Find Events &amp; QR Passes
          </Button>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TICKETS}?tab=host`}
            variant="outlined"
            color="primary"
            startIcon={<StorefrontIcon />}
            sx={{ fontWeight: 700, textTransform: 'none' }}
          >
            Sell Tickets
          </Button>
        </Stack>
      </Stack>
    </CardContent>
  </Card>
);

const VARIANTS = {
  banner: Banner,
};

const TicketsPromo = ({ variant = 'banner' }) => {
  if (isEmployerHost()) return null;

  const VariantComponent = VARIANTS[variant] || Banner;

  return <VariantComponent />;
};

export default TicketsPromo;
