import * as React from 'react';
import Backdrop from '@mui/material/Backdrop';
import { LOADING_IMAGES } from '../../../configs/constants';

const BackdropLoading = ({ bgColor = 'rgba(15, 23, 42, 0.52)', open = true }) => {
  return (
    <Backdrop
      sx={{
        color: '#fff',
        backgroundColor: bgColor,
        backdropFilter: 'blur(4px)',
        position: 'fixed',
        zIndex: 9999,
      }}
      open={open}
      transitionDuration={120}
    >
      <img
        src={LOADING_IMAGES.LOADING_SPINNER}
        alt="Loading"
        style={{
          width: '84px',
          height: 'auto',
          animation: 'spin 2s linear infinite',
        }}
      />
    </Backdrop>
  );
};

export default React.memo(BackdropLoading);
