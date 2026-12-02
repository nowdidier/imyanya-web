import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  AlertTitle,
  Avatar,
  Box,
  Card,
  Container,
  Grid,
  Typography,
  styled,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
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
import errorHandling from '../../../utils/errorHandling';
import JobSeekerSignUpForm from '../../components/auths/JobSeekerSignUpForm';

import tokenService from '../../../services/tokenService';
import authService from '../../../services/authService';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import { getUserInfo } from '../../../redux/userSlice';
import { updateVerifyEmail } from '../../../redux/authSlice';
import { syncSignedUpUserProfile } from '../../../services/publicProfilesService';

const StyledCard = styled(Card)(({ theme }) => ({
  background:
    theme.palette.mode === 'dark'
      ? 'rgba(17, 24, 39, 0.92)'
      : 'rgba(255, 255, 255, 0.9)',
  backdropFilter: 'blur(10px)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  transition: 'all 0.3s ease',
}));

const StyledAvatar = styled(Avatar)(({ theme }) => ({
  margin: '16px',
  width: '56px',
  height: '56px',
  backgroundColor: theme.palette.secondary.main,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
}));

const StyledLink = styled(Link)(({ theme }) => ({
  textDecoration: 'none',
  color: theme.palette.primary.main,
  fontWeight: 500,
 transition: 'all 0.2s ease',
  '&:hover': {
    color: theme.palette.primary.dark,
    textDecoration: 'underline',
  },
}));

const JobSeekerSignUp = () => {
  TabTitle("Register account Job Seeker")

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
            isAllowVerifyEmail:true,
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
          toastMessages.warn('Account created, but the verification email was not sent. Please use Resend email.');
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
      const resData = await authService.convertToken(
        provider,
        token
      );
      const { access_token: accessToken, refresh_token: refreshToken, backend } =
        resData.data;

      // save cookie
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
      handleSocialRegister(
        AUTH_PROVIDER.FACEBOOK,
        accessToken
      );
    } else {
      setErrorMessage(
        'Facebook did not return an access token. Please try again.'
      );
    }
  };

  const handleGoogleRegister = (result) => {
    const accessToken = result.data?.access_token;
    if (accessToken) {
      handleSocialRegister(
        AUTH_PROVIDER.GOOGLE,
        accessToken
      );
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
      <Container
        maxWidth="sm"
        sx={{
          marginTop: { xs: 0, sm: 2, md: 3 },
          p: { xs: 0, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StyledCard sx={{ 
          p: { xs: 2, sm: 4, md: 5 }, 
          width: '100%',
          borderRadius: { xs: 0, sm: '16px' },
          boxShadow: { xs: 'none', sm: '0 8px 32px rgba(0, 0, 0, 0.1)' },
        }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <StyledAvatar>
              <LockOutlinedIcon sx={{ fontSize: 28 }} />
            </StyledAvatar>
            <Typography 
              component="h1" 
              variant="h4" 
              align="center"
              sx={{ 
                fontWeight: 600,
                color: 'primary.main',
                mb: 1
              }}
            >
              Register account
            </Typography>
            <Typography 
              variant="subtitle1" 
              align="center"
              sx={{ 
                color: 'text.secondary',
                mb: 2 
              }}
            >
              Create a new job seeker account
            </Typography>
          </Box>

          {errorMessage && (
            <Alert 
              severity="error"
              sx={{ 
                mb: 3,
                borderRadius: '8px',
              }}
            >
              <AlertTitle>Failed</AlertTitle>
              {errorMessage}
            </Alert>
          )}

          <Box sx={{ mt: 2 }}>
            <JobSeekerSignUpForm
              onRegister={handleRegister}
              onFacebookRegister={handleFacebookRegister}
              onGoogleRegister={handleGoogleRegister}
              onSocialReject={handleSocialReject}
              serverErrors={serverErrors}
            />
          </Box>

          <Grid 
            container 
            sx={{ 
              mt: 4,
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Grid item>
              <StyledLink to={`/${ROUTES.AUTH.LOGIN}${redirectParam}`}>
                Already have an account? Log in
              </StyledLink>
            </Grid>
          </Grid>
        </StyledCard>
      </Container>
      {isFullScreenLoading && <BackdropLoading />}
    </>
  );
};

export default JobSeekerSignUp;
