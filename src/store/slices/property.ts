import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddProperty,
  IProperty,
  IPropertyInitialState,
  IUpdateProperty,
} from "store/interface/property";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";

const initialState: IPropertyInitialState = {
  property: null,
  allProperties: [],
};

const name = "property";

export const getPropertyGrid = createAsyncThunk(
  `${name}/getPropertyGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/property/grid`, body))
      .data as IGridResponse<IProperty>,
  thunkOptions
);

export const getAllProperties = createAsyncThunk(
  `${name}/getAllProperties`,
  async (search?: string) =>
    (await api.get(`${API_URL}/property`, { params: { search } }))
      .data as IProperty[],
  thunkOptions
);

export const getPropertyById = createAsyncThunk(
  `${name}/getPropertyById`,
  async (id: number) =>
    (await api.get(`${API_URL}/property/${id}`)).data as IProperty,
  thunkOptions
);

export const getTranslatedPropertyDetails = createAsyncThunk(
  `${name}/getTranslatedPropertyDetails`,
  async (id: string) =>
    (await api.get(`${API_URL}/property/translated/${id}`)).data as IProperty,
  thunkOptions
);

export const addProperty = createAsyncThunk(
  `${name}/addProperty`,
  async (body: IAddProperty) =>
    (await api.post(`${API_URL}/property`, body)).data as IProperty,
  thunkOptions
);

export const updateProperty = createAsyncThunk(
  `${name}/updateProperty`,
  async ({ id, body }: { id: number; body: IUpdateProperty }) =>
    (await api.put(`${API_URL}/property/${id}`, body)).data as IProperty,
  thunkOptions
);

export const deleteProperty = createAsyncThunk(
  `${name}/deleteProperty`,
  async (id: number) =>
    (await api.delete(`${API_URL}/property/${id}`)).data as IProperty,
  thunkOptions
);

export const updatePropertyState = createAsyncThunk(
  `${name}/updatePropertyState`,
  async ({ id, state }: { id: number; state: number }) =>
    (await api.put(`${API_URL}/property/state/${id}/${state}`))
      .data as IProperty,
  thunkOptions
);

export const uploadPropertyMedia = createAsyncThunk(
  `${name}/uploadPropertyMedia`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (
      await api.post(`${API_URL}/property/upload/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,
  thunkOptions
);

export const deletePropertyImages = createAsyncThunk(
  `${name}/deletePropertyImages`,
  async (ids: number[]) => {
    await api.delete(`${API_URL}/property/media/images?${ids}`);
  },
  thunkOptions
);

export const deletePropertyImage = createAsyncThunk(
  `${name}/deletePropertyImage`,
  async (id: number) =>
    (await api.delete(`${API_URL}/property/media/${id}`)).data,
  thunkOptions
);

const propertySlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getPropertyById.fulfilled, (state, { payload }) => {
      state.property = payload;
    });
    builder.addCase(getAllProperties.fulfilled, (state, { payload }) => {
      state.allProperties = payload;
    });
  },
});

export const selectProperty = (state: RootState) => state.property.property;
export const selectAllProperties = (state: RootState) =>
  state.property.allProperties;

export default propertySlice.reducer;
