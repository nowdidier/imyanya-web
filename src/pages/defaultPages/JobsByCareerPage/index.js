import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Card, CardContent, Container, Divider, Grid, Typography } from '@mui/material';
import CategoryCard from '../../components/defaults/CategoryCard';
import SeoBreadcrumbs from '../../../components/SeoBreadcrumbs';
import OrganisationsMap from '../../../components/OrganisationsMap';
import { TabTitle } from '../../../utils/generalFunction';
import { rwandaCareerCategoryGuides } from '../../../data/rwandaCareerContent';
import { resolveJobFilterConfig } from '../../components/defaults/JobPostSearch/jobFilterUtils';

const JobsByCareerPage = () => {
  TabTitle('Jobs by Career in Rwanda | Imyanya');
  const { allConfig } = useSelector((state) => state.config);
  const { careerOptions } = React.useMemo(
    () => resolveJobFilterConfig(allConfig),
    [allConfig]
  );

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Jobs in Rwanda", href: "/jobs-in-rwanda" },
          { label: "Jobs by Career" },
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
        Jobs by Career in Rwanda
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.65, maxWidth: 860, mb: 1, fontWeight: 400 }}>
        Browse open positions across Rwanda by career field. Each sector has
        different hiring patterns, required qualifications, and application
        expectations.
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Select a career category below to filter active listings, read the
        career field notes for guidance, then explore active jobs
        pinned on the map.
      </Typography>
      <Divider sx={{ mb: 4 }} />
      <Box sx={{ mb: 5 }}>
        <OrganisationsMap
          hideOrganisations
          jobSpotFilter="rwanda"
          defaultShow="jobs"
          title="Active Jobs Pinned by Career"
          subtitle="Browse open roles across Rwanda by career field and district. Click any green job pin to view role details and apply."
        />
      </Box>
      <CategoryCard options={careerOptions} type={'CARRER'} />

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
          Career Field Notes
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 760 }}>
          Match your CV to what each field screens for — then use the map above
          to find open vacancies in that career field across Rwanda.
        </Typography>
        <Grid container spacing={2}>
          {rwandaCareerCategoryGuides.map((item) => (
            <Grid item xs={12} md={6} key={item.title}>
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

export default JobsByCareerPage;
