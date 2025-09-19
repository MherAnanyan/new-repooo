import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";
import { IAddBed, IBed, IBedInitialState } from "store/interface/bed";

const initialState: IBedInitialState = {
  beds: [],
};

const name = "bed";

export const getBeds = createAsyncThunk(
  `${name}/getBeds`,
  async () => (await api.get(`${API_URL}/bed`)).data as Array<IBed>,
  thunkOptions
);

export const getBedById = createAsyncThunk(
  `${name}/getBedById`,
  async (id: string) => (await api.get(`${API_URL}/bed/${id}`)).data as IBed,
  thunkOptions
);

export const addBed = createAsyncThunk(
  `${name}/addBed`,
  async (body: IAddBed) =>
    (await api.post(`${API_URL}/bed`, body)).data as IBed,
  thunkOptions
);

export const updateBed = createAsyncThunk(
  `${name}/updateBed`,
  async ({ id, body }: { id: number; body: IAddBed }) =>
    (await api.put(`${API_URL}/bed/${id}`, body)).data as IBed,
  thunkOptions
);

export const deleteBed = createAsyncThunk(
  `${name}/deleteBed`,
  async (id: number) => (await api.delete(`${API_URL}/bed/${id}`)).data as IBed,
  thunkOptions
);

const bedSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getBeds.fulfilled, (state, action) => {
      state.beds = action.payload;
    });
  },
});

export const selectAllBeds = (state: RootState) => state.bed.beds;

export default bedSlice.reducer;
