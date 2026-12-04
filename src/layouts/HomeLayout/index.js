import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Container } from '@mui/material';

import Header from '../components/commons/Header';
import SubHeader from '../components/commons/SubHeader';
import TopSlide from '../components/commons/TopSlide';
import Footer from '../components/commons/Footer';
import HiringCTA from '../../components/HiringCTA';
import InstallAppBanner from '../../components/InstallAppBanner';

const HomeLayout = () => {
  return (
    <Box>
      <Header />
      <InstallAppBanner />
      <SubHeader />
      <Container
        component="main"
        maxWidth="xl"
        sx={{
          px: { xs: 0, sm: 3, md: 5, lg: 8, xl: 8 },
        }}
      >
        <section>
          <TopSlide />
        </section>
      </Container>

      <Container
        maxWidth="xl"
        sx={{
          px: { xs: 1.5, sm: 3, md: 5, lg: 8, xl: 8 },
        }}
      >
        <section aria-label="Home page content">
          <Outlet />
        </section>
      </Container>

      <Container
        maxWidth="xl"
        sx={{
          mt: { xs: 6, md: 8 },
          px: { xs: 1.5, sm: 3, md: 5, lg: 8, xl: 8 },
        }}
      >
        <HiringCTA variant="banner" />
      </Container>

      <Box
        component="footer"
        sx={{
          mt: 10,
          px: { xs: 1.5, sm: 4, md: 6, lg: 8 },
          py: { xs: 4, md: 6 },
          color: '#f8fafc',
          bgcolor: (theme) =>
            theme.palette.mode === 'dark' ? '#070b14' : '#17113b',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Footer />
      </Box>
    </Box>
  );
};

export default HomeLayout;
