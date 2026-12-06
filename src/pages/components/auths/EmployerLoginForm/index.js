import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, Stack } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';

import TextFieldCustom from '../../../../components/controls/TextFieldCustom';
import PasswordTextFieldCustom from '../../../../components/controls/PasswordTextFieldCustom';

const EmployerLoginForm = ({ onLogin, onInvalid }) => {
  const schema = yup.object().shape({
    email: yup
      .string()
      .required('Email is required!')
      .email('Invalid email format'),
    password: yup.string().required('Password is required!'),
  });

  const { control, handleSubmit } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: yupResolver(schema),
  });

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onLogin, onInvalid)}
      sx={{ width: '100%' }}
    >
      <Stack spacing={2.25} sx={{ mb: 2.75 }}>
        <TextFieldCustom
          name="email"
          control={control}
          title="Work email"
          placeholder="hr@company.rw"
          showRequired={true}
        />
        <PasswordTextFieldCustom
          name="password"
          control={control}
          title="Password"
          placeholder="Enter your password"
          showRequired={true}
        />
      </Stack>
      <Button
        fullWidth
        disableElevation
        variant="contained"
        size="large"
        type="submit"
        startIcon={<LoginIcon />}
        sx={{
          textTransform: 'none',
          fontWeight: 700,
          borderRadius: 2,
          py: 1.2,
          whiteSpace: 'nowrap',
        }}
      >
        Sign in to employer portal
      </Button>
    </Box>
  );
};

export default EmployerLoginForm;
