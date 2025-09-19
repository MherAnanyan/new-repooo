import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";
import { RootState } from "store/store";
import {
  IAddUpdateTemplate,
  IDynamicTemplatesResponse,
  ISendNews,
  ITemplate,
  ITemplateInitialState,
} from "store/interface/template";
import { IGridRequest, IGridResponse } from "store/interface";

const initialState: ITemplateInitialState = {
  dynamicTemplates: { templates: [] },
};

const name = "template";

export const getDynamicTemplates = createAsyncThunk(
  `${name}/getDynamicTemplates`,
  async () =>
    (await api.get(`${API_URL}/${name}/Dynamic`))
      .data as IDynamicTemplatesResponse,
  thunkOptions
);

export const addTemplate = createAsyncThunk(
  `${name}/addTemplate`,
  async (payload: IAddUpdateTemplate) =>
    (await api.post(`${API_URL}/${name}`, payload)).data as ITemplate,
  thunkOptions
);

export const updateTemplate = createAsyncThunk(
  `${name}/updateTemplate`,
  async ({ id, payload }: { payload: IAddUpdateTemplate; id: number }) =>
    (await api.put(`${API_URL}/${name}/${id}`, payload)).data as ITemplate,
  thunkOptions
);

export const sendNewsToSubscribers = createAsyncThunk(
  `${name}/sendNewsToSubscribers`,
  async (payload: ISendNews) =>
    (await api.post(`${API_URL}/${name}/send-news`, payload)).data,
  thunkOptions
);

export const getTemplateGrid = createAsyncThunk(
  `${name}/getTemplateGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/${name}/grid`, body))
      .data as IGridResponse<ITemplate>,
  thunkOptions
);

const roleSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getDynamicTemplates.fulfilled, (state, action) => {
      state.dynamicTemplates = action.payload;
    });
  },
});

export const selectAllDynamicTemplates = (state: RootState) =>
  state.template.dynamicTemplates;

export default roleSlice.reducer;
