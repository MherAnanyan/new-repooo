import { Dispatch, JSX, SetStateAction } from "react";
import { IFile } from "shared/components/FileInput";
import { EFormMode } from "store/enums";
import { ICity } from "store/interface/city";
import { ICountry } from "store/interface/country";
import { IFacilityGroupWithFacilities } from "store/interface/facilityGroup";
import {
  IProperty,
  IPropertyMeals,
  IPropertyMedia,
} from "store/interface/property";

export interface IPropertyFormEntry {
  name: string;
  description?: string;
  id?: number;
  language_id?: number;
}

export interface IFormPropertySpecification {
  specification: number | string;
  value: string | Date;
  type: number | string;
  id?: number;
}

export interface IPropertyFormValues {
  address: {
    latitude: string;
    longitude: string;
    country_id: number | string | null;
    city_id: number | string | null;
    street: string;
    building: string;
    postalCode: string;
    city_name: string;
    country_name: string;
  };
  lang: number | string;
  entries: {
    [key: string]: IPropertyFormEntry;
  } | null;
  phone: string;
  email: string;
  category: number | string;
  organization: number | string;
  property_category: number;
  specs: IFormPropertySpecification[];
  meal_serving: boolean;
  specType: number | string;
  facilities: boolean[];
  selectedFacilities: number[];
  media: IPropertyMedia[];
  files: IFile[];
  check_in: string | Date;
  check_out: string | Date;
  mealTypeList: IPropertyMeals[];
  currency: string | number;
  city: ICity[];
  country: ICountry[];
}

export interface IDetailSpecType {
  id: number;
  name: string;
  value: string;
}

type FilteredDetails = Omit<IProperty, "specs">;
type PropertyDetailsWithoutFacilities = Omit<FilteredDetails, "facilities">;
export interface IPropertyDetails extends PropertyDetailsWithoutFacilities {
  specs: IDetailSpecType[];
  selectedFacilityIds: number[];
  facilities: IFacilityGroupWithFacilities[];
}

export interface IPropertyStepperComponentProps {
  lat: number;
  lng: number;
  watchLang: number | string;
  mode: EFormMode;
  specificationComponent: (index: number) => JSX.Element;
  selectFacility: (facility: number) => void;
  activeStep: number;
  setActiveStep: Dispatch<React.SetStateAction<number>>;
  nextBackButtonCB: () => boolean;
  finishStepsCb: () => void;
  completed: {
    [k: number]: boolean;
  };
  setCompleted: Dispatch<
    SetStateAction<{
      [k: number]: boolean;
    }>
  >;
  watchSelectedFacilities: number[];
  setModalOpen: Dispatch<SetStateAction<boolean>>;
}
