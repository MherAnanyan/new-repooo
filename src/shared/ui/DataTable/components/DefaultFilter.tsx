import Grid from "@mui/material/Grid2";
import InputField from "shared/ui/TextInput";
import { whiteSpaceRule } from "shared/helpers/validators";

const DefaultFilter = () => {
  return (
    <Grid container size={12}>
      <Grid size={{ xs: 12, sm: 3 }}>
        <InputField
          size="small"
          name="filters.search"
          label="Search"
          requireFormatValidation={false}
          rules={whiteSpaceRule}
        />
      </Grid>
    </Grid>
  );
};

export default DefaultFilter;
