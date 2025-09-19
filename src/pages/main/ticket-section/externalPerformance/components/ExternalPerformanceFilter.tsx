import Grid from "@mui/material/Grid2";
import ExternalEventInput from "../../performance/components/ExternalEventInput";

const Filter = () => {
  return (
    <Grid container spacing={2} size={12}>
      <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
        <ExternalEventInput />
      </Grid>
    </Grid>
  );
};

export default Filter;
