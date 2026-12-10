import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import authService from '../services/authService';
import {
  logoutUnifiedAccount,
  restorePersistedSession,
  saveActiveSession,
} from '../services/imyanyaAuthService';
import { buildUnifiedCurrentUser } from '../utils/authSessionUtils';

const getUserInfo = createAsyncThunk(
  'user/getUserInfo',
  async () => {
    const restored = await restorePersistedSession();
    if (!restored) {
      throw new Error('No active session');
    }
    return restored;
  }
);

const updateUserInfo = createAsyncThunk(
  'user/updateUser',
  async (data) => {
    try {
      const resData = await authService.updateUser(data);
      const updated = saveActiveSession(resData.data);
      return updated;
    } catch {
      const updated = saveActiveSession(data);
      return updated;
    }
  }
);

const removeUserInfo = createAsyncThunk(
  'user/removeUserInfo',
  async (data = {}) => {
    await logoutUnifiedAccount({
      accessToken: data?.accessToken,
      backend: data?.backend,
    });
    return true;
  }
);

const updateAvatar = createAsyncThunk(
  'user/updateAvatar',
  async (formData) => {
    const resData = await authService.updateAvatar(formData);
    return resData.data;
  }
);

const deleteAvatar = createAsyncThunk(
  'user/deleteAvatar',
  async () => {
    const resData = await authService.deleteAvatar();
    return resData.data;
  }
);

export const userSlice = createSlice({
  name: 'user',
  initialState: {
    isAuthenticated: false,
    currentUser: null,
  },
  reducers: {
    setAuthenticatedUser: (state, action) => {
      const user = action.payload ? buildUnifiedCurrentUser(action.payload) : null;
      state.isAuthenticated = Boolean(user);
      state.currentUser = user;
    },
    clearAuthenticatedUser: (state) => {
      state.isAuthenticated = false;
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getUserInfo.fulfilled, (state, action) => {
      state.isAuthenticated = Boolean(action.payload);
      state.currentUser = action.payload || null;
    });

    builder.addCase(updateUserInfo.fulfilled, (state, action) => {
      state.isAuthenticated = Boolean(action.payload);
      state.currentUser = action.payload || null;
    });

    builder.addCase(removeUserInfo.fulfilled, (state) => {
      state.isAuthenticated = false;
      state.currentUser = null;
    });

    builder.addCase(removeUserInfo.rejected, (state) => {
      state.isAuthenticated = false;
      state.currentUser = null;
    });

    builder.addCase(updateAvatar.fulfilled, (state, action) => {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          avatarUrl: action.payload?.avatarUrl || null,
        },
      };
    });

    builder.addCase(deleteAvatar.fulfilled, (state, action) => {
      state.currentUser = {
        ...state.currentUser,
        avatarUrl: action.payload?.avatarUrl || null,
      };
    });
  },
});

const { reducer, actions } = userSlice;

export default reducer;
export const { setAuthenticatedUser, clearAuthenticatedUser } = actions;
export {
  getUserInfo,
  updateUserInfo,
  removeUserInfo,
  updateAvatar,
  deleteAvatar,
};
