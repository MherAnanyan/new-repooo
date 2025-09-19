import { useEffect, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ERequestStatus } from "store/enums";
import { selectCurrentLanguage, setTableLoading } from "store/slices/common";

const useTableLanguageUpdate = (fetchDataAction, watch) => {
  const dispatch = useDispatch();
  const language = useSelector(selectCurrentLanguage);
  const [tableData, setTableData] = useState([]);

  const fetchData = useCallback(async () => {
    if (language) {
      dispatch(setTableLoading(true));
      const { meta, payload } = await dispatch(
        fetchDataAction(watch("filters"))
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setTableLoading(false));

        return;
      }
      dispatch(setTableLoading(false));
      setTableData(payload);
    }
  }, [dispatch, fetchDataAction, language, watch]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { tableData, fetchData };
};

export default useTableLanguageUpdate;
