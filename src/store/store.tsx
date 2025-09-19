import { configureStore, Action } from "@reduxjs/toolkit";
import combinedReducers from "./slices";
import { IStoreInitialState } from "./interface";

const rootReducer = (state: IStoreInitialState | undefined, action: Action) => {
  if (action.type === "auth/localLogout") {
    state = undefined;
  }
  return combinedReducers(state, action as never);
};

const store = configureStore({
  reducer: rootReducer,

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["reservation/exportReservationExcel/fulfilled"],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export { store };
