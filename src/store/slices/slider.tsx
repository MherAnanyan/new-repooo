import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IBaseEntry } from "shared/hooks/useEntries";
import { RootState } from "store/store";
import { api, API_URL } from "store/utils/apiService";
import thunkOptions from "store/utils/thunkOptions";

export interface IEventSlide {
  id: number;
  price: number;
  link: string;
  start_date: string;
  media_path: string;
  age_restriction: number;
  order: number;
  title: string;
  description: string;
  address: string;
}

export interface IEventSlideDetails {
  id: number;
  link: string;
  desktop_media_path: string;
  mobile_media_path: string;
  tablet_media_path: string;
  video_media_path: string;
  order: number;
  entries: {
    title: string;
    description: string;
    address: string;
    language_id: number;
  }[];
}

export interface IEventSlideEntries extends IBaseEntry {
  title: string;
  description: string;
  address: string;
}

export interface IAddEditEventSlide {
  media_path: string;
  order?: number;
  link: string;
  entries: IEventSlideEntries[];
  event: Event;
}

export interface IEditSliderOrdering {
  ordering: { id: number; order: number }[];
}

export interface IEventSliderState {
  sliderData: IEventSlideDetails[];
}

const initialState: IEventSliderState = {
  sliderData: [],
};

const name = "slider";

export const getSliderData = createAsyncThunk(
  `${name}/getSliderData`,
  async () =>
    (await api.get(`${API_URL}/Slider/WithEntries`))
      .data as IEventSlideDetails[],
  thunkOptions
);

export const getSliderDataByID = createAsyncThunk(
  `${name}/getSliderDataByID`,
  async (id: number) =>
    (await api.get(`${API_URL}/Slider/${id}`)).data as IEventSlideDetails,
  thunkOptions
);

export const addSliderItem = createAsyncThunk(
  `${name}/slider`,
  async (body: IAddEditEventSlide) =>
    (await api.post(`${API_URL}/Slider`, body)).data,
  thunkOptions
);

export const editSliderItem = createAsyncThunk(
  `${name}/slider`,
  async ({ id, body }: { id: number; body: IAddEditEventSlide }) =>
    (await api.put(`${API_URL}/Slider/${id}`, body)).data,
  thunkOptions
);

export const editSliderOrdering = createAsyncThunk(
  `${name}/editSliderOrdering`,
  async (body: IEditSliderOrdering) =>
    (await api.patch(`${API_URL}/Slider/Ordering`, body)).data,
  thunkOptions
);

export const uploadSliderMedia = createAsyncThunk(
  `${name}/uploadSliderMedia`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (
      await api.post(`${API_URL}/Slider/upload/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,
  thunkOptions
);

export const deleteSlider = createAsyncThunk(
  `${name}/deleteSlider`,
  async (id: number) => (await api.delete(`${API_URL}/Slider/${id}`)).data,
  thunkOptions
);

const eventSliderSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getSliderData.fulfilled, (state, action) => {
      state.sliderData = action.payload;
    });
  },
});

export const selectEventSlider = (state: RootState) => state.slider.sliderData;
export default eventSliderSlice.reducer;
