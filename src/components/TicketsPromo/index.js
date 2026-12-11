import * as React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import DirectionsBusOutlinedIcon from '@mui/icons-material/DirectionsBusOutlined';
import EventIcon from '@mui/icons-material/Event';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import { ROUTES, isEmployerHost } from '../../configs/constants';
import { EVENTS_PORTAL_URL } from '../../utils/busUtils';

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
              IMYANYA BUS TICKETS · EVENTS ON TICKETS.IMYANYA.RW
            </Typography>
            <Typography variant="h5" component="h2" fontWeight={700} color="text.primary" sx={{ mt: 0.25 }}>
              Live Rwanda Bus Routes, Stop Alerts &amp; Event Tickets
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 640, mt: 0.5, lineHeight: 1.6 }}>
              Inspect live Rwanda bus route maps, 2×2 seat schematics &amp; stop alerts — ticket holders and passengers connect directly via WhatsApp or phone (no site payments), or visit tickets.imyanya.rw for events.
            </Typography>
          </Box>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ flexShrink: 0 }}>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.TICKETS}`}
            variant="contained"
            color="primary"
            startIcon={<DirectionsBusOutlinedIcon />}
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 700, textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            Bus Tickets &amp; Route Map
          </Button>
          <Button
            component="a"
            href={EVENTS_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="primary"
            startIcon={<EventIcon />}
            endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
            sx={{ fontWeight: 700, textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            Event Tickets (tickets.imyanya.rw)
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
