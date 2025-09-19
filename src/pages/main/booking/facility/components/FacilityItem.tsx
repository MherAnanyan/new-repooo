import Grid from "@mui/material/Grid2";
import BasicCheck from "shared/ui/Checkbox";
import { BasicTypography } from "shared/ui/Typography";
import { IFacilityGroup } from "store/interface/facilityGroup";

interface IFacilityItem {
  facilities: IFacilityGroup[];
  name: string;
  id: number;
  selectFacilityIds?: (facilityId: number) => void;
  key: number;
  watchSelectedFacilities: number[];
  disabled?: boolean;
}

const FacilityItem: React.FC<IFacilityItem> = ({
  facilities,
  name,
  id,
  selectFacilityIds,
  watchSelectedFacilities,
  disabled = false,
}) => {
  return (
    <Grid sx={{ mb: 2 }} size={{ xs: 6, md: 4 }} key={id}>
      <BasicTypography title={name} fontWeight="bold" variant="caption" />
      {facilities?.map((facility) => {
        return (
          <Grid key={facility.id}>
            <BasicCheck
              disabled={disabled}
              name={`facilities[${facility.id}]`}
              label={facility.name}
              onChangeCb={() => selectFacilityIds?.(facility.id)}
              customValue={watchSelectedFacilities.includes(facility.id)}
            />
          </Grid>
        );
      })}
    </Grid>
  );
};

export default FacilityItem;
