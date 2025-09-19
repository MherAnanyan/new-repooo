import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import {
  IAddLanguage,
  IAddEditTranslation,
  ICommonInitialState,
  ILanguage,
  ITranslation,
  ITranslationByLang,
} from "store/interface/common";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";
import { RootState } from "store/store";
import { ELocalStorage } from "store/enums";

const initialState: ICommonInitialState = {
  isTableLoading: false,
  languages: [],
  isButtonLoading: false,
  currentLanguage: Number(localStorage.getItem(ELocalStorage.Language)),
  translations: {},
  isAppBarOpen: false,
};

export const getTranslationByLang = createAsyncThunk(
  "translation/Translation",
  async () =>
    (await api.get(`${API_URL}/translation`)).data as ITranslationByLang,
  thunkOptions
);

export const getTranslationsGrid = createAsyncThunk(
  "translation/getTranslationsGrid",
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/translation/grid`, body))
      .data as IGridResponse<ITranslation>,

  thunkOptions
);

export const getLanguages = createAsyncThunk(
  "translation/getLanguages",
  async () => (await api.get(`${API_URL}/language`)).data as ILanguage[],
  thunkOptions
);

export const addTranslation = createAsyncThunk(
  "translation/addTranslation",
  async (body: IAddEditTranslation) =>
    (await api.post(`${API_URL}/translation`, body)).data as ITranslation,
  thunkOptions
);

export const updateTranslation = createAsyncThunk(
  "translation/updateTranslation",
  async (body: IAddEditTranslation) =>
    (await api.put(`${API_URL}/translation`, body)).data as ITranslation,
  thunkOptions
);

export const deleteTranslation = createAsyncThunk(
  "translation/deleteTranslation",
  async (key: string) =>
    (await api.delete(`${API_URL}/translation/${key}`)).data as ITranslation,
  thunkOptions
);

export const addLanguage = createAsyncThunk(
  "translation/addLanguage",
  async (body: IAddLanguage) =>
    (await api.post(`${API_URL}/language`, body)).data as ILanguage,

  thunkOptions
);

export const updateLanguage = createAsyncThunk(
  "translation/editLanguage",
  async (body: ILanguage) =>
    (await api.put(`${API_URL}/language`, body)).data as ILanguage,
  thunkOptions
);

export const deleteLanguage = createAsyncThunk(
  "translation/deleteLanguage",
  async (id: number) =>
    (await api.put(`${API_URL}/language/${id}`)).data as ILanguage,
  thunkOptions
);

export const bookTicket = createAsyncThunk(
  "seatsio/bookTicket",
  async (body: { ids: string[] }) =>
    (await api.post(`${API_URL}/seatsio`, body)).data,
  thunkOptions
);

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    setTableLoading: (state, { payload }) => {
      state.isTableLoading = payload;
    },
    setButtonLoading: (state, { payload }) => {
      state.isButtonLoading = payload;
    },
    setCurrentLanguage: (state, { payload }) => {
      state.currentLanguage = payload;
    },
    setAppBarOpen: (state, { payload }) => {
      state.isAppBarOpen = payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getLanguages.fulfilled, (state, { payload }) => {
      state.languages = payload;
    });
    builder.addCase(getTranslationByLang.fulfilled, (state, { payload }) => {
      state.translations = payload;
    });
  },
});

export const {
  setTableLoading,
  setButtonLoading,
  setCurrentLanguage,
  setAppBarOpen,
} = commonSlice.actions;
export const selectTableLoadingState = (state: RootState) =>
  state.common.isTableLoading;
export const selectLanguages = (state: RootState) => state.common.languages;
export const selectButtonLoadingState = (state: RootState) =>
  state.common.isButtonLoading;
export const selectCurrentLanguage = (state: RootState) =>
  state.common.currentLanguage;
export const selectTranslations = (state: RootState) =>
  state.common.translations;
export const selectAppBarOpenState = (state: RootState) =>
  state.common.isAppBarOpen;

export default commonSlice.reducer;
