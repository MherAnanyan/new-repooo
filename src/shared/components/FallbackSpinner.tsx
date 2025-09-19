import { Box, CircularProgress } from "@mui/material";
const FallbackSpinner = () => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100dvh",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <CircularProgress />
    </Box>
  );
};

export default FallbackSpinner;
