import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import PostAddIcon from "@mui/icons-material/PostAdd";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useDispatch, useSelector } from "react-redux";

import { confirmModal } from "../../../../utils/sweetalert2Modal";
import errorHandling from "../../../../utils/errorHandling";

import { IMAGES, ROUTES } from "../../../../configs/constants";
import { removeUserInfo } from "../../../../redux/userSlice";
import tokenService from "../../../../services/tokenService";
import {
  resetSearchCompany,
  resetSearchJobPostFilter,
  resetSearchResume,
} from "../../../../redux/filterSlice";
import { useColorMode } from "../../../../contexts/ColorModeContext";
import { useLanguage } from "../../../../contexts/LanguageContext";

const drawerWidth = 264;

const LeftDrawer = ({
  window,
  pages,
  postJobUrl,
  mobileOpen,
  handleDrawerToggle,
}) => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { isDark, toggleColorMode } = useColorMode();
  const { lang, setLang, t, languages } = useLanguage();

  const { isAuthenticated } = useSelector((state) => state.user);

  const container =
    window !== undefined ? () => window().document.body : undefined;

  const handleLogout = () => {
    const accessToken = tokenService.getAccessTokenFromCookie();
    const backend = tokenService.getProviderFromCookie();
    dispatch(removeUserInfo({ accessToken, backend }))
      .unwrap()
      .then(() => {
        dispatch(resetSearchJobPostFilter());
        dispatch(resetSearchCompany());
        dispatch(resetSearchResume());

        nav(`/${ROUTES.AUTH.LOGIN}`);
      })
      .catch((error) => {
        errorHandling(error);
      });
  };

  const drawer = (
    <Box sx={{ textAlign: "center" }}>
      <Stack
        sx={{
          py: 2,
          background: (theme) => theme.palette.primary.gradient,
          borderRadius: "0 10px 0 0",
        }}
        justifyContent="center"
        alignItems="center"
        component={Link}
        to="/"
        onClick={handleDrawerToggle}
      >
        <Avatar
          src={IMAGES.getTextLogo("light")}
          sx={{
            width: "55%",
            height: 44,
            transition: "transform 0.2s ease-in-out",
            "&:hover": {
              transform: "scale(1.05)",
            },
          }}
          variant="square"
          alt="Imyanya logo"
        />
      </Stack>

      <Divider />

      <List sx={{ py: 1.5 }} onClick={handleDrawerToggle}>
        {pages.map((page) => (
          <ListItem
            key={page.id}
            component={page.href ? "a" : NavLink}
            href={page.href}
            to={page.href ? undefined : page.path}
            target={page.href ? "_blank" : undefined}
            rel={page.href ? "noopener noreferrer" : undefined}
            disablePadding
            sx={{ mb: 0.75, mx: 1 }}
          >
            <ListItemButton
              sx={{
                textAlign: "center",
                borderRadius: 2,
                transition: "all 0.2s ease-in-out",
                color: "primary.main",
                "&.active": {
                  backgroundColor: "primary.background",
                  color: "primary.main",
                  fontWeight: 700,
                },
                "&:hover": {
                  backgroundColor: "action.hover",
                  transform: "translateX(4px)",
                },
              }}
            >
              <ListItemText
                primary={page.label}
                primaryTypographyProps={{
                  fontSize: "0.95rem",
                  fontWeight: 600,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Theme & Language Preferences inside Mobile Drawer */}
      <Divider variant="middle" />
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ display: "block", mb: 1, textTransform: "uppercase" }}
        >
          {t("nav.language")}
        </Typography>
        <Stack direction="row" spacing={0.75} justifyContent="center" sx={{ mb: 1.5 }}>
          {languages.map((item) => {
            const active = item.code === lang;
            return (
              <Chip
                key={item.code}
                label={`${item.flag} ${item.shortLabel}`}
                size="small"
                clickable
                color={active ? "primary" : "default"}
                variant={active ? "filled" : "outlined"}
                onClick={() => setLang(item.code)}
                sx={{ fontWeight: 700 }}
              />
            );
          })}
        </Stack>
        <Button
          fullWidth
          size="small"
          variant="outlined"
          onClick={toggleColorMode}
          startIcon={
            isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />
          }
          sx={{ borderRadius: 2, fontWeight: 700 }}
        >
          {isDark ? t("nav.lightMode") : t("nav.darkMode")}
        </Button>
      </Box>

      <Divider variant="middle" />

      <Stack spacing={1} sx={{ px: 2, pt: 1.5, pb: 1 }} onClick={handleDrawerToggle}>

        <Button
          component="a"
          href={postJobUrl}
          variant="contained"
          color="warning"
          fullWidth
          startIcon={<PostAddIcon />}
          sx={{
            py: 1.15,
            color: "#2f1578",
            fontWeight: 800,
            borderRadius: 2,
            boxShadow: (theme) => theme.customShadows.small,
          }}
        >
          {t("nav.postJob")}
        </Button>
      </Stack>

      <Stack spacing={1.5} sx={{ p: 2 }} onClick={handleDrawerToggle}>
        {isAuthenticated ? (
          <Button
            variant="contained"
            color="error"
            fullWidth
            sx={{ py: 1, textTransform: "none", fontWeight: 700, borderRadius: 2 }}
            onClick={() =>
              confirmModal(
                handleLogout,
                "Logout account",
                "Are you sure you want to sign out?",
                "question"
              )
            }
          >
            {t("nav.logout")}
          </Button>
        ) : (
          <Stack spacing={1} sx={{ display: { xs: "flex", sm: "none" } }}>
            <Button
              variant="outlined"
              color="primary"
              fullWidth
              sx={{ py: 0.9, textTransform: "none", fontWeight: 700, borderRadius: 2 }}
              onClick={() => nav(`/${ROUTES.AUTH.LOGIN}`)}
            >
              {t("nav.login")}
            </Button>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              sx={{ py: 0.95, textTransform: "none", fontWeight: 700, borderRadius: 2 }}
              onClick={() => nav(`/${ROUTES.AUTH.REGISTER}`)}
            >
              {t("nav.register")}
            </Button>
          </Stack>
        )}
      </Stack>
    </Box>
  );

  return (
    <Drawer
      container={container}
      variant="temporary"
      open={mobileOpen}
      onClose={handleDrawerToggle}
      ModalProps={{
        keepMounted: true,
      }}
      sx={{
        display: { xs: "block", sm: "block", md: "none" },
        "& .MuiDrawer-paper": {
          boxSizing: "border-box",
          width: drawerWidth,
          boxShadow: (theme) => theme.customShadows.card,
          border: "none",
          borderRadius: "0 10px 0 0",
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export default LeftDrawer;
