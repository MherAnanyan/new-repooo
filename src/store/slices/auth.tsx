import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";
import {
  IRefreshTokenRequest,
  IRefreshTokenResponse,
  IResetPassword,
  ISetPassword,
  ISignInRequest,
} from "../interface/auth";

import { ELocalStorage } from "store/enums";
import { IAuthInitialState, ISignInResponse } from "store/interface/auth";
import { RootState } from "store/store";

const initialState: IAuthInitialState = {
  isLoggedIn: !!localStorage.getItem(ELocalStorage.Auth),
  identity_healthy: false,
};

export const getIdentityHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Identity`)).data,
  thunkOptions
);

export const userAuth = createAsyncThunk(
  "auth/userAuth",
  async (props: ISignInRequest) =>
    (await api.post(`${API_URL}/user-auth/Sign-in`, props))
      .data as ISignInResponse,
  thunkOptions
);

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (body: IResetPassword) =>
    (await api.post(`${API_URL}/user-auth/reset-password`, body))
      .data as boolean,
  thunkOptions
);

export const setNewPassword = createAsyncThunk(
  "auth/setNewPassword",
  async (body: ISetPassword) =>
    (await api.put(`${API_URL}/user/auth/set-password`, body)).data as boolean,
  thunkOptions
);

export const verifySetNewPasswordToken = createAsyncThunk(
  "auth/verifySetNewPasswordToken",
  async (body: { token: string }) =>
    (await api.post(`${API_URL}/user-auth/Verify-Set-Password-Token`, body))
      .data as boolean,
  thunkOptions
);

export const refreshToken = createAsyncThunk(
  "auth/refreshToken",
  async (body: IRefreshTokenRequest) =>
    (await api.post(`${API_URL}/user-auth/refresh-token`, body))
      .data as IRefreshTokenResponse,
  thunkOptions
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    localLogout: (state) => {
      localStorage.removeItem(ELocalStorage.Auth);
      localStorage.removeItem(ELocalStorage.RefreshToken);
      state.isLoggedIn = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userAuth.fulfilled, (state, action) => {
      const accessToken = action.payload?.Authorization;
      const refreshToken = action.payload?.RefreshToken;
      localStorage.setItem(ELocalStorage.Auth, accessToken);
      localStorage.setItem(ELocalStorage.RefreshToken, refreshToken);
      state.isLoggedIn = !!accessToken;
    });
    builder.addCase(refreshToken.fulfilled, (_, action) => {
      const accessToken = action.payload?.Authorization;
      localStorage.setItem(ELocalStorage.Auth, accessToken);
    });
    builder.addCase(getIdentityHealth.fulfilled, (state) => {
      state.identity_healthy = true;
    });
    builder.addCase(getIdentityHealth.rejected, (state) => {
      state.identity_healthy = false;
    });
  },
});

export const { localLogout } = authSlice.actions;

export const selectIdentityHealth = (state: RootState) =>
  state.auth.identity_healthy;

export const isAuthenticated = (state: RootState) => state.auth.isLoggedIn;

export default authSlice.reducer;
