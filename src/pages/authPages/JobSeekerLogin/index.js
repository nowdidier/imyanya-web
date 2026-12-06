import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import getAuthErrorMessage, {
  getSocialLoginErrorMessage,
} from '../../../utils/authErrorMessage';
import {
  AUTH_PROVIDER,
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';

import { updateVerifyEmail } from '../../../redux/authSlice';
import { getUserInfo } from '../../../redux/userSlice';
import JobSeekerLoginForm from '../../components/auths/JobSeekerLoginForm';

import authService from '../../../services/authService';
import tokenService from '../../../services/tokenService';
import { syncSignedUpUserProfile } from '../../../services/publicProfilesService';

const JobSeekerLogin = () => {
  TabTitle('Sign in — Job Seeker | Imyanya');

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

  const handleLogin = (data) => {
    const getAccesToken = async (email, password, roleName) => {
      setIsFullScreenLoading(true);
      setErrorMessage(null);

      try {
        const resData = await authService.getToken(email, password, roleName);
        const {
          access_token: accessToken,
          refresh_token: refreshToken,
          backend,
        } = resData.data;

        const isSaveTokenToCookie =
          tokenService.saveAccessTokenAndRefreshTokenToCookie(
            accessToken,
            refreshToken,
            backend
          );
        if (isSaveTokenToCookie) {
          try {
            const user = await dispatch(getUserInfo()).unwrap();
            syncSignedUpUserProfile({ user });
            nav(redirectPath);
          } catch (error) {
            setErrorMessage(getAuthErrorMessage(error));
          }
        } else {
          setErrorMessage(
            'Unable to save the login session in this browser. Please allow cookies and try again.'
          );
        }
      } catch (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    const checkCreds = async (email, password, roleName) => {
      setIsFullScreenLoading(true);
      setErrorMessage(null);

      try {
        const resData = await authService.checkCreds(email, roleName);

        const { exists, email: resEmail, email_verified } = resData.data;
        if (exists === true && email_verified === false) {
          dispatch(
            updateVerifyEmail({
              isAllowVerifyEmail: true,
              email: email,
              roleName: roleName,
            })
          );
          nav(`/${ROUTES.AUTH.EMAIL_VERIFICATION}${redirectParam}`);

          return;
        } else if (exists === false) {
          setErrorMessage('No job seeker account found with this email!');
          return;
        }

        await getAccesToken(resEmail, password, roleName);
      } catch (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    checkCreds(data.email, data.password, ROLES_NAME.JOB_SEEKER);
  };

  const handleSocialLogin = async (provider, token) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);

    try {
      const resData = await authService.convertToken(provider, token);
      const {
        access_token: accessToken,
        refresh_token: refreshToken,
        backend,
      } = resData.data;

      const isSaveTokenToCookie =
        tokenService.saveAccessTokenAndRefreshTokenToCookie(
          accessToken,
          refreshToken,
          backend
        );
      if (isSaveTokenToCookie) {
        try {
          const user = await dispatch(getUserInfo()).unwrap();
          syncSignedUpUserProfile({ user });
          nav(redirectPath);
        } catch (error) {
          setErrorMessage(getAuthErrorMessage(error));
        }
      } else {
        setErrorMessage(
          'Unable to save the login session in this browser. Please allow cookies and try again.'
        );
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleInvalidLogin = () => {
    setErrorMessage('Please enter your email and password, then try again.');
  };

  const handleFacebookLogin = (result) => {
    const accessToken = result.data?.accessToken;
    if (accessToken) {
      handleSocialLogin(AUTH_PROVIDER.FACEBOOK, accessToken);
    } else {
      setErrorMessage(
        'Facebook did not return an access token. Please try again.'
      );
    }
  };

  const handleGoogleLogin = (result) => {
    const accessToken = result.data?.access_token;
    if (accessToken) {
      handleSocialLogin(AUTH_PROVIDER.GOOGLE, accessToken);
    } else {
      setErrorMessage(
        'Google did not return an access token. Please try again.'
      );
    }
  };

  const handleSocialReject = (error) => {
    setErrorMessage(getSocialLoginErrorMessage(error));
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="login"
        title="Welcome back"
        subtitle="Sign in to manage your saved jobs, alerts, and CV profile."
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

        <JobSeekerLoginForm
          onLogin={handleLogin}
          onInvalid={handleInvalidLogin}
          onFacebookLogin={handleFacebookLogin}
          onGoogleLogin={handleGoogleLogin}
          onSocialReject={handleSocialReject}
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default JobSeekerLogin;
