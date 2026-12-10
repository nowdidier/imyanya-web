import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Typography } from '@mui/material';
import {
  PLATFORM,
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';

import { TabTitle } from '../../../utils/generalFunction';
import toastMessages from '../../../utils/toastMessages';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';
import JobSeekerSignUpForm from '../../components/auths/JobSeekerSignUpForm';

import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import { setAuthenticatedUser } from '../../../redux/userSlice';
import {
  registerWebsiteAccount,
  signInWithGooglePopup,
} from '../../../services/imyanyaAuthService';
import { syncSignedUpUserProfile } from '../../../services/publicProfilesService';

const JobSeekerSignUp = () => {
  TabTitle('Create Unified Account | Imyanya');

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

  const finishRegistration = (user) => {
    dispatch(setAuthenticatedUser(user));
    if (user?.roleName === ROLES_NAME.JOB_SEEKER) {
      syncSignedUpUserProfile({ user });
    }
    toastMessages.success(
      `Welcome, ${user.fullName}! Your single Imyanya account unlocks every service.`
    );
    nav(redirectPath || '/');
  };

  const handleRegister = async (data) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    setServerErrors({});
    try {
      const result = await registerWebsiteAccount({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phone: data.phone || '',
        roleName: ROLES_NAME.JOB_SEEKER,
        rawPayload: {
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          confirmPassword: data.confirmPassword,
          platform: PLATFORM,
        },
      });
      finishRegistration(result.user);
    } catch (error) {
      if (error?.fieldErrors) {
        setServerErrors(error.fieldErrors);
        setErrorMessage(error.message);
      } else if (error?.response?.data?.errors) {
        setServerErrors(error.response.data.errors);
        setErrorMessage('Please check the highlighted fields below.');
      } else {
        setErrorMessage(
          error?.message || 'Unable to create your account right now. Please try again.'
        );
      }
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    try {
      const user = await signInWithGooglePopup({
        roleName: ROLES_NAME.JOB_SEEKER,
      });
      finishRegistration(user);
    } catch (error) {
      setErrorMessage(
        error?.message || 'Google sign-up could not be completed. Please try again.'
      );
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  return (
    <>
      <AuthShell
        role="jobSeeker"
        mode="signup"
        title="Create your single Imyanya account"
        subtitle="Sign up once to access Jobs, Imyanya y'ibibanza, Tickets, CV tools, and Paid Packages without another registration."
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
          <Alert severity="error" data-testid="signup-error-alert" sx={{ mb: 2.5, borderRadius: 2 }}>
            <AlertTitle>Registration issue</AlertTitle>
            {errorMessage}
          </Alert>
        )}

        <JobSeekerSignUpForm
          onRegister={handleRegister}
          onGoogleRegister={handleGoogleRegister}
          serverErrors={serverErrors}
          loading={isFullScreenLoading}
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default JobSeekerSignUp;
