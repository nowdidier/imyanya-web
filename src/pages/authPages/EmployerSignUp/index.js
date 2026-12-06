import * as React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Typography } from '@mui/material';

import { TabTitle } from '../../../utils/generalFunction';
import { PLATFORM, ROLES_NAME, ROUTES } from '../../../configs/constants';
import errorHandling from '../../../utils/errorHandling';
import toastMessages from '../../../utils/toastMessages';
import BackdropLoading from '../../../components/loading/BackdropLoading';
import AuthShell from '../../../components/AuthShell';

import { updateVerifyEmail } from '../../../redux/authSlice';
import authService from '../../../services/authService';

import EmployerSignUpForm from '../../components/auths/EmployerSignUpForm';

const EmployerSignUp = () => {
  TabTitle('Create Employer Account | Imyanya');

  const dispatch = useDispatch();
  const nav = useNavigate();
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState({});

  const handleRegister = (data) => {
    const register = async (data, roleName) => {
      setIsFullScreenLoading(true);

      try {
        const resData = await authService.employerRegister(data);
        const registeredUser = resData.data || {};

        dispatch(
          updateVerifyEmail({
            isAllowVerifyEmail: true,
            email: registeredUser.email || data?.email,
            roleName: registeredUser.roleName || roleName,
          })
        );
        if (registeredUser.emailSent === false) {
          toastMessages.warn(
            'Account created, but the verification email was not sent. Please use Resend email.'
          );
        }
        nav(`/${ROUTES.AUTH.EMAIL_VERIFICATION}`);
      } catch (error) {
        errorHandling(error, setServerErrors);
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    register(
      {
        ...data,
        platform: PLATFORM,
      },
      ROLES_NAME.EMPLOYER
    );
  };

  const checkCreds = async (email, roleName) => {
    try {
      const resData = await authService.checkCreds(email, roleName);

      const { exists } = resData.data;
      if (exists === true) {
        setServerErrors({
          email: ['Email already exists'],
        });

        return false;
      }

      return true;
    } catch (error) {
      errorHandling(error);
      return false;
    }
  };

  return (
    <>
      <AuthShell
        role="employer"
        mode="signup"
        title="Register employer account"
        subtitle="Set up your account credentials first, then verify your company details and map location."
        maxWidth="lg"
        footer={
          <Typography variant="body2" color="text.secondary" align="center">
            Already registered?{' '}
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
              Sign in
            </Typography>
          </Typography>
        }
      >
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
