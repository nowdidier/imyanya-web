import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelopeCircleCheck } from '@fortawesome/free-solid-svg-icons';

import { TabTitle } from '../../../utils/generalFunction';
import { ROUTES } from '../../../configs/constants';
import toastMessages from '../../../utils/toastMessages';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import ForgotPasswordForm from '../../components/auths/ForgotPasswordForm';
import {
  completeInstantPasswordReset,
  requestPasswordResetResilient,
} from '../../../services/imyanyaAuthService';

const ForgotPasswordPage = () => {
  TabTitle('Reset Password | Imyanya');
  const nav = useNavigate();

  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState(null);
  const [resetState, setResetState] = React.useState(null);
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPwd, setShowPwd] = React.useState(false);
  const [completedReset, setCompletedReset] = React.useState(false);

  const handleRequestResetPassword = async (data) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    try {
      const res = await requestPasswordResetResilient({ email: data.email });
      setResetState(res);
    } catch (error) {
      setErrorMessage(
        error?.message ||
          'We could not verify that email address or send a reset link.'
      );
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleConfirmInlineReset = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!newPassword || newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/.test(newPassword)
    ) {
      setErrorMessage(
        'Include uppercase, lowercase, a number, and one special character (!@#$%^&*).'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Password confirmation does not match.');
      return;
    }

    setIsFullScreenLoading(true);
    try {
      await completeInstantPasswordReset({
        email: resetState.email,
        newPassword,
      });
      setCompletedReset(true);
      toastMessages.success('Password updated! You can now sign in.');
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to update password.');
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="login"
        showModeTabs={false}
        title={
          completedReset
            ? 'Password updated'
            : !resetState
              ? 'Reset your password'
              : resetState.mode === 'instant-reset'
                ? 'Choose a new password'
                : 'Check your inbox'
        }
        subtitle={
          completedReset
            ? 'Your new Imyanya account password is active immediately.'
            : !resetState
              ? 'Enter your registered email address to reset your Imyanya account password.'
              : resetState.mode === 'instant-reset'
                ? `Account verified for ${resetState.email}. Set your new password below.`
                : 'Follow the link in your email to choose a new password.'
        }
        footer={
          <Typography variant="body2" color="text.secondary" align="center">
            Remembered your password?{' '}
            <Typography
              component={Link}
              to={`/${ROUTES.AUTH.LOGIN}`}
              variant="body2"
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Back to sign in
            </Typography>
          </Typography>
        }
      >
        {errorMessage && (
          <Alert severity="error" data-testid="forgot-error-alert" sx={{ mb: 2.5, borderRadius: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {completedReset ? (
          <Stack spacing={2}>
            <Alert severity="success" sx={{ borderRadius: 2 }}>
              Your password for <strong>{resetState?.email}</strong> has been updated cleanly.
            </Alert>
            <Button
              variant="contained"
              fullWidth
              onClick={() => nav(`/${ROUTES.AUTH.LOGIN}`)}
              sx={{
                textTransform: 'none',
                fontWeight: 800,
                borderRadius: 2,
                py: 1.15,
                bgcolor: '#441da0',
              }}
            >
              Continue to Sign in
            </Button>
          </Stack>
        ) : !resetState ? (
          <ForgotPasswordForm
            handleRequestResetPassword={handleRequestResetPassword}
          />
        ) : resetState.mode === 'instant-reset' ? (
          <Box component="form" onSubmit={handleConfirmInlineReset} noValidate>
            <Stack spacing={2}>
              <TextField
                fullWidth
                size="small"
                label="New Password"
                type={showPwd ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPwd((p) => !p)}
                        edge="end"
                        aria-label="Toggle new password visibility"
                      >
                        {showPwd ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                size="small"
                label="Confirm New Password"
                type={showPwd ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  textTransform: 'none',
                  fontWeight: 800,
                  borderRadius: 2,
                  py: 1.15,
                  bgcolor: '#441da0',
                }}
              >
                Save New Password
              </Button>
            </Stack>
          </Box>
        ) : (
          <Box>
            <Stack direction="row" justifyContent="center" sx={{ my: 3 }}>
              <FontAwesomeIcon
                icon={faEnvelopeCircleCheck}
                size="5x"
                color="#1a73e8"
              />
            </Stack>
            <Stack spacing={1}>
              <Alert severity="success" sx={{ borderRadius: 2 }}>
                Password reset instructions were dispatched to {resetState.email}.
              </Alert>
              <Typography variant="caption" color="text.secondary">
                If the email does not appear soon, please check your spam folder.
              </Typography>
            </Stack>
          </Box>
        )}
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default ForgotPasswordPage;
