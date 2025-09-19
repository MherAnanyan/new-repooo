import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddUnit,
  ICalculatePriceRequest,
  ICheckUnitAvailability,
  ICheckUnitAvailabilityRes,
  IUnit,
  IUnitGrid,
  IUnitInitialState,
  IUnitWithEntries,
  IUpdateUnit,
} from "store/interface/unit";
import { EUnitState } from "store/enums";

const initialState: IUnitInitialState = {};

const name = "unit";

export const getUnitGrid = createAsyncThunk(
  `${name}/getUnitGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/unit/grid`, body))
      .data as IGridResponse<IUnitGrid>,
  thunkOptions
);

export const getUnitById = createAsyncThunk(
  `${name}/getUnitById`,
  async (id: string) =>
    (await api.get(`${API_URL}/unit/${id}`)).data as IUnitWithEntries,
  thunkOptions
);

export const getTranslatedUnitDetails = createAsyncThunk(
  `${name}/getTranslatedUnitDetails`,
  async (id: string) =>
    (await api.get(`${API_URL}/unit/translated/${id}`)).data as IUnit,
  thunkOptions
);

export const addUnit = createAsyncThunk(
  `${name}/addUnit`,
  async (body: IAddUnit) =>
    (await api.post(`${API_URL}/unit`, body)).data as IUnit,
  thunkOptions
);

export const updateUnit = createAsyncThunk(
  `${name}/updateUnit`,
  async ({ id, body }: { id: number; body: IUpdateUnit }) =>
    (await api.put(`${API_URL}/unit/${id}`, body)).data as IUnit,
  thunkOptions
);

export const updateUnitState = createAsyncThunk(
  `${name}/updateUnit`,
  async ({ id, state }: { id: number; state: EUnitState }) =>
    (await api.put(`${API_URL}/unit/state/${id}/${state}`)).data as IUnit,
  thunkOptions
);

export const uploadUnitMedia = createAsyncThunk(
  `${name}/uploadUnitMedia`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (
      await api.post(`${API_URL}/unit/upload/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,
  thunkOptions
);

export const deleteUnit = createAsyncThunk(
  `${name}/deleteUnit`,
  async (id: number) => (await api.delete(`${API_URL}/unit/${id}`)).data,
  thunkOptions
);

export const deleteUnitImages = createAsyncThunk(
  `${name}/deleteUnitImages`,
  async (ids: number[]) => {
    await api.delete(`${API_URL}/unit/media/images?${ids}`);
  },
  thunkOptions
);

export const calculatePrice = createAsyncThunk(
  `${name}/calculatePrice`,
  async (body: ICalculatePriceRequest) =>
    (await api.post(`${API_URL}/unit/calculate-price`, body)).data,
  thunkOptions
);

export const checkUnitAvailability = createAsyncThunk(
  `${name}/checkUnitAvailability`,
  async (body: ICheckUnitAvailability) =>
    (await api.post(`${API_URL}/unit/check-availability`, body))
      .data as ICheckUnitAvailabilityRes,
  thunkOptions
);

const unitSlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export default unitSlice.reducer;
