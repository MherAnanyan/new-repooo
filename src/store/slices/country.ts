import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddCountry,
  ICountry,
  ICountryInitialState,
  IUpdateCountry,
} from "store/interface/country";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";

const initialState: ICountryInitialState = {
  countries: [],
};

const name = "country";

export const getCountryGrid = createAsyncThunk(
  `${name}/getCountryGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/country/grid`, body))
      .data as IGridResponse<ICountry>,
  thunkOptions
);

export const getCountryBySearch = createAsyncThunk(
  `${name}/getCityBySearch`,
  async (search?: string) =>
    (await api.get(`${API_URL}/Country/ByCriteria`, { params: { search } }))
      .data as ICountry[],
  thunkOptions
);

export const getCountriesListBySearch = createAsyncThunk(
  `${name}/getCountriesListBySearch`,
  async (search?: string) =>
    (await api.get(`${API_URL}/Country/ListByCriteria`, { params: { search } }))
      .data as ICountry[],
  thunkOptions
);

export const getCountries = createAsyncThunk(
  `${name}/getCountries`,
  async () => (await api.get(`${API_URL}/country`)).data as ICountry[],
  thunkOptions
);

export const getCountryById = createAsyncThunk(
  `${name}/getCountryById`,
  async (id: number) =>
    (await api.get(`${API_URL}/country/ById/${id}`)).data as ICountry,
  thunkOptions
);

export const getCountryByCode = createAsyncThunk(
  `${name}/getCountryByCode`,
  async (code: string) =>
    (await api.get(`${API_URL}/country/ByCode/${code}`)).data as ICountry,
  thunkOptions
);

export const addCountry = createAsyncThunk(
  `${name}/addCountry`,
  async (body: IAddCountry) =>
    (await api.post(`${API_URL}/country`, body)).data as ICountry,
  thunkOptions
);

export const updateCountry = createAsyncThunk(
  `${name}/updateCountry`,
  async (body: IUpdateCountry) =>
    (await api.put(`${API_URL}/country/${body.id}`, body)).data as ICountry,
  thunkOptions
);

export const deleteCountry = createAsyncThunk(
  `${name}/deleteCountry`,
  async (id: number) =>
    (await api.delete(`${API_URL}/country/${id}`)).data as ICountry,
  thunkOptions
);

const countrySlice = createSlice({
  name,
  initialState,
  reducers: {
    localResetCountries: (state) => {
      state.countries = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getCountries.fulfilled, (state, { payload }) => {
      state.countries = payload;
    });
    builder.addCase(
      getCountriesListBySearch.fulfilled,
      (state, { payload }) => {
        state.countries = payload;
      }
    );
    builder.addCase(getCountryById.fulfilled, (state, { payload }) => {
      state.countries = [payload];
    });
  },
});
export const { localResetCountries } = countrySlice.actions;

export const selectCountries = (state: RootState) => state.country.countries;

export default countrySlice.reducer;
