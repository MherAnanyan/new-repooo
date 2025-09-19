import { ESortDir } from "store/enums";
import { EUserState } from "store/enums/user.enum";
import { IGridRequest } from "store/interface";

export const defaultFilterValues: IGridRequest = {
  pageNumber: 1,
  pageSize: 25,
  sorting: {
    orderBy: "",
    dir: ESortDir.DESC,
  },
  filters: {},
};

export const defaultGridValues = {
  data: [],
  pageConfig: { pageNumber: 1, pageSize: 25 },
  totalCount: 1,
};

export const userStates = [
  {
    id: EUserState.Active,
    name: "Active",
  },
  {
    id: EUserState.Blocked,
    name: "Blocked",
  },
  {
    id: EUserState.Pending,
    name: "Pending",
  },
];

export const reviewStates = [
  {
    id: EUserState.Active,
    name: "Active",
  },
  {
    id: EUserState.Blocked,
    name: "Blocked",
  },
  {
    id: EUserState.Pending,
    name: "Pending",
  },
];

export const toastOptions = {
  style: {
    minWidth: 300,
    padding: "20px",
    maxWidth: 400,
  },
  success: {
    style: {
      background: "white",
      borderLeft: "16px solid #2B9E74",
      borderRadius: 16,
      padding: "16px",
    },
  },
  error: {
    style: {
      background: "white",
      borderLeft: "16px solid #FF0004",
      padding: "16px",
      borderRadius: 16,
    },
  },
  duration: 3000,
};

export const DEFAULT_LANGUAGE_ID = 1;
export const RIGHT_SIDEBAR_WIDTH = 240;

export const max_file_size = 1000000 * 10; //10MB

export const eventColors = [
  "#7a8bdd", // Blue
  "#b260f3", // Purple
  "#338AFF", // Light Blue
  "#B533FF", // Violet
];

export const PASSWORD_REGEX = {
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  symbol: /[!@#$%^&*(),.?":{}|<>]/,
  length: 8,
};

export const PASSWORD_REGEX_DESC = {
  uppercase: "One uppercase",
  lowercase: "One lowercase",
  symbol: "One symbol",
  length: "minimum_8_characters",
};
