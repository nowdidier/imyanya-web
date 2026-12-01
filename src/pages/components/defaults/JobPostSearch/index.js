import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  Box,
  Button,
  Card,
  Grid,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import ClearIcon from '@mui/icons-material/Clear';

import InputBaseSearchHomeCustom from '../../../../components/controls/InputBaseSearchHomeCustom';
import SingleSelectSearchCustom from '../../../../components/controls/SingleSelectSearchCustom';
import TextFieldCustom from '../../../../components/controls/TextFieldCustom';
import Chip from '@mui/material/Chip';
import HistoryIcon from '@mui/icons-material/History';
import CloseIcon from '@mui/icons-material/Close';

import {
  resetSearchJobPostFilter,
  searchJobPost,
} from '../../../../redux/filterSlice';

const JobPostSearch = () => {
  const dispatch = useDispatch();
  const { allConfig } = useSelector((state) => state.config);
  const { jobPostFilter } = useSelector((state) => state.filter);
  const [showAdvanceFilter, setShowAdvanceFilter] = React.useState(false);
  const [recentKeywords, setRecentKeywords] = React.useState([]);

  const loadRecentKeywords = () => {
    try {
      const keywordListStr = localStorage.getItem('myjob_search_history');

      if (
        keywordListStr !== null &&
        keywordListStr !== undefined &&
        keywordListStr !== ''
      ) {
        const parsed = JSON.parse(keywordListStr);
        setRecentKeywords(Array.isArray(parsed) ? parsed : []);
      } else {
        setRecentKeywords([]);
      }
    } catch (error) {
      setRecentKeywords([]);
      console.error('Error reading search keywords from local storage: ', error);
    }
  };

  React.useEffect(() => {
    loadRecentKeywords();
  }, []);

  const handleClearRecentKeywords = () => {
    try {
      localStorage.removeItem('myjob_search_history');
      setRecentKeywords([]);
    } catch (error) {
      console.error('Error clearing search keywords: ', error);
    }
  };

  const { control, handleSubmit, reset } = useForm();

  React.useEffect(() => {
    reset((formValues) => ({
      ...formValues,
      ...jobPostFilter,
    }));
  }, [jobPostFilter, reset]);

  const handleChangeShowFilter = () => {
    setShowAdvanceFilter(!showAdvanceFilter);
  };

  const handleSaveKeyworLocalStorage = (kw) => {
    try {
      const term = String(kw || '').trim();
      if (!term) return;
      const keywordListStr = localStorage.getItem('myjob_search_history');
      let keywordList = [];
      if (keywordListStr) {
        const parsed = JSON.parse(keywordListStr);
        keywordList = Array.isArray(parsed) ? parsed : [];
      }
      const next = [term, ...keywordList.filter((k) => k !== term)].slice(0, 5);
      localStorage.setItem('myjob_search_history', JSON.stringify(next));
    } catch (error) {
      console.error('Error saving search keyword to local storage: ', error);
    }
  };

  const handleFilter = (data) => {
    handleSaveKeyworLocalStorage(data?.kw);
    loadRecentKeywords();
    dispatch(searchJobPost({ ...data, page: 1 }));
  };

  const handleQuickSearch = (kw) => {
    handleSaveKeyworLocalStorage(kw);
    loadRecentKeywords();
    dispatch(
      searchJobPost({
        ...jobPostFilter,
        kw,
        page: 1,
      })
    );
  };

  const handleReset = () => {
    dispatch(resetSearchJobPostFilter());
  };

  return (
    <Box component="form" onSubmit={handleSubmit(handleFilter)}>
      <Card sx={{ p: 3, boxShadow: 0, backgroundColor: (t) => (t.palette.mode === 'dark' ? '#3b1d8a' : '#441da0') }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={12} md={6} lg={4} xl={4}>
            <InputBaseSearchHomeCustom
              name="kw"
              placeholder="Search job opportunities"
              control={control}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} lg={3} xl={3}>
            <SingleSelectSearchCustom
              name="careerId"
              placeholder="All industries"
              control={control}
              options={allConfig?.careerOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="cityId"
              placeholder="All provinces/cities"
              control={control}
              options={allConfig?.cityOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
            <Stack
              spacing={1.5}
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent={{ sm: 'flex-end', lg: 'stretch' }}
            >
              <Button
                variant="contained"
                sx={{
                  py: 1,
                  px: 3,
                  textTransform: 'none',
                  fontWeight: 700,
                  '&&': {
                    backgroundColor: '#ffffff',
                    backgroundImage: 'none',
                    color: '#441da0',
                  },
                  '&&:hover': {
                    backgroundColor: '#f3efff',
                    backgroundImage: 'none',
                  },
                }}
                type="submit"
              >
                Search jobs
              </Button>
              <Button
                variant="outlined"
                sx={{
                  py: 1,
                  textTransform: 'none',
                  fontWeight: 600,
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.6)',
                  '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.08)' },
                }}
                startIcon={showAdvanceFilter ? <FilterAltOffIcon /> : <FilterAltIcon />}
                onClick={handleChangeShowFilter}
              >
                {showAdvanceFilter ? 'Hide filters' : 'More filters'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Card>
      {recentKeywords.length > 0 && (
        <Card variant="outlined" sx={{ p: 1.5, mt: 1.5, backgroundColor: 'background.paper' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <HistoryIcon fontSize="small" color="disabled" />
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                Recent searches
              </Typography>
            </Stack>
            {recentKeywords.map((kw) => (
              <Chip
                key={kw}
                label={kw}
                size="small"
                variant="outlined"
                onClick={() => handleQuickSearch(kw)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
            <Chip
              icon={<CloseIcon fontSize="small" />}
              label="Clear history"
              size="small"
              variant="outlined"
              onClick={handleClearRecentKeywords}
              sx={{ cursor: 'pointer', '& .MuiChip-icon': { fontSize: 16 } }}
            />
          </Stack>
        </Card>
      )}
      <Card
        sx={{
          p: 2,
          boxShadow: 3,
          mt: -1,
          display: showAdvanceFilter ? 'block' : 'none',
        }}
      >
        <Grid container spacing={2}>
          <Grid item xs={12} sm={12} md={12} lg={1} xl={1}>
            <Typography
              variant="subtitle2"
              sx={{ pt: 1, fontSize: 14 }}
              color="GrayText"
            >
              Advanced Filters
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="positionId"
              placeholder="All positions"
              control={control}
              options={allConfig?.positionOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="experienceId"
              placeholder="All experience levels"
              control={control}
              options={allConfig?.experienceOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="jobTypeId"
              placeholder="All employment types"
              control={control}
              options={allConfig?.jobTypeOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="typeOfWorkplaceId"
              placeholder="All work arrangements"
              control={control}
              options={allConfig?.typeOfWorkplaceOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <TextFieldCustom
              name="salaryMin"
              title="Min Salary (RWF)"
              placeholder="Min salary"
              control={control}
              icon={'RWF'}
              type='number'
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <TextFieldCustom
              name="salaryMax"
              title="Max Salary (RWF)"
              placeholder="Max salary"
              control={control}
              icon={'RWF'}
              type='number'
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={2} xl={2}>
            <SingleSelectSearchCustom
              name="genderId"
              placeholder="All gender requirements"
              control={control}
              options={allConfig?.genderOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4} lg={1} xl={1}>
            <Stack
              direction="row"
              justifyContent={{ xs: 'flex-end', lg: 'center', xl: 'center' }}
            >
              <IconButton
                color="primary"
                aria-label="Reset filters"
                onClick={handleReset}
              >
                <DeleteForeverIcon color="secondary" />
              </IconButton>
              <IconButton
                color="primary"
                aria-label="Hide filters"
                onClick={handleChangeShowFilter}
              >
                <ClearIcon color="error" />
              </IconButton>
            </Stack>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

export default JobPostSearch;
