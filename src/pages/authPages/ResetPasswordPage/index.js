import * as React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, AlertTitle, Box, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import { PLATFORM, ROUTES } from '../../../configs/constants';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import authService from '../../../services/authService';
import ResetPasswordForm from '../../components/auths/ResetPasswordForm';
import toastMessages from '../../../utils/toastMessages';

const ResetPasswordPage = () => {
  TabTitle('Set New Password | Imyanya');

  const { token } = useParams();
  const nav = useNavigate();
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState({});
  const [errorMessage, setErrorMessage] = React.useState(null);

  const handleResetPassword = (data) => {
    const resetPassword = async (payload) => {
      setIsFullScreenLoading(true);
      try {
        const resData = await authService.resetPassword(payload);

        const redirectLoginUrl = resData.data?.redirectLoginUrl || '/';

        nav(`${redirectLoginUrl}/?successMessage=Reset Password successfully.`);
      } catch (error) {
        const res = error.response;

        if (!res) {
          toastMessages.error(
            'Unable to reach the server. Please check your connection and try again.'
          );
        } else {
          switch (res.status) {
            case 400: {
              const errors = res.data?.errors || {};
              if ('errorMessage' in errors) {
                setErrorMessage(errors['errorMessage']);
              } else {
                setServerErrors(errors);
              }
              break;
            }
            default:
              toastMessages.error('An error occurred, please try again!');
          }
        }
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    const newData = { ...data, token: token, platform: PLATFORM };
    resetPassword(newData);
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="login"
        showModeTabs={false}
        title="Choose a new password"
        subtitle="Create a strong password with at least 8 characters to secure your Imyanya account."
        footer={
          <Typography variant="body2" color="text.secondary" align="center">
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
              Return to sign in
            </Typography>
          </Typography>
        }
      >
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            <AlertTitle>Reset failed</AlertTitle>
            {errorMessage}
          </Alert>
        )}

        <Box>
          <ResetPasswordForm
            handleResetPassword={handleResetPassword}
            serverErrors={serverErrors}
          />
        </Box>
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default ResetPasswordPage;
