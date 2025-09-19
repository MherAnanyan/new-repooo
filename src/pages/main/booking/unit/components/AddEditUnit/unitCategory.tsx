import Grid from "@mui/material/Grid2";
import { useSelector } from "react-redux";
import StyledSection from "shared/components/StyledSection";
import BasicSelect from "shared/ui/Select";
import { selectUnitCategories } from "store/slices/unitCategory";

const UnitCategory = () => {
  const unitCategories = useSelector(selectUnitCategories);

  return (
    <StyledSection title="Category">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }}>
          <BasicSelect
            label={"Category"}
            options={unitCategories}
            name={"unit_category"}
            size="small"
          />
        </Grid>
      </Grid>
    </StyledSection>
  );
};

export default UnitCategory;
