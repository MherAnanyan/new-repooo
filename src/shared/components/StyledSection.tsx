import { Box, Divider } from "@mui/material";
import Grid from "@mui/material/Grid2";

import { BasicTypography } from "shared/ui/Typography";

const StyledSection = ({ children, title, sx = {}, xs = 6, lg = 12 }) => {
  return (
    <Grid size={{ xs, lg }} sx={sx}>
      <Box
        sx={{
          border: "1px solid #ede8e8",
          p: 2,
          borderRadius: 2,
          boxShadow: "0 30px 27px rgb(0 0 0 / 6%)",
          display: "flex",
          flexDirection: "column",
          mt: { xs: 2, md: 4 },
        }}
      >
        <BasicTypography title={title} variant="caption" fontWeight={500} />
        <Divider sx={{ mb: 4, mt: 1 }} />
        {children}
      </Box>
    </Grid>
  );
};

export default StyledSection;
