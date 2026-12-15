import React from 'react';
import { Controller } from 'react-hook-form';
import {
  IconButton,
  InputAdornment,
  OutlinedInput,
  Typography,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';

const PasswordTextFieldCustom = ({
  name,
  control,
  title = null,
  showRequired = false,
  placeholder = '',
  autoComplete,
  sx,
}) => {
  const [showPassword, setShowPassword] = React.useState(false);

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <div>
      {title && (
        <Typography
          component="label"
          htmlFor={name}
          variant="subtitle2"
          fontWeight={700}
          sx={{ display: 'block', mb: 0.65, color: 'text.primary' }}
        >
          {title} {showRequired && <span style={{ color: '#dc2626' }}>*</span>}
        </Typography>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <OutlinedInput
              fullWidth
              size="small"
              id={name}
              name={name}
              placeholder={placeholder}
              type={showPassword ? 'text' : 'password'}
              autoComplete={autoComplete}
              sx={{
                borderRadius: 2,
                bgcolor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'rgba(15, 23, 42, 0.55)'
                    : 'rgba(248, 250, 252, 0.85)',
                transition: 'background-color 0.16s ease, box-shadow 0.16s ease',
                '&.Mui-focused': {
                  bgcolor: 'background.paper',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 0 0 3px rgba(124, 58, 237, 0.28)'
                      : '0 0 0 3px rgba(68, 29, 160, 0.14)',
                },
                ...sx,
              }}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              }
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.invalid}
            />
            {fieldState.invalid && (
              <Typography
                component="p"
                variant="caption"
                sx={{
                  color: 'error.main',
                  fontWeight: 600,
                  mt: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6,
                }}
              >
                <FontAwesomeIcon icon={faCircleExclamation} />
                <span>{fieldState.error?.message}</span>
              </Typography>
            )}
          </>
        )}
      />
    </div>
  );
};

export default PasswordTextFieldCustom;
