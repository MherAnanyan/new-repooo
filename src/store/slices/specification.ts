import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import {
  IAddSpecification,
  ISpecification,
  ISpecificationInitialState,
  ISpecificationRequest,
  IUpdateSpecification,
} from "store/interface/specification";
import { RootState } from "store/store";

const initialState: ISpecificationInitialState = {
  specification: [],
};

const name = "specification";

export const getSpecifications = createAsyncThunk(
  `${name}/getSpecifications`,
  async () =>
    (await api.get(`${API_URL}/Specification`)).data as ISpecification[],

  thunkOptions
);

export const addSpecification = createAsyncThunk(
  `${name}/addSpecification`,
  async (body: IAddSpecification) =>
    (await api.post(`${API_URL}/Specification`, body)).data,

  thunkOptions
);

export const deleteSpecification = createAsyncThunk(
  `${name}/deleteSpecification`,
  async (id: number) =>
    (await api.delete(`${API_URL}/Specification/${id}`)).data,

  thunkOptions
);

export const getSpecificationById = createAsyncThunk(
  `${name}/getSpecificationById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Specification/${id}`))
      .data as ISpecificationRequest,
  thunkOptions
);

export const updateSpecification = createAsyncThunk(
  `${name}/updateSpecification`,
  async ({ id, body }: { id: number; body: IUpdateSpecification }) =>
    (await api.put(`${API_URL}/Specification/${id}`, body))
      .data as IUpdateSpecification,
  thunkOptions
);

const roleSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getSpecifications.fulfilled, (state, action) => {
      state.specification = action.payload;
    });
  },
});

export const selectAllSpecifications = (state: RootState) =>
  state.specifications.specification;

export default roleSlice.reducer;
