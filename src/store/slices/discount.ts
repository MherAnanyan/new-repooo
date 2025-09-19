import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddDiscount,
  IDiscount,
  IDiscountInitialState,
  IUpdateDiscount,
  IUpdateDiscountState,
} from "store/interface/discount";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IDiscountInitialState = {
  facilities: [],
};

const name = "discount";

export const getDiscountGrid = createAsyncThunk(
  `${name}/getDiscountGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/discount/grid`, body))
      .data as IGridResponse<IDiscount>,
  thunkOptions
);

export const getDiscountById = createAsyncThunk(
  `${name}/getDiscountById`,
  async (id: string) =>
    (await api.get(`${API_URL}/discount/${id}`)).data as IDiscount,
  thunkOptions
);

export const addDiscount = createAsyncThunk(
  `${name}/addDiscount`,
  async (body: IAddDiscount) =>
    (await api.post(`${API_URL}/discount`, body)).data as IDiscount,
  thunkOptions
);

export const updateDiscount = createAsyncThunk(
  `${name}/updateDiscount`,
  async ({ id, body }: { id: string; body: IUpdateDiscount }) =>
    (await api.put(`${API_URL}/discount/${id}`, body)).data as IDiscount,
  thunkOptions
);

export const deleteDiscount = createAsyncThunk(
  `${name}/deleteDiscount`,
  async (id: number) =>
    (await api.delete(`${API_URL}/discount/${id}`)).data as IDiscount,
  thunkOptions
);
export const updateDiscountState = createAsyncThunk(
  `${name}/changeDiscountState`,
  async ({ id, state }: IUpdateDiscountState) =>
    (await api.put(`${API_URL}/discount/State/${id}/${state}`))
      .data as IDiscount,
  thunkOptions
);

export const generateCouponCodes = createAsyncThunk(
  `${name}/generateCouponCodes`,
  async (body: { count: number; prefix: string }) =>
    (await api.post(`${API_URL}/discount/generate-coupons`, body))
      .data as IDiscount,
  thunkOptions
);

const facilitySlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export default facilitySlice.reducer;
