import Grid from "@mui/material/Grid2";
import FacilityItem from "pages/main/booking/facility/components/FacilityItem";
import { useMemo } from "react";
import StyledSection from "shared/components/StyledSection";
import {
  IFacilityGroup,
  IFacilityGroupWithFacilities,
} from "store/interface/facilityGroup";

interface IProps {
  facilitiesGrouped: IFacilityGroupWithFacilities[];
  selectFacility: (facility: number) => void;
  watchSelectedFacilities: number[];
}
const PropertyFacilityComponent = (props: IProps) => {
  const { facilitiesGrouped, selectFacility, watchSelectedFacilities } = props;
  const PropertyFacilities = useMemo(() => {
    const filteredGroupedFacilities = facilitiesGrouped.filter(
      (f) => f.facilities.length
    );
    return (
      <StyledSection title="Facilities">
        <Grid container>
          {filteredGroupedFacilities?.map(({ facilities, id, name }) => {
            return (
              <FacilityItem
                key={id}
                facilities={facilities as IFacilityGroup[]}
                name={name}
                id={id}
                selectFacilityIds={selectFacility}
                watchSelectedFacilities={watchSelectedFacilities}
              />
            );
          })}
        </Grid>
      </StyledSection>
    );
  }, [facilitiesGrouped, selectFacility, watchSelectedFacilities]);
  return { PropertyFacilities };
};

export default PropertyFacilityComponent;
