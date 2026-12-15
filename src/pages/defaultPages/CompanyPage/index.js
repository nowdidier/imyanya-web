import React from 'react';
import { Box, Button, Container, Stack, Typography, useTheme } from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import AddBusinessOutlinedIcon from '@mui/icons-material/AddBusinessOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';

import { TabTitle } from '../../../utils/generalFunction';
import { ROUTES } from '../../../configs/constants';
import AllCompaniesCarousel from '../../../components/AllCompaniesCarousel';
import CompanySearch from '../../components/defaults/CompanySearch';
import Companies from '../../../components/Companies';
import RppaContractorsDirectory from '../../../components/RppaContractorsDirectory';
import SeoBreadcrumbs from '../../../components/SeoBreadcrumbs';
import NeedHelpSubscribe from '../../../components/NeedHelpSubscribe';
import HiringCTA from '../../../components/HiringCTA';
import OrganisationsMap from '../../../components/OrganisationsMap';
import SectionHeader from '../../../components/SectionHeader';
import useVerifiedCompanies from '../../../hooks/useVerifiedCompanies';
import { useLanguage } from '../../../contexts/LanguageContext';

const CompanyPage = () => {
  const { t } = useLanguage();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();
  const { companies: verifiedCompanies } = useVerifiedCompanies();

  const activeView =
    searchParams.get('view') === 'rppa' ? 'rppa' : 'employers';

  const handleSelectView = (nextView) => {
    const next = new URLSearchParams(searchParams);
    if (nextView === 'rppa') {
      next.set('view', 'rppa');
    } else {
      next.delete('view');
    }
    setSearchParams(next, { replace: true });
  };

  TabTitle(
    activeView === 'rppa'
      ? 'RPPA Registered Businesses & TIN Directory | Imyanya'
      : `${t('pages.companiesTitle')} | Imyanya`
  );

  return (
    <Container maxWidth="xl">
      <SeoBreadcrumbs
        items={[
          { label: t('nav.home'), href: '/' },
          { label: t('pages.companiesTitle') },
        ]}
      />
      <Box sx={{ mt: 2, mb: 6 }}>
        {/* Editorial Masthead */}
        <Box
          sx={{
            pb: 3,
            mb: 3,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'flex-end' }}
          >
            <Box sx={{ maxWidth: 800 }}>
              <Typography
                variant="overline"
                sx={{
                  display: 'block',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  fontSize: 11,
                  color: 'primary.main',
                  mb: 0.75,
                }}
              >
                EMPLOYER &amp; BUSINESS REGISTRY · OPERATING COMPANIES &amp; RPPA TIN DIRECTORY
              </Typography>
              <Typography
                variant="h3"
                component="h1"
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontWeight: 800,
                  letterSpacing: '-0.025em',
                  fontSize: { xs: '1.75rem', md: '2.35rem' },
                  lineHeight: 1.15,
                  mb: 1,
                }}
              >
                {t('pages.companiesTitle')}
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ lineHeight: 1.65, fontSize: 15 }}
              >
                Find verified, registered businesses actively operating across
                Rwanda — explore active employer profiles, sector &amp; district
                maps, open positions, and official RPPA-registered
                contractors with instant RRA TIN lookup.
              </Typography>
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.25}
              sx={{ flexShrink: 0 }}
            >
              <Button
                component={RouterLink}
                to={`/${ROUTES.AUTH.REGISTER}`}
                variant="outlined"
                startIcon={<AddBusinessOutlinedIcon fontSize="small" />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  borderColor: 'divider',
                  color: 'text.primary',
                  whiteSpace: 'nowrap',
                }}
              >
                Register Your Business
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                variant="contained"
                startIcon={<WorkOutlineIcon fontSize="small" />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  boxShadow: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {t('home.browseJobs')}
              </Button>
            </Stack>
          </Stack>

          {/* Segmented Company Directory View Switcher */}
          <Box
            role="tablist"
            aria-label="Company directory sections"
            sx={{
              mt: 2.5,
              display: 'inline-flex',
              flexWrap: 'wrap',
              gap: 0.75,
              p: 0.5,
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: isDark
                ? 'rgba(148, 163, 184, 0.06)'
                : 'rgba(15, 23, 42, 0.03)',
            }}
          >
            <Button
              type="button"
              role="tab"
              aria-selected={activeView === 'employers'}
              onClick={() => handleSelectView('employers')}
              startIcon={<BusinessOutlinedIcon fontSize="small" />}
              sx={{
                px: 2,
                py: 0.9,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: 13.5,
                borderRadius: 1.25,
                boxShadow: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                bgcolor:
                  activeView === 'employers'
                    ? 'primary.main'
                    : 'transparent',
                color:
                  activeView === 'employers' ? '#ffffff' : 'text.secondary',
                '&:hover': {
                  bgcolor:
                    activeView === 'employers'
                      ? 'primary.dark'
                      : 'action.hover',
                },
              }}
            >
              Operating &amp; Signed-Up Businesses
            </Button>

            <Button
              type="button"
              role="tab"
              aria-selected={activeView === 'rppa'}
              onClick={() => handleSelectView('rppa')}
              startIcon={<EngineeringOutlinedIcon fontSize="small" />}
              sx={{
                px: 2,
                py: 0.9,
                textTransform: 'none',
                fontWeight: 700,
                fontSize: 13.5,
                borderRadius: 1.25,
                boxShadow: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                fontVariantNumeric: 'tabular-nums',
                bgcolor:
                  activeView === 'rppa' ? 'primary.main' : 'transparent',
                color: activeView === 'rppa' ? '#ffffff' : 'text.secondary',
                '&:hover': {
                  bgcolor:
                    activeView === 'rppa' ? 'primary.dark' : 'action.hover',
                },
              }}
            >
              RPPA Registered Businesses &amp; TINs
            </Button>
          </Box>
        </Box>

        {/* Official Registration Verification & Quick Lookup Bar */}
        <Box
          sx={{
            p: { xs: 2, md: 2.25 },
            mb: 3.5,
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: isDark ? 'rgba(148, 163, 184, 0.04)' : '#f8fafc',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.25} alignItems="flex-start">
              <VerifiedUserOutlinedIcon
                sx={{ color: 'success.main', fontSize: 22, mt: 0.25, flexShrink: 0 }}
              />
              <Box>
                <Typography variant="subtitle2" fontWeight={700}>
                  Verify Registered &amp; Operating Status in Rwanda
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: 'block' }}>
                  Cross-check RRA Taxpayer Identification Numbers (TIN) in the RPPA Contractor Registry or verify company registration with the Rwanda Development Board (RDB).
                </Typography>
              </Box>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ flexShrink: 0 }}>
              {activeView !== 'rppa' && (
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  onClick={() => handleSelectView('rppa')}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: 1.5,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Search RPPA TIN Directory
                </Button>
              )}
              <Button
                component="a"
                href="https://org.rdb.rw/queries/"
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                color="inherit"
                endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 1.5,
                  borderColor: 'divider',
                  whiteSpace: 'nowrap',
                }}
              >
                Official RDB Registry
              </Button>
            </Stack>
          </Stack>
        </Box>

        {activeView === 'rppa' ? (
          <RppaContractorsDirectory
            verifiedCompanies={verifiedCompanies}
            initialQuery={searchParams.get('q') || ''}
          />
        ) : (
          <>
            <Box sx={{ mb: 4.5 }} data-testid="company-organisations-map">
              <OrganisationsMap
                defaultShow="orgs"
                includeTalent={false}
                title="Operating Businesses & Sector Map"
                subtitle="Explore registered, actively operating businesses across Kigali and every district in Rwanda. Filter by sector, district, or open roles, and click any marker to inspect business details."
              />
            </Box>

            <Box sx={{ mb: 4.5 }}>
              <SectionHeader
                eyebrow="OPERATING IN RWANDA"
                title="Verified Registered & Active Businesses"
                subtitle="Signed-up companies and open-source operating organisations active across Rwanda."
              />
              <AllCompaniesCarousel />
            </Box>

            <Box sx={{ mt: 2, mb: 3 }}>
              <CompanySearch />
            </Box>

            <Box>
              <Companies />
            </Box>
          </>
        )}

        <Box sx={{ mt: 4.5 }}>
          <HiringCTA variant="banner" />
        </Box>

        <Box sx={{ mt: 4 }}>
          <NeedHelpSubscribe
            title="Optional Employer Recruitment & Application Support"
            subtitle="Searching the RPPA business directory and applying directly are free. Need personalized job posting or candidate shortlisting assistance? Attach your MoMo Pay 156833 receipt below."
            source="companies"
          />
        </Box>
      </Box>
    </Container>
  );
};

export default CompanyPage;
