import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Box,
  Button,
  Divider,
  Grid,
  Link,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import GoogleIcon from "@mui/icons-material/Google";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";

import TextFieldCustom from "../../../../components/controls/TextFieldCustom";
import PasswordTextFieldCustom from "../../../../components/controls/PasswordTextFieldCustom";
import { ROUTES } from "../../../../configs/constants";

const JobSeekerSignUpForm = ({
  onRegister,
  onGoogleRegister,
  serverErrors = {},
  loading = false,
}) => {
  const schema = yup.object().shape({
    fullName: yup.string().trim().required("Full Name is required."),
    email: yup
      .string()
      .trim()
      .required("Email is required!")
      .email("Invalid email format")
      .max(100, "Email exceeds the maximum length."),
    phone: yup
      .string()
      .trim()
      .max(25, "Phone number is too long.")
      .optional(),
    password: yup
      .string()
      .required("Password is required!")
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password exceeds the maximum length.")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
        "Must contain one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)"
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
      phone: "",
      password: "",
      confirmPassword: "",
    },
    resolver: yupResolver(schema),
  });

  React.useEffect(() => {
    for (const err in serverErrors) {
      const msg = Array.isArray(serverErrors[err])
        ? serverErrors[err].join(" ")
        : String(serverErrors[err] || "");
      if (msg) {
        setError(err, { type: "server", message: msg });
      }
    }
  }, [serverErrors, setError]);

  return (
    <Box sx={{ width: "100%" }}>
      {/* Instant Google Sign Up */}
      <Paper
        variant="outlined"
        sx={{
          p: 1.5,
          borderRadius: 2.5,
          bgcolor: (theme) =>
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.03)"
              : "#f8fafc",
          borderColor: "divider",
          mb: 1.5,
        }}
      >
        <Button
          fullWidth
          type="button"
          variant="outlined"
          size="large"
          disabled={loading}
          startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
          onClick={() => onGoogleRegister?.()}
          data-testid="google-signup-btn"
          sx={{
            textTransform: "none",
            fontWeight: 800,
            borderRadius: 2,
            py: 1.1,
            borderColor: "divider",
            color: "text.primary",
            bgcolor: "background.paper",
            whiteSpace: "nowrap",
            "&:hover": {
              borderColor: "#441da0",
              bgcolor: "background.paper",
            },
          }}
        >
          Sign up in 1 click with Google
        </Button>
      </Paper>

      <Divider sx={{ mb: 1.5 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          sx={{ px: 0.75, textTransform: "uppercase", letterSpacing: "0.06em" }}
        >
          Or register once with email
        </Typography>
      </Divider>

      <Box
        component="form"
        onSubmit={handleSubmit(onRegister)}
        noValidate
        sx={{ width: "100%" }}
      >
        <Stack spacing={1.25} sx={{ mb: 1.75 }}>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <TextFieldCustom
                name="fullName"
                control={control}
                title="Full Name"
                placeholder="e.g. Ange Uwase"
                autoComplete="name"
                icon={<PersonOutlineIcon sx={{ fontSize: 18, color: "text.secondary" }} />}
                showRequired={true}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextFieldCustom
                name="phone"
                control={control}
                title="Phone / WhatsApp (Optional)"
                placeholder="078..."
                autoComplete="tel"
                icon={<PhoneOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />}
                helperText="Pre-fills CV & job applications"
              />
            </Grid>
          </Grid>

          <TextFieldCustom
            name="email"
            control={control}
            title="Email address"
            placeholder="you@example.com"
            autoComplete="email"
            icon={<EmailOutlinedIcon sx={{ fontSize: 18, color: "text.secondary" }} />}
            showRequired={true}
          />

          <Box>
            <PasswordTextFieldCustom
              name="password"
              control={control}
              title="Password"
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              showRequired={true}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 0.5 }}
            >
              Include 8+ characters, uppercase &amp; lowercase, a number, and a symbol (!@#$%^&amp;*).
            </Typography>
          </Box>

          <PasswordTextFieldCustom
            name="confirmPassword"
            control={control}
            title="Confirm Password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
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
          endIcon={<HowToRegIcon />}
          data-testid="email-signup-submit-btn"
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
          Create single account &amp; unlock all options
        </Button>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", textAlign: "center", mt: 1.5 }}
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
    </Box>
  );
};

export default JobSeekerSignUpForm;
