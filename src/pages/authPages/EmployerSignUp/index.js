import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import { PLATFORM, ROLES_NAME, ROUTES, isEmployerHost } from '../../../configs/constants';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import toastMessages from '../../../utils/toastMessages';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';

import { setAuthenticatedUser } from '../../../redux/userSlice';
import authService from '../../../services/authService';
import {
  findAccountByEmail,
  registerWebsiteAccount,
} from '../../../services/imyanyaAuthService';
import { shouldFallbackAuthOnError } from '../../../utils/authSessionUtils';

import EmployerSignUpForm from '../../components/auths/EmployerSignUpForm';

const EmployerSignUp = () => {
  TabTitle('Create Employer & Partner Account | Imyanya');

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
  const [serverErrors, setServerErrors] = React.useState({});
  const [errorMessage, setErrorMessage] = React.useState(null);

  const handleRegister = async (data) => {
    setIsFullScreenLoading(true);
    setErrorMessage(null);
    setServerErrors({});

    try {
      const result = await registerWebsiteAccount({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phone: data.company?.companyPhone || '',
        roleName: ROLES_NAME.EMPLOYER,
        company: data.company || null,
        rawPayload: {
          ...data,
          platform: PLATFORM,
        },
      });
      dispatch(setAuthenticatedUser(result.user));
      toastMessages.success(
        `Welcome aboard, ${result.user.company?.companyName || result.user.fullName}! Your partner account unlocks all Imyanya services.`
      );
      nav(redirectPath || '/');
    } catch (error) {
      if (error?.fieldErrors) {
        setServerErrors(error.fieldErrors);
        setErrorMessage(error.message);
      } else if (error?.response?.data?.errors) {
        setServerErrors(error.response.data.errors);
        setErrorMessage('Please inspect the highlighted registration fields.');
      } else {
        setErrorMessage(
          error?.message || 'Unable to register employer account right now.'
        );
      }
    } finally {
      setIsFullScreenLoading(false);
    }
  };

  const checkCreds = async (email, roleName) => {
    if (findAccountByEmail(email)) {
      setServerErrors({
        email: ['An account with this email already exists. Please sign in instead.'],
      });
      return false;
    }

    try {
      const resData = await Promise.race([
        authService.checkCreds(email, roleName),
        new Promise((_, reject) =>
          setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ECONNABORTED' })), 2500)
        ),
      ]);
      const { exists } = resData?.data || {};
      if (exists === true) {
        setServerErrors({
          email: ['Email already exists'],
        });
        return false;
      }
      return true;
    } catch (error) {
      // Do not block step 2 if backend availability check hits 500 or timeout
      if (shouldFallbackAuthOnError(error, { clientIdConfigured: false })) {
        return true;
      }
      return true;
    }
  };

  return (
    <>
      <AuthShell
        role="employer"
        mode="signup"
        title="Register employer & partner account"
        subtitle="Set up your credentials once and unlock job posting, applicant management, and candidate screening."
        maxWidth="lg"
        querySuffix={redirectParam}
        footer={
          <Typography variant="body2" color="text.secondary" align="center">
            Already registered?{' '}
            <Typography
              component={Link}
              to={`/${ROUTES.AUTH.EMPLOYER_LOGIN}${redirectParam}`}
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

        <EmployerSignUpForm
          onSignUp={handleRegister}
          serverErrors={serverErrors}
          checkCreds={checkCreds}
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default EmployerSignUp;
