import {
  Box,
  Button,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Tooltip,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { ICity } from "store/interface/city";
import { ICountry } from "store/interface/country";
import { IProperty } from "store/interface/property";
import {
  ESpecificationType,
  ISpecification,
} from "store/interface/specification";
import { getCitiesByIds } from "store/slices/city";
import { getCountryById } from "store/slices/country";
import { getTranslatedPropertyDetails } from "store/slices/property";
import { getSpecifications } from "store/slices/specification";
import SharedDialog from "shared/ui/Dialog";
import ImageGallery from "shared/components/ImageGallery";
import { convertDateToString } from "shared/helpers";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { EMealType, EPropertyState } from "../enum";
import { getFacilityGroupWithFacilities } from "store/slices/facilityGroup";
import { IFacilityGroupWithFacilities } from "store/interface/facilityGroup";
import { IDetailSpecType, IPropertyDetails } from "../interface";
import { EFacilityType } from "../../facility/enum";
import ValueLabel from "shared/components/ValueKey";
import ViewMap from "shared/components/ViewMap";
import { selectCurrentLanguage } from "store/slices/common";
import { useSelector } from "react-redux";
import StyledSection from "shared/components/StyledSection";
import { selectCurrencies } from "store/slices/currency";
import { BasicTypography } from "shared/ui/Typography";
import useTranslation from "shared/hooks/useTranslation";
import { Visibility } from "@mui/icons-material";
import OrganizationDetails from "../../organizations/components/OrganizationDetails";

const mealTypeList = [
  { id: EMealType.BREAKFAST, name: "Breakfast" },
  { id: EMealType.TWO_TIME, name: "Two time" },
  { id: EMealType.ALL_INCLUSIVE, name: "All Inclusive" },
];

const mealTypeMap = new Map(mealTypeList.map((meal) => [meal.id, meal.name]));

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

const PropertyDetails = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const currentLanguage = useSelector(selectCurrentLanguage);
  const currencies = useSelector(selectCurrencies);
  const [isViewMapModalOpen, setViewMapModalOpen] = useState(false);
  const [isOrgDetailOpen, setOrgDetailOpen] = useState(false);

  const [propertyData, setPropertyData] = useState<IPropertyDetails | null>(
    null
  );
  const [isLoading, setLoading] = useState(true);

  const { id } = useParams();

  const init = useCallback(async () => {
    if (id && currentLanguage) {
      const facilityTypeQuery = new URLSearchParams({
        type: EFacilityType.Property.toString(),
      }).toString();
      const res = await Promise.all([
        dispatch(getTranslatedPropertyDetails(id)),
        dispatch(getSpecifications()),
        dispatch(getFacilityGroupWithFacilities(facilityTypeQuery)),
      ]);
      if (!res) {
        return;
      }
      const [property, specifications, facilitiesGrouped] = res;
      const typedProperty = property?.payload as IProperty;
      const typedSpecifications = specifications?.payload as ISpecification[];
      const selectedFacilityIds = typedProperty?.facilities.map((f) => f?.id);

      const cityId = typedProperty?.address?.city_id;
      const countryId = typedProperty?.address?.country_id;

      const cities = await dispatch(
        getCitiesByIds(cityId ? `ids=${cityId}` : "")
      );
      const countrYById = await dispatch(getCountryById(countryId as number));

      const propertySpecifications: IDetailSpecType[] = [];
      typedProperty?.specs.forEach((f) => {
        const spec = typedSpecifications.find(
          (s) => s.id === f.specification?.id
        );
        let val: string;
        switch (f?.specification?.type) {
          case ESpecificationType.Boolean:
            val = JSON.parse(f?.value) ? "Allowed" : "Not allowed";
            break;
          case ESpecificationType.Date:
            val = convertDateToString(f?.value);
            break;
          default:
            val = "";
        }
        if (spec) {
          propertySpecifications.push({
            id: spec.id,
            name: spec.name,
            value: val,
          });
        }
      });

      const selectedCity = (cities?.payload as ICity[])?.[0];
      const selectedCountry = countrYById?.payload as ICountry;

      const facilities: IFacilityGroupWithFacilities[] = [];
      (facilitiesGrouped?.payload as IFacilityGroupWithFacilities[]).forEach(
        (i: IFacilityGroupWithFacilities) => {
          const filteredFacilities = i.facilities.filter((f) =>
            selectedFacilityIds.includes(f.id)
          );
          if (filteredFacilities?.length) {
            facilities.push({ ...i, facilities: filteredFacilities });
          }
        }
      );

      if (selectedCity && selectedCountry) {
        setPropertyData({
          ...typedProperty,
          address: {
            ...typedProperty?.address,
            city_id: selectedCity,
            country_id: selectedCountry,
          },
          specs: propertySpecifications,
          facilities,
          selectedFacilityIds: selectedFacilityIds,
          media: typedProperty.media,
        });
      }

      setLoading(false);
    }
  }, [id, dispatch, currentLanguage]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <BasicTypography title={propertyData?.name} variant="h2" />
          <Box
            mt={1}
            mb={2}
            sx={{ display: "flex", gap: 2, alignItems: "center" }}
          >
            <LocationOnIcon color="primary" />
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <BasicTypography
                title={`${t("Building")} ${propertyData?.address?.building},
                ${propertyData?.address?.street} ${t("street")},
                ${propertyData?.address?.postalCode}
                ${(propertyData?.address?.city_id as ICity)?.name}
                ${(propertyData?.address?.country_id as ICountry)?.name} -`}
                variant="body1"
              />

              <Box>
                <Button
                  href=""
                  sx={{ padding: "2px 8px" }}
                  type="text"
                  onClick={() => {
                    setViewMapModalOpen(true);
                  }}
                >
                  {t("Show location")}
                </Button>
              </Box>
            </Box>
          </Box>
          <StyledSection sx={{ my: 2 }} title="Property Info">
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Grid
                container
                rowSpacing={1}
                spacing={4}
                sx={{ display: "flex", width: "100%", alignItems: "center" }}
              >
                <Grid>
                  <ValueLabel label={"Name"} value={propertyData?.name || ""} />
                </Grid>
                <Grid>
                  <ValueLabel
                    label={"Phone"}
                    value={propertyData?.phone || ""}
                  />
                </Grid>
                <Grid>
                  <ValueLabel
                    label={"Email"}
                    value={propertyData?.email || ""}
                  />
                </Grid>

                <Grid>
                  <ValueLabel
                    label={"State"}
                    value={EPropertyState[propertyData?.state || ""]}
                  />
                </Grid>
              </Grid>
              <Box
                sx={{
                  display: "flex",
                  justifySelf: "flex-end",
                  alignItems: "center",
                }}
              >
                <Tooltip title={"Organization details"}>
                  <Visibility
                    sx={{ cursor: "pointer" }}
                    onClick={() => setOrgDetailOpen(true)}
                    color="primary"
                  />
                </Tooltip>
              </Box>
            </Box>
          </StyledSection>
          <StyledSection sx={{ my: 2 }} title="Description">
            {propertyData?.description || "Marriott"}
          </StyledSection>
          {propertyData?.facilities && propertyData.facilities?.length > 0 && (
            <StyledSection sx={{ my: 2 }} title="Facilities">
              {propertyData.facilities?.map((facility) => {
                const facilityData = facility as IFacilityGroupWithFacilities;
                return (
                  <Box
                    key={facilityData?.id}
                    sx={{
                      display: "flex",
                      gap: 2,
                      border: "1px solid #ede8e8",
                      p: 2,
                      borderRadius: 2,
                      background: "#fcfcfc",
                      boxShadow: "0 30px 27px rgb(0 0 0 / 3%)",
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
                          {facilityData?.facilities?.map((fac) => {
                            return (
                              <Grid key={fac.id}>
                                <Chip label={fac?.name} />
                              </Grid>
                            );
                          })}
                        </Grid>
                      </Grid>
                    </Grid>
                  </Box>
                );
              })}
            </StyledSection>
          )}
          <StyledSection sx={{ my: 2 }} title="House Rules">
            <Box
              sx={{
                border: "1px solid",
                borderColor: "var(--mui-palette-neutral-200)",
                borderRadius: 1,
                p: 2,
                mt: 2,
              }}
            >
              {propertyData?.specs.map((spec, index) => {
                return (
                  <Box key={index}>
                    <Grid container>
                      <Grid size={{ xs: 5, xl: 2 }}>
                        <BasicTypography
                          title={spec.name}
                          variant="body2"
                          fontWeight="bold"
                        />
                      </Grid>
                      <Grid size={{ xs: 7, xl: 10 }}>
                        <BasicTypography title={spec.value} variant="body2" />
                      </Grid>
                    </Grid>
                    {index !== propertyData?.specs?.length - 1 && (
                      <Divider sx={{ mt: 1, mb: 2 }} />
                    )}
                  </Box>
                );
              })}
            </Box>
          </StyledSection>

          {propertyData?.meals && propertyData?.meals?.length > 0 && (
            <StyledSection sx={{ my: 2 }} title="Meal Info">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                {propertyData.meals?.map((item) => {
                  const mealTypeName = mealTypeMap.get(item?.type);
                  const isMealIncluded = item.included;
                  const currency = currencies.find(
                    (c) => c.code === item.currency
                  );
                  return (
                    <Box
                      key={item.id}
                      sx={{
                        border: "1px solid transparent",
                        borderRadius: 2,
                        background: "var(--mui-palette-action-selected)",
                        p: 3,
                        m: 2,
                      }}
                    >
                      <BasicTypography variant="h5" title={mealTypeName} />
                      {isMealIncluded ? (
                        <BasicTypography
                          color="green"
                          variant="body1"
                          title="Included"
                        />
                      ) : (
                        <Box sx={{ display: "flex", gap: 0.5 }}>
                          <BasicTypography
                            variant="body1"
                            title={item.amount}
                          />

                          <BasicTypography
                            variant="body1"
                            title={currency?.code}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            </StyledSection>
          )}

          {propertyData?.media?.length ? (
            <Box sx={{ my: 8 }}>
              <BasicTypography variant="h5" title="Gallery" />
              <Divider sx={{ mt: 1, mb: 6 }} />
              <ImageGallery images={propertyData?.media || []} />
            </Box>
          ) : null}
        </>
      )}
      <SharedDialog
        maxWidth="lg"
        open={isViewMapModalOpen}
        setOpen={setViewMapModalOpen}
        hasActions={false}
        textConfig={{ title: "View map" }}
      >
        <ViewMap
          lat={propertyData?.address?.latitude || ""}
          lng={propertyData?.address?.longitude || ""}
        />
      </SharedDialog>
      <SharedDialog
        maxWidth="lg"
        open={isOrgDetailOpen}
        setOpen={setOrgDetailOpen}
        hasActions={false}
        textConfig={{ title: "Organization Detail" }}
      >
        <OrganizationDetails updateData={propertyData?.organization || null} />
      </SharedDialog>
    </>
  );
};

export default PropertyDetails;
