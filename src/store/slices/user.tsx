import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddUser,
  IChangePassword,
  IEditUser,
  IUserInitialState,
  IUserProfile,
} from "store/interface/user";
import { RootState } from "store/store";
import { PermissionsGroup } from "store/interface/permission";
import { EUserState } from "store/enums/user.enum";

const initialState: IUserInitialState = {
  userProfile: null,
};

const name = "user";

export const getUserProfile = createAsyncThunk(
  `${name}/getUserProfile`,
  async () => (await api.get(`${API_URL}/user/profile`)).data as IUserProfile,

  thunkOptions
);

export const getUserGrid = createAsyncThunk(
  `${name}/getUserGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/user/grid`, body))
      .data as IGridResponse<IUserProfile>,
  thunkOptions
);

export const addUser = createAsyncThunk(
  `${name}/addUser`,
  async (body: IAddUser) =>
    (await api.post(`${API_URL}/user`, body)).data as IUserProfile,
  thunkOptions
);

export const createBookingMerchant = createAsyncThunk(
  `${name}/createBookingMerchant`,
  async (body: FormData) =>
    (await api.post(`${API_URL}/user/Create-Booking-Merchant`, body)).data,
  thunkOptions
);

export const createEventMerchant = createAsyncThunk(
  `${name}/createEventMerchant`,
  async (body: unknown) =>
    (await api.post(`${API_URL}/user/Create-Event-Merchant`, body)).data,
  thunkOptions
);

export const updateUser = createAsyncThunk(
  `${name}/updateUser`,
  async (body: IEditUser) =>
    (await api.put(`${API_URL}/user/${body.id}`, body)).data as IUserProfile,
  thunkOptions
);

export const deleteUser = createAsyncThunk(
  `${name}/deleteUser`,
  async (id: number) =>
    (await api.delete(`${API_URL}/user/${id}`)).data as IUserProfile,
  thunkOptions
);

export const changeUserPassword = createAsyncThunk(
  `${name}/changeUserPassword`,
  async (body: IChangePassword) =>
    (await api.put(`${API_URL}/user/auth/change-password`, body))
      .data as boolean,
  thunkOptions
);

export const updateUserState = createAsyncThunk(
  `${name}/updateUserState`,
  async ({ id, state }: { id: number; state: EUserState }) =>
    (await api.put(`${API_URL}/user/state/${id}/${state}`))
      .data as IUserProfile,
  thunkOptions
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getUserProfile.fulfilled, (state, action) => {
      state.userProfile = action.payload;
    });
  },
});

export const selectUserProfile = (state: RootState) => state.user.userProfile;
export const selectUserPermissions = (state: RootState) =>
  state.user.userProfile?.role?.permissions as PermissionsGroup[];

export default userSlice.reducer;
