import { useEffect, useMemo, useState } from "react";
import { Box } from "@mui/material";
import { WarningAmber, CheckCircle, ErrorOutline } from "@mui/icons-material";
import SharedDialog from "shared/ui/Dialog";
import { BasicTypography } from "shared/ui/Typography";
import { JSX } from "react";

interface ITextConfig {
  title: string;
  description?: string;
  messageTop?: string;
  messageBottom?: string;
}

interface IAlertDialog {
  open: boolean;
  setOpen: (value: boolean) => void;
  onSuccess?: () => void;
  handleCloseCb?: () => void;
  isLoading?: boolean;
  variant: "success" | "error" | "warning" | "info";
  textConfig: ITextConfig;
  hasActions?: boolean;
  children?: JSX.Element;
}

const AlertDialog: React.FC<IAlertDialog> = ({
  open,
  setOpen,
  onSuccess,
  handleCloseCb,
  textConfig,
  variant,
  isLoading = false,
  hasActions = true,
  children,
}) => {
  const [localOpen, setLocalOpen] = useState(false);
  const textColorByVariant = { color: `var(--mui-palette-${variant}-main)` };

  const currentAlertIcon = useMemo(() => {
    switch (variant) {
      case "success":
        return <CheckCircle fontSize="large" color={variant} />;
      case "warning":
        return <WarningAmber fontSize="large" color={variant} />;
      case "error":
        return <ErrorOutline fontSize="large" color={variant} />;
      default:
        return null;
    }
  }, [variant]);

  const handleSuccessLocal = async () => {
    await onSuccess?.();
    handleCloseLocal();
  };

  const handleCloseLocal = () => {
    setOpen(false);
    setLocalOpen(false);
    handleCloseCb?.();
  };

  useEffect(() => {
    if (open) {
      setLocalOpen(true);
    }
  }, [open]);

  return (
    <SharedDialog
      open={localOpen}
      setOpen={setOpen}
      onSuccess={handleSuccessLocal}
      handleCloseCb={handleCloseLocal}
      isLoading={isLoading}
      hasActions={hasActions}
      textConfig={{
        title: textConfig.title,
        description: textConfig?.description,
      }}
    >
      <>
        <Box
          sx={{
            textAlign: "center",
          }}
        >
          <Box
            sx={{
              mt: 2,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
            }}
          >
            {currentAlertIcon}
            <BasicTypography
              title={textConfig?.messageTop}
              variant="body1"
              sx={textColorByVariant}
            />
            <BasicTypography
              title={textConfig?.messageBottom}
              variant="body1"
              sx={textColorByVariant}
            />
          </Box>
        </Box>
        {children}
      </>
    </SharedDialog>
  );
};

export default AlertDialog;
