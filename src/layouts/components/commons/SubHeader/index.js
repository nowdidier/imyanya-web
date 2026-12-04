import * as React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Container, IconButton, Stack } from '@mui/material';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faListUl } from '@fortawesome/free-solid-svg-icons';
import SubHeaderDialog from '../SubHeaderDialog';
import commonService from '../../../../services/commonService';
import errorHandling from '../../../../utils/errorHandling';
import { useTheme } from '@mui/material/styles';

import { searchJobPost } from '../../../../redux/filterSlice';
import { ROUTES } from '../../../../configs/constants';

const listItems = (items, handleFilter) => (
  <Stack
    direction="row"
    spacing={0.5}
    alignItems="center"
    sx={{
      overflowX: 'auto',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
    }}
  >
    {items.map((item) => (
      <Typography
        component="button"
        type="button"
        variant="body2"
        key={item.id}
        sx={{
          border: 0,
          background: 'transparent',
          fontFamily: 'inherit',
          fontSize: '0.84rem',
          fontWeight: 600,
          color: 'text.secondary',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          px: 1.5,
          py: 0.75,
          borderRadius: 1,
          transition: 'color 0.16s ease, background-color 0.16s ease',
          '&:hover': {
            color: 'primary.main',
            bgcolor: (t) => t.palette.primary.background,
          },
        }}
        onClick={() => handleFilter(item.id)}
      >
        {item?.name}
      </Typography>
    ))}
  </Stack>
);

const SubHeader = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { jobPostFilter } = useSelector((state) => state.filter);
  const [open, setOpen] = React.useState(false);
  const [topCareers, setTopCareers] = React.useState([]);
  const theme = useTheme();

  React.useEffect(() => {
    const getTopCarreers = async () => {
      try {
        const resData = await commonService.getTop10Careers();
        setTopCareers(resData.data);
      } catch (error) {
        errorHandling(error);
      }
    };

    getTopCarreers();
  }, []);

  const handleFilter = (id) => {
    dispatch(searchJobPost({ ...jobPostFilter, careerId: id }));
    nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`);
  };

  return (
    <>
      <Box sx={{ flexGrow: 1 }}>
        <AppBar
          position="static"
          sx={{
            bgcolor: (t) =>
              t.palette.mode === 'light' ? '#ffffff' : '#121826',
            boxShadow: 0,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Container maxWidth="xl">
            <Toolbar
              variant="dense"
              sx={{
                color: 'text.primary',
                py: 0.35,
                gap: 1,
                minHeight: 44,
              }}
            >
              <IconButton
                aria-label="Browse all job categories"
                size="small"
                onClick={() => setOpen(true)}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.5,
                  color: theme.palette.primary.main,
                  flexShrink: 0,
                  '&:hover': {
                    backgroundColor: theme.palette.primary.background,
                  },
                }}
              >
                <FontAwesomeIcon icon={faListUl} fontSize={16} />
              </IconButton>
              {listItems(topCareers, handleFilter)}
            </Toolbar>
          </Container>
        </AppBar>
      </Box>

      <SubHeaderDialog
        open={open}
        setOpen={setOpen}
        topCareers={topCareers}
        handleFilter={handleFilter}
      />
    </>
  );
};

export default SubHeader;
