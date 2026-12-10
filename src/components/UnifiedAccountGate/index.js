import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useLocation } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import GoogleIcon from "@mui/icons-material/Google";
import LockOpenOutlinedIcon from "@mui/icons-material/LockOpenOutlined";
import LoginIcon from "@mui/icons-material/Login";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";

import { ROLES_NAME, ROUTES } from "../../configs/constants";
import { setAuthenticatedUser } from "../../redux/userSlice";
import {
  loginWebsiteAccount,
  registerWebsiteAccount,
  signInWithGooglePopup,
} from "../../services/imyanyaAuthService";
import { syncSignedUpUserProfile } from "../../services/publicProfilesService";
import { extractPrefillFromUser } from "../../utils/authSessionUtils";
import { getRedirectParam } from "../../utils/funcUtils";
import toastMessages from "../../utils/toastMessages";

/**
 * Displays a crisp status strip showing that one website sign-up unlocks every Imyanya option,
 * and opens a modal if a guest wants instant access without losing their place.
 */
export const UnifiedAccountBanner = ({ featureName = "this feature", sx = {} }) => {
  const { isAuthenticated, currentUser } = useSelector((state) => state.user || {});
  const location = useLocation();
  const redirectParam = getRedirectParam(`${location.pathname}${location.search || ""}`);
  const prefill = React.useMemo(() => extractPrefillFromUser(currentUser), [currentUser]);

  if (isAuthenticated && currentUser) {
    return (
      <Paper
        variant="outlined"
        data-testid="unified-account-verified-bar"
        sx={{
          px: 2,
          py: 1.25,
          borderRadius: 2,
          borderColor: "rgba(16, 185, 129, 0.35)",
          bgcolor: (theme) =>
            theme.palette.mode === "dark" ? "rgba(16, 185, 129, 0.08)" : "#ecfdf5",
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          flexDirection: { xs: "column", sm: "row" },
          gap: 1,
          ...sx,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <VerifiedUserOutlinedIcon sx={{ fontSize: 18, color: "success.main", flexShrink: 0 }} />
          <Typography variant="body2" fontWeight={700} color="text.primary">
            Signed in as {prefill.fullName}
            {prefill.email ? ` (${prefill.email})` : ""} — Single Imyanya account unlocked for {featureName}
          </Typography>
        </Stack>
        <Typography
          variant="caption"
          sx={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            color: "success.dark",
            whiteSpace: "nowrap",
          }}
        >
          1-ACCOUNT ALL-ACCESS
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      variant="outlined"
      data-testid="unified-account-guest-bar"
      sx={{
        px: 2,
        py: 1.35,
        borderRadius: 2,
        borderColor: "rgba(68, 29, 160, 0.28)",
        bgcolor: (theme) =>
          theme.palette.mode === "dark" ? "rgba(99, 102, 241, 0.1)" : "#f5f3ff",
        display: "flex",
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: "space-between",
        flexDirection: { xs: "column", sm: "row" },
        gap: 1.5,
        ...sx,
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        <LockOpenOutlinedIcon sx={{ fontSize: 19, color: "primary.main", flexShrink: 0 }} />
        <Box>
          <Typography variant="body2" fontWeight={800} color="text.primary">
            One Imyanya website account gives full access to {featureName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Already signed up on Imyanya? Sign in once — your profile automatically fills Ibibanza, Tickets, Jobs &amp; Paid Services.
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
        <Button
          component={RouterLink}
          to={`/${ROUTES.AUTH.LOGIN}${redirectParam}`}
          size="small"
          variant="outlined"
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5, whiteSpace: "nowrap" }}
        >
          Sign in
        </Button>
        <Button
          component={RouterLink}
          to={`/${ROUTES.AUTH.REGISTER}${redirectParam}`}
          size="small"
          variant="contained"
          sx={{
            textTransform: "none",
            fontWeight: 800,
            borderRadius: 1.5,
            whiteSpace: "nowrap",
            "&&": { bgcolor: "#441da0", color: "#ffffff", backgroundImage: "none" },
          }}
        >
          Sign up once free
        </Button>
      </Stack>
    </Paper>
  );
};

/**
 * In-context Unified Account Modal rendered cleanly when a guest triggers an interactive
 * website action requiring signed-up Imyanya details.
 */
export const UnifiedAccountGateDialog = ({
  open,
  actionTitle = "continue",
  onClose,
  onAuthenticated,
}) => {
  const dispatch = useDispatch();
  const [tab, setTab] = React.useState(0); // 0 = Sign in, 1 = Quick Sign up
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setErrorMsg("");
    }
  }, [open]);

  const finishAuth = (user) => {
    dispatch(setAuthenticatedUser(user));
    if (user?.roleName === ROLES_NAME.JOB_SEEKER) {
      syncSignedUpUserProfile({ user });
    }
    toastMessages.success(`Signed in as ${user.fullName} — continuing...`);
    onClose?.();
    onAuthenticated?.(user);
  };

  const handleGoogle = async () => {
    setBusy(true);
    setErrorMsg("");
    try {
      const user = await signInWithGooglePopup({ roleName: ROLES_NAME.JOB_SEEKER });
      finishAuth(user);
    } catch (err) {
      setErrorMsg(err?.message || "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password) {
      setErrorMsg("Enter your email and password.");
      return;
    }

    setBusy(true);
    try {
      if (tab === 0) {
        const user = await loginWebsiteAccount({
          email,
          password,
          roleName: ROLES_NAME.JOB_SEEKER,
        });
        finishAuth(user);
      } else {
        if (!fullName.trim()) {
          setErrorMsg("Please enter your full name.");
          setBusy(false);
          return;
        }
        if (password.length < 8) {
          setErrorMsg("Password must be at least 8 characters long.");
          setBusy(false);
          return;
        }
        const res = await registerWebsiteAccount({
          fullName,
          email,
          phone,
          password,
          roleName: ROLES_NAME.JOB_SEEKER,
        });
        finishAuth(res.user);
      }
    } catch (err) {
      setErrorMsg(err?.message || "Authentication failed. Please check your details.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={Boolean(open)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="unified-account-gate-title"
      data-testid="unified-account-gate-dialog"
    >
      <DialogTitle
        id="unified-account-gate-title"
        sx={{
          bgcolor: "#0b1120",
          color: "#ffffff",
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 1.5,
          py: 2,
        }}
      >
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              color: "#fbbf24",
              fontWeight: 700,
              letterSpacing: "0.08em",
              display: "block",
            }}
          >
            SINGLE IMYANYA ACCOUNT REQUIRED
          </Typography>
          <Typography variant="h6" fontWeight={800} sx={{ color: "#ffffff", lineHeight: 1.25 }}>
            Sign in to {actionTitle}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label="Close account modal" sx={{ color: "#cbd5e1" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2.25 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.75, lineHeight: 1.55 }}>
          Your single Imyanya sign-up details work across Jobs, Imyanya y&apos;ibibanza, Tickets, Career Tools &amp; Paid Services without creating another account.
        </Typography>

        <Button
          fullWidth
          variant="outlined"
          disabled={busy}
          startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
          onClick={handleGoogle}
          data-testid="gate-google-btn"
          sx={{
            textTransform: "none",
            fontWeight: 800,
            borderRadius: 2,
            py: 1,
            borderColor: "divider",
            color: "text.primary",
            mb: 1.75,
          }}
        >
          Continue with Google
        </Button>

        <Divider sx={{ mb: 1.5 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            OR USE IMYANYA ACCOUNT
          </Typography>
        </Divider>

        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v);
            setErrorMsg("");
          }}
          variant="fullWidth"
          sx={{ mb: 2, borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Tab label="Sign in" sx={{ textTransform: "none", fontWeight: 700 }} />
          <Tab label="Create account" sx={{ textTransform: "none", fontWeight: 700 }} />
        </Tabs>

        {errorMsg && (
          <Alert severity="error" sx={{ mb: 1.75, borderRadius: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={1.5}>
            {tab === 1 && (
              <Grid container spacing={1.25}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    inputProps={{ "data-testid": "gate-fullname-input" }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Phone / WhatsApp"
                    placeholder="078..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    inputProps={{ "data-testid": "gate-phone-input" }}
                  />
                </Grid>
              </Grid>
            )}

            <TextField
              fullWidth
              size="small"
              required
              type="email"
              label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              inputProps={{ "data-testid": "gate-email-input" }}
            />
            <TextField
              fullWidth
              size="small"
              required
              type="password"
              label="Password"
              placeholder={tab === 1 ? "Minimum 8 characters" : "Enter password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              inputProps={{ "data-testid": "gate-password-input" }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={busy}
              startIcon={<LoginIcon />}
              data-testid="gate-submit-btn"
              sx={{
                mt: 0.5,
                py: 1.1,
                textTransform: "none",
                fontWeight: 800,
                borderRadius: 2,
                "&&": { bgcolor: "#441da0", color: "#ffffff", backgroundImage: "none" },
              }}
            >
              {busy
                ? "Signing in..."
                : tab === 0
                  ? "Sign in & Continue"
                  : "Sign up & Continue"}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

/**
 * Reusable hook to protect interactive actions with the single website account
 * and seamlessly continue right after sign-in/sign-up.
 */
export const useUnifiedAccountGate = () => {
  const { isAuthenticated = false, currentUser = null } = useSelector(
    (state) => state.user || {}
  );
  const prefill = React.useMemo(() => extractPrefillFromUser(currentUser), [currentUser]);
  const [gateState, setGateState] = React.useState({
    open: false,
    actionTitle: "continue",
    pendingCallback: null,
  });

  const requireAccount = React.useCallback(
    (actionTitle, callback) => {
      if (isAuthenticated && currentUser) {
        callback?.(currentUser);
        return true;
      }
      setGateState({
        open: true,
        actionTitle,
        pendingCallback: callback || null,
      });
      return false;
    },
    [isAuthenticated, currentUser]
  );

  const gateDialogProps = {
    open: gateState.open,
    actionTitle: gateState.actionTitle,
    onClose: () =>
      setGateState({ open: false, actionTitle: "continue", pendingCallback: null }),
    onAuthenticated: (user) => {
      const cb = gateState.pendingCallback;
      setGateState({ open: false, actionTitle: "continue", pendingCallback: null });
      if (cb) cb(user);
    },
  };

  return {
    isAuthenticated,
    currentUser,
    prefill,
    requireAccount,
    gateDialogProps,
  };
};
