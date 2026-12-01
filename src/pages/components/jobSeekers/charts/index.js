import React from "react";
import { Box, Stack, CircularProgress, Typography } from "@mui/material";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { Empty } from "antd";
import { useTheme } from "@mui/material/styles";
import statisticService from "../../../../services/statisticService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ActivityChart = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const [isLoading, setIsLoading] = React.useState(true);
  const [data, setData] = React.useState([]);

  React.useEffect(() => {
    const statistics = async () => {
      setIsLoading(true);
      try {
        const resData = await statisticService.jobSeekerActivityStatistics();
        setData(resData.data);
      } catch (error) {
        console.error("Error: ", error);
      } finally {
        setIsLoading(false);
      }
    };
    statistics();
  }, []);

  const options = React.useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: theme.palette.text.secondary,
            padding: 20,
            usePointStyle: true,
            pointStyle: "circle",
          },
        },
        tooltip: {
          backgroundColor: isDark
            ? "rgba(17, 24, 39, 0.96)"
            : "rgba(255, 255, 255, 0.95)",
          titleColor: theme.palette.text.primary,
          bodyColor: theme.palette.text.secondary,
          borderColor: theme.palette.divider,
          borderWidth: 1,
          padding: 12,
          boxPadding: 6,
          usePointStyle: true,
        },
      },
      scales: {
        x: {
          ticks: { color: theme.palette.text.secondary },
          grid: {
            display: false,
          },
        },
        y: {
          ticks: { color: theme.palette.text.secondary },
          grid: {
            color: isDark ? "rgba(148, 163, 184, 0.14)" : "#f0f1f5",
          },
        },
      },
    }),
    [isDark, theme]
  );

  const dataOptions = React.useMemo(() => {
    const d = {
      labels: data?.labels || [],
      datasets: [
        {
          label: data?.title1,
          data: data?.data1 || [],
          borderColor: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.light,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: theme.palette.primary.main,
        },
        {
          label: data?.title2,
          data: data?.data2 || [],
          borderColor: theme.palette.secondary.main,
          backgroundColor: theme.palette.secondary.light,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: theme.palette.secondary.main,
        },
        {
          label: data?.title3,
          data: data?.data3 || [],
          borderColor: theme.palette.info.main,
          backgroundColor: theme.palette.info.light,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: theme.palette.info.main,
        },
      ],
    };

    return d;
  }, [data, theme]);

  return (
    <>
      <Box
        sx={{
          px: { xs: 0, sm: 1, md: 1, lg: 1, xl: 1 },
        }}
      >
        <Stack
          justifyContent="center"
          alignItems="center"
          sx={{ minHeight: 360 }}
        >
          {isLoading ? (
            <CircularProgress sx={{ color: "primary.main" }} />
          ) : data.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Typography variant="body2" color="text.secondary">
                  No data available for statistics
                </Typography>
              }
            />
          ) : (
            <Line options={options} data={dataOptions} height={320} />
          )}
        </Stack>
      </Box>
    </>
  );
};

export default ActivityChart;
