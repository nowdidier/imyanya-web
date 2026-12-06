import React from 'react';
import { useTheme } from '@mui/material/styles';
import { Controller } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

const SingleSelectSearchCustom = ({
  placeholder = '',
  name,
  control,
  options = [],
  onSelectChange,
}) => {
  const theme = useTheme();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Autocomplete
          fullWidth
          id={field.name}
          options={options}
          autoHighlight={false}
          getOptionLabel={(option) => option.name || ''}
          value={options.find((o) => String(o.id) === String(field.value)) || null}
          onChange={(e, value) => {
            const nextId = value?.id || '';
            field.onChange(nextId);
            if (typeof onSelectChange === 'function') {
              onSelectChange(nextId);
            }
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              placeholder={placeholder}
              sx={{
                backgroundColor: theme.palette.mode === 'light' ? '#ffffff' : '#121826',
                borderRadius: 1.5,
              }}
            />
          )}
        />
      )}
    />
  );
};

export default SingleSelectSearchCustom;
