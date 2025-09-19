import { useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { setSeconds } from "date-fns";
import { useLocation, useNavigate, useParams } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  IAddProperty,
  IProperty,
  IPropertyEntries,
  IPropertyMeals,
  IPropertySpec,
} from "store/interface/property";
import { selectLanguages, setButtonLoading } from "store/slices/common";
import { getCitiesByIds } from "store/slices/city";
import { getCountryById } from "store/slices/country";
import {
  addProperty,
  getPropertyById,
  updateProperty,
} from "store/slices/property";
import AddEditPropertyView from "./AddEditPropertyView";
import { IPropertyFormValues } from "../interface";
import { getSpecifications } from "store/slices/specification";
import { getFacilityGroupWithFacilities } from "store/slices/facilityGroup";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import {
  parseSpecsDataForSubmitting,
  parseSpecificationsForFieldFilling,
} from "../helpers";
import { EFacilityType } from "../../facility/enum";
import { mealTypeList } from "../data/constants";
import useToast from "shared/hooks/useToast";

const defaultAddressData = {
  latitude: "",
  longitude: "",
  country_id: "",
  city_id: "",
  street: "",
  building: "",
  postalCode: "",
  city_name: "",
  country_name: "",
};

const AddEditProperty = () => {
  const { toastSuccess, toastError } = useToast();

  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state?.action === EFormMode.ADD;
  const selectedPropertyCategory = location?.state?.property_category;
  const propertyId: string | undefined = params.id;
  const languages = useSelector(selectLanguages);

  //#region useForm default values
  const methods = useForm<IPropertyFormValues>({
    defaultValues: {
      phone: "",
      email: "",
      address: {
        ...defaultAddressData,
      },
      lang: "",
      entries: null,
      category: "",
      property_category: selectedPropertyCategory,
      specs: [],
      meal_serving: false,
      specType: "",
      facilities: [],
      selectedFacilities: [],
      mealTypeList: [],
      currency: "",
    },
    mode: "onChange",
  });
  //#endregion

  const { reset, control, handleSubmit } = methods;

  const { getEntries } = useEntries<IPropertyEntries>({
    onSubmit,
    handleSubmit,
    control,
  });

  async function onSubmit(formData: IPropertyFormValues) {
    const formattedSpecs = parseSpecsDataForSubmitting(formData.specs);

    dispatch(setButtonLoading(true));
    const notFilledEntries = getEntries.map((entry) => {
      const updatedEntry: IPropertyEntries = {
        name: entry.name || "N/A",
        id: entry.id,
        language_id: entry.language_id,
      };

      if (entry?.description && entry?.description?.trim()) {
        updatedEntry.description = entry?.description;
      }

      return updatedEntry;
    });

    const filteredMeals = formData?.mealTypeList?.filter(
      (m) => Number(m.amount) > 0 || m.included
    );

    if (formData.address.city_id && formData.address.country_id) {
      const requestData: IAddProperty = {
        entries: notFilledEntries,
        phone: formData.phone,
        email: formData.email,
        property_category:
          formData?.property_category || selectedPropertyCategory,
        address: {
          ...formData.address,
          latitude: String(formData.address.latitude),
          longitude: String(formData.address.longitude),
          city_id: formData.address.city_id,
          country_id: formData.address.country_id,
          city_name: formData.address.city_name,
          country_name: formData.address.country_name,
        },
        meal_serving: formData.meal_serving,
        meals: formData.meal_serving ? filteredMeals : [],
        specs: formattedSpecs,
        facilities: formData.selectedFacilities,
        check_in: setSeconds(new Date(formData.check_in), 0),
        check_out: setSeconds(new Date(formData.check_out), 0),
      };
      //update

      if (!addMode && propertyId) {
        const { meta } = await dispatch(
          updateProperty({ body: requestData, id: Number(propertyId) })
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          dispatch(setButtonLoading(false));
          return;
        }

        //create
      } else {
        const res = await dispatch(addProperty(requestData));
        if (res.meta.requestStatus !== ERequestStatus.FULFILLED) {
          dispatch(setButtonLoading(false));
          return;
        }
      }
      navigate(-1);
      toastSuccess("Success");
    } else {
      toastError("Something goes wrong");
    }
    dispatch(setButtonLoading(false));
  }
  //#endregion

  const init = useCallback(async () => {
    if (languages?.length) {
      const facilityTypeQuery = new URLSearchParams({
        type: EFacilityType.Property.toString(),
      }).toString();

      const [specs] = await Promise.all([
        dispatch(getSpecifications()),
        dispatch(getFacilityGroupWithFacilities(facilityTypeQuery)),
      ]);

      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;
      if (!addMode && propertyId) {
        // edit
        const { meta, payload } = await dispatch(
          getPropertyById(Number(propertyId))
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IProperty;

        const cityIdsQuery = new URLSearchParams({
          ids: [typedPayload?.address.city_id]?.toString(),
        }).toString();

        const cityPayload = await dispatch(getCitiesByIds(cityIdsQuery));
        const currentCity = cityPayload?.payload?.[0];

        const countryPayload = await dispatch(
          getCountryById(typedPayload?.address.country_id as number)
        );
        const currentCountry = countryPayload?.payload;

        const selectedFacilitiesIds = typedPayload.facilities.map(
          (fac) => fac.id
        );

        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        const formattedSpecsList: IPropertySpec[] = [];

        specs?.payload.forEach((m) => {
          const hasPropertySpec = typedPayload?.specs.find(
            (i) => i?.specification?.id === m.id
          );
          if (hasPropertySpec) {
            formattedSpecsList.push(hasPropertySpec);
          } else {
            formattedSpecsList.push({ ...m, specification: m.id });
          }
        });

        const formattedSpecs =
          parseSpecificationsForFieldFilling(formattedSpecsList);

        const formattedMealTypeList: IPropertyMeals[] = [];

        mealTypeList.forEach((m) => {
          const hasPropertyMealOfThatType = typedPayload.meals.find(
            (i) => i.type === m.type
          );
          if (hasPropertyMealOfThatType) {
            formattedMealTypeList.push({
              ...hasPropertyMealOfThatType,
              currency: typedPayload.meals?.[0]?.currency || "",
            });
          } else {
            formattedMealTypeList.push({
              ...m,
              currency: typedPayload.meals?.[0]?.currency || "",
            });
          }
        });

        //#region set  property details data
        reset({
          lang: langId || languages?.[0]?.id,
          address: {
            ...payload.address,
          },
          property_category: typedPayload.property_category,
          entries,
          meal_serving: typedPayload.meal_serving,
          phone: typedPayload.phone,
          email: typedPayload.email,
          specs: formattedSpecs,
          selectedFacilities: selectedFacilitiesIds,
          check_in: new Date(typedPayload?.check_in),
          check_out: new Date(typedPayload?.check_out),
          mealTypeList: formattedMealTypeList,
          currency: typedPayload.meals?.[0]?.currency || "",
          city: currentCity,
          country: currentCountry,
        });
        //#endregion
      } else {
        const formattedSpecs = parseSpecificationsForFieldFilling(
          specs?.payload
        );

        //create
        //#region set form default values
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "", description: "" };
        });
        reset({
          address: { ...defaultAddressData },
          lang: langId || languages?.[0]?.id,
          entries,
          specs: formattedSpecs,
          specType: "",
          selectedFacilities: [],
          meal_serving: false,
          email: "",
          phone: "",
          mealTypeList: [],
          currency: "",
        });
        //#endregion
      }
    }
  }, [languages, dispatch, addMode, propertyId, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <AddEditPropertyView
        onSubmit={handleSubmit(onSubmit)}
        mode={location.state?.action}
      />
    </FormProvider>
  );
};

export default AddEditProperty;
