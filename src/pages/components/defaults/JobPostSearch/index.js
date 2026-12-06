import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  Box,
  Button,
  Card,
  Grid,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import CloseIcon from '@mui/icons-material/Close';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import HistoryIcon from '@mui/icons-material/History';

import InputBaseSearchHomeCustom from '../../../../components/controls/InputBaseSearchHomeCustom';
import SingleSelectSearchCustom from '../../../../components/controls/SingleSelectSearchCustom';
import TextFieldCustom from '../../../../components/controls/TextFieldCustom';
import {
  JOB_TYPE_PRESETS,
  buildActiveJobFiltersSummary,
  detectJobTypePresetId,
  resolveJobFilterConfig,
  resolveJobTypeOptionId,
} from './jobFilterUtils';

import {
  resetSearchJobPostFilter,
  searchJobPost,
} from '../../../../redux/filterSlice';

const JobPostSearch = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const dispatch = useDispatch();
  const { allConfig } = useSelector((state) => state.config);
  const { jobPostFilter } = useSelector((state) => state.filter);
  const resolvedConfig = React.useMemo(
    () => resolveJobFilterConfig(allConfig),
    [allConfig]
  );
  const [showAdvanceFilter, setShowAdvanceFilter] = React.useState(false);
  const [recentKeywords, setRecentKeywords] = React.useState([]);

  const loadRecentKeywords = () => {
    try {
      const keywordListStr = localStorage.getItem('myjob_search_history');
      if (keywordListStr) {
        const parsed = JSON.parse(keywordListStr);
        setRecentKeywords(Array.isArray(parsed) ? parsed : []);
      } else {
        setRecentKeywords([]);
      }
    } catch (error) {
      setRecentKeywords([]);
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
      // ignore storage failure
    }
  };

  const { control, handleSubmit, reset, getValues } = useForm({
    defaultValues: jobPostFilter,
  });

  React.useEffect(() => {
    reset((formValues) => ({
      ...formValues,
      ...jobPostFilter,
    }));
  }, [jobPostFilter, reset]);

  const handleSaveKeywordLocalStorage = (kw) => {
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
      // ignore storage failure
    }
  };

  const applyPatchFilter = (patch = {}) => {
    const current = getValues();
    const nextFilter = {
      ...jobPostFilter,
      ...current,
      ...patch,
      page: 1,
    };
    dispatch(searchJobPost(nextFilter));
  };

  const handleFilter = (data) => {
    handleSaveKeywordLocalStorage(data?.kw);
    loadRecentKeywords();
    dispatch(
      searchJobPost({
        ...jobPostFilter,
        ...data,
        page: 1,
      })
    );
  };

  const handleQuickSearch = (kw) => {
    handleSaveKeywordLocalStorage(kw);
    loadRecentKeywords();
    dispatch(
      searchJobPost({
        ...jobPostFilter,
        kw,
        page: 1,
      })
    );
  };

  const handleJobTypePresetClick = (presetId) => {
    if (presetId === 'all') {
      applyPatchFilter({ jobTypeId: '', jobTypePreset: '' });
      return;
    }
    const matchedId = resolveJobTypeOptionId(
      presetId,
      resolvedConfig.jobTypeOptions
    );
    applyPatchFilter({
      jobTypeId: matchedId || '',
      jobTypePreset: presetId,
    });
  };

  const handleRemoveFilterChip = (key) => {
    if (key === 'jobTypeId' || key === 'jobTypePreset') {
      applyPatchFilter({ jobTypeId: '', jobTypePreset: '' });
      return;
    }
    applyPatchFilter({ [key]: '' });
  };

  const handleReset = () => {
    dispatch(resetSearchJobPostFilter());
  };

  const activePreset = detectJobTypePresetId(
    jobPostFilter,
    resolvedConfig.jobTypeOptions
  );

  const activeFilterItems = React.useMemo(
    () =>
      buildActiveJobFiltersSummary(jobPostFilter, {
        cityDict: resolvedConfig.cityDict,
        careerDict: resolvedConfig.careerDict,
        jobTypeDict: resolvedConfig.jobTypeDict,
        positionDict: resolvedConfig.positionDict,
        experienceDict: resolvedConfig.experienceDict,
        typeOfWorkplaceDict: resolvedConfig.typeOfWorkplaceDict,
      }),
    [jobPostFilter, resolvedConfig]
  );

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleFilter)}
      data-testid="job-post-search-bar"
    >
      <Card
        variant="outlined"
        sx={{
          p: { xs: 2, md: 2.5 },
          borderRadius: 2,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: 'none',
        }}
      >
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={4}>
            <InputBaseSearchHomeCustom
              name="kw"
              placeholder="Search role, company, or skill..."
              control={control}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2.25}>
            <SingleSelectSearchCustom
              name="cityId"
              placeholder="Location: All"
              control={control}
              options={resolvedConfig.cityOptions}
              onSelectChange={(cityId) => applyPatchFilter({ cityId })}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2.25}>
            <SingleSelectSearchCustom
              name="jobTypeId"
              placeholder="Job type: All"
              control={control}
              options={resolvedConfig.jobTypeOptions}
              onSelectChange={(jobTypeId) => {
                const preset = detectJobTypePresetId(
                  { jobTypeId },
                  resolvedConfig.jobTypeOptions
                );
                applyPatchFilter({
                  jobTypeId,
                  jobTypePreset: preset === 'all' ? '' : preset,
                });
              }}
            />
          </Grid>
          <Grid item xs={12} sm={4} md={2.25}>
            <SingleSelectSearchCustom
              name="careerId"
              placeholder="Industry: All"
              control={control}
              options={resolvedConfig.careerOptions}
              onSelectChange={(careerId) => applyPatchFilter({ careerId })}
            />
          </Grid>
          <Grid item xs={12} md={1.25}>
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
          </Grid>
        </Grid>

        {/* Quick Job Type toggles (All, Full-time, Part-time, Contract, Internship) + More Filters */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.25}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{
            mt: 1.75,
            pt: 1.5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            role="group"
            aria-label="Filter by employment type"
          >
            <Typography
              variant="caption"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'text.secondary',
                mr: 0.5,
              }}
            >
              Job type:
            </Typography>
            <Button
              type="button"
              size="small"
              data-testid="job-type-filter-all"
              variant={activePreset === 'all' ? 'contained' : 'outlined'}
              onClick={() => handleJobTypePresetClick('all')}
              sx={{
                textTransform: 'none',
                fontWeight: activePreset === 'all' ? 700 : 600,
                fontSize: 12.5,
                minHeight: 30,
                px: 1.25,
                borderRadius: 1,
                boxShadow: 'none',
                whiteSpace: 'nowrap',
                borderColor: 'divider',
              }}
            >
              All types
            </Button>
            {JOB_TYPE_PRESETS.map((preset) => {
              const isSelected = activePreset === preset.id;
              return (
                <Button
                  key={preset.id}
                  type="button"
                  size="small"
                  data-testid={`job-type-filter-${preset.id}`}
                  aria-pressed={isSelected}
                  variant={isSelected ? 'contained' : 'outlined'}
                  onClick={() => handleJobTypePresetClick(preset.id)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: isSelected ? 700 : 600,
                    fontSize: 12.5,
                    minHeight: 30,
                    px: 1.25,
                    borderRadius: 1,
                    boxShadow: 'none',
                    whiteSpace: 'nowrap',
                    borderColor: isSelected ? 'primary.main' : 'divider',
                  }}
                >
                  {preset.label}
                </Button>
              );
            })}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center" flexShrink={0}>
            {activeFilterItems.length > 0 && (
              <Button
                type="button"
                size="small"
                color="inherit"
                startIcon={<RestartAltOutlinedIcon sx={{ fontSize: 16 }} />}
                onClick={handleReset}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 12.5,
                  color: 'text.secondary',
                  whiteSpace: 'nowrap',
                }}
              >
                Reset ({activeFilterItems.length})
              </Button>
            )}
            <Button
              type="button"
              size="small"
              variant="outlined"
              startIcon={<TuneOutlinedIcon sx={{ fontSize: 16 }} />}
              onClick={() => setShowAdvanceFilter((prev) => !prev)}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: 12.5,
                borderRadius: 1,
                borderColor: 'divider',
                color: 'text.primary',
                whiteSpace: 'nowrap',
              }}
            >
              {showAdvanceFilter ? 'Hide advanced' : 'Salary & experience'}
            </Button>
          </Stack>
        </Stack>

        {activeFilterItems.length > 0 && (
          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            flexWrap="wrap"
            alignItems="center"
            sx={{ mt: 1.25 }}
          >
            {activeFilterItems.map((item) => (
              <Button
                key={item.key}
                type="button"
                size="small"
                variant="outlined"
                endIcon={<CloseIcon sx={{ fontSize: 13 }} />}
                onClick={() => handleRemoveFilterChip(item.key)}
                sx={{
                  textTransform: 'none',
                  fontSize: 12,
                  fontWeight: 600,
                  py: 0.25,
                  px: 1,
                  minHeight: 26,
                  borderRadius: 1,
                  borderColor: isDark ? 'rgba(139, 92, 246, 0.35)' : '#d8ccf6',
                  bgcolor: isDark ? 'rgba(68, 29, 160, 0.2)' : '#f8f5ff',
                  color: 'primary.main',
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
        )}

        {showAdvanceFilter && (
          <Box
            sx={{
              mt: 2,
              pt: 2,
              borderTop: '1px dashed',
              borderColor: 'divider',
            }}
          >
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6} md={4} lg={2.5}>
                <SingleSelectSearchCustom
                  name="typeOfWorkplaceId"
                  placeholder="Workplace: All"
                  control={control}
                  options={allConfig?.typeOfWorkplaceOptions || []}
                  onSelectChange={(typeOfWorkplaceId) =>
                    applyPatchFilter({ typeOfWorkplaceId })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} lg={2.5}>
                <SingleSelectSearchCustom
                  name="experienceId"
                  placeholder="Experience: All"
                  control={control}
                  options={allConfig?.experienceOptions || []}
                  onSelectChange={(experienceId) =>
                    applyPatchFilter({ experienceId })
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} lg={2.5}>
                <SingleSelectSearchCustom
                  name="positionId"
                  placeholder="Level: All"
                  control={control}
                  options={allConfig?.positionOptions || []}
                  onSelectChange={(positionId) =>
                    applyPatchFilter({ positionId })
                  }
                />
              </Grid>
              <Grid item xs={6} sm={6} md={3} lg={2}>
                <TextFieldCustom
                  name="salaryMin"
                  title="Min Salary (RWF)"
                  placeholder="Min salary (RWF)"
                  control={control}
                  icon="RWF"
                  type="number"
                />
              </Grid>
              <Grid item xs={6} sm={6} md={3} lg={2.5}>
                <TextFieldCustom
                  name="salaryMax"
                  title="Max Salary (RWF)"
                  placeholder="Max salary (RWF)"
                  control={control}
                  icon="RWF"
                  type="number"
                />
              </Grid>
            </Grid>
          </Box>
        )}
      </Card>

      {recentKeywords.length > 0 && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          sx={{ mt: 1.25, px: 0.5 }}
        >
          <Stack direction="row" spacing={0.5} alignItems="center">
            <HistoryIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Recent:
            </Typography>
          </Stack>
          {recentKeywords.map((kw) => (
            <Button
              key={kw}
              type="button"
              size="small"
              variant="text"
              onClick={() => handleQuickSearch(kw)}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                fontWeight: 600,
                minWidth: 0,
                py: 0.15,
                px: 0.75,
                color: 'text.primary',
              }}
            >
              {kw}
            </Button>
          ))}
          <Button
            type="button"
            size="small"
            color="inherit"
            onClick={handleClearRecentKeywords}
            sx={{
              textTransform: 'none',
              fontSize: 11.5,
              minWidth: 0,
              py: 0.15,
              px: 0.75,
              color: 'text.secondary',
            }}
          >
            Clear
          </Button>
        </Stack>
      )}
    </Box>
  );
};

export default JobPostSearch;
