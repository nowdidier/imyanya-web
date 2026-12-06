import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';

import { Card, Grid, Button, Stack, Box } from '@mui/material';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import InputBaseSearchCompanyCustom from '../../../../components/controls/InputBaseSearchCompanyCustom';
import SingleSelectSearchCustom from '../../../../components/controls/SingleSelectSearchCustom';
import {
  resetSearchCompany,
  searchCompany,
} from '../../../../redux/filterSlice';
import { FALLBACK_CITY_OPTIONS } from '../JobPostSearch/jobFilterUtils';

const CompanySearch = () => {
  const dispatch = useDispatch();
  const { allConfig } = useSelector((state) => state.config);
  const { companyFilter } = useSelector((state) => state.filter);
  const [searchParams, setSearchParams] = useSearchParams();
  const cityOptions =
    Array.isArray(allConfig?.cityOptions) && allConfig.cityOptions.length > 0
      ? allConfig.cityOptions
      : FALLBACK_CITY_OPTIONS;

  const { control, handleSubmit, reset, setValue, getValues } = useForm({
    defaultValues: companyFilter,
  });
  const searchParamsString = searchParams.toString();

  React.useEffect(() => {
    reset((formValues) => ({
      ...formValues,
      ...companyFilter,
    }));
  }, [companyFilter, reset]);

  // Two-way sync with the organisations map: URL ?q= stays aligned.
  React.useEffect(() => {
    const q = searchParams.get('q') || '';
    const currentKw = companyFilter.kw || '';
    if (q !== currentKw) {
      dispatch(searchCompany({ ...companyFilter, kw: q }));
      setValue('kw', q, { shouldDirty: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParamsString]);

  const handleFilter = (data) => {
    dispatch(searchCompany({ ...companyFilter, ...data, page: 1 }));
    const next = new URLSearchParams(searchParams);
    const kw = String(data?.kw || '').trim();
    if (kw) next.set('q', kw);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const handleCitySelect = (cityId) => {
    const current = getValues();
    dispatch(searchCompany({ ...companyFilter, ...current, cityId, page: 1 }));
  };

  const handleReset = () => {
    dispatch(resetSearchCompany());
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const hasFilters = Boolean(companyFilter?.kw || companyFilter?.cityId);

  return (
    <Card
      variant="outlined"
      sx={{
        p: { xs: 2, md: 2.25 },
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: 'none',
        borderRadius: 2,
      }}
    >
      <Box component="form" onSubmit={handleSubmit(handleFilter)}>
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={6.5}>
            <InputBaseSearchCompanyCustom
              name="kw"
              placeholder="Search organisation name, industry, or sector..."
              control={control}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <SingleSelectSearchCustom
              name="cityId"
              placeholder="Location: All"
              control={control}
              options={cityOptions}
              onSelectChange={handleCitySelect}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                fullWidth
                variant="contained"
                type="submit"
                sx={{
                  height: 40,
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  boxShadow: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Search
              </Button>
              {hasFilters && (
                <Button
                  type="button"
                  size="small"
                  color="inherit"
                  aria-label="Reset company search"
                  onClick={handleReset}
                  startIcon={<RestartAltOutlinedIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    height: 40,
                    px: 1.5,
                    textTransform: 'none',
                    fontWeight: 600,
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Reset
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Card>
  );
};

export default CompanySearch;
