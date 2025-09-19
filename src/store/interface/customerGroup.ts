export interface ICustomerGroupInitialState {
  customerGroups: ICustomerGroup[];
}

export interface ICustomerGroup {
  id: number;
  title: string;
}

export interface IAddCustomerGroup {
  title: string;
}
