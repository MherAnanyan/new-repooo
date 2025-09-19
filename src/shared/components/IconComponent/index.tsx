import { useMemo } from "react";
import { EIconVariant } from "./icon.enum";
import {
  Visibility,
  Add,
  AutoFixHigh,
  ToggleOn,
  DeleteForever,
  MeetingRoom,
  Send,
  WifiOff,
  AddPhotoAlternate,
  Download,
} from "@mui/icons-material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const IconComponent = ({ variant }: { variant: EIconVariant }) => {
  const Icon = useMemo(() => {
    let iconVariant;
    switch (variant) {
      case EIconVariant.Add:
        iconVariant = Add;
        break;
      case EIconVariant.Edit:
        iconVariant = AutoFixHigh;
        break;
      case EIconVariant.View:
        iconVariant = Visibility;
        break;
      case EIconVariant.StateUpdate:
        iconVariant = ToggleOn;
        break;
      case EIconVariant.Delete:
        iconVariant = DeleteForever;
        break;
      case EIconVariant.Units:
        iconVariant = MeetingRoom;
        break;
      case EIconVariant.Send:
        iconVariant = Send;
        break;
      case EIconVariant.Offline:
        iconVariant = WifiOff;
        break;
      case EIconVariant.Media:
        iconVariant = AddPhotoAlternate;
        break;
      case EIconVariant.Download:
        iconVariant = Download;
        break;
      case EIconVariant.Duplicate:
        iconVariant = ContentCopyIcon;
        break;
      default:
        iconVariant = Add;
    }
    return iconVariant;
  }, [variant]);

  return <Icon />;
};

export default IconComponent;
