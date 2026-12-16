import React from 'react';
import { Grid, Pagination, Stack } from '@mui/material';

import jobService from '../../../../services/jobService';
import JobPost from '../../../../components/JobPost';
import NoDataCard from '../../../../components/NoDataCard';

const pageSize = 12;

const FilterJobPostCard = ({ params = {}, hideWhenEmpty = false, onCountChange }) => {
  const [isLoading, setIsLoading] = React.useState(true);
  const [jobPosts, setJobPosts] = React.useState([]);
  const [page, setPage] = React.useState(1);
  const [count, setCount] = React.useState(0);
  const [parentWidth, setParentWidth] = React.useState(0);
  const [col, setCol] = React.useState(12);

  React.useEffect(() => {
    const handleResize = () => {
      const el = document.getElementById('filter-job-post-card');
      if (el) setParentWidth(el.offsetWidth);
    };

    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  React.useEffect(() => {
    if (parentWidth < 600) {
      setCol(12);
    } else if (parentWidth < 900) {
      setCol(6);
    } else if (parentWidth < 1200) {
      setCol(6);
    } else {
      setCol(4);
    }
  }, [parentWidth]);

  const paramsKey = JSON.stringify(params);

  React.useEffect(() => {
    const getJobPosts = async (currentParams) => {
      setIsLoading(true);
      try {
        const resData = await jobService.getJobPosts({
          ...currentParams,
          pageSize: pageSize,
          page: page,
        });
        const data = resData.data || {};
        const nextCount = Number(data.count || 0);
        const nextResults = Array.isArray(data.results) ? data.results : [];

        setCount(nextCount);
        setJobPosts(nextResults);
        if (typeof onCountChange === 'function') {
          onCountChange(nextCount);
        }
      } catch (error) {
        console.error(error);
        if (typeof onCountChange === 'function') {
          onCountChange(0);
        }
      } finally {
        setIsLoading(false);
      }
    };

    getJobPosts(params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, paramsKey]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  if (hideWhenEmpty && !isLoading && jobPosts.length === 0) {
    return null;
  }

  return (
    <div id="filter-job-post-card">
      <Stack spacing={4}>
        {isLoading ? (
          <Grid container spacing={2}>
            {Array.from(Array(pageSize).keys()).map((item) => (
              <Grid key={item} item xs={col}>
                <JobPost.Loading></JobPost.Loading>
              </Grid>
            ))}
          </Grid>
        ) : jobPosts.length === 0 ? (
          <NoDataCard />
        ) : (
          <>
            <Grid container spacing={2}>
              {jobPosts.map((value) => (
                <Grid item xs={col} key={value.id}>
                  {/* Start: Job post */}
                  <JobPost
                    id={value.id}
                    slug={value.slug}
                    companyImageUrl={value?.companyDict.companyImageUrl}
                    companyName={value?.companyDict.companyName}
                    jobName={value?.jobName}
                    cityId={value?.locationDict?.city}
                    deadline={value?.deadline}
                    isUrgent={value?.isUrgent}
                    isHot={value?.isHot}
                    salaryMin={value.salaryMin}
                    salaryMax={value.salaryMax}
                    imageUrl={value?.imageUrl}
                  />
                  {/* End: Job post */}
                </Grid>
              ))}
            </Grid>
            <Stack>
              {Math.ceil(count / pageSize) > 1 && (
                <Pagination
                  color="primary"
                  size="medium"
                  variant="text"
                  sx={{ margin: '0 auto' }}
                  count={Math.ceil(count / pageSize)}
                  page={page}
                  onChange={handleChangePage}
                />
              )}
            </Stack>
          </>
        )}
      </Stack>
    </div>
  );
};

export default React.memo(FilterJobPostCard);
