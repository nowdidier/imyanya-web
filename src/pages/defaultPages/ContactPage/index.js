import React from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";

import { TabTitle } from "../../../utils/generalFunction";
import {
  APP_NAME,
  HOST_NAME,
  ROUTES,
  getTelegramContactUrl,
  getWhatsAppContactUrl,
} from "../../../configs/constants";
import {
  useEmployerHelp,
  useHelpToApply,
} from "../../../components/HelpToApply";
import { openFeedbackDialog } from "../../../services/siteRatingsService";
import { buildMailtoFeedbackUrl } from "../../../utils/siteRatingsUtils";
import { useLanguage } from "../../../contexts/LanguageContext";

const supportAreas = [
  {
    title: "Job seeker support",
    body:
      "Ask for help with account access, profile updates, CV uploads, saved jobs, applications, notifications, and messages with employers.",
    icon: <WorkOutlineIcon color="primary" />,
  },
  {
    title: "Employer support",
    body:
      "Employers can contact us about company profiles, job post visibility, applicant management, candidate search, and recruitment account access.",
    icon: <HelpOutlineOutlinedIcon color="primary" />,
  },
  {
    title: "Privacy and policy requests",
    body:
      "Use email for privacy questions, account correction requests, content concerns, or reports about suspicious job posts.",
    icon: <EmailOutlinedIcon color="primary" />,
  },
];

const ContactPage = () => {
  const { t } = useLanguage();
  TabTitle(`${t("pages.contactTitle", { brand: APP_NAME })} | Rwanda Job Platform Support`);
  const { openHelp } = useHelpToApply();
  const { openEmployerHelp } = useEmployerHelp();
  const employerOrigin = `https://${HOST_NAME.EMPLOYER_MYJOB}`;

  const handleOpenHelp = () =>
    openHelp({
      source: "contact",
    });

  const handleOpenEmployerHelp = () =>
    openEmployerHelp({
      source: "contact",
    });

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: { xs: 4, md: 7 } }}>
        <Stack spacing={2} sx={{ maxWidth: 880, mb: 5 }}>
          <Typography variant="h3" component="h1" fontWeight={800}>
            {t("pages.contactTitle", { brand: APP_NAME })}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.75 }}>
            {t("pages.contactSubtitle")}
          </Typography>
        </Stack>

        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card variant="outlined" sx={{ height: "100%", borderRadius: 1 }}>
              <CardContent>
                <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
                  Main Contact
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Typography fontWeight={700}>Email</Typography>
                    <Link href="mailto:nowdidier@gmail.com" underline="hover">
                      nowdidier@gmail.com
                    </Link>
                  </Box>
                  <Box>
                    <Typography fontWeight={700}>WhatsApp Group &amp; Telegram</Typography>
                    <Link
                      href={getWhatsAppContactUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="hover"
                    >
                      Join our WhatsApp group (read rules first)
                    </Link>
                  </Box>
                  <Alert
                    severity="warning"
                    data-testid="contact-pay-first-alert"
                    sx={{ borderRadius: 2 }}
                  >
                    <Typography variant="caption" sx={{ lineHeight: 1.6, display: "block" }}>
                      <strong>Pay BEFORE Reaching Out to Admin (MoMo Pay 156833 Only):</strong>{" "}
                      No personal phone number, calls, or SMS line is listed. For any hands-on admin service, pay MTN MoMo Pay Merchant ID{" "}
                      <strong>156833</strong> (<strong>imyanya (Didier iradukunda)</strong>) FIRST via{" "}
                      <code>*182*8*1*156833*amount#</code> and keep your Transaction ID.
                    </Typography>
                  </Alert>
                  <Alert
                    severity="info"
                    data-testid="contact-support-scope-alert"
                    sx={{ borderRadius: 2 }}
                  >
                    <Typography variant="caption" sx={{ lineHeight: 1.6, display: "block" }}>
                      <strong>Free Platform Support &amp; Editorial Corrections:</strong>{" "}
                      General questions about accounts, privacy, factual errors, suspicious job
                      reports, and company verification are always handled free at{" "}
                      <strong>nowdidier@gmail.com</strong>. Optional 1-on-1 CV writing or done-for-you
                      application packages are processed below once payment proof is attached.
                    </Typography>
                  </Alert>

                  <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    For account, editorial correction, or privacy requests, include your account
                    email, the page or company link, and a short summary of how we can help.
                  </Typography>
                  <Box>
                    <Typography fontWeight={700}>
                      Optional 1-on-1 Application Writing &amp; Submission Assistance
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 1 }}>
                      All job search, CV builder, cover letter templates, and direct applying tools
                      are free to use yourself. For candidates who prefer hands-on preparation,
                      optional packages start at 1,000 RWF (Submit only), 2,000 RWF (Letter + submit),
                      or 3,000 RWF (CV + letter + submit) via MoMo Pay Merchant ID{" "}
                      <strong>156833</strong> (<strong>imyanya (Didier iradukunda)</strong>) ONLY —
                      pay FIRST and attach your receipt in the form below before reaching out to admin.
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      color="success"
                      startIcon={<WhatsAppIcon />}
                      onClick={handleOpenHelp}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Optional Application Assistance Desk
                    </Button>
                  </Box>
                  <Box>
                    <Typography fontWeight={700}>
                      Optional Employer Recruitment Concierge
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.75, mb: 1 }}>
                      Employers can publish vacancies directly on their dashboard or request optional
                      concierge support: job posting (5,000 RWF), writing + posting (10,000 RWF),
                      5 shortlisted CVs (25,000 RWF), or tailored full recruitment via MoMo Pay
                      156833.
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      color="primary"
                      startIcon={<WhatsAppIcon />}
                      onClick={handleOpenEmployerHelp}
                      sx={{ textTransform: "none", fontWeight: 700 }}
                    >
                      Employer Recruitment Desk
                    </Button>
                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                      <Link
                        href={`${employerOrigin}/${ROUTES.EMPLOYER.PRICING}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                      >
                        For employers — pricing and services
                      </Link>
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={7}>
            <Grid container spacing={2}>
              {supportAreas.map((item) => (
                <Grid item xs={12} key={item.title}>
                  <Card variant="outlined" sx={{ borderRadius: 1 }}>
                    <CardContent>
                      <Stack direction="row" spacing={1.5} alignItems="flex-start">
                        {item.icon}
                        <Box>
                          <Typography variant="h6" component="h2" fontWeight={700}>
                            {item.title}
                          </Typography>
                          <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                            {item.body}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}

              <Grid item xs={12}>
                <Card
                  variant="outlined"
                  data-testid="contact-website-feedback-card"
                  sx={{ borderRadius: 1 }}
                >
                  <CardContent>
                    <Stack direction="row" spacing={1.5} alignItems="flex-start">
                      <RateReviewOutlinedIcon color="primary" />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" component="h2" fontWeight={700} gutterBottom>
                          Website Ratings &amp; Feedback (All Channels · 100% Free)
                        </Typography>
                        <Typography color="text.secondary" sx={{ lineHeight: 1.7, mb: 2 }}>
                          Enjoyed searching jobs, using our free CV builder, or looking up RPPA registered businesses? Share a quick star rating or tell us what to improve using any channel below:
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" gap={1}>
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<RateReviewOutlinedIcon />}
                            onClick={() => openFeedbackDialog({ channel: "contact_page" })}
                            sx={{ textTransform: "none", fontWeight: 700 }}
                          >
                            Rate &amp; Review Online
                          </Button>
                          <Button
                            component="a"
                            href={getWhatsAppContactUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            size="small"
                            startIcon={<WhatsAppIcon />}
                            sx={{ textTransform: "none", fontWeight: 700 }}
                          >
                            WhatsApp Group
                          </Button>
                          <Button
                            component="a"
                            href={getTelegramContactUrl()}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="outlined"
                            size="small"
                            startIcon={<TelegramIcon />}
                            sx={{ textTransform: "none", fontWeight: 700 }}
                          >
                            Telegram @imyanya_rw
                          </Button>
                          <Button
                            component="a"
                            href={buildMailtoFeedbackUrl()}
                            variant="outlined"
                            size="small"
                            startIcon={<EmailOutlinedIcon />}
                            sx={{ textTransform: "none", fontWeight: 700 }}
                          >
                            Email Feedback
                          </Button>
                        </Stack>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default ContactPage;
