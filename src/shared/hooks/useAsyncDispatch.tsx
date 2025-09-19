import { isPlainObject, ThunkAction } from "@reduxjs/toolkit";
import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { ELocalStorage, ERequestStatus } from "store/enums";
import { localLogout, refreshToken } from "store/slices/auth";
import { AppDispatch } from "store/store";

export const useAsyncDispatch = () => {
  const dispatchRedux = useDispatch<AppDispatch>();

  const dispatch = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (action: any) => {
      if (isPlainObject(action)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        dispatchRedux(action as ThunkAction<unknown, unknown, unknown, any>);
      } else {
        const initialActionThunk = await dispatchRedux(action);
        const { meta, error } = initialActionThunk;
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          if (error?.data?.message === "user_not_found") {
            dispatchRedux(localLogout());
            return initialActionThunk;
          }
          if (error.status === 401) {
            const data = {
              refreshToken:
                localStorage.getItem(ELocalStorage.RefreshToken) || "",
            };
            const refreshTokenThunk = await dispatchRedux(refreshToken(data));
            if (
              refreshTokenThunk.meta.requestStatus === ERequestStatus.FULFILLED
            ) {
              const retryAction = await dispatchRedux(action);
              return retryAction;
            } else {
              dispatchRedux(localLogout());
            }
          }
          return initialActionThunk;
        } else {
          return initialActionThunk;
        }
      }
    },
    [dispatchRedux]
  );

  return dispatch;
};
