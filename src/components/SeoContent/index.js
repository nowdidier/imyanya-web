import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";
import { ROUTES } from "../../configs/constants";

const HOME_FAQS = [
  {
    q: "Where can I find verified jobs in Rwanda on Imyanya?",
    a: "Imyanya publishes daily private-sector jobs in Kigali and across Rwanda alongside curated NGO, UN, and MIFOTRA public-service opportunities reviewed for active deadlines and official application links.",
  },
  {
    q: "Are Imyanya's CV builder, salary calculator, and job applications free?",
    a: "Yes. Job seekers can browse vacancies, build Word (.docx) CVs and cover letters, calculate RRA PAYE and RSSB take-home pay, and apply directly for free without paying any application fee.",
  },
  {
    q: "How can candidates verify employers and companies operating in Rwanda?",
    a: "Job seekers can review hiring company profiles, open vacancies, and official Rwanda Public Procurement Authority (RPPA) contractor and TIN records on Imyanya's company directory, and cross-check RDB registration links before applying.",
  },
];

const SeoContent = () => (
  <Card
    component="section"
    aria-label="Rwanda Employment, Payroll & Career Guides on Imyanya"
    variant="outlined"
    sx={{ borderRadius: 4, overflow: "hidden" }}
  >
    <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Typography variant="overline" color="primary" fontWeight={800} sx={{ letterSpacing: 1.4 }}>
        Rwanda Career, Payroll &amp; Market Reference
      </Typography>
      <Typography component="h2" variant="h5" fontWeight={800} sx={{ mt: 0.5, lineHeight: 1.3 }}>
        Imyanya — Rwanda Vacancies, Salary &amp; PAYE Guides, Free CV Tools &amp; Employer Directory
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.75 }}>
        Published in Kigali, <strong>Imyanya (imyanya.rw)</strong> equips candidates and employers
        across Nyarugenge, Gasabo, Kicukiro, and secondary cities (Huye, Musanze, Rubavu,
        Muhanga, Rusizi, Nyagatare) with verified job openings alongside original Rwandan labour
        and tax reference tools. Core candidate resources—CV &amp; cover letter builders, RRA
        PAYE &amp; RSSB calculators, and employer lookup records—are completely free.
      </Typography>

      <Grid container spacing={2} sx={{ mt: 1.5 }}>
        {[
          {
            title: "Original Rwanda Career & Regulatory Guides",
            body: "Read step-by-step Rwandan guides on MIFOTRA e-Recruitment, Law N° 66/2018 employment contracts, HEC degree equivalence, RRA PAYE bands, and Kigali living budgets.",
            link: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`,
            linkLabel: "Explore Career Guides →",
          },
          {
            title: "Free RRA PAYE, RSSB & CV Calculators",
            body: "Compare gross vs. net RWF salaries after 6% RSSB pension and statutory PAYE brackets, or export clean Word (.docx) CVs and cover letters free.",
            link: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
            linkLabel: "Open Free Career Tools →",
          },
          {
            title: "RPPA & Registered Rwanda Employers",
            body: "Look up operating companies, public procurement categories, RRA Tax Identification Numbers (TIN), and official RDB registry links before applying.",
            link: `/${ROUTES.JOB_SEEKER.COMPANY_EN}?view=rppa`,
            linkLabel: "Search Employer Directory →",
          },
        ].map((c) => (
          <Grid item xs={12} md={4} key={c.title}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark" ? "rgba(15, 23, 42, 0.55)" : "grey.50",
                border: "1px solid",
                borderColor: "divider",
                height: "100%",
              }}
            >
              <Typography variant="subtitle1" fontWeight={800}>
                {c.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.65 }}>
                {c.body}
              </Typography>
              <Typography
                component={RouterLink}
                to={c.link}
                sx={{
                  display: "inline-block",
                  mt: 1,
                  color: "primary.main",
                  fontWeight: 700,
                  textDecoration: "none",
                  fontSize: 14,
                }}
              >
                {c.linkLabel}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 3, pt: 2.5, borderTop: "1px solid", borderColor: "divider" }}>
        <Typography component="h3" variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>
          Frequently Asked Questions on Imyanya
        </Typography>
        <Grid container spacing={2}>
          {HOME_FAQS.map((item) => (
            <Grid item xs={12} md={4} key={item.q}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  border: "1px solid",
                  borderColor: "divider",
                  height: "100%",
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  {item.q}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {item.a}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Stack
        direction="row"
        spacing={1}
        sx={{ mt: 2.25, flexWrap: "wrap", rowGap: 1 }}
        aria-label="Flagship Imyanya guides and tools"
      >
        {[
          { label: "Cost of Living & Salary Rwanda", href: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/cost-of-living-rwanda-salary` },
          { label: "Rwanda Labour Law Guide", href: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/rwanda-labour-law-guide-employees-employers` },
          { label: "MIFOTRA & NGO Jobs Guide", href: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/government-ngo-jobs-rwanda-guide` },
          { label: "Jobs by Location", href: `/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}` },
          { label: "Editorial Standards", href: `/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}` },
          { label: "About Imyanya", href: `/${ROUTES.JOB_SEEKER.ABOUT_US}` },
        ].map((chip) => (
          <Chip
            key={chip.label}
            component={RouterLink}
            to={chip.href}
            label={chip.label}
            clickable
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Stack>
    </CardContent>
  </Card>
);

export default SeoContent;
