import toast, { ToastBar, Toaster } from "react-hot-toast";
import {
  Box,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { memo } from "react";
import { toastOptions } from "resources/index";
import { Close } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { selectTranslations } from "store/slices/common";

const ToasterComponent = () => {
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const translations = useSelector(selectTranslations);
  const getMessageKey = (message): string => {
    if (typeof message === "string") return message;
    if (message?.props?.children && Array.isArray(message.props.children)) {
      const text = message.props.children?.[0];
      if (!text.contains) {
        const formattedKey = text?.replace(/\s+/g, "_").toLowerCase();
        return formattedKey;
      }
    }
    if (
      message?.props?.children &&
      typeof message.props.children === "string"
    ) {
      return message.props.children;
    }
    return "";
  };
  return (
    <Toaster
      position={isMobile ? "top-center" : "top-right"}
      toastOptions={toastOptions}
      containerStyle={{ top: 50 }}
    >
      {(tt) => (
        <ToastBar toast={tt}>
          {({ message }) => (
            <>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  width: { xs: 300, md: 400 },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                  }}
                >
                  {tt.icon}
                  <Box sx={{ ml: 1 }}>
                    <Typography
                      fontSize={14}
                      fontWeight={600}
                      color={
                        tt.type === "success" ? "success.main" : "error.main"
                      }
                    >
                      {tt.type === "success"
                        ? translations?.["success_message"]
                        : translations?.["error_message"]}
                    </Typography>
                    <Box
                      fontSize={12}
                      sx={{
                        wordBreak: "break-all",
                        mt: 0.5,
                        "& div": {
                          m: 0,
                          justifyContent: "start",
                        },
                      }}
                    >
                      {translations[getMessageKey(message)] ||
                        getMessageKey(message)}
                    </Box>
                  </Box>
                </Box>
                <IconButton
                  size="small"
                  sx={{ p: "1px", borderRadius: "10px" }}
                  onClick={() => {
                    toast.dismiss(tt.id);
                  }}
                >
                  <Close />
                </IconButton>
              </Box>
            </>
          )}
        </ToastBar>
      )}
    </Toaster>
  );
};

export default memo(ToasterComponent);
