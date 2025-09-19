import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { IGridRequest, IGridResponse } from "store/interface";
import thunkOptions from "store/utils/thunkOptions";
import { api, API_URL } from "store/utils/apiService";

import { RootState } from "store/store";
import {
  IAddEvent,
  IEvent,
  IEventCategory,
  IEventGridRes,
  IEventInitialState,
  IEventOrganization,
  IEventOrganizationGridRes,
  IEventOrganizationRequest,
  IFindAllEventList,
  ISearchExternalEvents,
  IUpdateEvent,
  IUpdateEventCategory,
  IUpdateEventState,
} from "store/interface/event";
import { IOrganizationStateUpdate } from "store/interface/organization";
import { IEditSliderOrdering } from "./slider";
import {
  IExternalEventGridRes,
  IUpdateExternalEvent,
} from "store/interface/externalEvent";
import { EExternalEventState } from "store/enums";

const initialState: IEventInitialState = {
  events: [],
  event_healthy: false,
  event_category_list: [],
  event_categories: [],
  event_details: null,
  event_organizations: [],
  external_events: [],
};

const name = "event";

export const getEventsGrid = createAsyncThunk(
  `${name}/getEventsGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Event/grid`, body))
      .data as IGridResponse<IEventGridRes>,
  thunkOptions
);

export const getExternalEventsGrid = createAsyncThunk(
  `${name}/getExternalEventsGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Event/Grid-External`, body))
      .data as IGridResponse<IExternalEventGridRes>,
  thunkOptions
);

export const getAllEventOrganizations = createAsyncThunk(
  `${name}/getAllEventOrganizations`,
  async (search?: string) =>
    (await api.get(`${API_URL}/Event-Organization`, { params: { search } }))
      .data,
  thunkOptions
);

export const getEventOrganizationsGrid = createAsyncThunk(
  `${name}/getEventOrganizationsGrid`,
  async (body: IGridRequest) =>
    (await api.post(`${API_URL}/Event-Organization/grid`, body))
      .data as IGridResponse<IEventOrganizationGridRes>,
  thunkOptions
);

export const getEventOrganizationById = createAsyncThunk(
  `${name}/getEventOrganizationById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Event-Organization/${id}`))
      .data as IEventOrganization,
  thunkOptions
);

export const addEventOrganization = createAsyncThunk(
  `${name}/addEventOrganization`,
  async (body: IEventOrganizationRequest) =>
    (await api.post(`${API_URL}/Event-Organization`, body)).data,

  thunkOptions
);

export const removeEventOrganization = createAsyncThunk(
  `${name}/removeEventOrganization`,
  async (id: number) => {
    await api.delete(`${API_URL}/Event-Organization/${id}`);
  },
  thunkOptions
);

export const updateEventOrganization = createAsyncThunk(
  `${name}/updateEventOrganization`,
  async ({ id, body }: { body: IEventOrganizationRequest; id: number }) =>
    (await api.put(`${API_URL}/Event-Organization/${id}`, body)).data,
  thunkOptions
);

export const updateEventOrganizationState = createAsyncThunk(
  `${name}/updateEventOrganizationState`,
  async (body: IOrganizationStateUpdate) =>
    (
      await api.put(
        `${API_URL}/Event-Organization/State/${body.id}/${body.state}`
      )
    ).data,
  thunkOptions
);

export const getAllEvents = createAsyncThunk(
  `${name}/getAllEvents`,
  async ({
    search,
    id,
    organization_id,
  }: {
    search?: string;
    id?: number;
    organization_id?: number;
  }) =>
    (
      await api.get(`${API_URL}/Event`, {
        params: { search, id, organization_id },
      })
    ).data as IFindAllEventList[],
  thunkOptions
);

export const getAllExternalEvents = createAsyncThunk(
  `${name}/getAllExternalEvents`,
  async (payload: ISearchExternalEvents) =>
    (await api.post(`${API_URL}/Event/External/Search/List`, payload))
      .data as IFindAllEventList[],
  thunkOptions
);

export const getEventById = createAsyncThunk(
  `${name}/getEventById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Event/${id}`)).data as IEvent,
  thunkOptions
);

export const getExternalEventById = createAsyncThunk(
  `${name}/getExternalEventById`,
  async (id: number) =>
    (await api.get(`${API_URL}/Event/External/${id}`)).data as IEvent,
  thunkOptions
);

export const addEvent = createAsyncThunk(
  `${name}/addEvent`,
  async (body: IAddEvent) => (await api.post(`${API_URL}/Event`, body)).data,

  thunkOptions
);

export const deleteEvent = createAsyncThunk(
  `${name}/deleteEvent`,
  async (id: number) => (await api.delete(`${API_URL}/Event/${id}`)).data,

  thunkOptions
);

export const editEvent = createAsyncThunk(
  `${name}/editEvent`,
  async (body: IUpdateEvent) =>
    (await api.put(`${API_URL}/Event/${body.id}`, body.formData)).data,
  thunkOptions
);

export const updateExternalEvent = createAsyncThunk(
  `${name}/editEvent`,
  async (body: IUpdateExternalEvent) =>
    (await api.put(`${API_URL}/Event/External/${body.id}`, body.formData)).data,
  thunkOptions
);

export const updateEventState = createAsyncThunk(
  `${name}/editEvent`,
  async (body: IUpdateEventState) =>
    (await api.put(`${API_URL}/Event/State/${body.id}`, { state: body.state }))
      .data,
  thunkOptions
);

export const uploadEventMedia = createAsyncThunk(
  `${name}/uploadEventMedia`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (
      await api.post(`${API_URL}/Event/upload/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,
  thunkOptions
);

export const uploadExternalEventMedia = createAsyncThunk(
  `${name}/uploadExternalEventMedia`,
  async ({ id, body }: { body: FormData; id: number }) =>
    (
      await api.post(`${API_URL}/Event/Upload/External/${id}`, body, {
        headers: { "Content-Type": "multipart/form-data" },
      })
    ).data,
  thunkOptions
);

export const getEventHealth = createAsyncThunk(
  `${name}/health`,
  async () => (await api.get(`${API_URL}/health/Event`)).data,
  thunkOptions
);

export const deleteEventImages = createAsyncThunk(
  `${name}/deleteEventImages`,
  async (ids: number[]) => {
    await api.delete(`${API_URL}/Event/media/images?${ids}`);
  },
  thunkOptions
);

export const deleteExternalEventImages = createAsyncThunk(
  `${name}/deleteExternalEventImages`,
  async (ids: number[]) => {
    await api.delete(`${API_URL}/Event/Media/External/Images?${ids}`);
  },
  thunkOptions
);

export const getEventCategoriesTranslated = createAsyncThunk(
  `${name}/getEventCategoriesTranslated`,
  async ({ language_id, main }: { language_id: number; main: boolean }) =>
    (await (
      await api.get(`${API_URL}/Event-Category/Translated?main=${main}`, {
        headers: { ln: language_id },
      })
    ).data) as IEventCategory[],
  thunkOptions
);

export const getEventCategories = createAsyncThunk(
  `${name}/getEventCategories`,
  async () =>
    (await (
      await api.get(`${API_URL}/Event-Category`)
    ).data) as IEventCategory[],
  thunkOptions
);

export const editEventCategoryOrdering = createAsyncThunk(
  `${name}/editSliderOrdering`,
  async (body: IEditSliderOrdering) =>
    (await api.patch(`${API_URL}/Event-Category/Ordering`, body)).data,
  thunkOptions
);

export const removeEventCategory = createAsyncThunk(
  `${name}/removeEventCategory`,
  async (id: number) => {
    await api.delete(`${API_URL}/Event-Category/${id}`);
  },
  thunkOptions
);

export const updateEventCategory = createAsyncThunk(
  `${name}/updateEventCategory`,
  async ({ id, body }: { body: IUpdateEventCategory; id: number }) =>
    (await api.put(`${API_URL}/Event-Category/${id}`, body)).data,
  thunkOptions
);

export const AddEventCategory = createAsyncThunk(
  `${name}/AddEventCategory`,
  async (body: IUpdateEventCategory) =>
    (await api.post(`${API_URL}/Event-Category`, body)).data,
  thunkOptions
);

export const updateExternalEventState = createAsyncThunk(
  `${name}/updateExternalEventState`,
  async (body: { state: EExternalEventState; id: number }) =>
    (
      await api.put(`${API_URL}/Event/External/State/${body.id}`, {
        state: body.state,
      })
    ).data,
  thunkOptions
);

const eventSlice = createSlice({
  name,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAllEvents.fulfilled, (state, action) => {
      state.events = action.payload;
    });
    builder.addCase(getAllExternalEvents.fulfilled, (state, action) => {
      state.external_events = action.payload;
    });
    builder.addCase(getEventHealth.fulfilled, (state) => {
      state.event_healthy = true;
    });
    builder.addCase(getEventHealth.rejected, (state) => {
      state.event_healthy = false;
    });
    builder.addCase(
      getEventCategoriesTranslated.fulfilled,
      (state, { payload }) => {
        state.event_category_list = payload;
      }
    );
    builder.addCase(getEventById.fulfilled, (state, { payload }) => {
      state.event_details = payload;
    });
    builder.addCase(getEventCategories.fulfilled, (state, { payload }) => {
      state.event_categories = payload;
    });
    builder.addCase(
      getAllEventOrganizations.fulfilled,
      (state, { payload }) => {
        state.event_organizations = payload;
      }
    );
  },
});

export const selectAllEvents = (state: RootState) => state.event.events;
export const selectEventCategoryList = (state: RootState) =>
  state.event.event_category_list;
export const selectEventHealth = (state: RootState) =>
  state.event.event_healthy;
export const selectEventCategories = (state: RootState) =>
  state.event.event_categories;
export const selectEventDetails = (state: RootState) =>
  state.event.event_details;
export const selectAllExternalEvents = (state: RootState) =>
  state.event.external_events;
export const selectEventOrganizations = (state: RootState) =>
  state.event.event_organizations;

export default eventSlice.reducer;
