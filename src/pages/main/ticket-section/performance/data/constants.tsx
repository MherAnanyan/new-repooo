import { EPerformanceState } from "store/enums";

export enum EEventManageConfigMode {
  manageForSaleConfig = 0,
  // manageTableBooking,
  manageCategories,
  // filterSections,
  // select,
  // static,
  channels,
}

export const performanceStateList = [
  {
    id: EPerformanceState.ForSale,
    name: "For sale",
  },
  {
    id: EPerformanceState.Canceled,
    name: "canceled",
  },
  {
    id: EPerformanceState.Closed,
    name: "closed",
  },
  {
    id: EPerformanceState.Postponed,
    name: "Postponed",
  },
  {
    id: EPerformanceState.SoldOut,
    name: "SoldOut",
  },
];

export const IMAGES_API_URL = import.meta.env.VITE_MEDIA_URL;

export const secretKey = import.meta.env.VITE_SEATS_IO_SECRET_KEY;
export const publicKey = import.meta.env.VITE_SEATS_IO_PUBLIC_KEY;
