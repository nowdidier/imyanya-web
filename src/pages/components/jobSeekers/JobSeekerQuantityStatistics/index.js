import React from 'react';
import {
  SolutionOutlined,
  BookOutlined,
  EyeOutlined,
  HeartOutlined,
} from '@ant-design/icons';
import { Grid, useTheme } from '@mui/material';
import { Card, Statistic } from 'antd';
import statisticService from '../../../../services/statisticService';

const JobSeekerQuantityStatistics = () => {
  const theme = useTheme();
  const [isLoading, setIsLoading] = React.useState(true);
  const [data, setData] = React.useState(null);

  React.useEffect(() => {
    const statistics = async () => {
      setIsLoading(true);
     try {
        const resData = await statisticService.jobSeekerGeneralStatistics();

        setData(resData.data);
      } catch (error) {
        console.error('Error: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    statistics();
  }, []);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={12} md={6} lg={3}>
        <Card 
          bordered={false} 
          style={{ 
            borderRadius: 12,
            boxShadow: theme.customShadows.small,
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.success.background} 0%, rgba(46, 125, 50, 0.1) 100%)`
          }}
        >
          <Statistic
            title={
              <span style={{ 
                fontWeight: '600',
                fontSize: '1rem',
                color: theme.palette.grey[700],
                marginBottom: '8px',
                display: 'block'
              }}>
                Applied Jobs
              </span>
            }
            value={data?.totalApply}
            precision={0}
            valueStyle={{ 
              color: theme.palette.success.main,
              fontSize: '2rem',
              fontWeight: '700'
            }}
            prefix={<SolutionOutlined style={{ fontSize: '1.5rem' }} />}
            suffix=""
            loading={isLoading}
          />
        </Card>
      </Grid>

      <Grid item xs={12} sm={12} md={6} lg={3}>
        <Card 
          bordered={false} 
          style={{ 
            borderRadius: 12,
            boxShadow: theme.customShadows.small,
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.primary.background} 0%, ${theme.palette.primary.background} 100%)`
          }}
        >
          <Statistic
            title={
              <span style={{ 
                fontWeight: '600',
                fontSize: '1rem',
                color: theme.palette.grey[700],
                marginBottom: '8px',
                display: 'block'
              }}>
                Saved Jobs
              </span>
            }
            value={data?.totalSave}
            precision={0}
            valueStyle={{ 
              color: theme.palette.primary.main,
              fontSize: '2rem',
              fontWeight: '700'
            }}
            prefix={<BookOutlined style={{ fontSize: '1.5rem' }} />}
            suffix=""
            loading={isLoading}
          />
        </Card>
      </Grid>

      <Grid item xs={12} sm={12} md={6} lg={3}>
        <Card 
          bordered={false} 
          style={{ 
            borderRadius: 12,
            boxShadow: theme.customShadows.small,
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.info.background} 0%, ${theme.palette.info.background} 100%)`
          }}
        >
          <Statistic
            title={
              <span style={{ 
                fontWeight: '600',
                fontSize: '1rem',
                color: theme.palette.grey[700],
                marginBottom: '8px',
                display: 'block'
              }}>
                Employers who viewed my resume
              </span>
            }
            value={data?.totalView}
            precision={0}
            valueStyle={{ 
              color: theme.palette.info.main,
              fontSize: '2rem',
              fontWeight: '700'
            }}
            prefix={<EyeOutlined style={{ fontSize: '1.5rem' }} />}
            suffix=""
            loading={isLoading}
          />
        </Card>
      </Grid>

      <Grid item xs={12} sm={12} md={6} lg={3}>
        <Card 
          bordered={false} 
          style={{ 
            borderRadius: 12,
            boxShadow: theme.customShadows.small,
            height: '100%',
            background: `linear-gradient(135deg, ${theme.palette.hot.background} 0%, ${theme.palette.hot.background} 100%)`
          }}
        >
          <Statistic
            title={
              <span style={{ 
                fontWeight: '600',
                fontSize: '1rem',
                color: theme.palette.grey[700],
                marginBottom: '8px',
                display: 'block'
              }}>
                Employers following me
              </span>
            }
            value={data?.totalFollow}
            precision={0}
            valueStyle={{ 
              color: theme.palette.hot.main,
              fontSize: '2rem',
              fontWeight: '700'
            }}
            prefix={<HeartOutlined style={{ fontSize: '1.5rem' }} />}
            suffix=""
            loading={isLoading}
          />
        </Card>
      </Grid>
    </Grid>
  );
};

export default JobSeekerQuantityStatistics;
