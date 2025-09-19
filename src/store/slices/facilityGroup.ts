import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";
import {
  IAddFacilityGroup,
  IFacilityGroup,
  IFacilityGroupInitialState,
  IFacilityGroupWithFacilities,
} from "store/interface/facilityGroup";

const initialState: IFacilityGroupInitialState = {
  facilityGroups: [],
  currentFacilityGroup: [],
  facilityGroupsWithFacility: [],
};

const name = "FacilityGroup";

export const getFacilityGroups = createAsyncThunk(
  `${name}/getFacilityGroups`,
  async ({ search }: { search?: string }) =>
    (
      await api.get(`${API_URL}/FacilityGroup`, {
        params: search ? { search } : {},
      })
    ).data as IFacilityGroup[],
  thunkOptions
);

export const getFacilityGroupById = createAsyncThunk(
  `${name}/getFacilityGroupById`,
  async (id: string) =>
    (await api.get(`${API_URL}/FacilityGroup/${id}`)).data as IFacilityGroup[],
  thunkOptions
);

export const getFacilityGroupWithFacilities = createAsyncThunk(
  `${name}/getFacilityGroupWithFacilities`,
  async (type: string) =>
    (await api.get(`${API_URL}/FacilityGroup/With-Facilities?${type}`))
      .data as IFacilityGroupWithFacilities[],
  thunkOptions
);

export const addFacilityGroup = createAsyncThunk(
  `${name}/addFacilityGroup`,
  async (body: IAddFacilityGroup) =>
    (await api.post(`${API_URL}/facilityGroup`, body)).data as IFacilityGroup,
  thunkOptions
);

export const updateFacilityGroup = createAsyncThunk(
  `${name}/updateFacilityGroup`,
  async ({ id, body }: { id: number; body: IAddFacilityGroup }) =>
    (await api.put(`${API_URL}/facilityGroup/${id}`, body))
      .data as IFacilityGroup,
  thunkOptions
);

export const deleteFacilityGroup = createAsyncThunk(
  `${name}/deleteFacilityGroup`,
  async (id: number) =>
    (await api.delete(`${API_URL}/facilityGroup/${id}`)).data as IFacilityGroup,
  thunkOptions
);

const facilityGroupsSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getFacilityGroups.fulfilled, (state, action) => {
      state.facilityGroups = action.payload;
    });
    builder.addCase(getFacilityGroupById.fulfilled, (state, action) => {
      state.currentFacilityGroup = action.payload;
    });
    builder.addCase(
      getFacilityGroupWithFacilities.fulfilled,
      (state, action) => {
        state.facilityGroupsWithFacility = action.payload;
      }
    );
  },
});

export const selectFacilityGroups = (state: RootState) =>
  state.facilityGroup.facilityGroups;
export const selectCurrentFacilityGroup = (state: RootState) =>
  state.facilityGroup.currentFacilityGroup;
export const selectFacilityGroupWithFacilities = (state: RootState) =>
  state.facilityGroup.facilityGroupsWithFacility;

export default facilityGroupsSlice.reducer;
