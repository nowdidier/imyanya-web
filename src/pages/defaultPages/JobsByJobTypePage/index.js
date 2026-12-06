import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Card, CardContent, Container, Divider, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import CategoryCard from '../../components/defaults/CategoryCard';
import SeoBreadcrumbs from '../../../components/SeoBreadcrumbs';
import OrganisationsMap from '../../../components/OrganisationsMap';
import { rwandaWorkTypeGuides } from '../../../data/rwandaCareerContent';
import { resolveJobFilterConfig } from '../../components/defaults/JobPostSearch/jobFilterUtils';

const JobsByJobTypePage = () => {
  TabTitle('Full-time, Part-time and Remote Jobs in Rwanda | Imyanya');
  const { allConfig } = useSelector((state) => state.config);
  const { jobTypeOptions } = React.useMemo(
    () => resolveJobFilterConfig(allConfig),
    [allConfig]
  );

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <SeoBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Jobs in Rwanda", href: "/jobs-in-rwanda" },
          { label: "Jobs by Type" },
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
        Full-time, Part-time and Remote Jobs in Rwanda
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.65, maxWidth: 860, mb: 1, fontWeight: 400 }}>
        Find full-time roles, part-time positions, internships, contract work,
        and remote opportunities across Rwanda. Each work type comes with
        different employer expectations around availability and deliverables.
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Select a work type below to browse matching listings, or read the work
        type notes for advice on how to present your availability.
      </Typography>
      <Divider sx={{ mb: 4 }} />
      <Box sx={{ mb: 5 }}>
        <OrganisationsMap
          compact
          hideOrganisations
          jobSpotFilter="all"
          defaultShow="jobs"
          title="Where Flexible Work Is Pinned"
          subtitle="Remote, part-time and contract openings across Rwanda and worldwide. Filter by category or district and click any pin to apply."
        />
      </Box>
      <CategoryCard options={jobTypeOptions} type={'JOB_TYPE'} />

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
          Work Type Notes
        </Typography>
        <Grid container spacing={2}>
          {rwandaWorkTypeGuides.map((item) => (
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

export default JobsByJobTypePage;
