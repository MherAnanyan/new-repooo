import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddUnitCategory,
  IUnitCategory,
  IUnitCategoryInitialState,
  IUpdateUnitCategory,
} from "store/interface/unitCategory";
import { RootState } from "store/store";

const initialState: IUnitCategoryInitialState = {
  unitCategories: [],
};

const name = "unitCategory";

export const getUnitCategoryGrid = createAsyncThunk(
  `${name}/getUnitCategoryGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/unit-category/grid`, body))
      .data as IGridResponse<IUnitCategory>,
  thunkOptions
);

export const getUnitCategoryById = createAsyncThunk(
  `${name}/getUnitCategoryById`,
  async (id: string) =>
    (await api.get(`${API_URL}/unit-category/${id}`)).data as IUnitCategory,
  thunkOptions
);

export const getTranslatedUnitCategoryDetails = createAsyncThunk(
  `${name}/getTranslatedUnitCategoryDetails`,
  async (id: string) =>
    (await api.get(`${API_URL}/unit-category/translated/${id}`))
      .data as IUnitCategory,
  thunkOptions
);

export const addUnitCategory = createAsyncThunk(
  `${name}/addUnitCategory`,
  async (body: IAddUnitCategory) =>
    (await api.post(`${API_URL}/unit-category`, body)).data as IUnitCategory,
  thunkOptions
);

export const updateUnitCategory = createAsyncThunk(
  `${name}/updateUnitCategory`,
  async ({ id, body }: { id: number; body: IUpdateUnitCategory }) =>
    (await api.put(`${API_URL}/unit-category/${id}`, body))
      .data as IUnitCategory,
  thunkOptions
);

export const deleteUnitCategory = createAsyncThunk(
  `${name}/deleteUnitCategory`,
  async (id: number) =>
    (await api.delete(`${API_URL}/unit-category/${id}`)).data as IUnitCategory,
  thunkOptions
);

export const getUnitCategories = createAsyncThunk(
  `${name}/getUnitCategories`,
  async (query: string) =>
    (await api.get(`${API_URL}/unit-category?${query}`))
      .data as IUnitCategory[],
  thunkOptions
);

const unitCategorySlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getUnitCategories.fulfilled, (state, action) => {
      state.unitCategories = action.payload;
    });
  },
});

export const selectUnitCategories = (state: RootState) =>
  state.unitCategory.unitCategories;

export default unitCategorySlice.reducer;
