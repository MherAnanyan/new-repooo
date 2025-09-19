import Grid from "@mui/material/Grid2";
import { Dispatch, SetStateAction, useCallback, useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { useSelector } from "react-redux";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ICity } from "store/interface/city";
import { ICountry } from "store/interface/country";
import {
  getCityBySearch,
  localResetCities,
  selectCities,
} from "store/slices/city";
import {
  getCountriesListBySearch,
  selectCountries,
} from "store/slices/country";
import FileDownloadDoneIcon from "@mui/icons-material/FileDownloadDone";

interface IProps {
  isLocationSelected: number;
  setModalOpen: Dispatch<SetStateAction<boolean>>;
}
const PropertyAddressComponent = (props: IProps) => {
  const { isLocationSelected, setModalOpen } = props;

  const selectedLocationIcon = useMemo(() => {
    return isLocationSelected ? <FileDownloadDoneIcon /> : "";
  }, [isLocationSelected]);

  const dispatch = useAsyncDispatch();

  const cities = useSelector(selectCities);
  const countries = useSelector(selectCountries);
  const { setValue, getValues } = useFormContext();
  const countryId: number = getValues("country.id");
  const countryCode: number = getValues("country.code");

  const fetchCities = useCallback(
    async (query) => {
      dispatch(localResetCities());
      await dispatch(
        getCityBySearch({ search: query, countryCode: countryCode })
      );
    },
    [countryCode, dispatch]
  );

  const resetCities = useCallback(() => {
    setValue("address.city_id", "");
    setValue("address.city_name", "");
    setValue("city", []);
    dispatch(localResetCities());
  }, [dispatch, setValue]);

  const onCitySelect = useCallback(
    (city) => {
      setValue("address.city_id", city?.id);
      setValue("address.city_name", city?.name);
    },
    [setValue]
  );

  const fetchCountry = useCallback(
    async (query) => {
      await dispatch(getCountriesListBySearch(query));
    },
    [dispatch]
  );

  const onCountrySelect = useCallback(
    (country) => {
      resetCities();
      setValue("address.country_id", country?.id);
      setValue("address.country_name", country?.name);
    },
    [resetCities, setValue]
  );

  const PropertyAddress = useMemo(() => {
    return (
      <StyledSection title="Address">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <BasicAutocomplete<ICountry>
              name={"country"}
              defaultValue={[]}
              inputLabel={"Countries"}
              onChangeCB={onCountrySelect}
              optionLabel="name"
              options={countries || []}
              size="small"
              rules={requiredRules}
              async
              fetchFn={fetchCountry}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <BasicAutocomplete<ICity>
              name={`city`}
              defaultValue={[]}
              inputLabel={"Cities"}
              optionLabel="name"
              options={cities || []}
              size="small"
              rules={requiredRules}
              disabled={!countryId}
              onChangeCB={onCitySelect}
              async
              fetchFn={fetchCities}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <InputField
              name={"address.street"}
              label={"Street"}
              rules={{ ...requiredRules, ...requiredCharacterLength }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <InputField
              name={"address.building"}
              label={"Building"}
              rules={{ ...requiredRules, ...requiredCharacterLength }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <InputField
              name={"address.postalCode"}
              label={"Postal Code"}
              rules={{ ...requiredRules, ...requiredCharacterLength }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ButtonLoader
              onClick={() => setModalOpen(true)}
              isLoading={false}
              variant="text"
              endIcon={selectedLocationIcon}
            >
              <BasicTypography title="Select Property Location" />
            </ButtonLoader>
          </Grid>
        </Grid>
      </StyledSection>
    );
  }, [
    cities,
    countries,
    countryId,
    fetchCities,
    fetchCountry,
    onCitySelect,
    onCountrySelect,
    selectedLocationIcon,
    setModalOpen,
  ]);
  return { PropertyAddress };
};

export default PropertyAddressComponent;
