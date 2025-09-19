import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridFilter, IGridRequest, IGridResponse } from "store/interface";
import {
  IAssignCustomer,
  ICustomer,
  ICustomerDashboardData,
  ICustomerInitialState,
  IUpdateCustomerInfoFromAdminPanel,
} from "store/interface/customer";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: ICustomerInitialState = {
  customerInfo: null,
  customerFullInfo: [],
  customerByIds: [],
  dashboardData: [],
  customer_healthy: false,
  ticket_sold_info: null,
};

const name = "customer";

export const getCustomerHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Customer`)).data,
  thunkOptions
);

export const getCustomerGrid = createAsyncThunk(
  `${name}/getCustomerGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Customer/grid`, body))
      .data as IGridResponse<ICustomer>,
  thunkOptions
);

export const getCustomerById = createAsyncThunk(
  `${name}/getCustomerById`,
  async ({ id, reservation_id }: { id: number; reservation_id?: number }) =>
    (await api.get(`${API_URL}/Customer/${id}`, { params: { reservation_id } }))
      .data as ICustomer,
  thunkOptions
);

export const getCustomersDashboardData = createAsyncThunk(
  `${name}/getCustomerDashboardData`,
  async () =>
    (await api.get(`${API_URL}/Customer/Total/Count`))
      .data as ICustomerDashboardData[],
  thunkOptions
);

export const getSoldInfoData = createAsyncThunk(
  `${name}/getSoldInfoData`,
  async () => (await api.get(`${API_URL}/Ticket/SoldInfo/Short`)).data,
  thunkOptions
);

export const assignCustomerToGroup = createAsyncThunk(
  `${name}/assignCustomerToGroup`,
  async (body: IAssignCustomer) =>
    (await api.post(`${API_URL}/customer/Assign-To-Group`, body))
      .data as boolean,
  thunkOptions
);

export const getCustomer = createAsyncThunk(
  `${name}/getCustomer`,
  async (query?: string) =>
    (await api.get(`${API_URL}/Customer?${query}`)).data,
  thunkOptions
);

export const getCustomerByIds = createAsyncThunk(
  `${name}/getCustomerByIds`,
  async (query?: string) =>
    (await api.get(`${API_URL}/Customer/ShortData/ByIds?${query}`)).data,
  thunkOptions
);

export const exportExcelCustomers = createAsyncThunk(
  `${name}/exportExcelCustomers`,
  async (body: IGridFilter) =>
    await (
      await api.post(`${API_URL}/Customer/Export`, body, {
        responseType: "blob",
        headers: { "Content-Type": "application/json" },
      })
    ).data,
  thunkOptions
);

export const editCustomerInfo = createAsyncThunk(
  `${name}/editCustomerInfo`,
  async (body: IUpdateCustomerInfoFromAdminPanel) =>
    await (
      await api.put(`${API_URL}/Customer/Update-Customer-Info`, body)
    ).data,
  thunkOptions
);

const customerSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getSoldInfoData.fulfilled, (state, { payload }) => {
      state.ticket_sold_info = payload;
    });
    builder.addCase(getCustomerById.fulfilled, (state, { payload }) => {
      state.customerInfo = payload;
    });
    builder.addCase(getCustomer.fulfilled, (state, { payload }) => {
      state.customerFullInfo = payload;
    });
    builder.addCase(getCustomerByIds.fulfilled, (state, { payload }) => {
      state.customerByIds = payload;
    });
    builder.addCase(
      getCustomersDashboardData.fulfilled,
      (state, { payload }) => {
        state.dashboardData = payload;
      }
    );
    builder.addCase(getCustomerHealth.fulfilled, (state) => {
      state.customer_healthy = true;
    });
    builder.addCase(getCustomerHealth.rejected, (state) => {
      state.customer_healthy = false;
    });
  },
});

export const selectCustomerInfo = (state: RootState) =>
  state.customer.customerInfo;

export const selectCustomerFullInfo = (state: RootState) =>
  state.customer.customerFullInfo;
export const selectCustomerByIds = (state: RootState) =>
  state.customer.customerByIds;
export const selectCustomerDashboardData = (state: RootState) =>
  state.customer.dashboardData;

export const selectCustomerHealth = (state: RootState) =>
  state.customer.customer_healthy;

export const selectTicketSoldInfo = (state: RootState) =>
  state.customer.ticket_sold_info;

export default customerSlice.reducer;
