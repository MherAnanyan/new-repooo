import { combineReducers } from "redux";
import common from "./common";
import userReducer from "./user";
import authReducer from "./auth";
import role from "./role";
import customerGroup from "./customerGroup";
import customer from "./customer";
import permission from "./permission";
import organization from "./organization";
import country from "./country";
import city from "./city";
import sight from "./sight";
import property from "./property";
import specifications from "./specification";
import facility from "./facility";
import facilityGroup from "./facilityGroup";
import unitCategory from "./unitCategory";
import bed from "./bed";
import unit from "./unit";
import currency from "./currency";
import reservation from "./reservation";
import order from "./order";
import discount from "./discount";
import notification from "./notification";
import template from "./template";
import bookingLog from "./bookingLog";
import event from "./event";
import location from "./location";
import performance from "./performance";
import chart from "./chart";
import ticket from "./ticket";
import slider from "./slider";

const reducers = {
  user: userReducer,
  auth: authReducer,
  common,
  role,
  customerGroup,
  customer,
  permission,
  organization,
  country,
  city,
  sight,
  property,
  specifications,
  facility,
  facilityGroup,
  unitCategory,
  bed,
  unit,
  currency,
  reservation,
  order,
  discount,
  notification,
  template,
  bookingLog,
  event,
  location,
  slider,
  performance,
  chart,
  ticket,
};

const combinedReducers = combineReducers(reducers);
export default combinedReducers;
