import { useCallback, useState } from "react";
import { AsyncThunk } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { defaultGridValues } from "resources/index";
import {
  setTableLoading,
  selectTableLoadingState,
  selectCurrentLanguage,
} from "store/slices/common";
import { ERequestStatus } from "store/enums";
import { IGridFilter, IGridRequest, IGridResponse } from "store/interface";
import { useAsyncDispatch } from "./useAsyncDispatch";

const useTableFetch = <T>({
  fetchFunction,
  watch,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fetchFunction: AsyncThunk<IGridResponse<T>, IGridRequest, any>;
  watch: () => IGridRequest;
}) => {
  const dispatch = useAsyncDispatch();
  const [data, setData] = useState<IGridResponse<T>>(defaultGridValues);

  const [error, setError] = useState<null>(null);
  const isTableLoading = useSelector(selectTableLoadingState);
  const currentLanguage = useSelector(selectCurrentLanguage);

  const fetchData = useCallback(
    async (otherParams?: IGridRequest) => {
      if (currentLanguage) {
        dispatch(setTableLoading(true));
        const requestParams = { ...watch(), ...otherParams };
        Object.keys(requestParams.filters as IGridFilter).forEach((key) => {
          if (!requestParams?.filters?.[key]) {
            delete requestParams?.filters?.[key];
          }
        });

        const { meta, payload } = await dispatch(fetchFunction(requestParams));

        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          setError(meta);
          dispatch(setTableLoading(false));
          return;
        }
        const typedPayload = payload as IGridResponse<T>;
        setData(typedPayload);
        dispatch(setTableLoading(false));
      }
    },
    [currentLanguage, dispatch, watch, fetchFunction]
  );

  return { gridResponseData: data, error, fetchData, isTableLoading };
};

export default useTableFetch;
