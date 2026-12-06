import React from 'react';
import { useSelector } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardContent, Container, Divider, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import CategoryCard from '../../components/defaults/CategoryCard';
import SeoBreadcrumbs from '../../../components/SeoBreadcrumbs';
import OrganisationsMap from '../../../components/OrganisationsMap';
import { rwandaLocationGuides } from '../../../data/rwandaCareerContent';
import { resolveJobFilterConfig } from '../../components/defaults/JobPostSearch/jobFilterUtils';

const JobsByCityPage = () => {
  TabTitle('Jobs by Location in Rwanda | Imyanya');
  const { allConfig } = useSelector((state) => state.config);
  const { cityOptions } = React.useMemo(
    () => resolveJobFilterConfig(allConfig),
    [allConfig]
  );

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Jobs in Rwanda", href: "/jobs-in-rwanda" },
          { label: "Jobs by Location" },
        ]}
      />
      <Typography
        variant="h3"
        component="h1"
        sx={{
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800,
          letterSpacing: '-0.025em',
          mb: 1,
        }}
      >
        Jobs by Location in Rwanda
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.65, maxWidth: 860, mb: 1, fontWeight: 400 }}>
        Search job vacancies across Rwanda&apos;s cities and districts. While
        Kigali has the highest concentration of office and professional roles —
        see dedicated{" "}
        <Typography
          component={RouterLink}
          to="/kigali-jobs"
          sx={{ color: "primary.main", textDecoration: "none", fontWeight: 600 }}
        >
          Kigali jobs
        </Typography>{" "}
        listings — opportunities exist in every province for candidates with
        the right skills and flexibility.
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose a city or district below to see active listings, or read the
        location search notes for advice on presenting your availability.
      </Typography>
      <Divider sx={{ mb: 4 }} />
      <Box sx={{ mb: 5 }}>
        <OrganisationsMap
          hideOrganisations
          jobSpotFilter="rwanda"
          defaultShow="jobs"
          title="Jobs by District on the Map"
          subtitle="Prefer browsing by place? Filter open vacancies by district or city, then click any green job pin to inspect roles nearby."
        />
      </Box>
      <CategoryCard options={cityOptions} type={'CITY'} />

      <Box sx={{ mt: 5 }}>
        <Typography
          variant="h5"
          component="h2"
          sx={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 700,
          }}
          gutterBottom
        >
          Location Search Notes
        </Typography>
        <Grid container spacing={2}>
          {rwandaLocationGuides.map((item) => (
            <Grid item xs={12} md={4} key={item.title}>
              <Card variant="outlined" sx={{ height: '100%', borderRadius: 2, boxShadow: 'none' }}>
                <CardContent>
                  <Typography
                    variant="h6"
                    component="h3"
                    sx={{
                      fontFamily: "'Bricolage Grotesque', sans-serif",
                      fontWeight: 700,
                    }}
                    gutterBottom
                  >
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {item.body}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default JobsByCityPage;
