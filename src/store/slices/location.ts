import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddEventLocation,
  IEventLocation,
  IEventLocationGridRes,
  IEventLocationInitialState,
  IUpdateEventLocation,
} from "store/interface/location";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

const initialState: IEventLocationInitialState = {
  locations: [],
};

const name = "locations";

export const getEventLocationGrid = createAsyncThunk(
  `${name}/getEventLocationGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Location/grid`, body))
      .data as IGridResponse<IEventLocationGridRes>,
  thunkOptions
);

export const getAllEventLocations = createAsyncThunk(
  `${name}/getAllLocations`,
  async ({ search, id }: { search?: string; id?: number }) =>
    (await api.get(`${API_URL}/Location`, { params: { search, id } }))
      .data as IEventLocation[],
  thunkOptions
);

export const getEventLocationById = createAsyncThunk(
  `${name}/getLocationById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Location/${id}`)).data as IEventLocation,
  thunkOptions
);

export const addEventLocation = createAsyncThunk(
  `${name}/addLocation`,
  async (body: IAddEventLocation) =>
    (await api.post(`${API_URL}/Location`, body)).data,

  thunkOptions
);

export const deleteEventLocation = createAsyncThunk(
  `${name}/deleteLocation`,
  async (id: number) => (await api.delete(`${API_URL}/Location/${id}`)).data,

  thunkOptions
);

export const editEventLocation = createAsyncThunk(
  `${name}/editLocation`,
  async (body: IUpdateEventLocation) =>
    (await api.put(`${API_URL}/Location/${body.id}`, body.formData)).data,
  thunkOptions
);

const eventLocationSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAllEventLocations.fulfilled, (state, action) => {
      state.locations = action.payload;
    });
  },
});

export const selectAllEventLocations = (state: RootState) =>
  state.location.locations;

export default eventLocationSlice.reducer;
