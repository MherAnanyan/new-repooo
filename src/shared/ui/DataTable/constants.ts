import { ReactNode, JSX } from "react";
import { UseFormWatch, UseFormReset, FieldValues } from "react-hook-form";
import { IGridRequest, IGridResponse } from "store/interface";

export interface IColumn<T> {
  label: string;
  postfix?: string;
  layout?: (row: T) => JSX.Element | string;
  field?: string | undefined;
  sortable?: boolean;
}

export interface IFilterOptions {
  watch: UseFormWatch<FieldValues>;
  reset: UseFormReset<FieldValues>;
}

export interface IEnhancedToolbar {
  onExport?: () => void;
  onAction?: () => void;
  otherActions?: boolean;
  exportEnabled: boolean;
  rowsSelected: number;
  filterOptions: IFilterOptions;
  fetchData: () => void;
  hasFilters: boolean;
  hasSearchInput: boolean;
  handleToggleFilter: () => void;
  hasCustomActions?: boolean;
}

export type ButtonVariantColor =
  | "error"
  | "inherit"
  | "primary"
  | "secondary"
  | "success"
  | "info"
  | "warning";

export interface IAction<T> {
  label: string;
  icon?: ReactNode;
  onClick: (row: T) => void;
  permission?: string;
  endAdornment?: ReactNode;
  hideAction?: boolean;
}

export interface ITableProps<T> {
  columns: IColumn<T>[];
  data?: T[];
  sortable?: boolean;
  onAction?: (arr?: number[]) => void;
  paginatedData?: IGridResponse<T>;
  Filter?: ReactNode;
  AdvancedFilters?: ReactNode;
  onChange: (args: IGridRequest) => void;
  selectable?: boolean;
  getActions?: (row: T) => IAction<T>[];
  enablePagination?: boolean;
  filterOptions?: IFilterOptions;
  hasSearchInput?: boolean;
  gridProp?: string;
  tableTitle: string;
  GeneralActions?: ReactNode;
  selectedList?: number[];
  disabledRowIds?: number[];
  setSelectedList?:
    | ((arg: number[] | ((list: number[]) => number[])) => void)
    | undefined;
  onAddButtonClick?: () => void;
  addButtonPermission?: string;
  onAdvancedFilterChangeCB?: (data: IGridRequest) => void;
  truncateLengthValue?: number;
  showSearch?: boolean;
  selectable_type?: ESelectableType;
}

export const rowsPerPageOptions = [5, 10, 25];

export enum ESelectableType {
  Default = "default",
  Tickets = "tickets",
}
