import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Grid, Stack, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

import { searchJobPost } from "../../../../redux/filterSlice";
import { ROUTES } from "../../../../configs/constants";

const maxItem = 6;

const COLUMN_LINK_SX = {
  cursor: "pointer",
  py: 0.65,
  px: 1.25,
  borderRadius: 1.5,
  color: "text.secondary",
  transition: "background-color 0.16s ease, color 0.16s ease, transform 0.16s ease",
  "&:hover": {
    bgcolor: (theme) => theme.palette.primary.background,
    color: "primary.main",
    fontWeight: 600,
    transform: "translateX(4px)",
  },
};

const COLUMN_TITLE_SX = {
  fontWeight: 700,
  color: "text.primary",
  pb: 1.25,
  borderBottom: "1px solid",
  borderColor: "divider",
};

const JobByCategory = () => {
  const { allConfig } = useSelector((state) => state.config);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { jobPostFilter } = useSelector((state) => state.filter);

  const careerOptions = allConfig?.careerOptions || [];
  const cityOptions = allConfig?.cityOptions || [];
  const jobTypeOptions = allConfig?.jobTypeOptions || [];

  const handleFilter = (id, type) => {
    switch (type) {
      case "CARRER":
        dispatch(searchJobPost({ ...jobPostFilter, careerId: id }));
        break;
      case "CITY":
        dispatch(searchJobPost({ ...jobPostFilter, cityId: id }));
        break;
      case "JOB_TYPE":
        dispatch(searchJobPost({ ...jobPostFilter, jobTypeId: id }));
        break;
      default:
        break;
    }
    nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`);
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={4}>
        <Stack spacing={1.5} sx={{ p: { xs: 2.5, md: 3 }, height: "100%" }}>
          <Typography variant="h6" sx={COLUMN_TITLE_SX}>
            Jobs by Career in Rwanda
          </Typography>
          <Stack spacing={0.5}>
            {careerOptions?.slice(0, maxItem).map((item) => (
              <Typography
                variant="body2"
                sx={COLUMN_LINK_SX}
                key={item.id}
                onClick={() => handleFilter(item.id, "CARRER")}
              >
                {item.name}
              </Typography>
            ))}
            {careerOptions.length > maxItem && (
              <Typography
                variant="subtitle2"
                sx={{
                  mt: 1,
                  px: 1.25,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  color: "primary.main",
                  fontWeight: 700,
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
                component={Link}
                to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CAREER_EN}`}
              >
                View all careers <FontAwesomeIcon icon={faChevronRight} />
              </Typography>
            )}
          </Stack>
        </Stack>
      </Grid>

      <Grid item xs={12} md={4}>
        <Stack spacing={1.5} sx={{ p: { xs: 2.5, md: 3 }, height: "100%" }}>
          <Typography variant="h6" sx={COLUMN_TITLE_SX}>
            Jobs by Location in Rwanda
          </Typography>
          <Stack spacing={0.5}>
            {cityOptions?.slice(0, maxItem).map((item) => (
              <Typography
                variant="body2"
                sx={COLUMN_LINK_SX}
                key={item.id}
                onClick={() => handleFilter(item.id, "CITY")}
              >
                {item.name}
              </Typography>
            ))}
            {cityOptions.length > maxItem && (
              <Typography
                variant="subtitle2"
                sx={{
                  mt: 1,
                  px: 1.25,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  color: "primary.main",
                  fontWeight: 700,
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
                component={Link}
                to={`/${ROUTES.JOB_SEEKER.JOBS_BY_CITY_EN}`}
              >
                View all locations <FontAwesomeIcon icon={faChevronRight} />
              </Typography>
            )}
          </Stack>
        </Stack>
      </Grid>

      <Grid item xs={12} md={4}>
        <Stack spacing={1.5} sx={{ p: { xs: 2.5, md: 3 }, height: "100%" }}>
          <Typography variant="h6" sx={COLUMN_TITLE_SX}>
            Jobs by Job Type in Rwanda
          </Typography>
          <Stack spacing={0.5}>
            {jobTypeOptions?.slice(0, maxItem).map((item) => (
              <Typography
                variant="body2"
                sx={COLUMN_LINK_SX}
                key={item.id}
                onClick={() => handleFilter(item.id, "JOB_TYPE")}
              >
                {item.name}
              </Typography>
            ))}
            {jobTypeOptions.length > maxItem && (
              <Typography
                variant="subtitle2"
                sx={{
                  mt: 1,
                  px: 1.25,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  color: "primary.main",
                  fontWeight: 700,
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
                component={Link}
                to={`/${ROUTES.JOB_SEEKER.JOBS_BY_TYPE_EN}`}
              >
                View all job types <FontAwesomeIcon icon={faChevronRight} />
              </Typography>
            )}
          </Stack>
        </Stack>
      </Grid>
    </Grid>
  );
};

export default JobByCategory;
