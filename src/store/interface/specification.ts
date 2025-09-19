import { IBaseEntry } from "shared/hooks/useEntries";

export interface ISpecificationInitialState {
  specification: ISpecification[];
}

export enum ESpecificationType {
  Boolean = 1,
  Date,
}

export interface ISpecification {
  id: number;
  type: ESpecificationType;
  name: string;
  specification?: { type: ESpecificationType; id: number };
}

export interface IAddSpecification extends ISpecificationRequest {}

export interface IUpdateSpecification extends ISpecificationRequest {}

export interface ISpecificationRequest {
  type: number;
  entries: ISpecificationEntries[] | [];
}

export interface ISpecificationEntries extends IBaseEntry {
  name: string;
}
