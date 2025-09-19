import Grid from "@mui/material/Grid2";
import BasicSelect from "shared/ui/Select";
import { bookingLogActionList } from "../data/constants";

const Filter = () => {
  return (
    <Grid size={{ xs: 12, md: 6 }}>
      <BasicSelect
        size="small"
        name="filters.state"
        labelProp="name"
        options={bookingLogActionList}
        defaultValue=""
        label={"State"}
      />
    </Grid>
  );
};

export default Filter;
