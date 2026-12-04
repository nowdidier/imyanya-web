import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Box, Grid } from '@mui/material';

import InputBaseSearchHomeCustom from '../../../../components/controls/InputBaseSearchHomeCustom';
import SingleSelectSearchCustom from '../../../../components/controls/SingleSelectSearchCustom';

import {
  resetSearchJobPostFilter,
  searchJobPost,
} from '../../../../redux/filterSlice';
import { ROUTES } from '../../../../configs/constants';

const HomeSearch = () => {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { allConfig } = useSelector((state) => state.config);

  const { control, handleSubmit } = useForm({
    defaultValues: {
      kw: '',
      cityId: '',
      careerId: '',
    },
  });

  React.useEffect(() => {
    dispatch(resetSearchJobPostFilter());
  }, [dispatch]);

  const handleSaveKeyworLocalStorage = (kw) => {
    try {
      if (kw) {
        const keywordListStr = localStorage.getItem('myjob_search_history');

        if (
          keywordListStr !== null &&
          keywordListStr !== undefined &&
          keywordListStr !== ''
        ) {
          const keywordList = JSON.parse(keywordListStr);

          if (!keywordList.includes(kw)) {
            if (keywordList.length >= 5) {
              localStorage.setItem(
                'myjob_search_history',
                JSON.stringify([
                  kw,
                  ...keywordList.slice(0, keywordList.length - 1),
                ])
              );
            } else {
              localStorage.setItem(
                'myjob_search_history',
                JSON.stringify([kw, ...keywordList])
              );
            }
          }
        } else {
          localStorage.setItem('myjob_search_history', JSON.stringify([kw]));
        }
      }
    } catch (error) {
      console.error('Error saving search keyword to local storage: ', error);
    }
  };

  const handleFilter = (data) => {
    handleSaveKeyworLocalStorage(data?.kw);

    dispatch(searchJobPost(data));
    nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`);
  };

  return (
    <Box
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? '#0f172a' : '#f8fafc',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        p: { xs: 1.5, sm: 2 },
      }}
    >
      <form onSubmit={handleSubmit(handleFilter)}>
        <Grid container spacing={1.5}>
          <Grid item xs={12}>
            <InputBaseSearchHomeCustom
              name="kw"
              control={control}
              placeholder="Search jobs in Rwanda by title, company, or keyword"
              showSubmitButton={true}
              location="HOME"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <SingleSelectSearchCustom
              name="careerId"
              placeholder="All job categories"
              control={control}
              options={allConfig?.careerOptions || []}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <SingleSelectSearchCustom
              name="cityId"
              placeholder="All locations in Rwanda"
              control={control}
              options={allConfig?.cityOptions || []}
            />
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default HomeSearch;
