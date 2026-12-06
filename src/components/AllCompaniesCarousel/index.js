import 'swiper/css';
import 'swiper/css/pagination';

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Pagination, Autoplay } from 'swiper';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Avatar, Box, Card, IconButton, Skeleton, Stack, Typography } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';

import useVerifiedCompanies from '../../hooks/useVerifiedCompanies';

const styles = {
  '.swiper-pagination': {
    bottom: '-5px !important',
  },
  '.swiper-wrapper': {
    paddingBottom: '30px',
    paddingTop: '4px',
  },
  '.swiper-pagination-bullet': {
    width: 12,
    height: 12,
    opacity: 0.5,
    backgroundColor: (theme) => theme.palette.primary.main,
    transition: 'all 0.3s ease',
  },
  '.swiper-pagination-bullet-active': {
    width: 24,
    height: 12,
    opacity: 1,
    borderRadius: '6px',
  },
};

const NAV_BUTTON_STYLES = {
  position: 'absolute',
  top: '38%',
  zIndex: 10,
  width: { xs: 34, md: 40 },
  height: { xs: 34, md: 40 },
  color: 'text.primary',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  transition: 'all 0.2s ease',
  '&:hover': {
    bgcolor: 'primary.main',
    borderColor: 'primary.main',
    color: '#ffffff',
  },
};

const initialsOf = (name = '') =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '?';

const Loading = () => (
  <Card
    variant="outlined"
    sx={{
      alignItems: 'center',
      boxShadow: 0,
      p: 2,
      mb: 0.5,
      minHeight: 205,
      borderRadius: 2,
      bgcolor: 'background.paper',
    }}
  >
    <Stack direction="row" justifyContent="center">
      <Skeleton
        variant="rounded"
        width={100}
        height={100}
        style={{ margin: '0 auto' }}
      />
    </Stack>
    <Typography variant="h6" component="h6" gutterBottom sx={{ textAlign: 'center', mt: 1 }}>
      <Skeleton />
    </Typography>
  </Card>
);

const CompanySlideLogo = ({ primarySrc, fallbackSrc, companyName }) => {
  const candidates = React.useMemo(
    () =>
      [primarySrc, fallbackSrc]
        .map((src) => String(src || '').trim())
        .filter((src, idx, arr) => src.length > 0 && arr.indexOf(src) === idx),
    [primarySrc, fallbackSrc]
  );
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    setAttempt(0);
  }, [candidates]);

  const activeSrc = candidates[attempt] || null;

  return (
    <Box sx={{ position: 'relative', width: 104, height: 104 }}>
      <Avatar
        variant="rounded"
        sx={{
          width: 104,
          height: 104,
          bgcolor: 'primary.main',
          color: 'white',
          fontWeight: 700,
          fontSize: 30,
          borderRadius: 2.5,
        }}
      >
        {initialsOf(companyName)}
      </Avatar>
      {activeSrc && (
        <Box
          component="img"
          src={activeSrc}
          alt={`${companyName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setAttempt((prev) => prev + 1)}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: 2.5,
            p: 1,
            bgcolor: '#ffffff',
            border: '1px solid',
            borderColor: 'divider',
          }}
        />
      )}
    </Box>
  );
};

// Slide cards showing ONLY:
// 1. Employers that already signed up on this website
// 2. Organisations posting verified jobs on this site (including open-source synced profiles + logos)
const AllCompaniesCarousel = () => {
  const nav = useNavigate();
  const { companies: slides, topSlugs, isLoading } = useVerifiedCompanies();
  const [swiperInstance, setSwiperInstance] = React.useState(null);

  if (!isLoading && slides.length === 0) {
    return null;
  }

  return (
    <Box sx={{ position: 'relative', ...styles }} data-testid="verified-company-slides">
      <IconButton
        aria-label="Previous companies"
        onClick={() => swiperInstance?.slidePrev()}
        sx={{ ...NAV_BUTTON_STYLES, left: { xs: -8, sm: -14, md: -20 } }}
      >
        <ArrowBackIosNewIcon sx={{ fontSize: { xs: 14, md: 18 }, ml: 0.5 }} />
      </IconButton>

      <IconButton
        aria-label="Next companies"
        onClick={() => swiperInstance?.slideNext()}
        sx={{ ...NAV_BUTTON_STYLES, right: { xs: -8, sm: -14, md: -20 } }}
      >
        <ArrowForwardIosIcon sx={{ fontSize: { xs: 14, md: 18 } }} />
      </IconButton>

      <Swiper
        onSwiper={setSwiperInstance}
        slidesPerView={2}
        spaceBetween={15}
        rewind
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        autoplay={{
          delay: 4200,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        breakpoints={{
          600: {
            slidesPerView: 3,
          },
          900: {
            slidesPerView: 4,
          },
          1200: {
            slidesPerView: 5,
          },
        }}
        modules={[Pagination, Autoplay]}
      >
        {isLoading && slides.length === 0
          ? Array.from(Array(10).keys()).map((value) => (
              <SwiperSlide key={value}>
                <Loading />
              </SwiperSlide>
            ))
          : slides.map((org) => {
              const isTop = topSlugs.has(org.slug);
              const roleCount = Number(org.jobPostNumber || 0);
              const statusText = isTop
                ? 'Featured Employer'
                : org.isSignedUp
                  ? 'Signed up on Imyanya'
                  : org.sourceName || 'Verified Open Source';

              return (
                <SwiperSlide key={org.key}>
                  <Card
                    component="button"
                    type="button"
                    aria-label={`Open company profile for ${org.companyName}`}
                    onClick={() => nav(`/companies/${org.slug}`)}
                    sx={{
                      width: '100%',
                      textAlign: 'center',
                      position: 'relative',
                      boxShadow: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 2,
                      mb: 0.5,
                      mt: 1,
                      cursor: 'pointer',
                      minHeight: 220,
                      borderRadius: 2,
                      transition: 'transform 0.2s ease, border-color 0.2s ease',
                      border: '1px solid',
                      borderColor: isTop
                        ? (t) =>
                            t.palette.mode === 'dark'
                              ? 'rgba(250, 204, 21, 0.45)'
                              : '#e6c200'
                        : 'divider',
                      bgcolor: isTop
                        ? (t) =>
                            t.palette.mode === 'dark'
                              ? 'rgba(234, 179, 8, 0.08)'
                              : '#fffdf2'
                        : 'background.paper',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 'none',
                        borderColor: 'primary.main',
                        '& .company-name': {
                          color: 'primary.main',
                        },
                      },
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontWeight: 700,
                        fontSize: 10.5,
                        color: org.isSignedUp ? 'success.main' : 'primary.main',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        mb: 1,
                        maxWidth: '100%',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <VerifiedOutlinedIcon sx={{ fontSize: 13, flexShrink: 0 }} />
                      {statusText}
                    </Typography>

                    <CompanySlideLogo
                      primarySrc={org.companyImageUrl}
                      fallbackSrc={org.fallbackLogoUrl}
                      companyName={org.companyName}
                    />

                    <Box sx={{ width: '100%', mt: 1.5 }}>
                      <Typography
                        variant="subtitle1"
                        component="span"
                        className="company-name"
                        sx={{
                          display: 'block',
                          textAlign: 'center',
                          fontFamily: '"Bricolage Grotesque", sans-serif',
                          fontWeight: 700,
                          fontSize: 15,
                          color: 'text.primary',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {org.companyName}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: 'block',
                          mt: 0.5,
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: 11,
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {roleCount > 0
                          ? `${roleCount} open ${roleCount === 1 ? 'role' : 'roles'}`
                          : 'Employer Profile'}
                        {org.fieldOperation ? ` · ${org.fieldOperation}` : ''}
                      </Typography>
                    </Box>
                  </Card>
                </SwiperSlide>
              );
            })}
      </Swiper>
    </Box>
  );
};

export default AllCompaniesCarousel;
