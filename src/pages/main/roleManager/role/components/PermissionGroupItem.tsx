import { CheckRounded } from "@mui/icons-material";
import { Paper, Box } from "@mui/material";
import { BasicTypography } from "shared/ui/Typography";

const PermissionGroupItem = ({ onChange, active, label, areAllChecked }) => {
  const roleItemColor = active && "primary.main";
  return (
    <Box
      onClick={onChange}
      component={Paper}
      sx={{
        display: "flex",
        justifyContent: "space-between",
        backgroundColor: roleItemColor,
        padding: 1,
        color: active ? "#fff" : "text.primary",
        marginBottom: 1,
        fontSize: 16,
      }}
    >
      <BasicTypography title={label} variant="caption" />
      {areAllChecked && <CheckRounded fontSize="small" />}
    </Box>
  );
};

export default PermissionGroupItem;
