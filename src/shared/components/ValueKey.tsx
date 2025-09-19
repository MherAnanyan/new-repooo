import { Box, TypographyProps } from "@mui/material";
import { ReactNode } from "react";
import { BasicTypography } from "shared/ui/Typography";

const ValueLabel = ({
  label,
  value,
  variant = "body2",
}: {
  label: string;
  value: string | number | ReactNode;
  variant?: TypographyProps["variant"];
}) => {
  return (
    <Box
      py={1}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      <BasicTypography title={label} variant={variant} fontWeight={700} />
      {typeof value === "string" ? (
        <BasicTypography variant={variant}>{value}</BasicTypography>
      ) : (
        value
      )}
    </Box>
  );
};

export default ValueLabel;
