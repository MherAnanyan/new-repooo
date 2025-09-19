import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { EGiftCardState } from "store/enums";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IGiftCardInitialState,
  IGiftCardItem,
} from "store/interface/gift-card";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IGiftCardInitialState = {};

const name = "gift-card";

export const getGiftCardGrid = createAsyncThunk(
  `${name}/getGiftCardGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/GiftCard/grid`, body))
      .data as IGridResponse<IGiftCardItem>,
  thunkOptions
);

export const updateGiftCardState = createAsyncThunk(
  `${name}/updateGiftCard`,
  async ({ body, id }: { body: { state: EGiftCardState }; id: number }) =>
    (await api.put(`${API_URL}/GiftCard/${id}`, body)).data as boolean,
  thunkOptions
);

export const createManyGiftCards = createAsyncThunk(
  `${name}/getGiftCardGrid`,
  async (body: FormData) =>
    (await api.post(`${API_URL}/GiftCard/Many`, body)).data as boolean,
  thunkOptions
);

const citySlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export default citySlice.reducer;
