import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { propertyStateTypes } from "../data/constants";
import { propertyTypes } from "../../unitCategory/data/constants";
import { useDispatch, useSelector } from "react-redux";
import {
  getCountriesListBySearch,
  selectCountries,
} from "store/slices/country";
import {
  getCityBySearch,
  localResetCities,
  selectCities,
} from "store/slices/city";
import { useCallback } from "react";
import { AppDispatch } from "store/store";
import { useFormContext } from "react-hook-form";
import { BasicRangeSlider } from "shared/ui/RangeSlider";
import BasicAutocomplete from "shared/ui/AutoComplete";

const Filter = () => {
  const dispatch = useDispatch<AppDispatch>();
  const countries = useSelector(selectCountries);
  const countryCode = countries?.[0]?.code;
  const cities = useSelector(selectCities);
  const methods = useFormContext();

  const { setValue } = methods;

  const fetchCountry = useCallback(
    async (query) => {
      setValue("filters.city_id", "");
      setValue("city", []);
      dispatch(localResetCities());
      await dispatch(getCountriesListBySearch(query));
    },
    [dispatch, setValue]
  );

  const onCountrySelect = (country) => {
    setValue("filters.country_id", country?.id);
  };

  const fetchCities = useCallback(
    async (query) => {
      await dispatch(
        getCityBySearch({ search: query, countryCode: countryCode })
      );
    },
    [countryCode, dispatch]
  );

  const onCitySelect = (city) => {
    setValue("filters.city_id", city?.id);
  };

  return (
    <>
      <InputField
        size="small"
        name="filters.search"
        label="Search"
        requireFormatValidation={false}
      />
      <BasicSelect
        size="small"
        name="filters.state"
        label="State"
        options={propertyStateTypes}
        defaultValue=""
        clearable
      />
      <BasicSelect
        size="small"
        name="filters.category"
        label="Property category"
        options={propertyTypes}
        defaultValue=""
        clearable
      />
      <BasicAutocomplete
        size="small"
        name="country"
        inputLabel="Country"
        optionLabel="name"
        options={countries}
        defaultValue=""
        async
        fetchFn={fetchCountry}
        onChangeCB={onCountrySelect}
      />
      <BasicAutocomplete
        size="small"
        name="city"
        inputLabel="City"
        optionLabel="name"
        options={cities}
        defaultValue=""
        async
        fetchFn={fetchCities}
        onChangeCB={onCitySelect}
      />
      <BasicRangeSlider min={0} max={10} name={"filters.avg_rating"} />
    </>
  );
};

export default Filter;
