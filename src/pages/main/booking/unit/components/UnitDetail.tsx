import {
  Box,
  Chip,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { EUnitState } from "store/enums";
import { getUnitById } from "store/slices/unit";
import { IUnit, IUnitData } from "store/interface/unit";
import { getFacilityGroupWithFacilities } from "store/slices/facilityGroup";
import { IFacilityGroupWithFacilities } from "store/interface/facilityGroup";
import {
  selectButtonLoadingState,
  selectCurrentLanguage,
  setButtonLoading,
} from "store/slices/common";
import { convertDateToString } from "shared/helpers";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ValueLabel from "shared/components/ValueKey";
import ImageGallery from "shared/components/ImageGallery";
import { EFacilityType } from "../../facility/enum";
import { EPropertyCategory } from "../../property/enum";
import {
  CalendarMonth,
  Clear,
  DateRange,
  HorizontalRule,
  Person,
} from "@mui/icons-material";
import { format } from "date-fns";
import { EAddEditUnitDatePriority } from "../constants";
import { monthList } from "../helpers";
import StyledSection from "shared/components/StyledSection";
import { selectCurrencies } from "store/slices/currency";
import { BasicTypography } from "shared/ui/Typography";

const Loader = () => {
  return (
    <Stack spacing={1} sx={{ width: "100%" }}>
      <Skeleton animation="wave" height={250} />
      <Skeleton animation="wave" height={250} />
      <Skeleton animation="wave" height={250} />
      <Skeleton animation="wave" height={250} />
    </Stack>
  );
};

const UnitDetail = () => {
  interface IPriceGroupedByMonth {
    month: number;
    year: number;
    dates: (typeof prices)[0][];
  }

  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const currentLanguage = useSelector(selectCurrentLanguage);
  const currencyList = useSelector(selectCurrencies);
  const { id } = useParams();

  const [facilityGroupState, setFacilityGroupState] = useState<
    IFacilityGroupWithFacilities[] | []
  >([]);
  const [unitData, setUnitData] = useState<IUnitData | null>(null);

  const currentLnEntry = unitData?.entries?.find(
    (entry) => entry?.language_id === Number(currentLanguage)
  );

  const init = useCallback(async () => {
    const facilityTypeQuery = new URLSearchParams({
      type: EFacilityType.Unit.toString(),
    }).toString();

    dispatch(setButtonLoading(true));

    if (id && currentLanguage) {
      const [unitsById, facilitiesWithGroups] = await Promise.all([
        dispatch(getUnitById(id)),
        dispatch(getFacilityGroupWithFacilities(facilityTypeQuery)),
      ]);
      setFacilityGroupState(facilitiesWithGroups?.payload);
      setUnitData(unitsById?.payload);
    }
    dispatch(setButtonLoading(false));
  }, [id, dispatch, currentLanguage]);

  useEffect(() => {
    init();
  }, [init]);

  const {
    unit_category,
    state,
    createdDate,
    updatedDate,
    available_quantity,
    unit_size,
    bathroom_count,
    guest_count_adult,
    guest_count_child,
    unit_beds,
    media,
    prices,
    base_price,
    currency,
    unit_rateplans,
  } = (unitData ?? {}) as IUnit;

  const sortedRatePlans = useMemo(() => {
    if (unit_rateplans) {
      return unit_rateplans.sort((a, b) => b.guest_count - a.guest_count);
    }
    return [];
  }, [unit_rateplans]);

  const pricesGroupedByMonth = useMemo(() => {
    const result: IPriceGroupedByMonth[] = [];

    prices?.forEach((item, index) => {
      const fromDate = new Date(item.from_date);
      const month = fromDate.getMonth();
      const year = fromDate.getFullYear();

      const existingEntry = result.find(
        (entry) => entry.month === month && entry.year === year
      );

      if (existingEntry) {
        existingEntry.dates.push({ ...item, index });
      } else {
        result.push({ month, year, dates: [{ ...item, index }] });
      }
    });

    return result;
  }, [prices]);

  const currencyCode = useMemo(() => {
    return currencyList.find((c) => c.code === currency)?.code;
  }, [currency, currencyList]);

  return (
    <Box>
      {isLoading ? (
        <Loader />
      ) : (
        unitData && (
          <>
            <BasicTypography
              title="Unit Details"
              fontSize={32}
              fontWeight="bold"
              sx={{ mb: 8 }}
            />
            <Grid container spacing={2}>
              <StyledSection title="Info" xs={12} lg={6}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "auto auto",
                    gap: "10px",
                  }}
                >
                  <ValueLabel label={"Id"} value={`${unitData?.id}`} />
                  <ValueLabel
                    label={"Name"}
                    value={currentLnEntry?.name || ""}
                  />
                  <ValueLabel
                    label={"Property Category"}
                    value={EPropertyCategory[unit_category?.property_category]}
                  />
                  <ValueLabel
                    label={"Description"}
                    value={currentLnEntry?.description || ""}
                  />

                  <ValueLabel label={"State"} value={EUnitState[state]} />
                  <ValueLabel
                    label={"Created Date"}
                    value={convertDateToString(createdDate || "0")}
                  />
                  <ValueLabel
                    label={"Updated Date"}
                    value={convertDateToString(updatedDate || "0")}
                  />
                </Box>
              </StyledSection>

              <StyledSection xs={12} lg={6} title="Room">
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "auto auto",
                    gap: "10px",
                  }}
                >
                  <ValueLabel
                    label={"Available quantity"}
                    value={available_quantity}
                  />

                  <ValueLabel label={"Size"} value={unit_size} />
                  <ValueLabel label={"Bathroom Count"} value={bathroom_count} />
                  <ValueLabel label={"Adult"} value={guest_count_adult} />
                  <ValueLabel label={"Child"} value={guest_count_child} />
                </Box>
              </StyledSection>
              <StyledSection title="Bed" sx={{ width: "100%" }} xs={12} lg={12}>
                <Box
                  display="flex"
                  flexWrap="wrap"
                  justifyContent={"space-between"}
                >
                  {unit_beds?.map((bed) => {
                    return (
                      <Box
                        key={bed.id}
                        sx={{
                          gap: 2,
                          border: "1px solid #ede8e8",
                          p: 2,
                          borderRadius: 2,
                          boxShadow: "0 30px 27px rgb(0 0 0 / 3%)",
                          mb: 2,
                          width: "48%",
                        }}
                      >
                        <Grid container columnGap={5}>
                          <Grid size={4}>
                            <ValueLabel
                              label={"Name"}
                              value={bed?.name || ""}
                            />
                          </Grid>
                          <Grid size={4}>
                            <ValueLabel
                              label={"Quantity"}
                              value={bed?.quantity}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    );
                  })}
                </Box>
              </StyledSection>
              <StyledSection title="Facilities" xs={12} lg={12}>
                <Box
                  display="flex"
                  flexWrap="wrap"
                  justifyContent={"space-between"}
                >
                  {facilityGroupState?.map(
                    (facilityData: IFacilityGroupWithFacilities) => {
                      return (
                        <Box
                          key={facilityData?.id}
                          sx={{
                            border: "1px solid #ede8e8",
                            p: 2,
                            borderRadius: 2,
                            boxShadow: "0 30px 27px rgb(0 0 0 / 3%)",
                            width: { xs: "100%", sm: "49%" },
                            mb: 2,
                          }}
                        >
                          <Grid container spacing={2}>
                            <Grid size={12}>
                              <BasicTypography
                                title={facilityData?.name}
                                fontSize={16}
                                fontWeight="bold"
                              />
                            </Grid>
                            <Grid>
                              <Grid container columnGap={4} gap={1}>
                                {facilityData?.facilities.map((fac) => {
                                  return (
                                    <Grid key={fac?.id}>
                                      <Chip label={fac?.name} />
                                    </Grid>
                                  );
                                })}
                              </Grid>
                            </Grid>
                          </Grid>
                        </Box>
                      );
                    }
                  )}
                </Box>
              </StyledSection>
              <StyledSection xs={12} lg={12} title={"Prices"}>
                <BasicTypography variant="h6">{`Base Price: ${base_price} ${currencyCode}`}</BasicTypography>
                <Box mt={2}>
                  {pricesGroupedByMonth.map((wrapper_item, index) => {
                    const actualMonth = monthList.find(
                      (i) => i.id === wrapper_item.month
                    );
                    return (
                      <Fragment key={index}>
                        <Box>
                          <BasicTypography
                            variant="body1"
                            fontWeight={500}
                            sx={{ ml: 2 }}
                          >
                            {`${actualMonth?.month} ${wrapper_item?.year}`}
                          </BasicTypography>
                        </Box>
                        <Grid mt={1} mb={4} container spacing={2}>
                          {wrapper_item?.dates?.map((item) => {
                            return (
                              <Grid
                                key={item.index}
                                size={{ xs: 12, sm: 8, md: 6, xl: 4 }}
                              >
                                <Box
                                  p={2}
                                  elevation={12}
                                  justifyContent={"space-between"}
                                  display="flex"
                                  component={Paper}
                                >
                                  <Box
                                    display="flex"
                                    alignItems="center"
                                    gap={1}
                                  >
                                    <Tooltip
                                      title={
                                        item.priority ===
                                        EAddEditUnitDatePriority.Month
                                          ? "Month"
                                          : "Day Range"
                                      }
                                    >
                                      {item.priority ===
                                      EAddEditUnitDatePriority.Month ? (
                                        <CalendarMonth />
                                      ) : (
                                        <DateRange />
                                      )}
                                    </Tooltip>
                                    <BasicTypography>
                                      {format(
                                        new Date(item.from_date),
                                        "MMM dd"
                                      )}
                                    </BasicTypography>
                                    <HorizontalRule />
                                    <BasicTypography>
                                      {format(new Date(item.to_date), "MMM dd")}
                                    </BasicTypography>
                                  </Box>
                                  <BasicTypography fontWeight={"500"}>
                                    {`${item.amount} ${currencyCode}`}
                                  </BasicTypography>
                                </Box>
                              </Grid>
                            );
                          })}
                        </Grid>
                      </Fragment>
                    );
                  })}
                </Box>
              </StyledSection>
              <StyledSection xs={12} title="Rate plans">
                <Grid container rowGap={1} alignItems="center">
                  {sortedRatePlans?.map((r, currentIndex) => {
                    return (
                      <Fragment key={currentIndex}>
                        <Grid size={{ xs: 6, md: 3 }}>
                          <Box sx={{ display: "flex", alignItems: "center" }}>
                            <Person fontSize="large" />
                            <Clear fontSize="medium" />
                            <Box ml={1}>
                              <BasicTypography variant="h5">
                                {r?.guest_count}
                              </BasicTypography>
                            </Box>
                          </Box>
                        </Grid>
                        <Grid size={{ xs: 4, md: 2 }}>
                          <BasicTypography variant="h6">
                            {`${r?.discount_percentage} %`}
                          </BasicTypography>
                        </Grid>
                        <Grid size={{ xs: 2, md: 7 }} />
                      </Fragment>
                    );
                  })}
                </Grid>
              </StyledSection>
              <Box sx={{ my: 3, px: 2 }}>
                <BasicTypography title="Gallery" variant="h5" />
                <Divider sx={{ mt: 1, mb: 6 }} />
                <ImageGallery images={media || []} />
              </Box>
            </Grid>
          </>
        )
      )}
    </Box>
  );
};

export default UnitDetail;
