export interface ICountryInitialState {
  countries: ICountry[];
}

export interface ICountry {
  id: number;
  name: string;
  code: string;
}

export interface IAddCountry {
  name: string;
  code: string;
}

export interface IUpdateCountry extends IAddCountry {
  id: number;
}
