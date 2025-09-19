import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import { IAddOrder, IOrder, IOrderInitialState } from "store/interface/order";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IOrderInitialState = {
  orderHealthy: false,
};

const name = "order";

export const getOrdersGrid = createAsyncThunk(
  `${name}/getOrdersGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/order/grid`, body))
      .data as IGridResponse<IOrder>,
  thunkOptions
);

export const getOrderHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Order`)).data,
  thunkOptions
);

export const getOrderById = createAsyncThunk(
  `${name}/getOrderById`,
  async (id: string) =>
    (await api.get(`${API_URL}/order/${id}`)).data as IGridResponse<IOrder>,
  thunkOptions
);

export const addOrder = createAsyncThunk(
  `${name}/addOrder`,
  async (body: IAddOrder) =>
    (await api.post(`${API_URL}/order`, body)).data as IOrder,
  thunkOptions
);

const orderSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getOrderHealth.fulfilled, (state) => {
      state.orderHealthy = true;
    });
    builder.addCase(getOrderHealth.rejected, (state) => {
      state.orderHealthy = false;
    });
  },
});

export const selectOrderHealth = (state: RootState) => state.order.orderHealthy;

export default orderSlice.reducer;
