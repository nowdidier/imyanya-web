import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import {
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import toastMessages from '../../../utils/toastMessages';

import { setAuthenticatedUser } from '../../../redux/userSlice';
import JobSeekerLoginForm from '../../components/auths/JobSeekerLoginForm';
import {
  loginWebsiteAccount,
  signInWithGooglePopup,
} from '../../../services/imyanyaAuthService';
import { syncSignedUpUserProfile } from '../../../services/publicProfilesService';

const JobSeekerLogin = () => {
  TabTitle('Sign in — Unified Imyanya Account | Imyanya');

  const dispatch = useDispatch();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = React.useMemo(
    () => getSafeRedirectPath(searchParams.get('redirect')),
    [searchParams]
  );
  const redirectParam = React.useMemo(
    () => getRedirectParam(redirectPath === '/' ? '' : redirectPath),
    [redirectPath]
  );
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState(null);
  const [successMessage, setSuccessMessage] = React.useState(null);

  React.useEffect(() => {
    const successMsg = searchParams.get('successMessage');
    const errorMsg = searchParams.get('errorMessage');

    if (successMsg !== null) {
      setSuccessMessage(successMsg);
    }

    setErrorMessage(errorMsg);
  }, [searchParams]);

  const completeLoginSession = (user) => {
    dispatch(setAuthenticatedUser(user));
    if (user?.roleName === ROLES_NAME.JOB_SEEKER) {
      syncSignedUpUserProfile({ user });
    }
    toastMessages.success(`Welcome back, ${user.fullName || 'Member'}!`);
    nav(redirectPath || '/');
  };

  const handleLogin = async (data) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    try {
      const user = await loginWebsiteAccount({
        email: data.email,
        password: data.password,
        roleName: ROLES_NAME.JOB_SEEKER,
      });
      completeLoginSession(user);
    } catch (error) {
      setErrorMessage(
        error?.message ||
          'Unable to sign in. Please check your email and password.'
      );
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    try {
      const user = await signInWithGooglePopup({
        roleName: ROLES_NAME.JOB_SEEKER,
      });
      completeLoginSession(user);
    } catch (error) {
      setErrorMessage(
        error?.message || 'Google sign-in could not be completed. Please try again.'
      );
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleInvalidLogin = () => {
    setErrorMessage('Please enter your email and password, then try again.');
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="login"
        title="Welcome back to Imyanya"
        subtitle="Sign in once with your website account to unlock Jobs, Imyanya y'ibibanza, Tickets, CV tools, and Paid Services."
        querySuffix={redirectParam}
        footer={
          <Grid
            container
            spacing={1.5}
            justifyContent="space-between"
            alignItems="center"
          >
            <Grid item xs={12} sm={6}>
              <Typography
                component={Link}
                to={`/${ROUTES.AUTH.FORGOT_PASSWORD}`}
                variant="body2"
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  textDecoration: 'none',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                Forgot password?
              </Typography>
            </Grid>
            <Grid
              item
              xs={12}
              sm={6}
              sx={{ textAlign: { xs: 'left', sm: 'right' } }}
            >
              <Typography variant="body2" color="text.secondary">
                New here?{' '}
                <Typography
                  component={Link}
                  to={`/${ROUTES.AUTH.REGISTER}${redirectParam}`}
                  variant="body2"
                  sx={{
                    color: 'primary.main',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Create account
                </Typography>
              </Typography>
            </Grid>
          </Grid>
        }
      >
        {errorMessage && (
          <Alert severity="error" data-testid="login-error-alert" sx={{ mb: 2.5, borderRadius: 2 }}>
            <AlertTitle>Sign-in issue</AlertTitle>
            {errorMessage}
          </Alert>
        )}

        {successMessage && (
          <Alert severity="success" sx={{ mb: 2.5, borderRadius: 2 }}>
            <AlertTitle>Success</AlertTitle>
            {successMessage}
          </Alert>
        )}

        <JobSeekerLoginForm
          onLogin={handleLogin}
          onInvalid={handleInvalidLogin}
          onGoogleLogin={handleGoogleLogin}
          loading={isFullScreenLoading}
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default JobSeekerLogin;
