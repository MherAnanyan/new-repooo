import { EEventCategory, EEventState } from "store/enums";

export const eventStateList = [
  {
    id: EEventState.Active,
    name: "Active",
  },
  {
    id: EEventState.Draft,
    name: "Draft",
  },
];

export const eventCategoryList = [
  {
    id: EEventCategory.Classic,
    name: "Classic",
  },
  {
    id: EEventCategory.Clubs,
    name: "Clubs",
  },
  {
    id: EEventCategory.Concert,
    name: "Concert",
  },
  {
    id: EEventCategory.Entertainment,
    name: "Entertainment",
  },
  {
    id: EEventCategory.ForChildren,
    name: "ForChildren",
  },
  {
    id: EEventCategory.Movies,
    name: "Movies",
  },
  {
    id: EEventCategory.Pools,
    name: "Pools",
  },
  {
    id: EEventCategory.Sports,
    name: "Sports",
  },
  {
    id: EEventCategory.Theatre,
    name: "Theatre",
  },
];

export enum EEventMediaType {
  Main = 1,
  BannerWeb,
  Tablet,
  Extra,
  Video,
}

export const eventTypes = [
  {
    id: 1,
    name: "Seated",
  },
  {
    id: 2,
    name: "General Admission",
  },
  {
    id: 3,
    name: "Standing Only",
  },
  {
    id: 4,
    name: "Virtual",
  },
];

export const defaultTicketTypes = [
  {
    entries: null,
    price: "",
    limit: "",
    category_key: 1,
    color: "",
    visible: true,
  },
];
