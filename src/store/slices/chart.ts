import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  IAddChart,
  IChartInitialState,
  IDuplicateChart,
  IUpdateChart,
} from "store/interface/chart";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { getEventById } from "./event";

const initialState: IChartInitialState = {
  charts: [],
};

const name = "chart";

export const getCharts = createAsyncThunk(
  `${name}/getCharts`,
  async (id: string) =>
    (await api.get(`${API_URL}/Chart/By-Location/${id}`)).data,
  thunkOptions
);

export const getChartById = createAsyncThunk(
  `${name}/getChartById`,
  async (id: number) => (await api.get(`${API_URL}/Chart/${id}`)).data,
  thunkOptions
);

export const addChart = createAsyncThunk(
  `${name}/addChart`,
  async (body: IAddChart) => (await api.post(`${API_URL}/Chart`, body)).data,
  thunkOptions
);

export const duplicateChart = createAsyncThunk(
  `${name}/duplicateChart`,
  async (body: IDuplicateChart) =>
    (await api.post(`${API_URL}/Chart/Duplicate`, body)).data,
  thunkOptions
);

export const updateChart = createAsyncThunk(
  `${name}/updateChart`,
  async (body: IUpdateChart) =>
    (await api.put(`${API_URL}/Chart/${body.id}`, { name: body.name })).data,
  thunkOptions
);

const chartSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getCharts.fulfilled, (state, { payload }) => {
      state.charts = payload;
    });
    builder.addCase(getEventById.fulfilled, (state, { payload }) => {
      state.charts = payload.location_chart ? [payload.location_chart] : [];
    });
  },
});

export const selectCharts = (state: RootState) => state.chart.charts;

export default chartSlice.reducer;
