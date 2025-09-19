export interface IChartInitialState {
  charts: IEventLocationChart[];
}

export interface IEventLocationChart {
  id: number;
  name: string;
  key: string;
}

export interface IAddChart {
  name: string;
  location_id: number;
}

export interface IDuplicateChart {
  name: string;
  location_id: number;
  key: string;
}

export interface IUpdateChart {
  name: string;
  id: number;
}
