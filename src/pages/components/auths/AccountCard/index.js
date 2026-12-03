import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import { ROUTES } from "../../../../configs/constants";
import toastMessages from "../../../../utils/toastMessages";
import errorHandling from "../../../../utils/errorHandling";
import BackdropLoading from "../../../../components/loading/BackdropLoading";

import FormPopup from "../../../../components/controls/FormPopup";
import AccountForm from "../AccountForm";
import UpdatePasswordForm from "../UpdatePasswordForm";
import { updateUserInfo, removeUserInfo } from "../../../../redux/userSlice";
import authService from "../../../../services/authService";
import tokenService from "../../../../services/tokenService";
import { removeSignedUpUserProfile } from "../../../../services/publicProfilesService";
import AvatarCard from "../AvatarCard";

const AccountCard = ({ title, sx }) => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { currentUser } = useSelector((state) => state.user || {});
  const [openPopup, setOpenPopup] = React.useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState(null);

  const handleUpdateAccount = (data) => {
    dispatch(updateUserInfo(data))
      .unwrap()
      .then(() =>
        toastMessages.success("Update information account successfully.")
      )
      .catch((error) => {
        errorHandling(error, setServerErrors);
      });
  };

  const handleUpdatePassword = (data) => {
    const update = async (data) => {
      setIsFullScreenLoading(true);
      try {
        await authService.changePassword(data);

        setOpenPopup(false);
        toastMessages.success("Password changed successfully.");

        let path = ROUTES.AUTH.LOGIN;
        const accessToken = tokenService.getAccessTokenFromCookie();
        const backend = tokenService.getProviderFromCookie();
        dispatch(removeUserInfo({ accessToken, backend }))
          .unwrap()
          .then(() => {
            nav(path);
          })
          .catch(() => {
            toastMessages.error("An error occurred!");
          });
      } catch (error) {
        errorHandling(error, setServerErrors);
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    update(data);
  };

  const handleConfirmDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await removeSignedUpUserProfile({
        userId: currentUser?.id,
        email: currentUser?.email,
      });

      await authService.deleteAccount().catch(() => null);

      const accessToken = tokenService.getAccessTokenFromCookie();
      const backend = tokenService.getProviderFromCookie();
      if (accessToken && backend) {
        await dispatch(removeUserInfo({ accessToken, backend })).catch(
          () => null
        );
      } else {
        tokenService.removeAccessTokenAndRefreshTokenFromCookie();
      }

      setOpenDeleteDialog(false);
      toastMessages.success(
        "Your account and public Give Directly profile have been removed."
      );
      nav("/");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Box
        sx={{
          background: "#fff",
          borderRadius: 3,
          boxShadow: (theme) => theme.customShadows.card,
          p: 3,
          ...sx,
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {title}
              </Typography>
            </Stack>
          </Box>

          <Divider sx={{ my: 0, borderColor: "grey.500" }} />

          <Box sx={{ px: { xs: 0, sm: 2 } }}>
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <AvatarCard />
              </Grid>

              <Grid item xs={12}>
                <Box>
                  <AccountForm handleUpdate={handleUpdateAccount} />
                </Box>

                <Box>
                  <Typography
                    sx={{
                      color: "primary.main",
                      mt: 2,
                      textAlign: "right",
                      "&:hover": {
                        color: "primary.dark",
                        textDecoration: "underline",
                      },
                    }}
                    variant="subtitle2"
                  >
                    <span
                      style={{ cursor: "pointer" }}
                      onClick={() => setOpenPopup(true)}
                    >
                      Change Password
                    </span>
                  </Typography>
                </Box>

                <Stack sx={{ mt: 4 }} direction="row" justifyContent="center">
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SaveOutlinedIcon />}
                    type="submit"
                    form="account-form"
                    sx={{
                      px: 4,
                      py: 1,
                      fontSize: "0.9rem",
                      background: (theme) => theme.palette.primary.gradient,
                      "&:hover": {
                        background: (theme) => theme.palette.primary.gradient,
                        opacity: 0.9,
                        boxShadow: (theme) => theme.customShadows.medium,
                      },
                    }}
                  >
                    Update
                  </Button>
                </Stack>

                <Divider sx={{ my: 4 }} />

                <Alert
                  severity="error"
                  variant="outlined"
                  sx={{ borderRadius: 2 }}
                  action={
                    <Button
                      color="error"
                      variant="outlined"
                      size="small"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() => setOpenDeleteDialog(true)}
                      data-testid="delete-account-btn"
                      sx={{ textTransform: "none", fontWeight: 700, whiteSpace: "nowrap" }}
                    >
                      Delete account
                    </Button>
                  }
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    Delete Account &amp; Remove Public Profile
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Your profile appears publicly on Give Directly for employers unless you delete your account.
                  </Typography>
                </Alert>
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </Box>

      <FormPopup
        title="Reset Password"
        openPopup={openPopup}
        setOpenPopup={setOpenPopup}
      >
        <UpdatePasswordForm
          handleUpdatePassword={handleUpdatePassword}
          serverErrors={serverErrors}
        />
      </FormPopup>

      <Dialog
        open={openDeleteDialog}
        onClose={() => !isDeleting && setOpenDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={800}>Delete your account?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting your account removes your public profile from the Give Directly directory and signs you out of Imyanya.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setOpenDeleteDialog(false)}
            disabled={isDeleting}
            color="inherit"
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDeleteAccount}
            disabled={isDeleting}
            color="error"
            variant="contained"
            data-testid="confirm-delete-account-btn"
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            {isDeleting ? "Deleting..." : "Confirm Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default AccountCard;
