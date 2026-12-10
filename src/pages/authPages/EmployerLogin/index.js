import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import { ROLES_NAME, ROUTES, isEmployerHost } from '../../../configs/constants';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import toastMessages from '../../../utils/toastMessages';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';

import { setAuthenticatedUser } from '../../../redux/userSlice';
import {
  loginWebsiteAccount,
  signInWithGooglePopup,
} from '../../../services/imyanyaAuthService';
import EmployerLoginForm from '../../components/auths/EmployerLoginForm';

const EmployerLogin = () => {
  TabTitle('Employer & Partner Sign in | Imyanya');

  const dispatch = useDispatch();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = React.useMemo(
    () =>
      getSafeRedirectPath(
        searchParams.get('redirect'),
        isEmployerHost() ? `/${ROUTES.EMPLOYER.DASHBOARD}` : '/'
      ),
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

  const finishEmployerSignIn = (user) => {
    dispatch(setAuthenticatedUser(user));
    toastMessages.success(`Signed in as ${user.fullName || 'Partner'}`);
    nav(redirectPath || '/');
  };

  const handleLogin = async (data) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    try {
      const user = await loginWebsiteAccount({
        email: data.email,
        password: data.password,
        roleName: ROLES_NAME.EMPLOYER,
      });
      finishEmployerSignIn(user);
    } catch (error) {
      setErrorMessage(
        error?.message ||
          'Unable to sign in. Please check your employer email and password.'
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
        roleName: ROLES_NAME.EMPLOYER,
      });
      finishEmployerSignIn(user);
    } catch (error) {
      setErrorMessage(
        error?.message || 'Google Workspace sign-in could not be completed.'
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
        role="employer"
        mode="login"
        title="Employer & Partner sign in"
        subtitle="Manage vacancies, promote Ibibanza plots, host ticketed events, and track candidate pipelines with your Imyanya account."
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
                New employer?{' '}
                <Typography
                  component={Link}
                  to={`/${ROUTES.AUTH.EMPLOYER_REGISTER}${redirectParam}`}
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
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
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

        <EmployerLoginForm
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

export default EmployerLogin;
