import * as React from 'react';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import EventIcon from '@mui/icons-material/Event';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { HOST_NAME, isEmployerHost } from '../../configs/constants';

const TICKETS_URL = `https://tickets.${HOST_NAME.MYJOB}`;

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
              IMYANYA TICKETS
            </Typography>
            <Typography variant="h5" component="h2" fontWeight={700} color="text.primary" sx={{ mt: 0.25 }}>
              Events, concerts &amp; sports across Rwanda
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 640, mt: 0.5, lineHeight: 1.6 }}>
              Discover what&apos;s happening in Kigali and beyond, buy your ticket online, and get in
              with a secure digital QR pass.
            </Typography>
          </Box>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ flexShrink: 0 }}>
          <Button
            variant="contained"
            color="primary"
            href={TICKETS_URL}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<EventIcon />}
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 700 }}
          >
            Find Events
          </Button>
          <Button
            variant="outlined"
            color="primary"
            href={TICKETS_URL}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<StorefrontIcon />}
            sx={{ fontWeight: 700 }}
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
