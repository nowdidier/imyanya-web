import React from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Box, Button, Divider, Stack, Typography } from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import FacebookIcon from "@mui/icons-material/Facebook";
import GoogleIcon from "@mui/icons-material/Google";
import { LoginSocialFacebook, LoginSocialGoogle } from "reactjs-social-login";

import TextFieldCustom from "../../../../components/controls/TextFieldCustom";
import PasswordTextFieldCustom from "../../../../components/controls/PasswordTextFieldCustom";
import { AUTH_CONFIG } from "../../../../configs/constants";
import { getSocialAuthConfigIssue } from "../../../../utils/authErrorMessage";
import toastMessages from "../../../../utils/toastMessages";
import { getSocialLoginRedirectUri } from "../../../../utils/socialLogin";

const JobSeekerLoginForm = ({
  onLogin,
  onInvalid,
  onFacebookLogin,
  onGoogleLogin,
  onSocialReject,
}) => {
  const socialRedirectUri = getSocialLoginRedirectUri();

  const facebookIssue = getSocialAuthConfigIssue("facebook", {
    facebookAppId: AUTH_CONFIG.FACEBOOK_CLIENT_ID,
  });
  const googleIssue = getSocialAuthConfigIssue("google", {
    googleClientId: AUTH_CONFIG.GOOGLE_CLIENT_ID,
  });

  const guardClick = (issue) => (event) => {
    if (issue) {
      event.stopPropagation();
      if (onSocialReject) {
        onSocialReject({ data: issue });
      } else {
        toastMessages.error(issue);
      }
    }
  };

  const schema = yup.object().shape({
    email: yup
      .string()
      .required("Email is required!")
      .email("Invalid email format"),
    password: yup.string().required("Password is required!"),
  });

  const { control, handleSubmit } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: yupResolver(schema),
  });

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onLogin, onInvalid)}
      sx={{ width: "100%" }}
    >
      <Stack spacing={2.25} sx={{ mb: 2.75 }}>
        <TextFieldCustom
          name="email"
          control={control}
          title="Email address"
          placeholder="you@example.com"
          showRequired={true}
        />
        <PasswordTextFieldCustom
          name="password"
          control={control}
          title="Password"
          placeholder="Enter your password"
          showRequired={true}
        />
      </Stack>

      <Button
        fullWidth
        disableElevation
        variant="contained"
        size="large"
        type="submit"
        startIcon={<LoginIcon />}
        sx={{
          textTransform: "none",
          fontWeight: 700,
          borderRadius: 2,
          py: 1.2,
          whiteSpace: "nowrap",
        }}
      >
        Sign in to account
      </Button>

      <Divider sx={{ my: 2.75 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Or continue instantly with
        </Typography>
      </Divider>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{
          width: "100%",
          "& > *": { flex: 1 },
        }}
      >
        <LoginSocialFacebook
          appId={AUTH_CONFIG.FACEBOOK_CLIENT_ID}
          scope="email,public_profile"
          fieldsProfile={"id"}
          isOnlyGetToken={true}
          redirect_uri={socialRedirectUri}
          ux_mode="popup"
          onResolve={onFacebookLogin}
          onReject={onSocialReject}
        >
          <Button
            fullWidth
            variant="outlined"
            startIcon={<FacebookIcon sx={{ color: "#1877F2" }} />}
            onClick={guardClick(facebookIssue)}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              py: 1,
              borderColor: "divider",
              color: "text.primary",
              bgcolor: "background.paper",
              whiteSpace: "nowrap",
              "&:hover": {
                borderColor: "#1877F2",
                bgcolor: "action.hover",
              },
            }}
          >
            Facebook
          </Button>
        </LoginSocialFacebook>

        <LoginSocialGoogle
          client_id={AUTH_CONFIG.GOOGLE_CLIENT_ID}
          isOnlyGetToken={true}
          typeResponse="accessToken"
          scope="openid profile email"
          onResolve={onGoogleLogin}
          onReject={onSocialReject}
          ux_mode="popup"
        >
          <Button
            fullWidth
            variant="outlined"
            startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
            onClick={guardClick(googleIssue)}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              py: 1,
              borderColor: "divider",
              color: "text.primary",
              bgcolor: "background.paper",
              whiteSpace: "nowrap",
              "&:hover": {
                borderColor: "#DB4437",
                bgcolor: "action.hover",
              },
            }}
          >
            Google
          </Button>
        </LoginSocialGoogle>
      </Stack>
    </Box>
  );
};

export default JobSeekerLoginForm;
