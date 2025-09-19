import { Button, LinearProgress, SxProps, Theme } from "@mui/material";
import { ReactNode, JSX } from "react";

type ButtonSize = "small" | "medium" | "large";

type ButtonColor =
  | "inherit"
  | "primary"
  | "secondary"
  | "success"
  | "error"
  | "info"
  | "warning";

interface IButtonProps {
  color?: ButtonColor;
  disabled?: boolean;
  fullWidth?: boolean;
  isLoading?: boolean;
  variant?: "contained" | "text" | "outlined";
  children?: JSX.Element;
  type?: "button" | "submit" | "reset";
  className?: string;
  onClick: () => void | Promise<void>;
  form?: string;
  size?: ButtonSize;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  sx?: SxProps<Theme>;
}

const ButtonLoader = ({
  color,
  disabled,
  fullWidth,
  isLoading = false,
  children,
  type,
  className,
  onClick,
  variant = "contained",
  form,
  size = "medium",
  startIcon,
  endIcon,
  sx,
}: IButtonProps): JSX.Element => {
  return (
    <Button
      form={form}
      color={color}
      variant={variant}
      size={size}
      startIcon={startIcon}
      endIcon={endIcon}
      className={`${className}`}
      disabled={isLoading || disabled}
      fullWidth={fullWidth}
      type={type}
      onClick={onClick}
      sx={{ position: "relative", overflow: "hidden", ...sx }}
    >
      {children}

      {isLoading && (
        <LinearProgress
          color="primary"
          sx={{ position: "absolute", right: 0, bottom: 0, left: 0 }}
        />
      )}
    </Button>
  );
};

export default ButtonLoader;
