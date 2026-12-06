import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Typography } from '@mui/material';
import {
  AUTH_PROVIDER,
  PLATFORM,
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';

import { TabTitle } from '../../../utils/generalFunction';
import toastMessages from '../../../utils/toastMessages';
import getAuthErrorMessage, {
  getSocialLoginErrorMessage,
} from '../../../utils/authErrorMessage';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import errorHandling from '../../../utils/errorHandling';
import JobSeekerSignUpForm from '../../components/auths/JobSeekerSignUpForm';

import tokenService from '../../../services/tokenService';
import authService from '../../../services/authService';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import { getUserInfo } from '../../../redux/userSlice';
import { updateVerifyEmail } from '../../../redux/authSlice';
import { syncSignedUpUserProfile } from '../../../services/publicProfilesService';

const JobSeekerSignUp = () => {
  TabTitle('Create Account — Job Seeker | Imyanya');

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
  const [errorMessage, setErrorMessage] = React.useState(null);
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState({});

  const handleRegister = (data) => {
    const register = async (data, roleName) => {
      setIsFullScreenLoading(true);
      try {
        const resData = await authService.jobSeekerRegister(data);
        const registeredUser = resData.data || {};

        dispatch(
          updateVerifyEmail({
            isAllowVerifyEmail: true,
            email: registeredUser.email || data?.email,
            roleName: registeredUser.roleName || roleName,
          })
        );
        syncSignedUpUserProfile({
          user: {
            id: registeredUser.id,
            fullName: registeredUser.fullName || data?.fullName,
            email: registeredUser.email || data?.email,
            roleName: registeredUser.roleName || roleName,
          },
        });
        if (registeredUser.emailSent === false) {
          toastMessages.warn(
            'Account created, but the verification email was not sent. Please use Resend email.'
          );
        }
        nav(`/${ROUTES.AUTH.EMAIL_VERIFICATION}${redirectParam}`);
      } catch (error) {
        errorHandling(error, setServerErrors);
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    register({ ...data, platform: PLATFORM }, ROLES_NAME.JOB_SEEKER);
  };

  const handleSocialRegister = async (provider, token) => {
    setIsFullScreenLoading(true);

    try {
      const resData = await authService.convertToken(provider, token);
      const { access_token: accessToken, refresh_token: refreshToken, backend } =
        resData.data;

      const isSaveTokenToCookie =
        tokenService.saveAccessTokenAndRefreshTokenToCookie(
          accessToken,
          refreshToken,
          backend
        );
      if (isSaveTokenToCookie) {
        dispatch(getUserInfo())
          .unwrap()
          .then((user) => {
            syncSignedUpUserProfile({ user });
            nav(redirectPath);
          })
          .catch(() => {
            toastMessages.error('An error occurred, please log in again!');
          });
      } else {
        toastMessages.error('An error occurred, please log in again!');
      }
    } catch (error) {
      const res = error?.response;
      const apiMessage = res?.data?.errors?.errorMessage;

      if (Array.isArray(apiMessage) && apiMessage.length > 0) {
        setErrorMessage(apiMessage.join(' '));
      } else if (typeof apiMessage === 'string' && apiMessage) {
        setErrorMessage(apiMessage);
      } else {
        setErrorMessage(getAuthErrorMessage(error));
      }
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleFacebookRegister = (result) => {
    const accessToken = result.data?.accessToken;
    if (accessToken) {
      handleSocialRegister(AUTH_PROVIDER.FACEBOOK, accessToken);
    } else {
      setErrorMessage(
        'Facebook did not return an access token. Please try again.'
      );
    }
  };

  const handleGoogleRegister = (result) => {
    const accessToken = result.data?.access_token;
    if (accessToken) {
      handleSocialRegister(AUTH_PROVIDER.GOOGLE, accessToken);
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
        mode="signup"
        title="Create your account"
        subtitle="Build your candidate profile once and apply faster across Rwanda."
        querySuffix={redirectParam}
        footer={
          <Typography variant="body2" color="text.secondary" align="center">
            Already have an account?{' '}
            <Typography
              component={Link}
              to={`/${ROUTES.AUTH.LOGIN}${redirectParam}`}
              variant="body2"
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                textDecoration: 'none',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              Sign in
            </Typography>
          </Typography>
        }
      >
        {errorMessage && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            <AlertTitle>Registration issue</AlertTitle>
            {errorMessage}
          </Alert>
        )}

        <JobSeekerSignUpForm
          onRegister={handleRegister}
          onFacebookRegister={handleFacebookRegister}
          onGoogleRegister={handleGoogleRegister}
          onSocialReject={handleSocialReject}
          serverErrors={serverErrors}
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default JobSeekerSignUp;
