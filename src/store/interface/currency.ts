import { ICountry } from "./country";

export interface ICurrencyInitialState {
  currencies: ICurrency[];
}

export interface ICurrency {
  id: number;
  country: ICountry | number | null;
  code: string;
  symbol: string;
  iso_code: string;
}

export interface IAddUpdateCurrency {
  code: string;
  symbol: string;
  country?: number;
  iso_code: string;
}
