import React from 'react';
import { Box, Button, Card, Container, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { TabTitle } from '../../../utils/generalFunction';
import { ROUTES } from '../../../configs/constants';
import AllCompaniesCarousel from '../../../components/AllCompaniesCarousel';
import CompanySearch from '../../components/defaults/CompanySearch';
import Companies from '../../../components/Companies';
import SeoBreadcrumbs from '../../../components/SeoBreadcrumbs';
import NeedHelpSubscribe from '../../../components/NeedHelpSubscribe';
import HiringCTA from '../../../components/HiringCTA';
import OrganisationsMap from '../../../components/OrganisationsMap';
import { useLanguage } from '../../../contexts/LanguageContext';

const CompanyPage = () => {
  const { t } = useLanguage();
  TabTitle(`${t('pages.companiesTitle')} | Imyanya`);

  return (
    <Container maxWidth="xl">
      <SeoBreadcrumbs
        items={[
          { label: t('nav.home'), href: '/' },
          { label: t('pages.companiesTitle') },
        ]}
      />
      <Box sx={{ mt: 2, mb: 6 }}>
        <Typography
          variant="h3"
          component="h1"
          fontWeight={800}
          sx={{ mb: 1, textWrap: 'balance' }}
        >
          {t('pages.companiesTitle')}
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 860, mb: 3, lineHeight: 1.7 }}>
          Browse slide cards for companies actively posting jobs on this site — including
          organisations synced automatically from trusted open sources with their profiles and
          logos — alongside employers already signed up on Imyanya.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 4 }}>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
            variant="contained"
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '20px', boxShadow: 'none' }}
          >
            {t('home.browseJobs')}
          </Button>
          <Button
            component={RouterLink}
            to={`/${ROUTES.JOB_SEEKER.CAREER_GUIDE}`}
            variant="outlined"
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '20px' }}
          >
            {t('nav.careerGuide')}
          </Button>
        </Stack>

        <Box sx={{ mb: 5 }} data-testid="company-organisations-map">
          <OrganisationsMap
            defaultShow="orgs"
            includeTalent={false}
            title="Organisations & Hiring Sector Map"
            subtitle="Explore signed-up companies and open-source verified organisations hiring for Rwanda on the map. Filter by sector, district, or active roles, and click any pin to inspect open positions."
          />
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" fontWeight={700} sx={{ mb: 0.5 }}>
            Verified Hiring &amp; Signed-Up Employers
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Only signed-up companies and organisations with active job openings appear here.
          </Typography>
          <AllCompaniesCarousel />
        </Box>

        <Box sx={{ mt: 2, mb: 4 }}>
          <CompanySearch />
        </Box>

        <Card
          sx={{
            px: { xs: 2, sm: 3, md: 4, lg: 5, xl: 6 },
            py: 4,
            boxShadow: (theme) => theme.customShadows.large,
            bgcolor: 'background.paper',
            borderRadius: '16px',
          }}
          variant="outlined"
        >
          <Companies />
        </Card>

        <Box sx={{ mt: 4 }}>
          <HiringCTA variant="banner" />
        </Box>

        <Box sx={{ mt: 4 }}>
          <NeedHelpSubscribe
            title="Need help finding a company or hiring? (Paid Service — Not Free)"
            subtitle="Any hands-on employer outreach, job posting, or application help requires payment first via MoMo Pay 156833 & QR. We only reply to confirmed payments."
            source="companies"
          />
        </Box>
      </Box>
    </Container>
  );
};

export default CompanyPage;
