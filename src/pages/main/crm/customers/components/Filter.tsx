import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "store/store";
import { ECustomerRegisteredState } from "store/enums";
import { useCallback, useEffect, useState } from "react";
import {
  getCustomerGroups,
  selectCustomerGroups,
} from "store/slices/customerGroup";
import useTranslation from "shared/hooks/useTranslation";
import ButtonLoader from "shared/ui/ButtonLoader";
import { useFormContext } from "react-hook-form";
import { Typography } from "@mui/material";
import { exportExcelCustomers } from "store/slices/customer";
import { customerStateList } from "../data/constants";

const customerRegisteredStateList = [
  { id: ECustomerRegisteredState.Guest, name: "Guest" },
  { id: ECustomerRegisteredState.Registered, name: "Registered" },
];

const Filter = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const { watch } = useFormContext();

  const filters = watch("filters");
  const disableExportBtn =
    !filters ||
    Object.values(filters).every(
      (value) => value === undefined || value === null || value === ""
    );
  const customerGroups = useSelector(selectCustomerGroups);

  const init = useCallback(async () => {
    await dispatch(getCustomerGroups());
  }, [dispatch]);

  const handleExport = async () => {
    setLoading(true);
    const filters = watch("filters");

    const formData = {
      ...(filters.search ? { search: filters.search } : {}),
      state: filters.state,
      ...(filters.registered_state
        ? { registered_state: filters.registered_state }
        : {}),
      ...(filters.group ? { group: filters.group } : {}),
    };

    const action = await dispatch(exportExcelCustomers(formData));
    if (exportExcelCustomers.fulfilled.match(action)) {
      const blob = new Blob([action.payload], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `customers-report.xlsx`;
      link.click();

      window.URL.revokeObjectURL(url);
    } else {
      console.error("Failed to download the file", action.payload);
    }

    setLoading(false);
  };

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <InputField
        size="small"
        name="filters.search"
        label={t("Search")}
        requireFormatValidation={false}
      />
      <BasicSelect
        size="small"
        name="filters.state"
        label={t("State")}
        options={customerStateList}
        defaultValue=""
        clearable
      />
      <BasicSelect
        size="small"
        name="filters.registered_state"
        label={t("Registered State")}
        options={customerRegisteredStateList}
        defaultValue=""
        clearable
      />
      {customerGroups?.length > 0 && (
        <BasicSelect
          size="small"
          name="filters.group"
          labelProp="title"
          label={t("Group")}
          options={customerGroups}
          defaultValue=""
          clearable
        />
      )}
      <ButtonLoader
        disabled={disableExportBtn}
        isLoading={loading}
        onClick={handleExport}
      >
        <Typography>Export Excel</Typography>
      </ButtonLoader>
    </>
  );
};

export default Filter;
