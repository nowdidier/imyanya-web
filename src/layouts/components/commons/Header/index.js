import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import PostAddIcon from "@mui/icons-material/PostAdd";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import TranslateIcon from "@mui/icons-material/Translate";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon from "@mui/icons-material/Check";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";

import {
  HOST_NAME,
  IMAGES,
  ROUTES,
  getCanonicalHostName,
} from "../../../../configs/constants";
import { useColorMode } from "../../../../contexts/ColorModeContext";
import { useLanguage } from "../../../../contexts/LanguageContext";

import UserMenu from "../UserMenu";
import LeftDrawer from "../LeftDrawer";

import NotificationCard from "../../../../components/NotificationCard";
import ChatCard from "../../../../components/ChatCard";

const getPrimaryNavItems = (t) => ({
  [HOST_NAME.MYJOB]: [
    {
      id: "jobs",
      label: t("nav.jobs"),
      path: `/${ROUTES.JOB_SEEKER.JOBS_EN}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.JOBS_EN}`,
        `/${ROUTES.JOB_SEEKER.JOBS}`,
        "/jobs",
        "/job-vacancies-rwanda",
        "/kigali-jobs",
        `/${ROUTES.JOB_SEEKER.OPPORTUNITIES}`,
        "/opportunities-rwanda",
        "/jobs-by-",
      ],
    },
    {
      id: "ibibanza",
      label: t("nav.ibibanzaNav") || "Ibibanza",
      path: `/${ROUTES.JOB_SEEKER.IBIBANZA}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.IBIBANZA}`,
        "/plots-for-sale",
        "/land-for-sale-rwanda",
      ],
    },
    {
      id: "company",
      label: t("nav.company"),
      path: `/${ROUTES.JOB_SEEKER.COMPANY_EN}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.COMPANY_EN}`,
        `/${ROUTES.JOB_SEEKER.COMPANY}`,
        "/employers",
      ],
    },
    {
      id: "talent",
      label: t("nav.talent"),
      path: `/${ROUTES.JOB_SEEKER.TALENT}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.TALENT}`,
        `/${ROUTES.JOB_SEEKER.TALENT_EN}`,
        "/candidates",
      ],
    },
  ],
  [HOST_NAME.EMPLOYER_MYJOB]: [
    { id: 1, label: "About", path: `/${ROUTES.EMPLOYER.INTRODUCE}` },
    { id: 2, label: "Services", path: `/${ROUTES.EMPLOYER.SERVICE}` },
    { id: 3, label: "Pricing", path: `/${ROUTES.EMPLOYER.PRICING}` },
    { id: 4, label: "Support", path: `/${ROUTES.EMPLOYER.SUPPORT}` },
    { id: 5, label: "Recruitment Blog", path: `/${ROUTES.EMPLOYER.BLOG}` },
  ],
});

const getResourceItems = (t) => [
  {
    id: "career-tools",
    label: t("nav.makeCvCl"),
    description: "Free Word & PDF builders",
    path: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
    icon: <BuildOutlinedIcon fontSize="small" color="primary" />,
  },
  {
    id: "bus-tickets",
    label: t("nav.bookEvents"),
    description: "Visual route maps, seat deck & direct holder WhatsApp/call",
    path: `/${ROUTES.JOB_SEEKER.TICKETS}`,
    icon: <ConfirmationNumberOutlinedIcon fontSize="small" color="warning" />,
  },
  {
    id: "event-tickets-portal",
    label: "Event Tickets (tickets.imyanya.rw)",
    description: "Direct portal for concerts, sports & summits",
    href: "https://tickets.imyanya.rw/",
    icon: <ConfirmationNumberOutlinedIcon fontSize="small" color="primary" />,
  },
  {
    id: "paid-services",
    label: t("nav.paidServices"),
    description: "MoMo 156833 packages & rates",
    path: `/${ROUTES.JOB_SEEKER.PAID_SERVICES}`,
    icon: <PaymentsOutlinedIcon fontSize="small" color="warning" />,
  },
  {
    id: "career-advice",
    label: t("footer.careerAdvice"),
    description: "Interviews, CVs & skills articles",
    path: `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`,
    icon: <ArticleOutlinedIcon fontSize="small" color="primary" />,
  },
  {
    id: "about",
    label: t("nav.aboutUs"),
    description: "About Imyanya & policies",
    path: `/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`,
    icon: <InfoOutlinedIcon fontSize="small" color="action" />,
  },
];

const isPageActive = (page, pathname = "") => {
  if (!page || !pathname) return false;
  if (Array.isArray(page.matchPrefixes)) {
    return page.matchPrefixes.some((prefix) => pathname.startsWith(prefix));
  }
  return Boolean(page.path && pathname.startsWith(page.path));
};

const RESOURCE_PREFIXES = [
  `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
  `/${ROUTES.JOB_SEEKER.PAID_SERVICES}`,
  `/${ROUTES.JOB_SEEKER.TICKETS}`,
  "/events",
  "/imyanya-tickets",
  "/tickets-rwanda",
  `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`,
  `/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`,
  `/${ROUTES.JOB_SEEKER.ABOUT_US}`,
  "/career-advice",
  "/packages",
  "/about",
];

const Header = () => {
  const location = useLocation();
  const nav = useNavigate();
  const { isDark, toggleColorMode } = useColorMode();
  const { lang, setLang, t, languages } = useLanguage();

  const hostName = getCanonicalHostName(window.location.hostname);
  const navByHost = React.useMemo(() => getPrimaryNavItems(t), [t]);
  const primaryPages = React.useMemo(
    () => navByHost[hostName] || [],
    [navByHost, hostName]
  );
  const resourceItems = React.useMemo(() => getResourceItems(t), [t]);
  const allDrawerPages = React.useMemo(
    () =>
      hostName === HOST_NAME.MYJOB
        ? [
            ...primaryPages,
            {
              id: "career-tools",
              label: t("nav.makeCvCl"),
              path: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
            },
            {
              id: "events",
              label: t("nav.bookEvents"),
              path: `/${ROUTES.JOB_SEEKER.TICKETS}`,
            },
            {
              id: "paid-services",
              label: t("nav.paidServices"),
              path: `/${ROUTES.JOB_SEEKER.PAID_SERVICES}`,
            },
            {
              id: "about",
              label: t("nav.aboutUs"),
              path: `/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`,
            },
          ]
        : primaryPages,
    [hostName, primaryPages, t]
  );

  const isResourceActive = RESOURCE_PREFIXES.some((prefix) =>
    (location?.pathname || "").startsWith(prefix)
  );

  const employerJobPostUrl =
    hostName === HOST_NAME.EMPLOYER_MYJOB
      ? `/${ROUTES.EMPLOYER.JOB_POST}`
      : `https://${HOST_NAME.EMPLOYER_MYJOB}/${ROUTES.EMPLOYER.JOB_POST}`;

  const { currentUser, isAuthenticated } = useSelector((state) => state.user);

  const [anchorElResources, setAnchorElResources] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [anchorElLang, setAnchorElLang] = React.useState(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const currentLanguage =
    languages.find((item) => item.code === lang) || languages[0];

  const handleDrawerToggle = () => {
    setMobileOpen((prevState) => !prevState);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenLangMenu = (event) => {
    setAnchorElLang(event.currentTarget);
  };

  const handleCloseLangMenu = () => {
    setAnchorElLang(null);
  };

  const handleSelectLanguage = (code) => {
    setLang(code);
    setAnchorElLang(null);
  };

  const handleLogin = () => {
    nav(`/${ROUTES.AUTH.LOGIN}`);
  };

  const handleSignUp = () => {
    nav(`/${ROUTES.AUTH.REGISTER}`);
  };

  const userInitial = (currentUser?.fullName || currentUser?.email || "M")
    .trim()
    .charAt(0)
    .toUpperCase();

  const authArea = isAuthenticated ? (
    <Box sx={{ flexGrow: 0, ml: 1 }}>
      <Button
        type="button"
        onClick={handleOpenUserMenu}
        data-testid="header-user-menu-btn"
        aria-label={`Account menu for ${currentUser?.fullName || "Imyanya Member"}`}
        aria-haspopup="true"
        aria-expanded={Boolean(anchorElUser)}
        sx={{
          p: 0.5,
          pr: { xs: 0.5, sm: 1.25 },
          minWidth: 0,
          borderRadius: 2,
          border: "1px solid rgba(255,255,255,0.3)",
          bgcolor: "rgba(255,255,255,0.08)",
          textTransform: "none",
          color: "white",
          "&:hover": {
            bgcolor: "rgba(255,255,255,0.16)",
            borderColor: "rgba(255,255,255,0.5)",
          },
        }}
      >
        <Stack direction="row" justifyContent="center" alignItems="center" spacing={1}>
          <Avatar
            alt={currentUser?.fullName || "User Avatar"}
            src={currentUser?.avatarUrl || undefined}
            sx={{
              width: 28,
              height: 28,
              fontSize: 13,
              fontWeight: 800,
              bgcolor: "#f59e0b",
              color: "#111827",
            }}
          >
            {userInitial}
          </Avatar>

          <Typography
            variant="subtitle2"
            sx={{
              color: "white",
              fontWeight: 700,
              maxWidth: 140,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: {
                xs: "none",
                sm: "block",
              },
            }}
          >
            {currentUser?.fullName || "Member"}
          </Typography>
        </Stack>
      </Button>

      <UserMenu
        anchorElUser={anchorElUser}
        open={Boolean(anchorElUser)}
        handleCloseUserMenu={handleCloseUserMenu}
      />
    </Box>
  ) : (
    <Box sx={{ ml: { xs: 0.5, md: 1 }, display: "block", flexShrink: 0 }}>
      <Stack direction="row" spacing={0.75}>
        <Button
          variant="text"
          color="inherit"
          size="small"
          sx={{
            color: "rgba(255,255,255,0.92)",
            whiteSpace: "nowrap",
            fontWeight: 600,
            px: 1.25,
            borderRadius: 1.5,
            "&:hover": { bgcolor: "rgba(255,255,255,0.12)" },
          }}
          onClick={handleLogin}
        >
          {t("nav.login")}
        </Button>

        <Button
          variant="outlined"
          color="inherit"
          size="small"
          sx={{
            color: "white",
            borderColor: "rgba(255,255,255,0.38)",
            whiteSpace: "nowrap",
            fontWeight: 600,
            px: 1.5,
            borderRadius: 1.5,
            display: {
              xs: "none",
              sm: "inline-flex",
            },
            "&:hover": {
              borderColor: "white",
              bgcolor: "rgba(255,255,255,0.1)",
            },
          }}
          onClick={handleSignUp}
        >
          {t("nav.register")}
        </Button>
      </Stack>
    </Box>
  );

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          boxShadow: isDark
            ? "0 1px 0 rgba(255, 255, 255, 0.08)"
            : "0 4px 20px -8px rgba(47, 21, 120, 0.35)",
          backgroundColor: isDark
            ? "rgba(13, 18, 30, 0.94)"
            : "rgba(47, 21, 120, 0.94)",
          backgroundImage: isDark
            ? "linear-gradient(120deg, rgba(13,18,30,0.98) 0%, rgba(23,28,50,0.96) 100%)"
            : "linear-gradient(120deg, rgba(47,21,120,0.97) 0%, rgba(68,29,160,0.95) 60%, rgba(91,33,182,0.94) 100%)",
          backdropFilter: "blur(14px) saturate(150%)",
          WebkitBackdropFilter: "blur(14px) saturate(150%)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
        }}
        id="common-header"
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 58, md: 64 },
              justifyContent: "space-between",
              gap: { xs: 1, md: 2 },
            }}
          >
            {/* Zone 1: Brand Lockup + Mobile Menu Toggle */}
            <Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{
                  mr: 0.75,
                  display: { md: "none" },
                }}
              >
                <MenuIcon />
              </IconButton>

              <Link
                to="/"
                aria-label="Imyanya Home"
                style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}
              >
                <Avatar
                  src={IMAGES.getTextLogo("light")}
                  sx={{
                    display: { xs: "none", md: "flex" },
                    width: "auto",
                    height: 36,
                    transition: "opacity 0.18s ease",
                    "&:hover": { opacity: 0.9 },
                  }}
                  variant="square"
                  alt="Imyanya logo"
                />
                <Avatar
                  src={IMAGES.getLogo("medium", "light")}
                  sx={{
                    display: { xs: "flex", md: "none" },
                    width: 34,
                    height: 34,
                  }}
                  variant="square"
                  alt="Imyanya logo"
                />
              </Link>
            </Stack>

            {/* Zone 2: Clean Single-Row Editorial Navigation */}
            <Box
              component="nav"
              aria-label="Primary navigation"
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: { md: 0.5, lg: 1.35 },
                flexGrow: 1,
                justifyContent: "center",
                minWidth: 0,
              }}
            >
              {primaryPages.map((page) => {
                const active = isPageActive(page, location?.pathname);
                return (
                  <Link
                    to={page.path}
                    key={page.id}
                    style={{ textDecoration: "none", flexShrink: 0 }}
                  >
                    <Button
                      color="inherit"
                      data-testid={`nav-link-${page.id}`}
                      sx={{
                        position: "relative",
                        py: 1,
                        px: { md: 1, lg: 1.25 },
                        minWidth: 0,
                        whiteSpace: "nowrap",
                        textTransform: "none",
                        fontSize: { md: "0.84rem", lg: "0.91rem" },
                        fontWeight: active ? 700 : 500,
                        color: active ? "#ffffff" : "rgba(255,255,255,0.88)",
                        borderRadius: 1.5,
                        transition: "color 0.16s ease, background-color 0.16s ease",
                        "&:hover": {
                          color: "#ffffff",
                          backgroundColor: "rgba(255,255,255,0.08)",
                        },
                        "&::after": active
                          ? {
                              content: '""',
                              position: "absolute",
                              left: 10,
                              right: 10,
                              bottom: 2,
                              height: 2.5,
                              borderRadius: 999,
                              bgcolor:
                                page.id === "ibibanza"
                                  ? "#34d399"
                                  : page.id === "talent"
                                    ? "#38bdf8"
                                    : "#ffb74d",
                            }
                          : undefined,
                      }}
                    >
                      {page.label}
                    </Button>
                  </Link>
                );
              })}

              {hostName === HOST_NAME.MYJOB && (
                <>
                  <Button
                    type="button"
                    color="inherit"
                    aria-haspopup="true"
                    aria-expanded={Boolean(anchorElResources)}
                    data-testid="nav-resources-btn"
                    onClick={(e) => setAnchorElResources(e.currentTarget)}
                    endIcon={
                      <KeyboardArrowDownIcon
                        sx={{
                          fontSize: 17,
                          transition: "transform 0.16s ease",
                          transform: anchorElResources ? "rotate(180deg)" : "none",
                        }}
                      />
                    }
                    sx={{
                      position: "relative",
                      py: 1,
                      px: { md: 1.25, lg: 1.5 },
                      minWidth: 0,
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                      textTransform: "none",
                      fontSize: { md: "0.875rem", lg: "0.9375rem" },
                      fontWeight: isResourceActive ? 700 : 500,
                      color: isResourceActive
                        ? "#ffffff"
                        : "rgba(255,255,255,0.84)",
                      borderRadius: 1.5,
                      "&:hover": {
                        color: "#ffffff",
                        backgroundColor: "rgba(255,255,255,0.08)",
                      },
                      "&::after": isResourceActive
                        ? {
                            content: '""',
                            position: "absolute",
                            left: 10,
                            right: 10,
                            bottom: 2,
                            height: 2.5,
                            borderRadius: 999,
                            bgcolor: "#ffb74d",
                          }
                        : undefined,
                    }}
                  >
                    {t("nav.resources")}
                  </Button>

                  <Menu
                    anchorEl={anchorElResources}
                    open={Boolean(anchorElResources)}
                    onClose={() => setAnchorElResources(null)}
                    anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                    transformOrigin={{ vertical: "top", horizontal: "left" }}
                    PaperProps={{
                      sx: {
                        mt: 1,
                        minWidth: 280,
                        borderRadius: 2.5,
                        p: 0.5,
                      },
                    }}
                  >
                    {resourceItems.map((item) =>
                      item.href ? (
                        <MenuItem
                          key={item.id}
                          component="a"
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setAnchorElResources(null)}
                          sx={{ borderRadius: 1.5, py: 1 }}
                        >
                          <ListItemIcon sx={{ minWidth: 34 }}>{item.icon}</ListItemIcon>
                          <ListItemText
                            primary={item.label}
                            secondary={item.description}
                            primaryTypographyProps={{ fontWeight: 700, fontSize: 13.5 }}
                            secondaryTypographyProps={{ fontSize: 11.5 }}
                          />
                        </MenuItem>
                      ) : (
                        <MenuItem
                          key={item.id}
                          component={Link}
                          to={item.path}
                          onClick={() => setAnchorElResources(null)}
                          sx={{ borderRadius: 1.5, py: 1 }}
                        >
                          <ListItemIcon sx={{ minWidth: 34 }}>{item.icon}</ListItemIcon>
                          <ListItemText
                            primary={item.label}
                            secondary={item.description}
                            primaryTypographyProps={{ fontWeight: 700, fontSize: 13.5 }}
                            secondaryTypographyProps={{ fontSize: 11.5 }}
                          />
                        </MenuItem>
                      )
                    )}
                  </Menu>
                </>
              )}
            </Box>

            {/* Zone 3: Utilities & Primary Action */}
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0 }}>
              <Tooltip title={t("nav.language")}>
                <Button
                  size="small"
                  color="inherit"
                  aria-label={`${t("nav.language")}: ${currentLanguage.label}`}
                  aria-haspopup="true"
                  aria-expanded={Boolean(anchorElLang)}
                  data-testid="language-switcher-button"
                  onClick={handleOpenLangMenu}
                  startIcon={<TranslateIcon sx={{ fontSize: 15 }} />}
                  endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 15, ml: -0.5 }} />}
                  sx={{
                    color: "white",
                    minWidth: 0,
                    px: 1,
                    py: 0.5,
                    borderRadius: 1.5,
                    border: "1px solid rgba(255,255,255,0.24)",
                    bgcolor: "rgba(255,255,255,0.06)",
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    "&:hover": { bgcolor: "rgba(255,255,255,0.14)" },
                  }}
                >
                  {currentLanguage.shortLabel}
                </Button>
              </Tooltip>

              <Menu
                anchorEl={anchorElLang}
                open={Boolean(anchorElLang)}
                onClose={handleCloseLangMenu}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
              >
                {languages.map((item) => {
                  const selected = item.code === lang;
                  return (
                    <MenuItem
                      key={item.code}
                      selected={selected}
                      data-testid={`lang-option-${item.code}`}
                      onClick={() => handleSelectLanguage(item.code)}
                      sx={{ minWidth: 168 }}
                    >
                      <ListItemIcon sx={{ minWidth: 28, fontSize: 16 }}>
                        <span>{item.flag}</span>
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{
                          fontWeight: selected ? 700 : 500,
                          fontSize: 14,
                        }}
                      />
                      {selected && (
                        <CheckIcon fontSize="small" color="primary" sx={{ ml: 1 }} />
                      )}
                    </MenuItem>
                  );
                })}
              </Menu>

              <Tooltip title={isDark ? t("nav.switchToLight") : t("nav.switchToDark")}>
                <IconButton
                  color="inherit"
                  size="small"
                  aria-label={isDark ? t("nav.switchToLight") : t("nav.switchToDark")}
                  data-testid="theme-mode-toggle"
                  onClick={toggleColorMode}
                  sx={{
                    color: isDark ? "#ffd54f" : "#ffffff",
                    border: "1px solid rgba(255,255,255,0.24)",
                    bgcolor: "rgba(255,255,255,0.06)",
                    borderRadius: 1.5,
                    width: 32,
                    height: 32,
                    "&:hover": { bgcolor: "rgba(255,255,255,0.14)" },
                  }}
                >
                  {isDark ? (
                    <LightModeOutlinedIcon sx={{ fontSize: 17 }} />
                  ) : (
                    <DarkModeOutlinedIcon sx={{ fontSize: 17 }} />
                  )}
                </IconButton>
              </Tooltip>

              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  mx: 0.25,
                  borderColor: "rgba(255,255,255,0.2)",
                  display: { xs: "none", md: "flex" },
                }}
              />

              <Button
                component="a"
                href={employerJobPostUrl}
                variant="contained"
                size="small"
                aria-label={t("nav.postJob")}
                startIcon={<PostAddIcon sx={{ fontSize: 17 }} />}
                sx={{
                  px: { md: 1.5, lg: 2 },
                  py: 0.75,
                  borderRadius: 1.5,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13.5,
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  display: { xs: "none", md: "inline-flex" },
                  "&&": {
                    bgcolor: "#ff9800",
                    color: "#1e1b4b",
                    backgroundImage: "none",
                    boxShadow: "none",
                  },
                  "&&:hover": {
                    bgcolor: "#ffb74d",
                    backgroundImage: "none",
                  },
                }}
              >
                {t("nav.postJob")}
              </Button>

              {isAuthenticated && <NotificationCard />}
              {isAuthenticated && <ChatCard />}
              {authArea}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="nav">
        <LeftDrawer
          pages={allDrawerPages}
          postJobUrl={employerJobPostUrl}
          mobileOpen={mobileOpen}
          handleDrawerToggle={handleDrawerToggle}
        />
      </Box>
    </>
  );
};

export default Header;
