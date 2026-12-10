import React from 'react';
import { Controller } from 'react-hook-form';
import { InputAdornment, TextField, Typography } from '@mui/material';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/free-solid-svg-icons';

const TextFieldCustom = ({
  name,
  control,
  title = null,
  showRequired = false,
  placeholder = '',
  helperText = '',
  disabled = false,
  icon = null,
  type = 'text',
  readOnly = false,
  autoComplete,
  sx,
}) => {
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
            <TextField
              fullWidth
              variant="outlined"
              size="small"
              id={field.name}
              name={field.name}
              placeholder={placeholder}
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.invalid}
              disabled={disabled}
              autoComplete={autoComplete}
              helperText={!fieldState.invalid ? helperText : ''}
              sx={{
                '& .MuiOutlinedInput-root': {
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
                },
                ...sx,
              }}
              InputProps={{
                startAdornment: icon && (
                  <InputAdornment position="start">{icon}</InputAdornment>
                ),
              }}
              inputProps={{
                type,
                readOnly,
                name: field.name,
                autoComplete,
              }}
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

export default TextFieldCustom;
