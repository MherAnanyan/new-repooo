import Grid from "@mui/material/Grid2";
import EventLocationsInputs from "./EventLocationsInputs";

const Filter = () => {
  return (
    <Grid container spacing={2} size={12}>
      <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
        <EventLocationsInputs
          event_name="additional.event"
          hasFilters
          location_name="additional.location"
        />
      </Grid>
    </Grid>
  );
};

export default Filter;
