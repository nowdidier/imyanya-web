import React from 'react';
import { useNavigate } from 'react-router-dom';
import Link from '@mui/material/Link';
import {
  Box,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
  Container,
  Divider,
} from '@mui/material';
import {
  ICONS,
  IMAGES,
  LINKS,
  ROUTES,
  APP_NAME,
  HOST_NAME,
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from '../../../../configs/constants';
import { FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';
import MuiImageCustom from '../../../../components/MuiImageCustom';
import { useEmployerHelp } from '../../../../components/HelpToApply';
import { useLanguage } from '../../../../contexts/LanguageContext';

const Footer = () => {
  const nav = useNavigate();
  const { openEmployerHelp } = useEmployerHelp();
  const { t } = useLanguage();
  const employerOrigin = `https://${HOST_NAME.EMPLOYER_MYJOB}`;
  const ticketsUrl = `https://tickets.${HOST_NAME.MYJOB}`;
  const whatsappGroupUrl = getWhatsAppContactUrl();
  const telegramChannelUrl = getTelegramContactUrl();

  return (
    <Box>
      <Box
        sx={{
          height: 4,
          background:
            'linear-gradient(90deg, #441da0 0%, #6d28d9 40%, #ff9800 75%, #ffb74d 100%)',
        }}
      />
      <Container maxWidth="lg" sx={{ pt: 5 }}>
        <Grid container spacing={4}>
          <Grid xs={12} sm={6} md={3} item>
            <List disablePadding>
              <ListItem sx={{ pb: 2 }}>
                <MuiImageCustom
                  width={150}
                  src={IMAGES.getTextLogo('light')}
                  sx={{ display: 'block' }}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`)}
                  primary={t('footer.aboutImyanya')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CAREER_GUIDE}`)}
                  primary={t('footer.careerGuide')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`)}
                  primary={t('footer.careerAdvice')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CONTACT}`)}
                  primary={t('footer.contact')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.FAQ}`)}
                  primary={t('footer.faq')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}`)}
                  primary={t('footer.editorial')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CORRECTION_POLICY}`)}
                  primary={t('footer.correction')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.VERIFICATION_POLICY}`)}
                  primary={t('footer.verification')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  primary={
                    <Link
                      href={`/${ROUTES.JOB_SEEKER.TERMS_OF_USE_EN}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.terms')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  primary={
                    <Link
                      href={`/${ROUTES.JOB_SEEKER.PRIVACY_POLICY_EN}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.privacy')}
                    </Link>
                  }
                />
              </ListItem>
            </List>
          </Grid>
          <Grid xs={12} sm={6} md={3} item>
            <List disablePadding>
              <ListItem>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    letterSpacing: '0.01em',
                    '&:after': {
                      content: '""',
                      display: 'block',
                      width: 36,
                      height: 3,
                      mt: 0.75,
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #6d28d9 0%, #ff9800 100%)',
                    },
                  }}
                >
                  {t('footer.forEmployers')}
                </Typography>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href={`${employerOrigin}/${ROUTES.EMPLOYER.JOB_POST}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.postJob')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href={`${employerOrigin}/${ROUTES.EMPLOYER.PROFILE}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.searchResumes')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.TALENT}`)}
                  primary={t('nav.talent')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link href={employerOrigin} color="inherit" underline="hover">
                      {t('footer.employerMgmt')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href={`${employerOrigin}/${ROUTES.EMPLOYER.CHAT}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.messages')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href={`${employerOrigin}/${ROUTES.EMPLOYER.NOTIFICATION}`}
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.notifications')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      component="button"
                      type="button"
                      color="inherit"
                      underline="hover"
                      onClick={() => openEmployerHelp({ source: 'footer' })}
                      sx={{ textAlign: 'left' }}
                    >
                      {t('footer.recruitmentHelp')}
                    </Link>
                  }
                />
              </ListItem>
            </List>
          </Grid>
          <Grid xs={12} sm={6} md={3} item>
            <List disablePadding>
              <ListItem>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    letterSpacing: '0.01em',
                    '&:after': {
                      content: '""',
                      display: 'block',
                      width: 36,
                      height: 3,
                      mt: 0.75,
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #6d28d9 0%, #ff9800 100%)',
                    },
                  }}
                >
                  {t('footer.forJobSeekers')}
                </Typography>
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
                  primary={t('footer.jobs')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}?tab=opportunities`)}
                  primary={t('opp.all')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.COMPANY_EN}`)}
                  primary={t('footer.company')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.TALENT}`)}
                  primary={t('nav.talent')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href={ticketsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="inherit"
                      underline="hover"
                    >
                      {t('footer.eventsTickets')}
                    </Link>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.DASHBOARD}`)}
                  primary={t('footer.candidateMgmt')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CHAT}`)}
                  primary={t('footer.messages')}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.DASHBOARD}/${ROUTES.JOB_SEEKER.NOTIFICATION}`)}
                  primary={t('footer.notifications')}
                />
              </ListItem>
              <ListItem sx={{ mt: 2 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    letterSpacing: '0.01em',
                    '&:after': {
                      content: '""',
                      display: 'block',
                      width: 36,
                      height: 3,
                      mt: 0.75,
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #6d28d9 0%, #ff9800 100%)',
                    },
                  }}
                >
                  {t('footer.popularSearches')}
                </Typography>
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
                  primary="Jobs in Rwanda — #1 Portal"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
                  primary="Kigali Jobs & Vacancies"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}?tab=opportunities`)}
                  primary="Scholarships, Grants & Tenders"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`)}
                  primary="Internships in Rwanda"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`)}
                  primary="Jobs by Location"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`)}
                  primary="Jobs by Career"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  sx={{ cursor: 'pointer' }}
                  onClick={() => nav(`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`)}
                  primary="Free CV Builder Rwanda"
                />
              </ListItem>
            </List>
          </Grid>
          <Grid xs={12} sm={6} md={3} item>
            <List disablePadding>
              <ListItem>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    letterSpacing: '0.01em',
                    '&:after': {
                      content: '""',
                      display: 'block',
                      width: 36,
                      height: 3,
                      mt: 0.75,
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #6d28d9 0%, #ff9800 100%)',
                    },
                  }}
                >
                  {t('footer.mobileApp')}
                </Typography>
              </ListItem>
              <ListItem>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Link href={LINKS.CHPLAY_LINK} target="_blank">
                    <MuiImageCustom
                      width={140}
                      src={IMAGES.chPlayDownload}
                      sx={{
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.05)' },
                      }}
                    />
                  </Link>
                  <Link href={LINKS.APPSTORE_LINK} target="_blank">
                    <MuiImageCustom
                      width={140}
                      src={IMAGES.appStoreDownload}
                      sx={{
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.05)' },
                      }}
                    />
                  </Link>
                </Stack>
              </ListItem>

              <ListItem sx={{ mt: 3 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 800,
                    mb: 1,
                    letterSpacing: '0.01em',
                    '&:after': {
                      content: '""',
                      display: 'block',
                      width: 36,
                      height: 3,
                      mt: 0.75,
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #6d28d9 0%, #ff9800 100%)',
                    },
                  }}
                >
                  {t('footer.connectWith')}
                </Typography>
              </ListItem>
              <ListItem sx={{ pt: 0 }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                  {t('footer.followUs')}
                </Typography>
              </ListItem>
              <ListItem>
                <Stack direction="row" spacing={0} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                  {[
                    { name: 'Facebook', icon: ICONS.FACEBOOK, link: LINKS.FACEBOOK_LINK },
                    { name: 'Facebook Messenger', icon: ICONS.FACEBOOK_MESSENGER, link: LINKS.FACEBOOK_MESSENGER_LINK },
                    { name: 'Instagram', icon: ICONS.INSTAGRAM, link: LINKS.INSTAGRAM_LINK },
                    { name: 'LinkedIn', icon: ICONS.LINKEDIN, link: LINKS.LINKEDIN_LINK },
                    { name: 'YouTube', icon: ICONS.YOUTUBE, link: LINKS.YOUTUBE_LINK },
                    { name: 'Twitter', icon: ICONS.TWITTER, link: LINKS.TWITTER_LINK },
                  ].map((social) => (
                    <Link
                      key={social.name}
                      href={social.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      sx={{
                        borderRadius: '50%',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          transform: 'scale(1.12)',
                          boxShadow: '0 6px 18px -4px rgba(109, 40, 217, 0.55)',
                        },
                      }}
                    >
                      <img height="35" width="35" src={social.icon} alt="" loading="lazy" />
                    </Link>
                  ))}
                  {whatsappGroupUrl && (
                    <Link
                      href={whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Join Imyanya WhatsApp Direct Jobs Group"
                      title={t('community.whatsappBtn')}
                      sx={{
                        width: 35,
                        height: 35,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: '#25D366',
                        color: '#052e16',
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.12)' },
                      }}
                    >
                      <FaWhatsapp size={20} />
                    </Link>
                  )}
                  {telegramChannelUrl && (
                    <Link
                      href={telegramChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Join Imyanya Telegram Direct Jobs Channel"
                      title={t('community.telegramBtn')}
                      sx={{
                        width: 35,
                        height: 35,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: '#229ED9',
                        color: '#ffffff',
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.12)' },
                      }}
                    >
                      <FaTelegramPlane size={18} />
                    </Link>
                  )}
                </Stack>
              </ListItem>
            </List>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.16)' }} />

        <Typography
          variant="body2"
          align="center"
          sx={{ color: 'rgba(255,255,255,0.8)', maxWidth: 900, mx: 'auto', lineHeight: 1.8, px: 2 }}
        >
          {APP_NAME} (Imyanya y&apos;akazi) — Rwanda&apos;s #1 job portal for jobs in Rwanda: Kigali vacancies,
          NGO jobs, internships, scholarships, grants, tenders, remote &amp; government roles. Free CV builder, job alerts &amp; 1-click apply.
        </Typography>

        <Typography
          variant="body2"
          align="center"
          sx={{ pt: 2, color: 'rgba(255,255,255,0.65)' }}
        >
          Copyright {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
