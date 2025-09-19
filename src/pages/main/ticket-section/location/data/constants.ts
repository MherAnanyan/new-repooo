import { EChartVenueType, ELocationType } from "store/enums";

export const locationTypeList = [
  {
    id: ELocationType.OFFLINE,
    name: "Offline",
  },
  {
    id: ELocationType.ONLINE,
    name: "Online",
  },
];

export const VenueTypeList = [
  {
    id: EChartVenueType.SIMPLE,
    name: "Simple",
  },
  {
    id: EChartVenueType.WITH_SECTIONS_AND_FLOORS,
    name: "With sections and floors",
  },
  {
    id: EChartVenueType.WITH_ZONES,
    name: "With zones",
  },
];
