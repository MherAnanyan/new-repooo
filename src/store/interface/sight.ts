import { ICity } from "./city";

export interface ISightInitialState {
  sights: ISight[];
}

export interface ISight {
  id: number;
  name: string;
  description: string;
  city: ICity;
  lat: string;
  lng: string;
}

export interface IAddSight {
  name: string;
  description: string;
  city: number;
  lat: string;
  lng: string;
}

export interface IUpdateSight extends IAddSight {
  id: number;
}
