import * as React from "react";
import { Box, Button, Container, Link, Stack, Typography } from "@mui/material";

import { TabTitle } from "../../../utils/generalFunction";
import { APP_NAME } from "../../../configs/constants";
import { openPrivacyPreferences } from "../../../utils/consentUtils";

const sections = [
  {
    title: "Information We Collect",
    body:
      "We may collect account information such as your name, email address, role, phone number, profile details, resume information, job applications, company details, messages, saved jobs, and support requests. If you use Google or Facebook sign-in, we receive the account information needed to authenticate you, such as your email address and public profile identifier.",
  },
  {
    title: "How We Use Information",
    body:
      "We use information to create and secure accounts, match job seekers with opportunities, help employers manage recruitment, send service notifications, respond to support requests, prevent abuse, maintain platform reliability, and improve job-search and hiring workflows.",
  },
  {
    title: "Sharing During Recruitment",
    body:
      "Profile and application information may be shared with employers or job seekers as part of the recruitment workflow. For example, a job seeker profile may be visible to an employer reviewing applicants, and employer company information may be shown to candidates. We do not sell personal information.",
  },
  {
    title: "Advertising, Cookies, and Analytics",
    body:
      "We use Google AdSense, Google Consent Mode v2, and Monetag (when enabled) to help keep Imyanya free for job seekers. Advertising scripts such as Monetag and personalized Google ads are only activated when you grant Advertising consent in our privacy banner. We also keep aggregate daily site access counters to match post view counts with website traffic; these counters record only daily totals without storing names, emails, IP addresses, or personal identifiers.",
  },
  {
    title: "Your Choices",
    body:
      "On your first visit, our privacy banner defaults non-essential advertising and analytics storage to denied until you choose to Accept all, Reject non-essential, or Customize your settings. You can change or withdraw your consent at any time using the button below, the Cookie & Ad Preferences link in our footer, or your browser cookie controls. Essential cookies remain active only where needed for sign-in, security, and core site features.",
  },
  {
    title: "Data Security and Retention",
    body:
      "We use reasonable technical and organizational measures to protect account and recruitment data. We keep information for as long as needed to provide the service, comply with legal obligations, resolve disputes, prevent abuse, and maintain accurate recruitment records.",
  },
  {
    title: "Children",
    body:
      "Imyanya is a recruitment platform for job seekers and employers. It is not directed to children under 13. If you believe a child has provided personal information, contact us so we can review and remove it where appropriate.",
  },
];

const PrivacyPolicyPage = () => {
  TabTitle(`Privacy Policy | ${APP_NAME}`);

  return (
    <Container maxWidth="md">
      <Box sx={{ py: { xs: 4, md: 7 } }}>
        <Stack spacing={3}>
          <Typography variant="h3" component="h1" fontWeight={700}>
            Privacy Policy
          </Typography>
          <Typography color="text.secondary">
            Last updated: December 2026
          </Typography>
          <Typography sx={{ lineHeight: 1.75 }}>
            {APP_NAME} helps job seekers find opportunities and helps employers
            recruit candidates in Rwanda. This policy explains how we collect,
            use, share, and protect information when you use our website,
            authentication services, recruitment tools, advertising, and support
            channels.
          </Typography>

          {sections.map((section) => (
            <Box key={section.title}>
              <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
                {section.title}
              </Typography>
              <Typography sx={{ lineHeight: 1.75 }}>
                {section.body}
              </Typography>
            </Box>
          ))}

          <Box>
            <Button
              type="button"
              variant="outlined"
              onClick={openPrivacyPreferences}
              data-testid="privacy-page-manage-consent-btn"
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2 }}
            >
              Manage Cookie &amp; Advertising Preferences
            </Button>
          </Box>

          <Box>
            <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
              Google Advertising Disclosure &amp; Ad Personalization Controls
            </Typography>
            <Typography sx={{ lineHeight: 1.75 }}>
              Google explains how it uses data when users visit partner sites at{" "}
              <Link
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noopener noreferrer"
              >
                policies.google.com/technologies/partner-sites
              </Link>
              . You can also manage or opt out of personalized Google advertising at{" "}
              <Link
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                adssettings.google.com
              </Link>{" "}
              or through your browser cookie controls.
            </Typography>
          </Box>

          <Box>
            <Typography variant="h5" component="h2" fontWeight={700} gutterBottom>
              Contact
            </Typography>
            <Typography sx={{ lineHeight: 1.75 }}>
              For privacy questions, account correction requests, or data
              deletion requests, contact us at nowdidier@gmail.com.
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Container>
  );
};

export default PrivacyPolicyPage;
