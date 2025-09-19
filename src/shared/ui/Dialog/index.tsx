import {
  Dialog,
  Paper,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Divider,
  SxProps,
  DialogContentText,
  Theme,
  Breakpoint,
} from "@mui/material";
import CrossIcon from "@mui/icons-material/Close";
import { ReactNode } from "react";
import ButtonLoader from "../ButtonLoader";
import { BasicTypography } from "../Typography";

export interface ISharedDialogProps {
  open: boolean;
  setOpen: (val: boolean) => void;
  textConfig: {
    title: string;
    description?: string;
  };
  hasActions?: boolean;
  onSuccess?: () => void;
  closeAfterSuccess?: boolean;
  children?: ReactNode;
  minWidth?: string;
  handleCloseCb?: () => void;
  sx?: SxProps<Theme>;
  isLoading?: boolean;
  maxWidth?: false | Breakpoint | undefined;
  fullWidth?: boolean;
  fullScreen?: boolean;
  disableSubmit?: boolean;
}

const SharedDialog = ({
  open,
  setOpen,
  textConfig: { title, description },
  onSuccess,
  hasActions = true,
  closeAfterSuccess = true,
  children,
  minWidth,
  handleCloseCb = undefined,
  sx,
  isLoading = false,
  maxWidth = "sm",
  fullWidth = false,
  fullScreen = false,
  disableSubmit = false,
}: ISharedDialogProps) => {
  const handleSubmit = async () => {
    await onSuccess?.();
    setOpen(!closeAfterSuccess);
  };

  const handleClose = () => {
    handleCloseCb?.();
    setOpen(false);
  };

  return (
    <Dialog
      sx={sx}
      open={open}
      onClose={handleClose}
      PaperComponent={Paper}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      fullScreen={fullScreen}
    >
      <Box
        minWidth={minWidth}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          overflow: "hidden",
        }}
      >
        <DialogTitle style={{ cursor: "move" }}>
          <BasicTypography title={title} />
        </DialogTitle>
        <Box mr={0}>
          <Button
            sx={{
              padding: "9px 16px",
            }}
            onClick={handleClose}
          >
            <CrossIcon />
          </Button>
        </Box>
      </Box>
      <Divider />
      <DialogContent
        sx={{
          minWidth: { xs: 30 },
          padding: "20px 24px",
        }}
      >
        {description ? (
          <DialogContentText>
            <BasicTypography title={description} variant="body2" />
          </DialogContentText>
        ) : (
          children
        )}
      </DialogContent>
      {hasActions ? (
        <Box>
          <Divider />
          <DialogActions>
            <Button onClick={handleClose}>
              <BasicTypography title="Cancel" variant="button" />
            </Button>
            <ButtonLoader
              isLoading={isLoading}
              onClick={handleSubmit}
              disabled={disableSubmit}
            >
              <BasicTypography title="Submit" variant="button" />
            </ButtonLoader>
          </DialogActions>
        </Box>
      ) : null}
    </Dialog>
  );
};

export default SharedDialog;
