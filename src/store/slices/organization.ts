import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IOrganization,
  IOrganizationInitialState,
  IOrganizationStateUpdate,
} from "store/interface/organization";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";

const initialState: IOrganizationInitialState = {
  organizations: [],
};

const name = "organization";

export const getOrganizationGrid = createAsyncThunk(
  `${name}/getOrganizationGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/booking-organization/grid`, body))
      .data as IGridResponse<IOrganization>,
  thunkOptions
);

export const getOrganizations = createAsyncThunk(
  `${name}/getOrganizations`,
  async () =>
    (await api.get(`${API_URL}/booking-organization`))
      .data as Array<IOrganization>,
  thunkOptions
);

export const getOrganizationById = createAsyncThunk(
  `${name}/updateOrganization`,
  async (id: number) =>
    (await api.get(`${API_URL}/event-organization/${id}`))
      .data as IOrganization,
  thunkOptions
);

export const addOrganization = createAsyncThunk(
  `${name}/addOrganization`,
  async (body: FormData) =>
    (
      await api.post(`${API_URL}/Booking-organization`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data as IOrganization,
  thunkOptions
);

export const updateOrganization = createAsyncThunk(
  `${name}/updateOrganization`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (await api.put(`${API_URL}/booking-organization/${id}`, body))
      .data as IOrganization,
  thunkOptions
);

export const updateOrganizationState = createAsyncThunk(
  `${name}/updateOrganizationState`,
  async ({ id, state }: IOrganizationStateUpdate) =>
    (await api.put(`${API_URL}/booking-organization/State/${id}/${state}`))
      .data,
  thunkOptions
);

export const deleteOrganization = createAsyncThunk(
  `${name}/deleteOrganization`,
  async (id: number) =>
    (await api.delete(`${API_URL}/booking-organization/${id}`))
      .data as IOrganization,
  thunkOptions
);

const organizationSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getOrganizations.fulfilled, (state, action) => {
      state.organizations = action.payload;
    });
  },
});

export const selectOrganizations = (state: RootState) =>
  state.organization.organizations;

export default organizationSlice.reducer;
