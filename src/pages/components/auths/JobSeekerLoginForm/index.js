import React from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Box, Button, Divider, Paper, Stack, Typography } from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import GoogleIcon from "@mui/icons-material/Google";
import LoginIcon from "@mui/icons-material/Login";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";

import TextFieldCustom from "../../../../components/controls/TextFieldCustom";
import PasswordTextFieldCustom from "../../../../components/controls/PasswordTextFieldCustom";

const JobSeekerLoginForm = ({
  onLogin,
  onInvalid,
  onGoogleLogin,
  loading = false,
}) => {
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
    <Box sx={{ width: "100%" }}>
      {/* Option 1: One-Click Google Sign-In Card */}
      <Paper
        variant="outlined"
        sx={{
          p: 1.75,
          borderRadius: 2.5,
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.03)"
              : "#f8fafc",
          borderColor: "divider",
          mb: 2.5,
        }}
      >
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
            <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ letterSpacing: "0.04em", textTransform: "uppercase" }}>
              Express sign-in
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <VerifiedUserOutlinedIcon sx={{ fontSize: 14, color: "success.main" }} />
              <Typography variant="caption" fontWeight={700} color="success.main">
                1-Click Popup
              </Typography>
            </Stack>
          </Stack>
          <Button
            fullWidth
            type="button"
            variant="outlined"
            size="large"
            disabled={loading}
            startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
            onClick={() => onGoogleLogin?.()}
            data-testid="google-signin-btn"
            sx={{
              textTransform: "none",
              fontWeight: 800,
              borderRadius: 2,
              py: 1.15,
              borderColor: "divider",
              color: "text.primary",
              bgcolor: "background.paper",
              whiteSpace: "nowrap",
              "&:hover": {
                borderColor: "#441da0",
                bgcolor: "background.paper",
                boxShadow: "0 4px 14px -4px rgba(68, 29, 160, 0.2)",
              },
            }}
          >
            Continue with Google
          </Button>
        </Stack>
      </Paper>

      <Divider sx={{ mb: 2.5 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ px: 0.75, textTransform: "uppercase", letterSpacing: "0.06em" }}
        >
          Or sign in with email &amp; password
        </Typography>
      </Divider>

      {/* Option 2: Standard Website Email & Password */}
      <Box
        component="form"
        onSubmit={handleSubmit(onLogin, onInvalid)}
        noValidate
        sx={{ width: "100%" }}
      >
        <Stack spacing={2} sx={{ mb: 2.5 }}>
          <TextFieldCustom
            name="email"
            control={control}
            title="Email address"
            placeholder="you@example.com"
            autoComplete="email"
            icon={<EmailOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />}
            showRequired={true}
          />
          <PasswordTextFieldCustom
            name="password"
            control={control}
            title="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            showRequired={true}
          />
        </Stack>

        <Button
          fullWidth
          disableElevation
          variant="contained"
          size="large"
          type="submit"
          disabled={loading}
          startIcon={<LoginIcon />}
          data-testid="email-signin-submit-btn"
          sx={{
            textTransform: "none",
            fontWeight: 800,
            borderRadius: 2,
            py: 1.25,
            whiteSpace: "nowrap",
            "&&": {
              bgcolor: "#441da0",
              color: "#ffffff",
              backgroundImage: "none",
            },
            "&&:hover": {
              bgcolor: "#361585",
              backgroundImage: "none",
            },
          }}
        >
          Sign in &amp; access all features
        </Button>
      </Box>
    </Box>
  );
};

export default JobSeekerLoginForm;
