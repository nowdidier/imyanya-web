import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelopeCircleCheck } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { TabTitle } from '../../../utils/generalFunction';
import getAuthErrorMessage from '../../../utils/authErrorMessage';
import { getRedirectParam, getSafeRedirectPath } from '../../../utils/funcUtils';
import {
  APP_NAME,
  PLATFORM,
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';
import authService from '../../../services/authService';
import {
  findAccountByEmail,
  saveActiveSession,
} from '../../../services/imyanyaAuthService';
import { setAuthenticatedUser } from '../../../redux/userSlice';
import { updateVerifyEmail } from '../../../redux/authSlice';
import AuthShell from '../../../components/AuthShell';
import { EmployerHelpCard } from '../../../components/EmployerHelp';

const EmailVerificationRequiredPage = () => {
  TabTitle(`Verify Your Email | ${APP_NAME}`);

  const dispatch = useDispatch();
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = getSafeRedirectPath(searchParams.get('redirect'));
  const redirectParam = getRedirectParam(redirectPath === '/' ? '' : redirectPath);
  const { email, roleName } = useSelector((state) => state.auth);
  const [isSending, setIsSending] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState('');
  const [errorMessage, setErrorMessage] = React.useState('');

  const canResend = Boolean(email && roleName);
  const hasSavedLocalAccount = Boolean(email && findAccountByEmail(email));

  const handleResend = async () => {
    if (!canResend) {
      setErrorMessage('Please return to login and enter your email again.');
      return;
    }

    setIsSending(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const resData = await authService.resendVerificationEmail({
        email,
        roleName,
        platform: PLATFORM,
      });

      setSuccessMessage(
        resData.data?.message || 'Verification email has been sent.'
      );
    } catch (error) {
      setErrorMessage(
        getAuthErrorMessage(
          error,
          'Our email confirmation server is currently unavailable. You can activate your Imyanya account immediately below.'
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleActivateImmediately = () => {
    const existing = findAccountByEmail(email);
    const active = saveActiveSession(
      existing || {
        email,
        roleName: roleName || ROLES_NAME.JOB_SEEKER,
        isEmailVerified: true,
      }
    );
    dispatch(setAuthenticatedUser(active));
    dispatch(updateVerifyEmail({ isAllowVerifyEmail: false }));
    nav(redirectPath || '/');
  };

  return (
    <AuthShell
      role={roleName === ROLES_NAME.EMPLOYER ? 'employer' : 'jobSeeker'}
      mode="signup"
      showModeTabs={false}
      title="Confirm your email address"
      subtitle={`Complete activation for ${APP_NAME} or continue straight into all website options.`}
    >
      <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', py: 1 }}>
        <Box sx={{ my: 1 }}>
          <FontAwesomeIcon
            icon={faEnvelopeCircleCheck}
            size="4x"
            color="#441da0"
          />
        </Box>

        <Box>
          <Typography variant="body2" color="text.secondary">
            Account email
          </Typography>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 0.5 }}>
            {email || 'your registered email address'}
          </Typography>
        </Box>

        {successMessage && (
          <Alert severity="success" sx={{ width: '100%', textAlign: 'left', borderRadius: 2 }}>
            {successMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert severity="warning" sx={{ width: '100%', textAlign: 'left', borderRadius: 2 }}>
            {errorMessage}
          </Alert>
        )}

        <Stack spacing={1.25} sx={{ width: '100%', pt: 1 }}>
          {(hasSavedLocalAccount || errorMessage) && email && (
            <Button
              fullWidth
              disableElevation
              variant="contained"
              color="success"
              onClick={handleActivateImmediately}
              startIcon={<CheckCircleOutlineIcon />}
              sx={{ textTransform: 'none', fontWeight: 800, borderRadius: 2, py: 1.15 }}
            >
              Activate &amp; Continue to All Website Features
            </Button>
          )}
          <Button
            fullWidth
            disableElevation
            variant={hasSavedLocalAccount ? 'outlined' : 'contained'}
            onClick={handleResend}
            disabled={isSending || !canResend}
            startIcon={
              isSending ? (
                <CircularProgress color="inherit" size={18} />
              ) : (
                <MarkEmailUnreadOutlinedIcon />
              )
            }
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, py: 1.1 }}
          >
            Resend verification email
          </Button>
          <Button
            variant="text"
            onClick={() => nav(`/${ROUTES.AUTH.LOGIN}${redirectParam}`)}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Back to sign in
          </Button>
        </Stack>
      </Stack>

      {roleName === ROLES_NAME.EMPLOYER && (
        <Box sx={{ mt: 3 }}>
          <EmployerHelpCard
            source="employer-onboarding"
            title="Need help posting your first job?"
            description="We can post your vacancy or shortlist candidates for you. Fixed packages start at 5,000 RWF via MoMo Pay 156833."
          />
        </Box>
      )}
    </AuthShell>
  );
};

export default EmailVerificationRequiredPage;
