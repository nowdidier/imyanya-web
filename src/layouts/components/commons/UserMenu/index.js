import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Button, Divider, Menu, Stack, Typography } from "@mui/material";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import LandscapeOutlinedIcon from "@mui/icons-material/LandscapeOutlined";
import LogoutIcon from "@mui/icons-material/Logout";

import { confirmModal } from "../../../../utils/sweetalert2Modal";
import errorHandling from "../../../../utils/errorHandling";

import { removeUserInfo } from "../../../../redux/userSlice";

import { ROLES_NAME, ROUTES } from "../../../../configs/constants";
import tokenService from "../../../../services/tokenService";
import {
  resetSearchCompany,
  resetSearchJobPostFilter,
  resetSearchResume,
} from "../../../../redux/filterSlice";

const jobSeekerUserMenu = [
  {
    label: "Account Management",
    path: ROUTES.JOB_SEEKER.DASHBOARD,
    icon: DashboardOutlinedIcon,
  },
];

const employerUserMenu = [
  {
    label: "Employer Dashboard",
    path: ROUTES.EMPLOYER.DASHBOARD,
    icon: DashboardOutlinedIcon,
  },
];

const UserMenu = ({ anchorElUser, open, handleCloseUserMenu }) => {
  const nav = useNavigate();
  const dispatch = useDispatch();
  const { currentUser } = useSelector((state) => state.user);

  const menuItems = React.useMemo(() => {
    return currentUser?.roleName === ROLES_NAME.JOB_SEEKER
      ? jobSeekerUserMenu
      : currentUser?.roleName === ROLES_NAME.EMPLOYER
      ? employerUserMenu
      : [];
  }, [currentUser]);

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

  return (
    <Menu
      anchorEl={anchorElUser}
      id="account-menu"
      open={open}
      onClose={handleCloseUserMenu}
      PaperProps={{
        elevation: 0,
        sx: {
          minWidth: 240,
          overflow: "visible",
          filter: "drop-shadow(0px 4px 16px rgba(15, 23, 42, 0.18))",
          mt: 1.5,
          borderRadius: 2,
          "&:before": {
            content: '""',
            display: "block",
            position: "absolute",
            top: 0,
            right: 14,
            width: 10,
            height: 10,
            bgcolor: "background.paper",
            transform: "translateY(-50%) rotate(45deg)",
            zIndex: 0,
          },
        },
      }}
      transformOrigin={{ horizontal: "right", vertical: "top" }}
      anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
    >
      <Box sx={{ px: 2, py: 1.25 }}>
        <Typography variant="subtitle2" fontWeight={800} noWrap>
          {currentUser?.fullName || "Imyanya Member"}
        </Typography>
        {currentUser?.email && (
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
            {currentUser.email}
          </Typography>
        )}
        <Typography
          variant="caption"
          color="primary.main"
          fontWeight={700}
          sx={{ display: "block", mt: 0.35 }}
        >
          1 Account · All Site Options Unlocked
        </Typography>
      </Box>

      <Divider />

      <Stack spacing={0.5} sx={{ p: 1 }}>
        {menuItems.map((item) => {
          const IconComp = item.icon;
          return (
            <Button
              key={item.path}
              component={Link}
              to={`/${item.path}`}
              onClick={handleCloseUserMenu}
              color="primary"
              variant="text"
              startIcon={<IconComp fontSize="small" />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                justifyContent: "flex-start",
                borderRadius: 1.5,
              }}
              fullWidth
            >
              {item.label}
            </Button>
          );
        })}

        <Button
          component={Link}
          to={`/${ROUTES.JOB_SEEKER.IBIBANZA}`}
          onClick={handleCloseUserMenu}
          color="inherit"
          variant="text"
          startIcon={<LandscapeOutlinedIcon fontSize="small" color="success" />}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            justifyContent: "flex-start",
            borderRadius: 1.5,
          }}
          fullWidth
        >
          Imyanya y&apos;ibibanza
        </Button>

        <Button
          component={Link}
          to={`/${ROUTES.JOB_SEEKER.TICKETS}`}
          onClick={handleCloseUserMenu}
          color="inherit"
          variant="text"
          startIcon={<ConfirmationNumberOutlinedIcon fontSize="small" color="warning" />}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            justifyContent: "flex-start",
            borderRadius: 1.5,
          }}
          fullWidth
        >
          Imyanya Tickets &amp; Passes
        </Button>

        <Divider sx={{ my: 0.5 }} />

        <Button
          startIcon={<LogoutIcon fontSize="small" />}
          variant="text"
          color="error"
          data-testid="usermenu-logout-btn"
          sx={{
            textTransform: "none",
            fontWeight: 700,
            justifyContent: "flex-start",
            borderRadius: 1.5,
          }}
          fullWidth
          onClick={() => {
            handleCloseUserMenu();
            confirmModal(
              handleLogout,
              "Logout account",
              "Are you sure you want to sign out?",
              "question"
            );
          }}
        >
          Logout
        </Button>
      </Stack>
    </Menu>
  );
};

export default UserMenu;
