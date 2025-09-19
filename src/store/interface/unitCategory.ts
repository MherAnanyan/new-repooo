import { EPropertyCategory } from "pages/main/booking/property/enum";

export interface IUnitCategoryInitialState {
  unitCategories: IUnitCategory[];
}

export interface IAddUnitCategory {
  property_category: EPropertyCategory;
  entries: IUnitCategories[];
}

export interface IUnitCategory {
  id: number;
  name: string;
  property_category: number;
}

export interface IUnitCategories {
  name: string;
  language_id?: number;
}

export interface IUpdateUnitEntries extends IUnitCategories {
  id?: number;
}

export interface IUpdateUnitCategory {
  property_category: EPropertyCategory;
  entries: IUpdateUnitEntries[];
}

export interface IUnitCategoryWithEntries {
  id: number;
  property_category: number;
  entries: IUpdateUnitEntries[];
}
