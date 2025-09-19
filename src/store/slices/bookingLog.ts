import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IBookingLog,
  IBookingLogInitialState,
} from "store/interface/booking-log";

import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IBookingLogInitialState = {};

const name = "booking-log";

export const getBookingLogGrid = createAsyncThunk(
  `${name}/getFacilityGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Booking-Log/grid`, body))
      .data as IGridResponse<IBookingLog>,
  thunkOptions
);

const bookingLogSlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export default bookingLogSlice.reducer;
