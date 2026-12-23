import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
import { openFeedbackDialog } from '../../../../services/siteRatingsService';
import { openPrivacyPreferences } from '../../../../utils/consentUtils';
import { useLanguage } from '../../../../contexts/LanguageContext';

const FooterRouteLink = ({ to, label }) => (
  <ListItem>
    <ListItemText
      primary={
        <Link component={RouterLink} to={to} color="inherit" underline="hover">
          {label}
        </Link>
      }
    />
  </ListItem>
);

const Footer = () => {
  const nav = useNavigate();
  const { openEmployerHelp } = useEmployerHelp();
  const { t } = useLanguage();
  const employerOrigin = `https://${HOST_NAME.EMPLOYER_MYJOB}`;
  const whatsappGroupUrl = getWhatsAppContactUrl();
  const telegramChannelUrl = getTelegramContactUrl();

  return (
    <Box>
      <Container maxWidth="lg" sx={{ pt: 2 }}>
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
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`} label={t('footer.aboutImyanya')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`} label={t('footer.careerAdvice')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CONTACT}`} label={t('footer.contact')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.FAQ}`} label={t('footer.faq')} />
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      component="button"
                      type="button"
                      color="inherit"
                      underline="hover"
                      onClick={() => openFeedbackDialog({ channel: 'feedback_modal' })}
                      sx={{ textAlign: 'left', fontWeight: 700 }}
                    >
                      Rate &amp; Leave Feedback
                    </Link>
                  }
                />
              </ListItem>
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}`} label={t('footer.editorial')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CORRECTION_POLICY}`} label={t('footer.correction')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.VERIFICATION_POLICY}`} label={t('footer.verification')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.TERMS_OF_USE_EN}`} label={t('footer.terms')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.PRIVACY_POLICY_EN}`} label={t('footer.privacy')} />
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      component="button"
                      type="button"
                      color="inherit"
                      underline="hover"
                      onClick={openPrivacyPreferences}
                      data-testid="footer-privacy-preferences-btn"
                      sx={{ textAlign: 'left' }}
                    >
                      Cookie &amp; Ad Preferences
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
                    fontWeight: 700,
                    mb: 0.75,
                    pb: 0.75,
                    width: '100%',
                    borderBottom: '1px solid rgba(255,255,255,0.16)',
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
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.TALENT}`} label={t('nav.talent')} />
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
                    fontWeight: 700,
                    mb: 0.75,
                    pb: 0.75,
                    width: '100%',
                    borderBottom: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  {t('footer.forJobSeekers')}
                </Typography>
              </ListItem>
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`} label={t('footer.jobs')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.OPPORTUNITIES}`} label={t('opp.all')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.COMPANY_EN}`} label={t('footer.company')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.TALENT}`} label={t('nav.talent')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`} label="Free CV & Salary Tools" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`} label="Rwanda Career & PAYE Guides" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.DASHBOARD}`} label={t('footer.candidateMgmt')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CHAT}`} label={t('footer.messages')} />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.DASHBOARD}/${ROUTES.JOB_SEEKER.NOTIFICATION}`} label={t('footer.notifications')} />
              <ListItem sx={{ mt: 2 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    mb: 0.75,
                    pb: 0.75,
                    width: '100%',
                    borderBottom: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  {t('footer.popularSearches')}
                </Typography>
              </ListItem>
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`} label="Jobs in Rwanda — Open Vacancies" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`} label="Kigali Jobs & Vacancies" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_EN}?kind=scholarships`} label="Scholarships, Grants & Tenders" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`} label="Internships in Rwanda" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`} label="Jobs by Location" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`} label="Jobs by Career" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`} label="Free CV Builder Rwanda" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`} label="Rwanda Labour & PAYE Guides" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.PAID_SERVICES}`} label="Paid Recruitment & CV Packages" />
              <ListItem>
                <ListItemText
                  primary={
                    <Link
                      href="/#daily-job-alerts"
                      color="inherit"
                      underline="hover"
                      onClick={(e) => {
                        e.preventDefault();
                        nav('/');
                        setTimeout(() => {
                          const el = document.getElementById('daily-job-alerts');
                          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 120);
                      }}
                    >
                      Daily Rwanda Job Alerts (Email)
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
                    fontWeight: 700,
                    mb: 0.75,
                    pb: 0.75,
                    width: '100%',
                    borderBottom: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  Quick Web Access
                </Typography>
              </ListItem>
              <ListItem sx={{ pt: 0 }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                  Use Imyanya directly in any mobile or desktop browser — no app store download required.
                </Typography>
              </ListItem>
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`} label="Search Rwanda Vacancies" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`} label="Free Word & PDF CV Builder" />
              <FooterRouteLink to={`/${ROUTES.JOB_SEEKER.CAREER_TOOLS}/salary-calculator`} label="RRA PAYE & Net Salary Calculator" />

              <ListItem sx={{ mt: 3 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    mb: 0.75,
                    pb: 0.75,
                    width: '100%',
                    borderBottom: '1px solid rgba(255,255,255,0.16)',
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
          {APP_NAME} (Imyanya y&apos;akazi) — Jobs &amp; Opportunities in Rwanda: Kigali vacancies,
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
