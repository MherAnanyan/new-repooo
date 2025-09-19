import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest } from "store/interface";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";
import { INotificationInitialState } from "store/interface/notification";

const initialState: INotificationInitialState = {
  notification: { data: [], totalCount: 0, unreadCount: 0 },
};

const name = "notification";

export const getNotificationGrid = createAsyncThunk(
  `${name}/getNotificationGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Notification/grid`, body)).data,
  thunkOptions
);

export const notificationMarksAsRead = createAsyncThunk(
  `${name}/notificationMarksAsRead`,
  async (id: number) =>
    (await api.put(`${API_URL}/Notification/Marks-As-Read/${id}`)).data,
  thunkOptions
);

export const notificationMarksAsAllRead = createAsyncThunk(
  `${name}/notificationMarksAsAllRead`,
  async (notificationIds: { notificationIds: number[] }) =>
    await api.put(`${API_URL}/Notification/Marks-All-As-Read`, notificationIds),
  thunkOptions
);

const notificationSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getNotificationGrid.fulfilled, (state, action) => {
      state.notification = action.payload;
    });
  },
});

export const selectNotifications = (state: RootState) =>
  state.notification.notification;

export default notificationSlice.reducer;
