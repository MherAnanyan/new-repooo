import { Box, Skeleton } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useSelector } from "react-redux";
import { useParams, useLocation, useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import { ILanguage } from "store/interface/common";
import {
  IAddUpdateUnitEntries,
  IPrice,
  IUnitCategory,
  IUnitFacilities,
  IUnitWithEntries,
  IUpdateUnitBeds,
} from "store/interface/unit";
import { addUnit, getUnitById, updateUnit } from "store/slices/unit";
import { getUnitCategories } from "store/slices/unitCategory";
import UnitCategory from "./unitCategory";
import Facilities from "./Facilities";
import Guests from "./Guests";
import UnitInfo from "./UnitInfo";
import BedInfo from "./BedInfo";
import { getBeds } from "store/slices/bed";
import UnitPricing from "./UnitPricing";
import UnitEntries from "./UnitEntries";
import { IUnitFormValues } from "../../interfaces/index.interface";
import { unitFormDefaultValues } from "../../constants";
import UnitRateplan from "./UnitRateplan";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";
import { getFacilityGroupWithFacilities } from "store/slices/facilityGroup";
import { EFacilityType } from "pages/main/booking/facility/enum";

const AddEditUnit = () => {
  const [initialLoading, setInitialLoading] = useState(true);
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location?.state?.action === EFormMode.ADD;
  const unitId: string | undefined = params?.id;
  const propertyId = location?.state?.propertyId;
  const actionTitle = addMode ? "Create Unit" : "Update Unit";
  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);

  const methods = useForm<IUnitFormValues>({
    defaultValues: unitFormDefaultValues,
    mode: "onChange",
  });

  const { reset, control, handleSubmit } = methods;

  const entryData = useEntries<IAddUpdateUnitEntries>({
    onSubmit,
    handleSubmit,
    control,
  });

  async function onSubmit(formData: IUnitFormValues) {
    const notFilledEntries = entryData.getEntries.map((entry) => {
      if (!entry.name) {
        return {
          ...entry,
          name: "N/A",
          id: entry.id,
        };
      }
      return entry;
    });
    const updatedUnitBeds = formData?.unitBeds
      ?.filter((item) => Number(item.quantity) > 0)
      .map((item) => {
        return {
          ...item,
          quantity: Number(item.quantity),
        };
      });
    const updatedPricing = formData.prices.map((i) => {
      return {
        from_date: new Date(i.from_date),
        to_date: new Date(i.to_date),
        amount: i.amount,
        priority: i.priority,
        ...(i?.id ? { id: Number(i.id) } : {}),
      };
    });
    const ratePlans = formData.unitRateplans.map((item) => {
      return {
        ...item,
        discount_percentage: Number(item.discount_percentage),
        guest_count: Number(item.guest_count),
      };
    });

    const updatedChildAges = (formData?.child_max_ages as string[])?.map(
      (item) => Number(item)
    );

    const requestData = {
      property: propertyId,
      unit_category: Number(formData?.unit_category),
      entries: notFilledEntries,
      unit_beds: updatedUnitBeds,
      unit_size: Number(formData?.unit_size),
      bathroom_count: Number(formData?.bathroom_count),
      available_quantity: Number(formData?.available_quantity),
      inner_room_count: Number(formData?.inner_room_count),
      guest_count_adult: Number(formData?.guest_count_adult),
      guest_count_child: Number(formData?.guest_count_child) || null,
      child_max_ages: updatedChildAges,
      facilities: formData?.selectedFacilities?.filter((item) => item),
      base_price: formData.base_price,
      unit_rateplans: ratePlans,
      currency: formData.currency,
      prices: updatedPricing,
    };

    const editModeRequestData = {
      ...requestData,
      available_quantity: Number(formData?.available_quantity),
    };
    dispatch(setButtonLoading(true));

    if (!addMode && unitId) {
      const { meta } = await dispatch(
        updateUnit({ body: editModeRequestData, id: Number(unitId) })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const res = await dispatch(addUnit(requestData));
      if (res?.meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    navigate(-1);
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
  }
  const fetchUnitAndReset = useCallback(async () => {
    if (languages?.length) {
      const updatedBeds: IUpdateUnitBeds[] = [];
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;
      const bedsResponse = await dispatch(getBeds());
      const facilityTypeQuery = new URLSearchParams({
        type: EFacilityType.Unit.toString(),
      }).toString();
      dispatch(getFacilityGroupWithFacilities(facilityTypeQuery));
      if (!addMode && unitId) {
        const { meta, payload } = await dispatch(getUnitById(unitId));
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          setInitialLoading(false);
          return;
        }
        const typedPayload = payload as IUnitWithEntries;
        let prices: IPrice[] = [];

        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        if (bedsResponse?.payload?.length) {
          bedsResponse?.payload?.forEach((bed) => {
            const selectedBed = typedPayload.unit_beds?.find(
              (unitBed) => unitBed.bedId === bed.id
            );
            if (selectedBed) {
              updatedBeds.push({
                id: selectedBed.id,
                bed: bed.id || "",
                quantity: selectedBed.quantity,
              });
            } else {
              return;
            }
          });
        }

        if (typedPayload.prices?.length) {
          prices = typedPayload.prices.map((price) => {
            return {
              ...price,
              to_date: new Date(price.to_date),
              from_date: new Date(price.from_date),
              month: new Date(price.to_date).getMonth(),
              year: new Date(price.to_date),
            };
          });
        }

        const updatedFacilities = (
          typedPayload.facilities as IUnitFacilities[]
        ).map((item) => item.id);
        const updatedChildAges =
          typedPayload?.child_max_ages &&
          JSON.parse(typedPayload?.child_max_ages as string);

        reset({
          property: "",
          unit_category: (typedPayload?.unit_category as IUnitCategory)?.id,
          lang: langId || languages?.[0]?.id,
          unit_size: typedPayload.unit_size,
          bathroom_count: typedPayload?.bathroom_count,
          inner_room_count: typedPayload?.inner_room_count,
          available_quantity: typedPayload?.available_quantity,
          guest_count_adult: typedPayload.guest_count_adult,
          guest_count_child: typedPayload.guest_count_child || "",
          facilities: [],
          currency: typedPayload.currency,
          base_price: typedPayload.base_price,
          selectedFacilities: updatedFacilities,
          unitBeds: updatedBeds,
          entries,
          dialog: unitFormDefaultValues.dialog,
          prices,
          unitRateplans: typedPayload?.unit_rateplans,
          child_max_ages: updatedChildAges,
        });
      } else {
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "", description: "" };
        });
        updatedBeds.push({
          bed: "",
          quantity: 1,
        });
        reset({
          ...unitFormDefaultValues,
          lang: langId || languages?.[0]?.id,
          currency: "",
          unitBeds: updatedBeds,
          entries,
          child_max_ages: ["0"],
        });
      }
    }
    setInitialLoading(false);
  }, [addMode, dispatch, languages, reset, unitId]);

  const init = useCallback(async () => {
    if (languages?.length) {
      const propertyCategory = location?.state?.property_category;

      const unitCategoryQuery = new URLSearchParams({
        property_category_id: propertyCategory,
      }).toString();

      dispatch(getUnitCategories(unitCategoryQuery));
    }
  }, [languages, location?.state?.property_category, dispatch]);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    fetchUnitAndReset();
  }, [fetchUnitAndReset]);

  return (
    <FormProvider {...methods}>
      {initialLoading ? (
        <>
          <Skeleton animation="wave" height={40} width="20%" />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <Skeleton animation="wave" height={134} width="100%" />
            <Skeleton animation="wave" height={134} width="100%" />
            <Skeleton animation="wave" height={180} width="100%" />
            <Skeleton animation="wave" height={180} width="100%" />
            <Skeleton animation="wave" height={240} width="100%" />
            <Skeleton animation="wave" height={180} width="100%" />
            <Skeleton animation="wave" height={180} width="100%" />
          </Box>
        </>
      ) : (
        <>
          <BasicTypography
            title={actionTitle}
            fontWeight="bold"
            fontSize={32}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <UnitCategory />
            <Facilities />
            <Guests />
            <UnitInfo />
            <BedInfo />
            <UnitPricing />
            <UnitRateplan />
            <UnitEntries
              isLoading={isLoading}
              onSubmit={onSubmit}
              actionTitle={actionTitle}
              entryData={entryData}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
            <ButtonLoader
              onClick={handleSubmit(entryData.checkTranslatedDetails)}
              isLoading={isLoading}
            >
              <BasicTypography title="Save" variant="button" />
            </ButtonLoader>
          </Box>
        </>
      )}
    </FormProvider>
  );
};

export default AddEditUnit;
