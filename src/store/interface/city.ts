import { ICountry } from "./country";

export interface ICityInitialState {
  cities: ICity[];
  resources_healthy: boolean;
}

export interface ICity {
  id: number;
  name: string;
  country?: ICountry;
  c_code?: ICountry;
}

export interface IAddCity {
  name: string;
  countryId: number;
}

export interface IUpdateCity extends IAddCity {
  id: number;
}
