import * as React from "react";

import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useSelector } from "react-redux";

import {
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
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

const getNavPages = (t) => ({
  [HOST_NAME.MYJOB]: [
    {
      id: 1,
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
      id: 2,
      label: t("nav.company"),
      path: `/${ROUTES.JOB_SEEKER.COMPANY_EN}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.COMPANY_EN}`,
        `/${ROUTES.JOB_SEEKER.COMPANY}`,
        "/employers",
      ],
    },
    {
      id: 3,
      label: t("nav.careerGuide"),
      path: `/${ROUTES.JOB_SEEKER.CAREER_GUIDE}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.CAREER_GUIDE}`,
        "/career-guide",
        `/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`,
        "/career-advice",
      ],
    },
    {
      id: 4,
      label: t("nav.makeCvCl"),
      path: `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.CAREER_TOOLS}`,
        `/${ROUTES.JOB_SEEKER.CV_BUILDER}`,
        `/${ROUTES.JOB_SEEKER.COVER_LETTER_BUILDER}`,
      ],
    },
    {
      id: 5,
      label: t("nav.aboutUs"),
      path: `/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`,
      matchPrefixes: [
        `/${ROUTES.JOB_SEEKER.ABOUT_US_EN}`,
        `/${ROUTES.JOB_SEEKER.ABOUT_US}`,
        "/about",
      ],
    },
    {
      id: 6,
      label: t("nav.bookEvents"),
      href: "https://tickets.imyanya.rw/",
    },
  ],

  [HOST_NAME.EMPLOYER_MYJOB]: [
    {
      id: 1,
      label: "About",
      path: `/${ROUTES.EMPLOYER.INTRODUCE}`,
    },
    {
      id: 2,
      label: "Services",
      path: `/${ROUTES.EMPLOYER.SERVICE}`,
    },
    {
      id: 3,
      label: "Pricing",
      path: `/${ROUTES.EMPLOYER.PRICING}`,
    },
    {
      id: 4,
      label: "Support",
      path: `/${ROUTES.EMPLOYER.SUPPORT}`,
    },
    {
      id: 5,
      label: "Recruitment Blog",
      path: `/${ROUTES.EMPLOYER.BLOG}`,
    },
  ],
});

const isPageActive = (page, pathname = "") => {
  if (!page || !pathname) return false;
  if (Array.isArray(page.matchPrefixes)) {
    return page.matchPrefixes.some((prefix) => pathname.startsWith(prefix));
  }
  return Boolean(page.path && pathname.startsWith(page.path));
};

const Header = () => {
  const location = useLocation();
  const nav = useNavigate();
  const { isDark, toggleColorMode } = useColorMode();
  const { lang, setLang, t, languages } = useLanguage();

  const hostName = getCanonicalHostName(window.location.hostname);
  const navPages = React.useMemo(() => getNavPages(t), [t]);
  const activePages = navPages[hostName] || [];

  const employerJobPostUrl =
    hostName === HOST_NAME.EMPLOYER_MYJOB
      ? `/${ROUTES.EMPLOYER.JOB_POST}`
      : `https://${HOST_NAME.EMPLOYER_MYJOB}/${ROUTES.EMPLOYER.JOB_POST}`;

  const { currentUser, isAuthenticated } = useSelector((state) => state.user);

  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [anchorElLang, setAnchorElLang] = React.useState(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const currentLanguage =
    languages.find((item) => item.code === lang) || languages[0];

  const handleDrawerToggle = () => {
    setMobileOpen((prevState) => !prevState);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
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

  const authArea = isAuthenticated ? (
    <Box sx={{ flexGrow: 0, ml: 1 }}>
      <Card
        variant="outlined"
        onClick={handleOpenUserMenu}
        sx={{
          p: 0.5,
          borderRadius: 50,
          backgroundColor: "transparent",
          borderColor: "#7e57c2",
          cursor: "pointer",
        }}
      >
        <Stack direction="row" justifyContent="center" alignItems="center">
          <Avatar alt="User Avatar" src={currentUser?.avatarUrl} />

          <Typography
            variant="subtitle1"
            sx={{
              px: 1,
              color: "white",
              display: {
                xs: "none",
                sm: "block",
              },
            }}
          >
            {currentUser?.fullName}
          </Typography>
        </Stack>
      </Card>

      <UserMenu
        anchorElUser={anchorElUser}
        open={Boolean(anchorElUser)}
        handleCloseUserMenu={handleCloseUserMenu}
      />
    </Box>
  ) : (
    <Box sx={{ ml: { xs: 1, md: 1.5 }, display: "block", flexShrink: 0 }}>
      <Stack direction="row" spacing={1}>
        <Button
          variant="outlined"
          color="inherit"
          sx={{ color: "white", whiteSpace: "nowrap" }}
          onClick={handleLogin}
        >
          {t("nav.login")}
        </Button>

        <Button
          variant="outlined"
          color="inherit"
          sx={{
            color: "white",
            whiteSpace: "nowrap",
            display: {
              xs: "none",
              sm: "inline-flex",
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
        sx={{
          boxShadow: isDark
            ? "0 6px 26px -8px rgba(0, 0, 0, 0.7)"
            : "0 4px 24px -8px rgba(68, 29, 160, 0.35)",
          backgroundColor: isDark
            ? "rgba(18, 24, 38, 0.92)"
            : "rgba(68, 29, 160, 0.85)",
          backgroundImage: isDark
            ? "linear-gradient(120deg, rgba(15,23,42,0.96) 0%, rgba(30,27,75,0.94) 55%, rgba(49,46,129,0.92) 100%)"
            : "linear-gradient(120deg, rgba(47,21,120,0.9) 0%, rgba(68,29,160,0.85) 50%, rgba(109,40,217,0.85) 100%)",
          backdropFilter: "blur(14px) saturate(160%)",
          WebkitBackdropFilter: "blur(14px) saturate(160%)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
          "&:before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background:
              "linear-gradient(90deg, #ff9800 0%, #6d28d9 50%, #8b5cf6 100%)",
            zIndex: 1301,
          },
        }}
        id="common-header"
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 0.5 }}>
            {/* Desktop Logo */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              component={Link}
              to="/"
              sx={{ flexShrink: 0 }}
            >
              <Avatar
                src={IMAGES.getTextLogo("light")}
                sx={{
                  display: {
                    xs: "none",
                    md: "flex",
                  },
                  mr: 1,
                  width: "100%",
                  height: 40,
                  pb: 0.5,
                  filter: "drop-shadow(0 2px 10px rgba(255, 255, 255, 0.35))",
                  transition: "filter 0.2s ease",
                  "&:hover": {
                    filter:
                      "drop-shadow(0 2px 16px rgba(255, 213, 79, 0.55))",
                  },
                }}
                variant="square"
                alt="Imyanya logo"
              />
            </Stack>

            <Divider
              orientation="vertical"
              flexItem
              variant="middle"
              sx={{
                mx: { md: 1, lg: 1.5 },
                borderColor: "rgba(255,255,255,0.28)",
                display: {
                  xs: "none",
                  md: "flex",
                },
              }}
            />

            {/* Mobile Menu Button */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{
                mr: 1,
                display: {
                  md: "none",
                },
              }}
            >
              <MenuIcon />
            </IconButton>

            {/* Mobile Logo */}
            <Box
              sx={{
                flexGrow: 1,
                display: {
                  xs: "flex",
                  md: "none",
                },
                alignItems: "center",
              }}
            >
              <Link to="/" aria-label="Imyanya Home">
                <Avatar
                  src={IMAGES.getLogo("medium", "light")}
                  sx={{
                    mr: 1,
                    width: 38,
                    height: 38,
                  }}
                  variant="square"
                  alt="Imyanya logo"
                />
              </Link>

              <Menu
                anchorEl={anchorElNav}
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "left",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "left",
                }}
                keepMounted
                open={Boolean(anchorElNav)}
                onClose={handleCloseNavMenu}
                sx={{
                  display: {
                    xs: "block",
                    md: "none",
                  },
                }}
              >
                {activePages.map((page) =>
                  page.href ? (
                    <MenuItem
                      key={page.id}
                      onClick={handleCloseNavMenu}
                      component="a"
                      href={page.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Typography textAlign="center">{page.label}</Typography>
                    </MenuItem>
                  ) : (
                    <MenuItem
                      key={page.id}
                      onClick={handleCloseNavMenu}
                      component={NavLink}
                      to={page.path}
                    >
                      <Typography textAlign="center">{page.label}</Typography>
                    </MenuItem>
                  )
                )}
              </Menu>
            </Box>

            {/* Desktop Navigation */}
            <Box
              sx={{
                flexGrow: 1,
                display: {
                  xs: "none",
                  md: "flex",
                },
                alignItems: "center",
                minWidth: 0,
              }}
            >
              {activePages.map((page) => {
                const active = isPageActive(page, location?.pathname);
                return page.href ? (
                  <a
                    href={page.href}
                    key={page.id}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleCloseNavMenu}
                    style={{ textDecoration: "none" }}
                  >
                    <Button
                      color="primary"
                      sx={{
                        my: 1.5,
                        mr: { md: 0.25, lg: 0.4 },
                        color: "white",
                        display: "block",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        borderRadius: "999px",
                        px: { md: 1, lg: 1.4 },
                        transition: "all 0.2s ease",
                        "&:hover": {
                          backgroundColor: "rgba(255, 255, 255, 0.16)",
                          boxShadow: "0 4px 14px -4px rgba(0, 0, 0, 0.4)",
                        },
                      }}
                    >
                      {page.label}
                    </Button>
                  </a>
                ) : (
                  <Link
                    to={page.path}
                    key={page.id}
                    onClick={handleCloseNavMenu}
                    style={{ textDecoration: "none" }}
                  >
                    <Button
                      color="primary"
                      sx={{
                        my: 1.5,
                        mr: { md: 0.25, lg: 0.4 },
                        display: "block",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        borderRadius: "999px",
                        px: { md: 1, lg: 1.4 },
                        fontWeight: active ? 800 : 600,
                        color: active ? "#2f1578" : "white",
                        backgroundColor: "transparent",
                        backgroundImage: active
                          ? "linear-gradient(135deg, #ffffff 0%, #ede9fe 100%)"
                          : "none",
                        boxShadow: active
                          ? "0 4px 14px -4px rgba(0, 0, 0, 0.45)"
                          : "none",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          backgroundColor: active
                            ? "#ffffff"
                            : "rgba(255, 255, 255, 0.16)",
                        },
                      }}
                    >
                      {page.label}
                    </Button>
                  </Link>
                );
              })}
            </Box>

            {/* Compact Theme + Language Utility Controls */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{ flexShrink: 0, mr: { xs: 0.5, md: 0.75 } }}
            >
              <Tooltip title={t("nav.language")}>
                <Button
                  size="small"
                  color="inherit"
                  aria-label={`${t("nav.language")}: ${currentLanguage.label}`}
                  aria-haspopup="true"
                  aria-expanded={Boolean(anchorElLang)}
                  data-testid="language-switcher-button"
                  onClick={handleOpenLangMenu}
                  startIcon={<TranslateIcon sx={{ fontSize: 16 }} />}
                  endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 16, ml: -0.5 }} />}
                  sx={{
                    color: "white",
                    minWidth: 0,
                    px: { xs: 0.9, sm: 1.1 },
                    py: 0.55,
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.28)",
                    bgcolor: "rgba(255,255,255,0.08)",
                    fontSize: 12,
                    fontWeight: 800,
                    whiteSpace: "nowrap",
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.18)",
                    },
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
                        <CheckIcon
                          fontSize="small"
                          color="primary"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </MenuItem>
                  );
                })}
              </Menu>

              <Tooltip
                title={isDark ? t("nav.switchToLight") : t("nav.switchToDark")}
              >
                <IconButton
                  color="inherit"
                  size="small"
                  aria-label={
                    isDark ? t("nav.switchToLight") : t("nav.switchToDark")
                  }
                  data-testid="theme-mode-toggle"
                  onClick={toggleColorMode}
                  sx={{
                    color: isDark ? "#ffd54f" : "#ffffff",
                    border: "1px solid rgba(255,255,255,0.28)",
                    bgcolor: "rgba(255,255,255,0.08)",
                    width: 34,
                    height: 34,
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.18)",
                    },
                  }}
                >
                  {isDark ? (
                    <LightModeOutlinedIcon sx={{ fontSize: 18 }} />
                  ) : (
                    <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />
                  )}
                </IconButton>
              </Tooltip>
            </Stack>

            {/* Post a Job CTA */}
            <Button
              component="a"
              href={employerJobPostUrl}
              variant="contained"
              color="warning"
              aria-label={t("nav.postJob")}
              title={t("nav.postJob")}
              sx={{
                mr: { md: 0.5, lg: 1 },
                minWidth: { md: 42, lg: "auto" },
                px: { md: 1, lg: 1.75 },
                py: 0.9,
                borderRadius: "999px",
                color: "#2f1578",
                fontWeight: 800,
                whiteSpace: "nowrap",
                flexShrink: 0,
                boxShadow: "0 5px 14px -5px rgba(0, 0, 0, 0.55)",
                display: { xs: "none", md: "inline-flex" },
                "&:hover": {
                  backgroundColor: "#ffb300",
                  transform: "translateY(-1px)",
                  boxShadow: "0 8px 18px -6px rgba(0, 0, 0, 0.6)",
                },
              }}
            >
              <PostAddIcon fontSize="small" />
              <Box
                component="span"
                sx={{ display: { md: "none", lg: "inline" }, ml: 0.75 }}
              >
                {t("nav.postJob")}
              </Box>
            </Button>

            {isAuthenticated && <NotificationCard />}
            {isAuthenticated && <ChatCard />}
            {authArea}
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Box component="nav">
        <LeftDrawer
          pages={activePages}
          postJobUrl={employerJobPostUrl}
          mobileOpen={mobileOpen}
          handleDrawerToggle={handleDrawerToggle}
        />
      </Box>
    </>
  );
};

export default Header;
