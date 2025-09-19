import { Box } from "@mui/material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";

export const SaveHandler = ({ loading, onSave }) => {
  return (
    <Box className="addButton_box">
      <ButtonLoader isLoading={loading} onClick={onSave}>
        <BasicTypography title="Save" variant="button" />
      </ButtonLoader>
    </Box>
  );
};
