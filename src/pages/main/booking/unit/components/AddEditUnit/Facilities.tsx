import Grid from "@mui/material/Grid2";
import FacilityItem from "pages/main/booking/facility/components/FacilityItem";
import { useCallback } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import StyledSection from "shared/components/StyledSection";
import { IFacilityGroup } from "store/interface/facilityGroup";
import { selectFacilityGroupWithFacilities } from "store/slices/facilityGroup";

const Facilities = () => {
  const { setValue, control, clearErrors } = useFormContext();
  const facilityGroupState = useSelector(selectFacilityGroupWithFacilities);

  const watchSelectedFacilities = useWatch({
    control,
    name: "selectedFacilities",
  });

  const selectFacilityIds = useCallback(
    (facility) => {
      if (watchSelectedFacilities && watchSelectedFacilities?.length > 0) {
        clearErrors("selectedFacilities");
      }
      if (watchSelectedFacilities.includes(facility)) {
        const filteredFacilities = watchSelectedFacilities.filter(
          (f) => f !== Number(facility)
        );
        setValue("selectedFacilities", filteredFacilities);
      } else {
        const newFacilities = [...watchSelectedFacilities, facility];
        setValue("selectedFacilities", newFacilities);
      }
    },
    [clearErrors, setValue, watchSelectedFacilities]
  );

  return (
    <StyledSection title="Facilities">
      <Grid size={12}>
        <Grid container direction="row" alignItems="center" spacing={2}>
          {facilityGroupState?.map(({ facilities, id, name }) => {
            return (
              <FacilityItem
                key={id}
                facilities={facilities as IFacilityGroup[]}
                name={name}
                id={id}
                selectFacilityIds={selectFacilityIds}
                watchSelectedFacilities={watchSelectedFacilities}
              />
            );
          })}
        </Grid>
      </Grid>
    </StyledSection>
  );
};

export default Facilities;
