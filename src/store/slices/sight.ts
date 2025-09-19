import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddSight,
  ISight,
  ISightInitialState,
  IUpdateSight,
} from "store/interface/sight";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";

const initialState: ISightInitialState = {
  sights: [],
};

const name = "sight";

export const getSightGrid = createAsyncThunk(
  `${name}/getSightGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/sight/grid`, body))
      .data as IGridResponse<ISight>,
  thunkOptions
);

export const getSights = createAsyncThunk(
  `${name}/getSights`,
  async () => (await api.get(`${API_URL}/sight`)).data as ISight[],
  thunkOptions
);

export const addSight = createAsyncThunk(
  `${name}/addSight`,
  async (body: IAddSight) =>
    (await api.post(`${API_URL}/sight`, body)).data as ISight,
  thunkOptions
);

export const updateSight = createAsyncThunk(
  `${name}/updateSight`,
  async (body: IUpdateSight) =>
    (await api.put(`${API_URL}/sight/${body.id}`, body)).data as ISight,
  thunkOptions
);

export const deleteSight = createAsyncThunk(
  `${name}/deleteSight`,
  async (id: number) =>
    (await api.delete(`${API_URL}/sight/${id}`)).data as ISight,
  thunkOptions
);

const sightSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getSights.fulfilled, (state, { payload }) => {
      state.sights = payload;
    });
  },
});

export const selectSights = (state: RootState) => state.sight.sights;

export default sightSlice.reducer;
