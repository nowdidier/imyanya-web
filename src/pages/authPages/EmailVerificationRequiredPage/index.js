import React from 'react';
import { useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelopeCircleCheck } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { TabTitle } from '../../../utils/generalFunction';
import getAuthErrorMessage from '../../../utils/authErrorMessage';
import { getRedirectParam } from '../../../utils/funcUtils';
import {
  APP_NAME,
  PLATFORM,
  ROLES_NAME,
  ROUTES,
} from '../../../configs/constants';
import authService from '../../../services/authService';
import AuthShell from '../../../components/AuthShell';
import { EmployerHelpCard } from '../../../components/EmployerHelp';

const EmailVerificationRequiredPage = () => {
  TabTitle(`Verify Your Email | ${APP_NAME}`);

  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = getRedirectParam(searchParams.get('redirect'));
  const { email, roleName } = useSelector((state) => state.auth);
  const [isSending, setIsSending] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState('');
  const [errorMessage, setErrorMessage] = React.useState('');

  const canResend = Boolean(email && roleName);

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
          'Unable to resend the verification email. Please try again.'
        )
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthShell
      role={roleName === ROLES_NAME.EMPLOYER ? 'employer' : 'jobSeeker'}
      mode="signup"
      showModeTabs={false}
      title="Confirm your email address"
      subtitle={`Thank you for registering with ${APP_NAME}. Activate your account via the link in your inbox.`}
    >
      <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', py: 1 }}>
        <Box sx={{ my: 1 }}>
          <FontAwesomeIcon
            icon={faEnvelopeCircleCheck}
            size="4x"
            color="#1a73e8"
          />
        </Box>

        <Box>
          <Typography variant="body2" color="text.secondary">
            A verification email was sent to
          </Typography>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 0.5 }}>
            {email || 'your registered email address'}
          </Typography>
        </Box>

        <Typography variant="caption" color="text.secondary">
          Click the verification link inside that email (and check your spam folder if needed).
        </Typography>

        {successMessage && (
          <Alert severity="success" sx={{ width: '100%', textAlign: 'left', borderRadius: 2 }}>
            {successMessage}
          </Alert>
        )}
        {errorMessage && (
          <Alert severity="error" sx={{ width: '100%', textAlign: 'left', borderRadius: 2 }}>
            {errorMessage}
          </Alert>
        )}

        <Stack spacing={1.25} sx={{ width: '100%', pt: 1 }}>
          <Button
            fullWidth
            disableElevation
            variant="contained"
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
            description="Once your email is confirmed, we can post the vacancy for you, write the description, or send you a shortlist. Fixed prices start at 5,000 RWF via MoMo Pay 156833."
          />
        </Box>
      )}
    </AuthShell>
  );
};

export default EmailVerificationRequiredPage;
