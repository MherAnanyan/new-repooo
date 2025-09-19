import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";
import {
  IRole,
  IRoleEdit,
  IRoleFormData,
  IRoleInitialState,
} from "../interface/role";
import { RootState } from "store/store";

const initialState: IRoleInitialState = {
  roles: [],
};

export const getRolesGrid = createAsyncThunk(
  "role/getRolesGrid",
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/role/grid`, body)).data as IGridResponse<IRole>,

  thunkOptions
);

export const getAllRoles = createAsyncThunk(
  "role/getAllRoles",
  async () => (await api.get(`${API_URL}/role`)).data as IRole[],
  thunkOptions
);

export const getRoleById = createAsyncThunk(
  "role/getRoleById",
  async (id: number) => (await api.get(`${API_URL}/role/${id}`)).data as IRole,
  thunkOptions
);

export const addRole = createAsyncThunk(
  "role/addRole",
  async (body: IRoleFormData) => (await api.post(`${API_URL}/role`, body)).data,

  thunkOptions
);

export const deleteRole = createAsyncThunk(
  "role/deleteRole",
  async (id: number) => (await api.delete(`${API_URL}/role/${id}`)).data,

  thunkOptions
);

export const editRole = createAsyncThunk(
  `role/editRole`,
  async (body: IRoleEdit) =>
    (await api.put(`${API_URL}/role/${body.id}`, body.formData)).data as IRole,
  thunkOptions
);

const roleSlice = createSlice({
  name: "role",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAllRoles.fulfilled, (state, action) => {
      state.roles = action.payload;
    });
    builder.addCase(deleteRole.fulfilled, (state, action) => {
      state.roles = action.payload;
    });
    builder.addCase(addRole.fulfilled, (state, action) => {
      state.roles = action.payload;
    });
  },
});

export const selectAllRoles = (state: RootState) => state.role.roles;

export default roleSlice.reducer;
