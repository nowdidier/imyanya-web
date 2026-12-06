import * as React from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelopeCircleCheck } from '@fortawesome/free-solid-svg-icons';

import { TabTitle } from '../../../utils/generalFunction';
import { PLATFORM, ROUTES } from '../../../configs/constants';
import errorHandling from '../../../utils/errorHandling';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import ForgotPasswordForm from '../../components/auths/ForgotPasswordForm';
import authService from '../../../services/authService';

const ForgotPasswordPage = () => {
  TabTitle('Forgot Password | Imyanya');

  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [messageSuccess, setMessageSuccess] = React.useState(null);

  const handleRequestResetPassword = (data) => {
    const requestResetPassword = async (payload) => {
      setIsFullScreenLoading(true);

      try {
        await authService.forgotPassword(payload);

        setMessageSuccess(`We have sent instructions to ${payload?.email}`);
      } catch (error) {
        errorHandling(error);
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    requestResetPassword({
      ...data,
      platform: PLATFORM,
    });
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="login"
        showModeTabs={false}
        title={!messageSuccess ? 'Reset your password' : 'Check your inbox'}
        subtitle={
          !messageSuccess
            ? 'Enter your registered email address and we will send password reset instructions.'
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
        {!messageSuccess ? (
          <ForgotPasswordForm
            handleRequestResetPassword={handleRequestResetPassword}
          />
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
                {messageSuccess}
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
