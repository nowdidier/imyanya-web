import React from "react";
import { useLocation } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

import { TabTitle } from "../../../utils/generalFunction";
import NotFoundPage from "../../errorsPage/NotFoundPage";
import { EmployerHelpCard } from "../../../components/EmployerHelp";
import employerInfoPages from "../../../data/employerInfo";
import homeEmployerHiringImg from "../../../assets/images/home_employer_hiring_1796380083536.jpg";

const normalizePath = (pathname = "") => {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed.replace(/^\//, "") || "/";
};

const Hero = ({ title, subtitle }) => (
  <Box
    sx={{
      mt: { xs: 2.5, md: 4 },
      mb: { xs: 4, md: 6 },
      borderRadius: 3,
      overflow: "hidden",
      bgcolor: (theme) =>
        theme.palette.mode === "dark" ? "#111827" : "#ffffff",
      border: "1px solid",
      borderColor: "divider",
      boxShadow: (theme) => theme.customShadows.medium,
    }}
  >
    <Grid container alignItems="stretch">
      <Grid item xs={12} md={7} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Box sx={{ px: { xs: 2.5, sm: 4, md: 5 }, py: { xs: 3.5, md: 5 } }}>
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: "primary.main",
              mb: 1,
            }}
          >
            IMYANYA EMPLOYERS · RWANDA
          </Typography>
          <Typography
            variant="h2"
            component="h1"
            fontWeight={800}
            color="text.primary"
            sx={{ fontSize: { xs: "1.9rem", md: "2.65rem" }, textWrap: "balance" }}
          >
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 640, lineHeight: 1.7 }}>
            {subtitle}
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12} md={5}>
        <Box
          sx={{
            position: "relative",
            height: "100%",
            minHeight: { xs: 220, md: 280 },
            bgcolor: "#17113b",
          }}
        >
          <Box
            component="img"
            src={homeEmployerHiringImg}
            alt="Employer hiring team in Kigali"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, transparent 40%, rgba(15,23,42,0.75) 100%)",
              pointerEvents: "none",
            }}
          />
        </Box>
      </Grid>
    </Grid>
  </Box>
);

const Section = ({ heading, paragraphs = [], bullets = [] }) => (
  <Box sx={{ mb: 5 }}>
    <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 1.5 }}>
      {heading}
    </Typography>
    {paragraphs.map((paragraph) => (
      <Typography
        key={paragraph}
        variant="body1"
        color="text.secondary"
        sx={{ mb: 1.5, lineHeight: 1.8 }}
      >
        {paragraph}
      </Typography>
    ))}
    {bullets.length > 0 && (
      <List dense sx={{ mt: 1 }}>
        {bullets.map((bullet) => (
          <ListItem key={bullet} alignItems="flex-start" sx={{ px: 0 }}>
            <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
              <CheckCircleOutlineIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary={bullet} primaryTypographyProps={{ sx: { lineHeight: 1.7 } }} />
          </ListItem>
        ))}
      </List>
    )}
  </Box>
);

const PlanCard = ({ plan }) => (
  <Card
    variant="outlined"
    sx={{
      height: "100%",
      borderRadius: 3,
      position: "relative",
      borderColor: plan.highlight ? "primary.main" : "divider",
      bgcolor: "background.paper",
      boxShadow: (theme) =>
        plan.highlight ? theme.customShadows.medium : "none",
    }}
  >
    <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", height: "100%" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
        <Typography variant="h6" fontWeight={700}>
          {plan.name}
        </Typography>
        {plan.highlight && (
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "primary.main",
            }}
          >
            MOST POPULAR
          </Typography>
        )}
      </Stack>
      <Stack direction="baseline" spacing={1} sx={{ mt: 1, mb: 0.5 }}>
        <Typography variant="h4" fontWeight={800} color="primary.main" className="tabular-nums">
          {plan.price}
        </Typography>
        {plan.period && (
          <Typography variant="body2" color="text.secondary">
            {plan.period}
          </Typography>
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
        {plan.description}
      </Typography>
      <List dense sx={{ p: 0, mb: 2.5, flexGrow: 1 }}>
        {plan.features.map((feature) => (
          <ListItem key={feature} sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 28 }}>
              <CheckCircleOutlineIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary={feature} primaryTypographyProps={{ variant: "body2" }} />
          </ListItem>
        ))}
      </List>
      <Button
        fullWidth
        variant={plan.highlight ? "contained" : "outlined"}
        color="primary"
        href={plan.href}
        endIcon={<ArrowForwardIcon />}
        sx={{ fontWeight: 700 }}
      >
        {plan.cta}
      </Button>
    </CardContent>
  </Card>
);

const FaqItem = ({ question, answer }) => {
  const [expanded, setExpanded] = React.useState(false);

  return (
    <Card
      variant="outlined"
      sx={{ mb: 1.5, borderRadius: 2, bgcolor: expanded ? "action.hover" : "background.paper" }}
    >
      <Button
        fullWidth
        onClick={() => setExpanded((prev) => !prev)}
        startIcon={<HelpOutlineIcon color="primary" />}
        sx={{
          justifyContent: "flex-start",
          fontWeight: 600,
          py: 1.5,
          color: "text.primary",
        }}
      >
        {question}
      </Button>
      {expanded && (
        <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, pb: 2, lineHeight: 1.8 }}>
          {answer}
        </Typography>
      )}
    </Card>
  );
};

const BlogCard = ({ post }) => (
  <Card
    component="a"
    href={post.href}
    target="_blank"
    rel="noopener noreferrer"
    variant="outlined"
    sx={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      borderRadius: 2.5,
      textDecoration: "none",
      color: "inherit",
    }}
  >
    <CardContent sx={{ p: 3, flexGrow: 1 }}>
      <Stack direction="row" spacing={1.5} sx={{ mb: 1.5 }} alignItems="center">
        <Typography
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "primary.main",
          }}
        >
          {post.category}
        </Typography>
        <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
          <AccessTimeIcon fontSize="inherit" sx={{ fontSize: 14 }} />
          <Typography variant="caption">{post.readingTime}</Typography>
        </Stack>
      </Stack>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
        {post.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
        {post.excerpt}
      </Typography>
    </CardContent>
  </Card>
);

const EmployerInfoPage = () => {
  const { pathname } = useLocation();
  const page = employerInfoPages[normalizePath(pathname)];

  if (!page) {
    return <NotFoundPage />;
  }

  TabTitle(page.tabTitle);

  return (
    <Box sx={{ pb: 6 }}>
      <Hero {...page.hero} />

      {page.showEmployerHelp && (
        <Box sx={{ mb: 5 }}>
          <EmployerHelpCard
            source={page.helpSource || "pricing"}
            title="Dukeneye gufashwa gushaka umukozi?"
            description="Let us post the job, write the description, shortlist 5 CVs, or run the full recruitment. Pay by MoMo and send the screenshot on WhatsApp."
          />
        </Box>
      )}

      {(page.sections || []).map((section) => (
        <Section key={section.heading} {...section} />
      ))}

      {page.plans && (
        <Box sx={{ mb: 5 }}>
          <Grid container spacing={3}>
            {page.plans.map((plan) => (
              <Grid item xs={12} md={4} key={plan.name}>
                <PlanCard plan={plan} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {page.faqs && (
        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 2 }}>
            Frequently asked questions
          </Typography>
          {page.faqs.map((faq) => (
            <FaqItem key={faq.q} question={faq.q} answer={faq.a} />
          ))}
        </Box>
      )}

      {page.posts && (
        <Box sx={{ mb: 5 }}>
          <Grid container spacing={3}>
            {page.posts.map((post) => (
              <Grid item xs={12} sm={6} md={4} key={post.title}>
                <BlogCard post={post} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default EmployerInfoPage;
