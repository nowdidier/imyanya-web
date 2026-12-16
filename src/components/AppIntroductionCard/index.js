import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  InputBase,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { ROUTES } from '../../configs/constants';
import toastMessages from '../../utils/toastMessages';
import myjobService from '../../services/myjobService';
import BackdropLoading from '../loading/BackdropLoading';

const AppIntroductionCard = () => {
  const [isFullScreenLoading, setIsFullScreenLoading] = React.useState(false);
  const [value, setValue] = React.useState('');

  const handleSendSMS = (event) => {
    event.preventDefault();
    
    const sendSMS = async (data) => {
      setIsFullScreenLoading(true);

     try {
        await myjobService.sendSMSDownloadApp(data);

        toastMessages.success('Sent successfully. Please check your messages');
        setValue('');
      } catch (error) {
        console.error(error);
      } finally {
        setIsFullScreenLoading(false);
      }
    };

    if (value !== '')
      if (
        /^(0?)(3[2-9]|5[6|8|9]|7[0|6-9]|8[0-6|8|9]|9[0-4|6-9])[0-9]{7}$/.test(
          value
        )
      ) {
        sendSMS({ phone: value });
      } else {
        toastMessages.error('Invalid phone number!');
      }
  };

  return (
    <>
      <Card sx={{ p: 3 }}>
        <Stack spacing={3} alignItems="center">
          <Box>
            <Typography variant="h5">Use Imyanya Directly on Mobile Web</Typography>
          </Box>
          <Box>
            <Typography>
              Browse daily jobs in Rwanda, build a free Word (.docx) CV, and get SMS alerts on any smartphone browser—no app download needed.
            </Typography>
          </Box>
          <Box component="form" onSubmit={handleSendSMS}>
            <Paper
              sx={{
                boxShadow: 0,
                p: '3.5px 4px',
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                border: 1,
                borderColor: 'GrayText',
                borderRadius: 10,
              }}
            >
              <InputBase
                sx={{ ml: 1, flex: 1 }}
                inputProps={{ 'aria-label': 'Phone number for SMS link' }}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Enter Rwanda phone number"
              />
              <Button
                variant="contained"
                color="warning"
                style={{ borderRadius: 20, color: 'white' }}
                type="submit"
              >
                Send
              </Button>
            </Paper>
          </Box>
          <Box>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" justifyContent="center">
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.JOBS_EN}`}
                variant="contained"
                sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, boxShadow: 'none' }}
              >
                Browse Jobs in Rwanda
              </Button>
              <Button
                component={RouterLink}
                to={`/${ROUTES.JOB_SEEKER.CV_BUILDER}`}
                variant="outlined"
                sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
              >
                Open Free CV Builder
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Card>
      {/* Start: full screen loading */}
      {isFullScreenLoading && <BackdropLoading />}
      {/* End: full screen loading */}
    </>
  );
};

export default AppIntroductionCard;
