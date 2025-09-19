import { Box } from "@mui/material";
import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { reviewStates } from "resources/index";
import BasicAutocomplete from "shared/ui/AutoComplete";
import BasicSelect from "shared/ui/Select";
import TextInput from "shared/ui/TextInput";
import { IProperty } from "store/interface/property";
import { getAllProperties, selectAllProperties } from "store/slices/property";
import { AppDispatch } from "store/store";

const ratingInputStyles = {
  "& .MuiFormHelperText-root": {
    position: "absolute",
    left: 1,
    top: 35,
    zIndex: 10,
  },
};

const ratingInputRules = {
  min: { value: 0, message: "Minimum rating is 0" },
  max: { value: 10, message: "Maximum rating is 10" },
};

const Filter = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { setValue, getValues } = useFormContext();
  const propertiesList = useSelector(selectAllProperties);

  const fetchProperties = useCallback(
    async (value: string) => {
      await dispatch(getAllProperties(value));
    },
    [dispatch]
  );

  const setPropertyId = () => {
    const property = getValues("filters.property");
    if (property) {
      setValue("filters.property_id", property.id);
    }
  };

  const validateRatingFields = () => {
    const ratingMin = getValues("filters.rating.min");
    const ratingMax = getValues("filters.rating.max");
    if (Number(ratingMin) > Number(ratingMax)) {
      return "Rating Min cant be greater Rating Max";
    }
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <BasicSelect
        size="small"
        name="filters.state"
        label="State"
        options={reviewStates}
        defaultValue=""
      />

      <BasicAutocomplete<IProperty>
        name="filters.property"
        defaultValue={[]}
        inputLabel={"Property"}
        optionLabel="name"
        options={propertiesList || []}
        onChangeCB={setPropertyId}
        size="small"
        async
        fetchFn={fetchProperties}
      />
      <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
        <TextInput
          sx={ratingInputStyles}
          type="number"
          name={`filters.rating.min`}
          defaultValue={"0"}
          startWithZero={true}
          label={"Rating Min"}
          rules={{
            ...ratingInputRules,
            validate: () => validateRatingFields(),
          }}
        />
        -
        <TextInput
          sx={ratingInputStyles}
          type="number"
          name={`filters.rating.max`}
          defaultValue={"10"}
          label={"Rating Max"}
          rules={ratingInputRules}
        />
      </Box>
    </Box>
  );
};

export default Filter;
