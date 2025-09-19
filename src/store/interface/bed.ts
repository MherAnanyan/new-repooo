import { IBaseEntry } from "shared/hooks/useEntries";
import { IBaseEntity } from ".";

export interface IBedInitialState {
  beds: IBed[];
}

export interface IBedSplit {
  id: number;
  width: number;
  length: number;
  is_split: boolean;
}
export interface IBed extends IBaseEntity {
  id: number;
  name: string;
  width: number;
  length: number;
  is_split: boolean;
  split_bed?: number | IBedSplit;
  entries: IBedEntries[];
}

export interface IBedTranslated {
  id: number;
  width: number;
  length: number;
  is_split: boolean;
  split_bed?: number | null;
  name: string;
}

export interface IBedById extends IBed {
  entries: IBedEntries[];
}

export interface IBedEntries extends IBaseEntry {}

export interface IAddBed {
  width: number;
  length: number;
  is_split?: boolean;
  split_bed?: number;
  entries: IBedEntries[];
}
