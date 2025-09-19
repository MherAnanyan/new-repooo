import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import AdvancedFiltersView from "./AdvancedFiltersView";

const AdvancedFilters = ({ children, fetchData, onChangeCB }) => {
  const [open, setOpen] = useState(false);

  const methods = useFormContext();
  const { watch, reset } = methods;

  const resetFilters = () => {
    reset({ ...defaultFilterValues });
    fetchData({ ...watch() });
    setTimeout(() => {
      setOpen(false);
    }, 100);
  };

  const applyFilters = (data) => {
    methods.setValue("pageNumber", 1);
    onChangeCB?.(data);
    fetchData({ ...watch(), pageNumber: 1 });
    setTimeout(() => {
      setOpen(false);
    }, 100);
  };

  return (
    <AdvancedFiltersView
      open={open}
      setOpen={setOpen}
      children={children}
      applyFilters={applyFilters}
      resetFilters={resetFilters}
    />
  );
};

export default AdvancedFilters;
