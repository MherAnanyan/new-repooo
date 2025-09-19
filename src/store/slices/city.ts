import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddCity,
  ICity,
  ICityInitialState,
  IUpdateCity,
} from "store/interface/city";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";

const initialState: ICityInitialState = {
  cities: [],
  resources_healthy: false,
};

const name = "city";

export const getResourcesHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Resources`)).data,
  thunkOptions
);

export const getCityGrid = createAsyncThunk(
  `${name}/getCityGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/city/grid`, body)).data as IGridResponse<ICity>,
  thunkOptions
);

export const getCitiesByIds = createAsyncThunk(
  `${name}/getCitiesByIds`,
  async (query: string) =>
    (await api.get(`${API_URL}/city?${query}`)).data as ICity[],
  thunkOptions
);

export const addCity = createAsyncThunk(
  `${name}/addCity`,
  async (body: IAddCity) =>
    (await api.post(`${API_URL}/city`, body)).data as ICity,
  thunkOptions
);

export const updateCity = createAsyncThunk(
  `${name}/updateCity`,
  async (body: IUpdateCity) =>
    (await api.put(`${API_URL}/city/${body.id}`, body)).data as ICity,
  thunkOptions
);

export const deleteCity = createAsyncThunk(
  `${name}/deleteCity`,
  async (id: number) =>
    (await api.delete(`${API_URL}/city/${id}`)).data as ICity,
  thunkOptions
);

export const getCityBySearch = createAsyncThunk(
  `${name}/getCityBySearch`,
  async ({
    search,
    countryCode,
  }: {
    search?: string;
    countryCode?: string | number;
  }) =>
    (
      await api.get(`${API_URL}/city/ByCriteria`, {
        params: { search, countryCode },
      })
    ).data as ICity[],
  thunkOptions
);

const citySlice = createSlice({
  name,
  initialState,
  reducers: {
    localResetCities: (state) => {
      state.cities = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getCitiesByIds.fulfilled, (state, { payload }) => {
      state.cities = payload;
    });
    builder.addCase(getCityBySearch.fulfilled, (state, { payload }) => {
      state.cities = payload;
    });
    builder.addCase(getResourcesHealth.fulfilled, (state) => {
      state.resources_healthy = true;
    });
    builder.addCase(getResourcesHealth.rejected, (state) => {
      state.resources_healthy = false;
    });
  },
});

export const selectCities = (state: RootState) => state.city.cities;
export const { localResetCities } = citySlice.actions;

export const selectResourcesHealth = (state: RootState) =>
  state.city.resources_healthy;

export default citySlice.reducer;
