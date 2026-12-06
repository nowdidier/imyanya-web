import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Box, Button, Divider, Link, Stack, Typography } from "@mui/material";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import FacebookIcon from "@mui/icons-material/Facebook";
import GoogleIcon from "@mui/icons-material/Google";
import { LoginSocialFacebook, LoginSocialGoogle } from "reactjs-social-login";

import TextFieldCustom from "../../../../components/controls/TextFieldCustom";
import PasswordTextFieldCustom from "../../../../components/controls/PasswordTextFieldCustom";
import { AUTH_CONFIG, ROUTES } from "../../../../configs/constants";
import { getSocialAuthConfigIssue } from "../../../../utils/authErrorMessage";
import toastMessages from "../../../../utils/toastMessages";
import { getSocialLoginRedirectUri } from "../../../../utils/socialLogin";

const JobSeekerSignUpForm = ({
  onRegister,
  onFacebookRegister,
  onGoogleRegister,
  onSocialReject,
  serverErrors = {},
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
    fullName: yup.string().required("Full Name is required."),
    email: yup
      .string()
      .required("Email is required!")
      .email("Invalid email format")
      .max(100, "Email exceeds the maximum length."),
    password: yup
      .string()
      .required("Password is required!")
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password exceeds the maximum length.")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
        "Must contain one uppercase letter, one lowercase letter, one number, and one special character"
      ),
    confirmPassword: yup
      .string()
      .required("Password confirmation is required.")
      .oneOf([yup.ref("password")], "Password confirmation is incorrect."),
  });

  const { control, setError, handleSubmit } = useForm({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    resolver: yupResolver(schema),
  });

  React.useEffect(() => {
    for (let err in serverErrors) {
      setError(err, { type: 400, message: serverErrors[err]?.join(" ") });
    }
  }, [serverErrors, setError]);

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onRegister)}
      sx={{ width: "100%" }}
    >
      <Stack spacing={2.25} sx={{ mb: 2.5 }}>
        <TextFieldCustom
          name="fullName"
          control={control}
          title="Full Name"
          placeholder="e.g. Ange Uwase"
          showRequired={true}
        />
        <TextFieldCustom
          name="email"
          control={control}
          title="Email address"
          placeholder="you@example.com"
          showRequired={true}
        />
        <Box>
          <PasswordTextFieldCustom
            name="password"
            control={control}
            title="Password"
            placeholder="Minimum 8 characters"
            showRequired={true}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 0.6 }}
          >
            Include 8+ characters, uppercase &amp; lowercase letters, a number, and a symbol (!@#$%^&amp;*).
          </Typography>
        </Box>
        <PasswordTextFieldCustom
          name="confirmPassword"
          control={control}
          title="Confirm Password"
          placeholder="Re-enter your password"
          showRequired={true}
        />
      </Stack>

      <Button
        fullWidth
        disableElevation
        variant="contained"
        size="large"
        type="submit"
        endIcon={<HowToRegIcon />}
        sx={{
          textTransform: "none",
          fontWeight: 700,
          borderRadius: 2,
          py: 1.2,
          whiteSpace: "nowrap",
        }}
      >
        Create free account
      </Button>

      <Divider sx={{ my: 2.75 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Or sign up in one click with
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
          onResolve={onFacebookRegister}
          onReject={(err) => {
            if (onSocialReject) onSocialReject(err);
            else console.error(err);
          }}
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
          onResolve={onGoogleRegister}
          onReject={(err) => {
            if (onSocialReject) onSocialReject(err);
            else console.error(err);
          }}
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

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", textAlign: "center", mt: 2.25 }}
      >
        Manpower worker without a CV or email?{" "}
        <Link
          component={RouterLink}
          to={`/${ROUTES.JOB_SEEKER.TALENT}?register=manpower`}
          underline="hover"
          sx={{ fontWeight: 700, color: "primary.main" }}
        >
          Post a No-Degree profile directly on Give Directly →
        </Link>
      </Typography>
    </Box>
  );
};

export default JobSeekerSignUpForm;
