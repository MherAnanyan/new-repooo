import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";
import { RootState } from "store/store";
import {
  IPermissionInitialState,
  IPermissions,
  IUpdatePermission,
  PermissionsGroup,
} from "store/interface/permission";

const initialState: IPermissionInitialState = {
  permissionGroups: {},
  currentPermission: { id: "", name: "", permissions: [] },
  permissions: [],
};

export const getPermissionGroup = createAsyncThunk(
  "permission/getPermissionGroup",
  async () =>
    (await api.get(`${API_URL}/Permission/Group`)).data as IPermissions,
  thunkOptions
);

export const getPermissions = createAsyncThunk(
  "permission/getPermissions",
  async () =>
    (await api.get(`${API_URL}/Permission`)).data as PermissionsGroup[],
  thunkOptions
);

export const updatePermission = createAsyncThunk(
  "permission/updatePermission",
  async (body: IUpdatePermission) => {
    return (await api.post(`${API_URL}/permission/Update`, body)).data;
  },
  thunkOptions
);

const permissionSlice = createSlice({
  name: "permission",
  initialState,
  reducers: {
    removeCurrentUser: (state) => {
      state.currentPermission = { id: "id", name: "", permissions: [] };
    },
    setCurrentPermission: (state, action) => {
      state.currentPermission = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getPermissionGroup.fulfilled, (state, action) => {
      state.permissionGroups = action.payload;
    });
    builder.addCase(getPermissions.fulfilled, (state, action) => {
      state.permissions = action.payload;
    });
  },
});

export const selectPermission = (state: RootState) =>
  state.permission.permissionGroups;

export const selectCurrentPermissionGroup = (state: RootState) =>
  state.permission.currentPermission;

export const selectPermissionsList = (state: RootState) =>
  state.permission.permissions;

export const { removeCurrentUser, setCurrentPermission } =
  permissionSlice.actions;
export default permissionSlice.reducer;
