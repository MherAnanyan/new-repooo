import { Box } from "@mui/material";
import { BasicTypography } from "shared/ui/Typography";
import { INotification } from "store/interface/notification";

interface ISelectedNotification {
  selectedNotification: INotification | null;
}

export const NotificationDetails: React.FC<ISelectedNotification> = ({
  selectedNotification,
}) => {
  const { content, title } = selectedNotification ?? {};
  return (
    <Box>
      <BasicTypography title={title} variant="h5" sx={{ mb: 4 }} />
      <BasicTypography title={content} variant="body2" />
      {content}
    </Box>
  );
};
