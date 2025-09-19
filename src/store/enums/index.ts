export enum ELocalStorage {
  Auth = "Authorization",
  Expiration = "Expires",
  Language = "Language",
  ActiveSidebarItem = "ActiveSidebarItem",
  RefreshToken = "RefreshToken",
}

export enum ERequestStatus {
  FULFILLED = "fulfilled",
  PENDING = "pending",
  REJECTED = "rejected",
}

export enum ECustomerContactType {
  Phone = 1,
  Email,
}

export enum ECustomerGender {
  Male = 1,
  Female,
  Other,
}

export enum ECustomerRegisteredState {
  Guest = 1,
  Registered,
}

export enum ECustomerState {
  Active = 1,
  Blocked,
  Pending,
}

export enum EFormMode {
  ADD = "add",
}

export enum EUnitState {
  Active = 1,
  Draft,
}

export enum EReservationState {
  Created = 1,
  Processing,
  Active,
  NotActive,
  Canceled,
  Paid,
  Expired,
  Refunded,
}

export enum EReservationType {
  Online = 1,
  Offline,
}
export enum EOrderState {
  Created = 1,
  Processing,
  Completed,
  Rejected,
  Canceled,
  Expired,
  Refunded,
}

export enum EProductType {
  Reservation = 1,
  Ticket,
  GiftCard,
}

export enum EPaymentMethod {
  ARCA_CARD = 1,
  FASTSHIFT,
  BIND_CARD,
  GIFT_CARD,
  FREE,
}

export enum EReviewType {
  Staff = 1,
  Facilities,
  Cleanliness,
  Comfort,
  ValueForMoney,
  Location,
}

export enum EReviewState {
  Active = 1,
  Blocked,
  Pending,
}

export enum ERoommateType {
  Adult = 1,
  Child,
}

export enum EOrganizationState {
  Active = 1,
  Draft,
}

export enum ESortDir {
  ASC = "ASC",
  DESC = "DESC",
}

export enum EDiscountType {
  Manual = 1,
  Automatic,
  Loyalty,
}

export enum ECouponType {
  Fixed = 1,
  Percentage,
}

export enum EDiscountConditionType {
  SubTotal = 1,
  Quantity,
  PaymentMethod,
}

export enum EConditionType {
  EqualsOrLess = 1,
  Less,
  IsEqual,
  IsNotEqual,
  EqualsOrGreater,
  Greater,
}

export enum EDiscountState {
  Draft = 1,
  Active,
  Terminated,
}

export enum EUserRole {
  SuperAdmin = 1,
  Manager,
  Partner,
}

export enum EBookingLogAction {
  UnitPrice = 1,
  UnitAvailability,
  Organization,
  UnitAddEdit,
}

export enum EEventState {
  Active = 1,
  Draft,
  // Canceled,
  // Postponed,
  // SoldOut,
}

export enum EExternalEventState {
  DRAFT = 0,
  ACTIVE,
}

export enum EEventType {
  Seated = 1,
  GeneralAdmission,
  StandingOnly,
  Virtual,
}

export enum EPerformanceState {
  ForSale = 1,
  Closed,
  Canceled,
  Postponed,
  SoldOut,
}

export enum EEventCategory {
  Concert = 1,
  Theatre,
  ForChildren,
  Entertainment,
  Sports,
  Clubs,
  Classic,
  Movies,
  Pools,
}

export enum ELocationType {
  OFFLINE = 1,
  ONLINE,
}

export const loc = {
  Offline: 1,
  Online: 2,
};

export enum ECurrencies {
  AMD = "AMD",
  USD = "USD",
}

export enum ETicketState {
  Created = 1,
  Processing,
  Paid,
  Used,
  Refunded,
  Canceled,
  Expired,
}

export enum EGiftCardState {
  Created = 1,
  Paid,
  Activated,
  Expired,
  Canceled,
}

export enum EChartVenueType {
  SIMPLE = "SIMPLE",
  WITH_SECTIONS_AND_FLOORS = "WITH_SECTIONS_AND_FLOORS",
  WITH_ZONES = "WITH_ZONES",
}

export enum EUserOrganizationType {
  Booking = 1,
  Event,
}
