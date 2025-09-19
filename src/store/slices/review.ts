import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import { IGridRequest, IGridResponse } from "store/interface";
import {
  IReview,
  IReviewInitialState,
  IReviewStateRequest,
} from "store/interface/review";

const initialState: IReviewInitialState = {
  reviews: null,
};

const name = "review";

export const getReviews = createAsyncThunk(
  `${name}/getReviews`,
  async () => (await api.post(`${API_URL}/review`)).data as IReview,

  thunkOptions
);

export const getReviewsGrid = createAsyncThunk(
  `${name}/getReviewsGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/review/grid`, body))
      .data as IGridResponse<IReview>,
  thunkOptions
);

export const getReviewById = createAsyncThunk(
  `${name}/getReviewById`,
  async (id: number) =>
    (await api.get(`${API_URL}/review/${id}`)).data as IReview,
  thunkOptions
);

export const updateReviewState = createAsyncThunk(
  `${name}/updateReviewState`,
  async (body: IReviewStateRequest) =>
    (await api.put(`${API_URL}/review/state/${body.id}/${body.state}`))
      .data as IReview,
  thunkOptions
);

const reviewSlice = createSlice({
  name: "review",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getReviews.fulfilled, (state, action) => {
      state.reviews = action.payload;
    });
  },
});

export default reviewSlice.reducer;
