import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddFacility,
  IFacility,
  IFacilityInitialState,
} from "store/interface/facility";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IFacilityInitialState = {
  facilities: [],
};

const name = "facility";

export const getFacilityGrid = createAsyncThunk(
  `${name}/getFacilityGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/facility/grid`, body))
      .data as IGridResponse<IFacility>,
  thunkOptions
);

export const getFacilityById = createAsyncThunk(
  `${name}/getFacilityById`,
  async (id: string) =>
    (await api.get(`${API_URL}/facility/${id}`)).data as IFacility,
  thunkOptions
);

export const addFacility = createAsyncThunk(
  `${name}/addFacility`,
  async (body: IAddFacility) =>
    (await api.post(`${API_URL}/facility`, body)).data as IFacility,
  thunkOptions
);

export const updateFacility = createAsyncThunk(
  `${name}/updateFacility`,
  async ({ id, body }: { id: number; body: IAddFacility }) =>
    (await api.put(`${API_URL}/facility/${id}`, body)).data as IFacility,
  thunkOptions
);

export const deleteFacility = createAsyncThunk(
  `${name}/deleteFacility`,
  async (id: number) =>
    (await api.delete(`${API_URL}/facility/${id}`)).data as IFacility,
  thunkOptions
);

const facilitySlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export default facilitySlice.reducer;
