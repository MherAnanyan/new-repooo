export interface DynamicObject {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

export enum ESortDirections {
  asc = "ASC",
  desc = "DESC",
}
