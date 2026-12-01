import React from 'react';
import Image from 'mui-image';
import { Box } from '@mui/material';
import BrokenImageOutlinedIcon from '@mui/icons-material/BrokenImageOutlined';

const resolveImageSrc = (src) => {
  if (typeof src === 'string') {
    const trimmed = src.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (src && typeof src === 'object' && typeof src.default === 'string') {
    const trimmed = src.default.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
};

const MuiImageCustom = ({
  src,
  alt = '',
  width = '100%',
  height = '100%',
  bgColor = 'inherit',
  errorIcon = true,
  wrapperStyle,
  className = '',
  sx,
  ...props
}) => {
  const safeSrc = resolveImageSrc(src);

  if (!safeSrc) {
    return (
      <Box
        role="img"
        aria-label={alt || 'Image unavailable'}
        className={`mui-image-wrapper ${className}`.trim()}
        sx={{
          width,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bgColor,
          color: '#bdbdbd',
          ...wrapperStyle,
          ...sx,
        }}
      >
        {errorIcon === true ? (
          <BrokenImageOutlinedIcon sx={{ fontSize: 32, color: '#bdbdbd' }} />
        ) : (
          errorIcon || null
        )}
      </Box>
    );
  }

  return (
    <Image
      fit="contain"
      duration={500}
      easing="ease-in"
      showLoading={false}
      errorIcon={errorIcon}
      shift={null}
      distance="100px"
      shiftDuration={600}
      width={width}
      height={height}
      bgColor={bgColor}
      alt={alt}
      className={className}
      wrapperStyle={wrapperStyle}
      sx={sx}
      src={safeSrc}
      {...props}
    />
  );
};

export default MuiImageCustom;
