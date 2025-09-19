import { Info } from "@mui/icons-material";
import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { addDays, formatISO } from "date-fns";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { formatNumberToDecimal, setTimeFromDate } from "shared/helpers";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import useToast from "shared/hooks/useToast";
import BasicAutocomplete from "shared/ui/AutoComplete";
import BasicDatePicker from "shared/ui/BasicDatePicker";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ERequestStatus, ERoommateType, ESortDir } from "store/enums";
import { IGridResponse } from "store/interface";
import { ICustomerAutocompleteInfo } from "store/interface/customer";
import { IProperty } from "store/interface/property";
import { IRoomMates } from "store/interface/reservation";
import {
  ICalculatePriceRequest,
  ICalculatePriceResponse,
  IUnit,
} from "store/interface/unit";
import { getCustomer, selectCustomerFullInfo } from "store/slices/customer";
import { getAllProperties, selectAllProperties } from "store/slices/property";
import { addReservation } from "store/slices/reservation";
import { calculatePrice, getUnitGrid } from "store/slices/unit";
import { AppDispatch } from "store/store";

interface IFormValues {
  filters: {
    property: IProperty | null;
    property_id: string;
    unit_id: string | number;
  };
  contact_type: number;
  contact: string | number;
  unit: number | string;
  from_date: string | Date;
  to_date: string | Date;
  note: string;
  customer_id: number | null;
  roommates: IRoomMates[];
  customer: ICustomerAutocompleteInfo;
  breakfast_included: boolean;
  guest_count: number | string;
  breakfast: boolean;
}

const gridDefaultValues = {
  pageNumber: 1,
  pageSize: 50,
  sorting: { orderBy: "", dir: ESortDir.DESC },
  filters: { property_id: "" },
};

const roommatesList = [
  { id: ERoommateType.Adult, name: "Adult" },
  { id: ERoommateType.Child, name: "Child" },
];

const defaultRoomMatesValues = [
  { firstName: "", lastName: "", type: "", document_number: "" },
];

const getContactType = (value) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\d+$/;

  if (emailPattern.test(value)) return 2;
  if (phonePattern.test(value)) return 1;
  return 0;
};

const disableDaysCount = 2;

export const AddReservation = () => {
  const { toastSuccess, toastError } = useToast();

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const propertiesList = useSelector(selectAllProperties);
  const customerInfoList = useSelector(selectCustomerFullInfo);

  const [calculatedPrice, setCalculatedPrice] =
    useState<ICalculatePriceResponse | null>();
  const decimalTotalAmount = formatNumberToDecimal(
    Number(calculatedPrice?.amount)
  );

  const [calculateLoading, setCalculateLoading] = useState(false);
  const [unitList, setUnitList] = useState<IUnit[] | []>([]);

  const methods = useForm<IFormValues>({
    defaultValues: {
      filters: { property: null },
      unit: "",
      contact_type: 0,
      contact: "",
      from_date: addDays(new Date(), disableDaysCount),
      to_date: addDays(new Date(), disableDaysCount + 1),
      customer_id: null,
      roommates: defaultRoomMatesValues,
      breakfast_included: false,
    },
  });

  const {
    watch,
    reset,
    control,
    handleSubmit,
    trigger,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = methods;

  const allRoommateFields = useWatch({ control, name: "roommates" });

  const customerState = useWatch({ control, name: "customer" });

  const selectedUnitId = useWatch({ control, name: "unit" });

  const hookFormState = watch();
  const property = hookFormState?.filters?.property;
  const isGuestCountHasError = errors?.guest_count;
  const propertyId = property?.id;
  const unitId = hookFormState?.unit;
  const selectedUnit = unitList?.find((item) => item?.id === selectedUnitId);
  const fromDate = hookFormState?.from_date;
  const toDate = hookFormState?.to_date;
  const showRoomMate = fromDate && toDate;
  const guestCount = getValues("guest_count");
  const breakfastInfo = property?.meal_serving
    ? ``
    : "No Breakfast in this property";

  const validateContact = (value) => {
    const contact_type = getContactType(value);
    if (!contact_type) {
      return "Contact should be a valid email or phone number";
    }
    return true;
  };

  const validateGuestCount = (value) => {
    const adult = Number(selectedUnit?.guest_count_adult);
    const guestCount = Number(adult);
    const isValueHigherThenGuests = value > guestCount;
    if (isValueHigherThenGuests) {
      return "Guest count should not be higher than unit guest count";
    }
    return true;
  };

  const handleContactChange = (value) => {
    const contact_type = getContactType(value);
    trigger("contact");
    setValue("contact_type", contact_type);
  };

  const onCustomerSelect = (data) => {
    if (data) {
      const contacts = data?.contacts?.[0];
      const contactType = getContactType(contacts?.contactVal);
      reset({
        ...watch(),
        customer_id: data?.id,
        contact_type: contactType,
        contact: contacts?.contactVal,
      });
    }
  };

  const isOptionDisabled = useCallback(
    (option) => {
      const roomAdultCount = allRoommateFields?.filter(
        (item) => item?.type === ERoommateType.Adult
      )?.length;

      const roomChildCount = allRoommateFields?.filter(
        (item) => item?.type === ERoommateType.Child
      )?.length;

      if (
        option?.id === ERoommateType.Adult &&
        roomAdultCount >= Number(selectedUnit?.guest_count_adult)
      ) {
        return true;
      }
      if (
        option?.id === ERoommateType.Child &&
        roomChildCount >= Number(selectedUnit?.guest_count_child)
      ) {
        return true;
      }

      return false;
    },
    [
      allRoommateFields,
      selectedUnit?.guest_count_adult,
      selectedUnit?.guest_count_child,
    ]
  );

  const fetchProperties = useCallback(
    async (value: string) => {
      await dispatch(getAllProperties(value));
    },
    [dispatch]
  );

  const getUnitByProperty = useCallback(
    async (data: IProperty) => {
      if (!data) {
        return;
      }
      setCalculatedPrice({ amount: "", currency: "", id: "" });

      const { id } = data;
      if (id) {
        const { payload } = await dispatch(
          getUnitGrid({ ...gridDefaultValues, filters: { property_id: id } })
        );

        setUnitList((payload as IGridResponse<IUnit>)?.data);
      }
    },
    [dispatch]
  );

  const resetUnitValues = useCallback(() => {
    if (!propertyId) {
      reset({
        ...watch(),
        unit: "",
        contact_type: 0,
        roommates: defaultRoomMatesValues,
      });
    }
  }, [watch, propertyId, reset]);

  const onSubmit = async (formData: IFormValues) => {
    const isRoommatesCountEqualGuestCount =
      formData?.roommates?.length === Number(formData?.guest_count);

    if (!isRoommatesCountEqualGuestCount) {
      return toastError("Guest count should be equal to room mate count");
    }

    const customerId = customerState ? formData?.customer_id : null;
    const updatedCheckInDate = setTimeFromDate(
      property?.check_in,
      formData.from_date
    );
    const updatedCheckOutDate = setTimeFromDate(
      property?.check_out,
      formData.to_date
    );

    const requestData = {
      from_date: updatedCheckInDate,
      to_date: updatedCheckOutDate,
      note: formData.note,
      unit: selectedUnitId,
      customer_id: customerId,
      roommates: formData.roommates,
      contact_type: formData.contact_type,
      contact: formData.contact,
      guest_count: Number(formData.guest_count),
      breakfast: formData?.breakfast_included,
    };
    const { meta } = await dispatch(addReservation(requestData));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }
    toastSuccess("Reservation Created");
    navigate(-1);
  };

  const shouldDisableFromDate = (date: Date) => {
    return date < addDays(new Date(), 1);
  };

  const shouldDisableToDate = (date: Date) => {
    return date < addDays(new Date(), 2);
  };

  const onFromDateChange = () => {
    const fromDate = getValues("from_date");
    const toDate = addDays(new Date(fromDate), 1);
    setValue("to_date", toDate);
    setCalculatedPrice(null);
  };

  const onToDateChange = () => {
    setCalculatedPrice(null);
    trigger(["from_date", "to_date"]);
  };

  const onCheckChange = () => {
    setCalculatedPrice(null);
  };

  const fetchCustomer = useCallback(
    async (value: string) => {
      const contactType = !isNaN(Number(value)) ? 1 : 2;
      const queryString = new URLSearchParams({
        contact: value,
        contact_type: contactType?.toString(),
      }).toString();
      await dispatch(getCustomer(queryString));
    },
    [dispatch]
  );

  const onCalculatePrice = async () => {
    const start = getValues("from_date");
    const end = getValues("to_date");
    const breakfast = getValues("breakfast_included");

    const requestBody: ICalculatePriceRequest = {
      units: [Number(unitId)],
      from_date: formatISO(new Date(start)),
      to_date: formatISO(new Date(end)),
      breakfast,
      guest_count: Number(guestCount),
    };
    setCalculateLoading(true);
    const { meta, payload } = await dispatch(calculatePrice(requestBody));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      setCalculateLoading(false);

      return;
    }
    setCalculateLoading(false);
    setCalculatedPrice(payload?.[0]);
  };

  const createGuestArray = useMemo(() => {
    if (!guestCount) {
      return [];
    }
    if (isGuestCountHasError) {
      return [];
    }
    return Array.from({ length: Number(guestCount) }, () => ({
      firstName: "",
      lastName: "",
      type: "",
      document_number: "",
    }));
  }, [guestCount, isGuestCountHasError]);

  const onUnitChange = () => {
    setCalculatedPrice({ amount: "", currency: "", id: "" });
    setValue("guest_count", "");
    clearErrors("guest_count");
  };

  const onGuestCountChange = () => {
    trigger("guest_count");
    setCalculatedPrice(null);
  };

  const init = useCallback(() => {
    resetUnitValues();
  }, [resetUnitValues]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          border: "1px solid",
          padding: 2,
          borderRadius: 2,
          borderColor:
            "rgba(var(--mui-palette-common-onBackgroundChannel) / 0.23)",
        }}
        mt={4}
      >
        <BasicTypography title="Add Reservation" sx={{ mb: 2 }} variant="h5" />
        <Grid container spacing={2}>
          <Grid size={12}>
            <Grid container spacing={2}>
              <Grid size={3}>
                <BasicAutocomplete<IProperty>
                  name="filters.property"
                  defaultValue={[]}
                  inputLabel={"Property"}
                  onChangeCB={getUnitByProperty}
                  optionLabel="name"
                  options={propertiesList || []}
                  size="small"
                  async
                  fetchFn={fetchProperties}
                />
              </Grid>
              <Grid size={3}>
                <BasicSelect
                  name="unit"
                  label="Unit"
                  options={unitList}
                  onChangeCB={onUnitChange}
                  size="small"
                  disabled={!propertyId}
                  rules={requiredRules}
                />
              </Grid>
            </Grid>
          </Grid>

          {selectedUnitId && (
            <Grid size={12}>
              <Grid container spacing={2}>
                <Grid size={3}>
                  <BasicDatePicker
                    name={"from_date"}
                    label={"Start"}
                    disablePast
                    width="250px"
                    onChangeCb={onFromDateChange}
                    shouldDisableDate={shouldDisableFromDate}
                  />
                </Grid>
                <Grid size={3}>
                  <BasicDatePicker
                    name={"to_date"}
                    label={"End"}
                    disablePast
                    shouldDisableDate={shouldDisableToDate}
                    width="250px"
                    onChangeCb={onToDateChange}
                    rules={requiredRules}
                  />
                </Grid>
                {property?.meal_serving && (
                  <Grid size={12}>
                    <Grid container spacing={2}>
                      <Grid size={3} sx={{ position: "relative" }}>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            border: 1,
                            padding: 1,
                            borderRadius: 1,
                            borderColor: "var(--mui-palette-neutral-300)",
                          }}
                        >
                          <Info color="action" />
                          <BasicTypography title={breakfastInfo} />
                        </Box>
                      </Grid>

                      <Grid size={3}>
                        <InputField
                          sx={{ height: "100%" }}
                          name={"guest_count"}
                          label={"Guest count"}
                          onChangeCB={onGuestCountChange}
                          rules={{
                            ...requiredRules,
                            ...requiredCharacterLength,
                            min: {
                              value: 1,
                              message: "Minimum guest count is 1",
                            },
                          }}
                          customValidate={(value) => {
                            return validateGuestCount(value);
                          }}
                          type="number"
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                )}
                <Grid size={3}>
                  {property?.meal_serving && (
                    <BasicCheck
                      disabled={!property?.meal_serving}
                      name={`breakfast_included`}
                      label={"Include Breakfast"}
                      onChangeCb={onCheckChange}
                    />
                  )}
                </Grid>
                <Grid size={5}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "start",
                      gap: 2,
                      height: "100%",
                    }}
                  >
                    <Box sx={{ height: "100%" }}>
                      <ButtonLoader
                        onClick={onCalculatePrice}
                        isLoading={calculateLoading}
                        disabled={
                          !hookFormState?.guest_count || !!isGuestCountHasError
                        }
                      >
                        <BasicTypography title="Calculate Price" />
                      </ButtonLoader>
                    </Box>

                    {calculatedPrice?.amount && (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "start",
                        }}
                      >
                        <BasicTypography
                          title="Total Amount"
                          fontSize={14}
                          fontWeight={700}
                        />
                        <BasicTypography
                          title={`${decimalTotalAmount}
                                 ${calculatedPrice?.currency || "AMD"}`}
                          fontSize={16}
                        />
                      </Box>
                    )}
                  </Box>
                </Grid>
                {calculatedPrice?.amount && (
                  <>
                    <Grid size={12}>
                      <Grid container spacing={2}>
                        <Grid size={3}>
                          <BasicAutocomplete<ICustomerAutocompleteInfo>
                            name="customer"
                            defaultValue={[]}
                            inputLabel={"Customer"}
                            optionLabel="fullName"
                            options={customerInfoList || []}
                            onChangeCB={onCustomerSelect}
                            size="small"
                            async
                            fetchFn={fetchCustomer}
                            debounceValueMinLength={4}
                          />
                        </Grid>
                        <Grid size={3}>
                          <InputField
                            name={"contact"}
                            label={"Contact"}
                            onChangeCB={handleContactChange}
                            rules={{
                              ...requiredRules,
                              ...requiredCharacterLength,
                            }}
                            customValidate={(value) => {
                              return validateContact(value);
                            }}
                            disabled={!!customerState}
                          />
                        </Grid>
                      </Grid>
                    </Grid>
                    <Grid size={6}>
                      <InputField name={"note"} label={"Note"} multiline />
                    </Grid>
                    {showRoomMate && createGuestArray?.length && (
                      <>
                        <Grid size={12}>
                          <BasicTypography
                            title="Room Mate"
                            fontSize={18}
                            fontWeight="bold"
                          />
                        </Grid>
                        <Grid size={12}>
                          {createGuestArray?.map((_roomMate, index) => (
                            <Box
                              key={index}
                              sx={{
                                mt: 1,
                                display: "flex",
                                flexDirection: "row",
                                pt: 2,
                              }}
                            >
                              <Grid container spacing={1}>
                                <Grid size={2}>
                                  <BasicSelect
                                    name={`roommates[${index}].type`}
                                    label="Type"
                                    options={roommatesList}
                                    size="small"
                                    rules={requiredRules}
                                    isOptionDisabled={isOptionDisabled}
                                  />
                                </Grid>
                                <Grid size={3}>
                                  <InputField
                                    name={`roommates[${index}].firstName`}
                                    label={"First Name"}
                                    rules={{
                                      ...requiredRules,
                                      ...requiredCharacterLength,
                                    }}
                                  />
                                </Grid>
                                <Grid size={3}>
                                  <InputField
                                    name={`roommates[${index}].lastName`}
                                    label={"Last Name"}
                                    rules={{
                                      ...requiredRules,
                                      ...requiredCharacterLength,
                                    }}
                                    multiline
                                  />
                                </Grid>
                                <Grid size={3}>
                                  <InputField
                                    name={`roommates[${index}].document_number`}
                                    label={"Document Number"}
                                    rules={{
                                      ...requiredRules,
                                      ...requiredCharacterLength,
                                    }}
                                    multiline
                                  />
                                </Grid>
                              </Grid>
                            </Box>
                          ))}
                        </Grid>
                      </>
                    )}
                    <Grid container>
                      <Grid
                        sx={{ mt: 4, display: "flex", justifyContent: "end" }}
                        size={12}
                      >
                        <ButtonLoader
                          onClick={handleSubmit(onSubmit)}
                          isLoading={false}
                        >
                          <BasicTypography title="Save" variant="button" />
                        </ButtonLoader>
                      </Grid>
                    </Grid>
                  </>
                )}
              </Grid>
            </Grid>
          )}
        </Grid>
      </Box>
    </FormProvider>
  );
};
