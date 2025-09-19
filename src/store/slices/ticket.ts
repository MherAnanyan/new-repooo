import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";
import {
  ITicket,
  ITicketCheckResponse,
  ITicketInitialState,
} from "store/interface/ticket";
import { RootState } from "store/store";
import { AxiosRequestConfig } from "axios";

const initialState: ITicketInitialState = {
  ticketDetails: null,
};

const name = "ticket";

export const getTicketGrid = createAsyncThunk(
  `${name}/getTicketGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Ticket/grid`, body))
      .data as IGridResponse<ITicket>,

  thunkOptions
);

export const exportExcelTickets = createAsyncThunk(
  `${name}/exportExcelTickets`,
  async (body: IGridRequest) =>
    await (
      await api.post(`${API_URL}/Ticket/Export`, body, {
        responseType: "blob",
        headers: { "Content-Type": "application/json" },
      })
    ).data,
  thunkOptions
);

export const getTicketById = createAsyncThunk(
  `${name}/getTicketById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Ticket/${id}`)).data as ITicket,
  thunkOptions
);

export const downloadTicket = createAsyncThunk(
  `${name}/downloadTicket`,
  async (id: number) =>
    (
      await api.get(`${API_URL}/Ticket/Download-Voucher-Admin/${id}`, {
        responseType: "blob",
      })
    ).data,
  thunkOptions
);

export const resendTicket = createAsyncThunk(
  `${name}/resendTicket`,
  async (body: { order_ids: number[] }) =>
    (await api.post(`${API_URL}/Ticket/Resend-Ticket`, body)).data,

  thunkOptions
);

export const refoundTicket = createAsyncThunk(
  `${name}/refoundTicket`,
  async (id: number) => (await api.post(`${API_URL}/Ticket/Cancel/${id}`)).data,

  thunkOptions
);

export const applyTicket = createAsyncThunk(
  `${name}/useTicket`,
  async (body: { codes: string[] }) =>
    (
      await api.put(`${API_URL}/Ticket/Use`, body, {
        showErrorMessage: false,
      } as AxiosRequestConfig & { showErrorMessage?: boolean })
    ).data as ITicket,
  thunkOptions
);

export const checkTickets = createAsyncThunk(
  `${name}/useTicket`,
  async (body: { codes: string[] }) =>
    (
      await api.post(`${API_URL}/Ticket/Check/Multiple`, body, {
        showErrorMessage: false,
      } as AxiosRequestConfig & { showErrorMessage?: boolean })
    ).data as ITicketCheckResponse,
  thunkOptions
);

const ticketSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getTicketById.fulfilled, (state, action) => {
      state.ticketDetails = action.payload;
    });
  },
});

export const selectTicketDetails = (state: RootState) =>
  state.ticket.ticketDetails;

export default ticketSlice.reducer;
