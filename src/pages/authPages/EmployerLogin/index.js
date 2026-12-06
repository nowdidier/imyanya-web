import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, AlertTitle, Grid, Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import getAuthErrorMessage from '../../../utils/authErrorMessage';
import { ROLES_NAME, ROUTES } from '../../../configs/constants';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';

import { updateVerifyEmail } from '../../../redux/authSlice';
import { getUserInfo } from '../../../redux/userSlice';

import authService from '../../../services/authService';
import tokenService from '../../../services/tokenService';

import EmployerLoginForm from '../../components/auths/EmployerLoginForm';

const EmployerLogin = () => {
  TabTitle('Employer Sign in | Imyanya');

  const dispatch = useDispatch();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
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
            await dispatch(getUserInfo()).unwrap();
            nav(`/${ROUTES.EMPLOYER.DASHBOARD}`);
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
          nav(`/${ROUTES.AUTH.EMAIL_VERIFICATION}`);

          return;
        } else if (exists === false) {
          setErrorMessage('No employer account found with this email!');
          return;
        }

        await getAccesToken(resEmail, password, roleName);
      } catch (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    checkCreds(data.email, data.password, ROLES_NAME.EMPLOYER);
  };

  const handleInvalidLogin = () => {
    setErrorMessage('Please enter your email and password, then try again.');
  };

  return (
    <>
      <AuthShell
        role="employer"
        mode="login"
        title="Employer sign in"
        subtitle="Access your recruitment dashboard, job posts, and applicant pipeline."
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
                  to={`/${ROUTES.AUTH.REGISTER}`}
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
        />
      </AuthShell>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default EmployerLogin;
