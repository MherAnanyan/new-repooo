import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import {
  IAddCustomerGroup,
  ICustomerGroup,
  ICustomerGroupInitialState,
} from "store/interface/customerGroup";
import { RootState } from "store/store";

const initialState: ICustomerGroupInitialState = {
  customerGroups: [],
};

const name = "customerGroup";

export const getCustomerGroups = createAsyncThunk(
  `${name}/getCustomerGroups`,
  async () =>
    (await api.get(`${API_URL}/customer-group`)).data as ICustomerGroup[],
  thunkOptions
);

export const addCustomerGroup = createAsyncThunk(
  `${name}/addCustomerGroup`,
  async (body: IAddCustomerGroup) =>
    (await api.post(`${API_URL}/customer-group`, body)).data as ICustomerGroup,
  thunkOptions
);

export const updateCustomerGroup = createAsyncThunk(
  `${name}/updateCustomerGroup`,
  async (body: ICustomerGroup) =>
    (await api.put(`${API_URL}/customer-group/${body.id}`, body))
      .data as ICustomerGroup,
  thunkOptions
);

export const deleteCustomerGroup = createAsyncThunk(
  `${name}/deleteCustomerGroup`,
  async (id: number) =>
    (await api.delete(`${API_URL}/customer-group/${id}`))
      .data as ICustomerGroup,
  thunkOptions
);

const customerGroupSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getCustomerGroups.fulfilled, (state, action) => {
      state.customerGroups = action.payload;
    });
  },
});

export const selectCustomerGroups = (state: RootState) =>
  state.customerGroup.customerGroups;

export default customerGroupSlice.reducer;
