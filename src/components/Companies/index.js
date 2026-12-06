import React from "react";
import { useSelector } from "react-redux";
import { Box, Grid, Pagination, Stack, Typography } from "@mui/material";

import { ImageSvg4 } from "../../configs/constants";
import NoDataCard from "../NoDataCard";
import Company from "../Company";
import useVerifiedCompanies from "../../hooks/useVerifiedCompanies";
import useOrgFilters from "../OrganisationsMap/useOrgFilters";
import { filterVerifiedCompanies } from "../../utils/companyDirectoryUtils";
import { setContentNoindex } from "../SeoManager/contentFlag";

const Companies = ({ setNoindex = true }) => {
  const { allConfig } = useSelector((state) => state.config);
  const { companyFilter } = useSelector((state) => state.filter);
  const pageSize = Math.max(1, Number(companyFilter?.pageSize || 12));
  const [page, setPage] = React.useState(1);

  const { companies: verifiedCompanies, isLoading } = useVerifiedCompanies();
  const shared = useOrgFilters();

  const filteredCompanies = React.useMemo(
    () =>
      filterVerifiedCompanies(verifiedCompanies, {
        kw: shared.query || companyFilter?.kw || "",
        cityId: companyFilter?.cityId || "",
        cityDict: allConfig?.cityDict || {},
        sharedSector: shared.sector,
        sharedDistrict: shared.district,
        sharedHiringOnly: shared.hiringOnly,
        sharedCategories: shared.categories,
      }),
    [
      verifiedCompanies,
      shared.query,
      shared.sector,
      shared.district,
      shared.hiringOnly,
      shared.categories,
      companyFilter?.kw,
      companyFilter?.cityId,
      allConfig?.cityDict,
    ]
  );

  React.useEffect(() => {
    setPage(1);
  }, [
    companyFilter?.kw,
    companyFilter?.cityId,
    shared.query,
    shared.sector,
    shared.district,
    shared.hiringOnly,
  ]);

  React.useEffect(() => {
    if (setNoindex && !isLoading) {
      setContentNoindex(
        filteredCompanies.length === 0 ? "empty-companies" : null
      );
    }
  }, [filteredCompanies.length, isLoading, setNoindex]);

  const listTopRef = React.useRef(null);
  const totalCount = filteredCompanies.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, totalCount);
  const pagedCompanies = filteredCompanies.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    listTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasResults = pagedCompanies.length > 0;

  return (
    <>
      <Box
        ref={listTopRef}
        sx={{
          pb: 2,
          mb: 2.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          scrollMarginTop: 80,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "baseline" }}
          spacing={1}
        >
          <Typography
            variant="h5"
            sx={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              color: "text.primary",
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            Registered &amp; Operating Businesses ({totalCount})
          </Typography>

          {!isLoading && hasResults && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontVariantNumeric: "tabular-nums" }}
            >
              Showing {rangeStart}–{rangeEnd} of {totalCount} · Page {safePage}{" "}
              of {totalPages}
            </Typography>
          )}
        </Stack>
      </Box>

      <Stack spacing={2}>
        {isLoading && verifiedCompanies.length === 0 ? (
          <Grid container spacing={2}>
            {Array.from(Array(9).keys()).map((value) => (
              <Grid item xs={12} sm={12} md={6} lg={4} xl={4} key={value}>
                <Company.Loading />
              </Grid>
            ))}
          </Grid>
        ) : !hasResults ? (
          <NoDataCard
            title="No registered or operating businesses match your current search criteria"
            imgComponentSgv={<ImageSvg4 />}
          />
        ) : (
          <>
            <Grid container spacing={2}>
              {pagedCompanies.map((value) => (
                <Grid item xs={12} sm={12} md={6} lg={4} xl={4} key={value.key}>
                  <Company
                    id={value.id}
                    slug={value.slug}
                    companyImageUrl={value.companyImageUrl}
                    fallbackLogoUrl={value.fallbackLogoUrl}
                    companyCoverImageUrl={value.companyCoverImageUrl}
                    companyName={value.companyName}
                    employeeSize={value.employeeSize}
                    sizeName={value.sizeName}
                    fieldOperation={value.fieldOperation}
                    city={value.city}
                    cityName={value.cityName}
                    followNumber={value.followNumber}
                    jobPostNumber={value.jobPostNumber}
                    isFollowed={value.isFollowed}
                    isSignedUp={value.isSignedUp}
                    isOpenSourceSynced={value.isOpenSourceSynced}
                    sourceName={value.sourceName}
                  />
                </Grid>
              ))}
            </Grid>

            <Stack sx={{ py: 2 }}>
              {totalPages > 1 && (
                <Pagination
                  color="primary"
                  size="medium"
                  variant="text"
                  sx={{ margin: "0 auto" }}
                  count={totalPages}
                  page={safePage}
                  onChange={handleChangePage}
                />
              )}
            </Stack>
          </>
        )}
      </Stack>
    </>
  );
};

export default Companies;
