import { IBookingLog } from "store/interface/booking-log";
import { columns } from "./data/column";
import { useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import { IGridRequest } from "store/interface";
import { getBookingLogGrid } from "store/slices/bookingLog";
import Filter from "./components/Filter";

const BookingLogs = () => {
  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IBookingLog>({
    fetchFunction: getBookingLogGrid,
    watch,
  });

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IBookingLog>
        tableTitle={"Booking Log"}
        columns={columns}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter={<Filter />}
        showSearch={false}
      />
    </FormProvider>
  );
};

export default BookingLogs;
