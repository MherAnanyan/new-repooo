import {
  IAddUpdateUnitEntries,
  IPrice,
  IUpdateUnitBeds,
} from "store/interface/unit";

export interface IUnitFormValues {
  type: number | string;
  entries: {
    [key: string]: IAddUpdateUnitEntries | null;
  } | null;
  lang: number | string;
  property: string | number;
  unit_size: string | number;
  bathroom_count: string | number;
  inner_room_count: string | number;
  available_quantity?: string | number;
  guest_count_adult: string | number;
  guest_count_child: string | number;
  child_max_ages?: (number | string)[] | string;
  unit_category: string | number;
  facilities: boolean[];
  selectedFacilities: number[];
  unitBeds: IUpdateUnitBeds[];
  prices: IPrice[];
  dialog: IPrice;
  base_price: string | number;
  currentMonth: number | string;
  unitRateplans: { discount_percentage: number; guest_count: number }[];
  currency: number | string;
}
