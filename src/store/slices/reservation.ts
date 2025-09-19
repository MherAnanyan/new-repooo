import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";
import {
  IReservation,
  IReservationDashboardData,
  IReservationFilters,
  IReservationInitialState,
  IReservationRequest,
} from "store/interface/reservation";
import { ICheckUnitAvailability } from "store/interface/unit";

const initialState: IReservationInitialState = {
  reservations: [],
  dashboardData: [],
  booking_healthy: false,
};

const name = "reservation";

export const getBookingHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Booking`)).data,
  thunkOptions
);

export const getReservations = createAsyncThunk(
  `${name}/getReservation`,
  async (body: { filters: IReservationFilters }) =>
    (await api.post(`${API_URL}/reservation/filtered`, body))
      .data as IReservation[],
  thunkOptions
);

export const getReservationDashboardData = createAsyncThunk(
  `${name}/getReservationDashboardData`,
  async () =>
    (await api.get(`${API_URL}/reservation/Total/Count`))
      .data as IReservationDashboardData[],
  thunkOptions
);

export const getReservationById = createAsyncThunk(
  `${name}/getReservationById`,
  async (id: string) =>
    (await api.get(`${API_URL}/reservation/${id}`)).data as IReservation,
  thunkOptions
);

export const addReservation = createAsyncThunk(
  `${name}/addReservation`,
  async (body: IReservationRequest) =>
    (await api.post(`${API_URL}/reservation`, body)).data,
  thunkOptions
);

export const addOfflineReservation = createAsyncThunk(
  `${name}/addReservation`,
  async (body: ICheckUnitAvailability) =>
    (await api.post(`${API_URL}/reservation/create-offline`, body)).data,
  thunkOptions
);

export const deleteOfflineReservation = createAsyncThunk(
  `${name}/deleteOfflineReservation`,
  async (id: number) => (await api.delete(`${API_URL}/reservation/${id}`)).data,
  thunkOptions
);

export const exportReservationExcel = createAsyncThunk(
  `${name}/exportReservationExcel`,
  async () =>
    await (
      await api.get(`${API_URL}/reservation/Report/Excel`, {
        responseType: "blob",
        headers: { "Content-Type": "application/json" },
      })
    ).data,
  thunkOptions
);

const reservationSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getReservations.fulfilled, (state, { payload }) => {
      state.reservations = payload;
    });
    builder.addCase(
      getReservationDashboardData.fulfilled,
      (state, { payload }) => {
        state.dashboardData = payload;
      }
    );
    builder.addCase(getBookingHealth.fulfilled, (state) => {
      state.booking_healthy = true;
    });
    builder.addCase(getBookingHealth.rejected, (state) => {
      state.booking_healthy = false;
    });
  },
});

export const selectBookingHealth = (state: RootState) =>
  state.reservation.booking_healthy;

export const selectReservations = (state: RootState) =>
  state.reservation.reservations;

export const selectReservationDashboardData = (state: RootState) =>
  state.reservation.dashboardData;

export default reservationSlice.reducer;
