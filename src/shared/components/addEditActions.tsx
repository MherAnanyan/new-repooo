import { Box } from "@mui/material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";

export const AddEditActions = ({
  handleSubmit,
  handleClose,
  isLoading = false,
}) => {
  return (
    <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
      <ButtonLoader variant="outlined" onClick={handleClose} isLoading={false}>
        <BasicTypography title="Cancel" variant="button" />
      </ButtonLoader>
      <ButtonLoader onClick={handleSubmit} isLoading={isLoading}>
        <BasicTypography title="Save" variant="button" />
      </ButtonLoader>
    </Box>
  );
};
