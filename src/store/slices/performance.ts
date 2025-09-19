import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { EPerformanceState } from "store/enums";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddPerformance,
  IDuplicatePerformance,
  IExternalPerformance,
  IPerformance,
  IPerformanceGridRes,
  IUpdatePerformance,
  IUpdatePerformanceState,
} from "store/interface/performance";
import { IPerformanceInitialState } from "store/interface/performance";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IPerformanceInitialState = {
  performances: [],
};

const name = "locations";

export const getPerformanceGrid = createAsyncThunk(
  `${name}/getPerformanceGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Performance/grid`, body))
      .data as IGridResponse<IPerformanceGridRes>,
  thunkOptions
);

export const getAllPerformances = createAsyncThunk(
  `${name}/getAllPerformances`,
  async () => (await api.get(`${API_URL}/Performance`)).data as IPerformance[],
  thunkOptions
);

export const getPerformanceById = createAsyncThunk(
  `${name}/getPerformanceById`,
  async (id: string) =>
    (await api.get(`${API_URL}/Performance/${id}`)).data as IPerformance,
  thunkOptions
);

export const addPerformance = createAsyncThunk(
  `${name}/addPerformance`,
  async (body: IAddPerformance) =>
    (await api.post(`${API_URL}/Performance`, body)).data,
  thunkOptions
);

export const updatePerformanceState = createAsyncThunk(
  `${name}/editEvent`,
  async (body: IUpdatePerformanceState) =>
    (
      await api.put(`${API_URL}/Performance/State/${body.id}`, {
        state: body.state,
      })
    ).data,
  thunkOptions
);

export const duplicatePerformance = createAsyncThunk(
  `${name}/duplicatePerformance`,
  async (body: IDuplicatePerformance) =>
    (await api.post(`${API_URL}/Performance/Duplicate`, body)).data,
  thunkOptions
);

export const deletePerformance = createAsyncThunk(
  `${name}/deletePerformance`,
  async (id: number) => (await api.delete(`${API_URL}/Performance/${id}`)).data,

  thunkOptions
);

export const editPerformance = createAsyncThunk(
  `${name}/editPerformance`,
  async (body: IUpdatePerformance) =>
    (await api.put(`${API_URL}/Performance/${body.id}`, body.formData)).data,
  thunkOptions
);

export const getExternalPerformanceGrid = createAsyncThunk(
  `${name}/getExternalPerformanceGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Performance/Grid/External`, body))
      .data as IGridResponse<IExternalPerformance>,
  thunkOptions
);

export const updateExternalPerformanceState = createAsyncThunk(
  `${name}/updateExternalPerformanceState`,
  async (body: { state: EPerformanceState; id: number }) =>
    (
      await api.put(`${API_URL}/Performance/External/State/${body.id}`, {
        state: body.state,
      })
    ).data,
  thunkOptions
);

export const addChartToPerformance = createAsyncThunk(
  `${name}/addChartToPerformance`,
  async (id: number) =>
    (await api.post(`${API_URL}/Performance/External/Add-Chart/${id}`)).data,
  thunkOptions
);

const performanceSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAllPerformances.fulfilled, (state, action) => {
      state.performances = action.payload;
    });
  },
});

export const selectAllPerformances = (state: RootState) =>
  state.performance.performances;

export default performanceSlice.reducer;
