export enum EPermissions {
  //#region User
  CreateUser = "User_post",
  PostUserGrid = "User/Grid_post",
  GetUserById = "User/{id}_get",
  UpdateUser = "User/{id}_put",
  CreateUserMerchant = "User/Create-Event-Merchant_post",
  UpdateUserStateById = "User/State/{id}/{state}_put",

  //#endregion
  //#region Role
  CreateRole = "Role_post",
  PostRoleGrid = "Role/Grid_post",
  GetRole = "Role_get",
  GetRoleById = "Role/{id}_get",
  UpdateRole = "Role/{id}_put",
  DeleteRoleById = "Role/{id}_delete",
  //#endregion
  //#region Permission
  GetPermission = "Permission_get",
  PostPermissionGrid = "Permission/Grid_post",
  GetPermissionGroup = "Permission/Group_get",
  GetPermissionById = "Permission/{id}_get",
  UpdatePermission = "Permission/Update_post",
  //#endregion
  //#region Customer
  GetCustomerById = "Customer/{id}_get",
  PostCustomerAssignToGroup = "Customer/Assign-To-Group_post",
  PostCustomerGrid = "Customer/Grid_post",
  UpdateCustomerInfo = "Customer/Update-Customer-Info_put",
  //#endregion
  //#region Customer group
  GetCustomerGroup = "Customer-Group_get",
  CreateCustomerGroup = "Customer-Group_post",
  UpdateCustomerGroup = "Customer-Group/{id}_put",
  DeleteCustomerGroupById = "Customer-Group/{id}_delete",
  //#endregion
  //#region Organization
  GetBookingOrganization = "Booking-Organization_get",
  PostBookingOrganizationGrid = "Booking-Organization/Grid_post",
  CreateBookingOrganization = "Booking-Organization_post",
  UpdateBookingOrganization = "Booking-Organization/{id}_put",
  DeleteBookingOrganizationById = "Booking-Organization/{id}_delete",
  PutBookingOrganizationStateById = "Booking-Organization/State/{id}/{state}_put",
  //#endregion
  //#region Specification
  GetSpecificationById = "Specification/{id}_get",
  CreateSpecification = "Specification_post",
  UpdateSpecification = "Specification/{id}_put",
  DeleteSpecificationById = "Specification/{id}_delete",
  //#endregion
  //#region Property
  PostPropertyGrid = "Property/grid_post",
  GetPropertyById = "Property/{id}_get",
  GetPropertyTranslatedById = "Property/Translated/{id}_get",
  CreateProperty = "Property_post",
  UpdateProperty = "Property/{id}_put",
  PutPropertyStateById = "Property/State/{id}/{state}_put",
  DeletePropertyById = "Property/{id}_delete",
  GetProperty = "Property_get",
  //#endregion
  //#region Facility
  GetFacilityById = "Facility/{id}_get",
  PostFacilityGrid = "Facility/Grid_post",
  CreateFacility = "Facility_post",
  UpdateFacility = "Facility/{id}_put",
  DeleteFacilityById = "Facility/{id}_delete",
  //#endregion
  //#region Facility group
  GetFacilityGroup = "FacilityGroup_get",
  GetFacilityGroupWithFacilities = "FacilityGroup/With-Facilities_get",
  GetFacilityGroupById = "FacilityGroup/{id}_get",
  CreateFacilityGroup = "FacilityGroup_post",
  UpdateFacilityGroup = "FacilityGroup/{id}_put",
  DeleteFacilityGroupById = "FacilityGroup/{id}_delete",
  //#endregion
  //#region Review
  PostReviewGrid = "Review/grid_post",
  GetReviewTranslatedById = "Review/translated/{id}_get",
  UpdateReviewStateById = "Review/State/{id}/{state}_put",
  //#endregion
  //#region Bed
  GetBedById = "Bed/{id}_get",
  CreateBed = "Bed_post",
  UpdateBed = "Bed/{id}_put",
  DeleteBedById = "Bed/{id}_delete",
  //#endregion
  //#region Unit category
  CreateUnitCategory = "Unit-Category_post",
  PostUnitCategoryGrid = "Unit-Category/grid_post",
  GetUnitCategoryById = "Unit-Category/{id}_get",
  GetUnitCategoryTranslatedById = "Unit-Category/Translated/{id}_get",
  UpdateUnitCategory = "Unit-Category/{id}_put",
  GetUnitCategory = "Unit-Category_get",
  DeleteUnitCategoryById = "Unit-Category/{id}_delete",
  CheckUnitAvailability = "Unit/Check-Availability_post",
  //#endregion
  //#region Unit
  CreateUnit = "Unit_post",
  PostUnitGrid = "Unit/Grid_post",
  GetUnitById = "Unit/{id}_get",
  GetUnitTranslatedById = "Unit/Translated/{id}_get",
  UpdateUnit = "Unit/{id}_put",
  UpdateUnitStateById = "Unit/State/{id}/{state}_put",
  //#endregion
  //#region Translation
  PostTranslationGrid = "Translation/Grid_post",
  CreateTranslation = "Translation_post",
  UpdateTranslation = "Translation_put",
  DeleteTranslationByKey = "Translation/{key}_delete",
  //#endregion
  //#region Language
  CreateLanguage = "Language_post",
  //#endregion
  //#region Country
  PostCountryGrid = "Country/Grid_post",
  CreateCountry = "Country_post",
  UpdateCountry = "Country/{id}_put",
  DeleteCountryById = "Country/{id}_delete",
  //#endregion
  //#region City
  PostCityGrid = "City/Grid_post",
  CreateCity = "City_post",
  UpdateCity = "City/{id}_put",
  DeleteCityById = "City/{id}_delete",
  //#endregion
  //#region Sight
  GetSight = "Sight_get",
  PostSightGrid = "Sight/Grid_post",
  CreateSight = "Sight_post",
  UpdateSight = "Sight/{id}_put",
  DeleteSightById = "Sight/{id}_delete",
  //#endregion
  //#region Reservation
  PostReservationGrid = "Reservation/Filtered_post",
  GetReservationById = "Reservation/{id}_get",
  CreateReservation = "Reservation_post",
  DownloadReservationReport = "Reservation/Report/Excel_get",
  CreateOfflineReservation = "Reservation/Create-Offline_post",
  //#endregion
  //#region Order
  GetOrderById = "Order/{id}_get",
  PostOrderGrid = "Order/Grid_post",
  //#endregion
  //#region Discount
  CreateDiscount = "Discount_post",
  GetDiscountById = "Discount/{id}_get",
  UpdateDiscount = "Discount/{id}_put",
  PostDiscountGrid = "Discount/Grid_post",
  DeleteDiscountById = "Discount/{id}_delete",
  UpdateStateDiscount = `Discount/State/{id}/{state}_put`,
  GenerateCoupons = "Discount/Generate-Coupons_post",
  //#endregion
  //#region Notification
  GetNotificationById = "Notification/{id}_get",
  MarkAllAsReadNotification = "Notification/Marks-All-As-Read_put",
  MarkAsReadNotification = "Notification/Marks-As-Read/{id}_put",
  DeleteNotificationById = "Notification/{id}_delete",
  PostNotificationGrid = "Notification/Grid_post",
  //#endregion
  //#region News Letter
  GetAllSubscribers = "News-Letter_get",
  //#endregion
  //#region Template
  CreateTemplate = "Template_post",
  UpdateTemplate = "Template/{id}_put",
  PostTemplateGrid = "Template/Grid_post",
  SendNewsTemplate = "Template/Send-News_post",
  //#endregion
  //#region Dashboard
  GetCustomerCount = "Customer/Total/Count_get",
  GetReservationsCount = "Reservation/Total/Count_get",
  //#endregion
  //#region Booking Logs
  GetBookingLogGrid = "Booking-Log/Grid_post",
  //#endregion
  //#region Events
  GetEvents = "Event_get",
  GetEventById = "Event/{id}_get",
  CreateEvent = "Event_post",
  UpdateEvent = "Event/{id}_put",
  DeleteEventById = "Event/{id}_delete",
  PostEventGrid = "Event/Grid_post",
  UploadEventImage = "Event/Upload/{id}_post",
  UpdateStateEvent = "Event/State/{id}_put",
  UpdateExternalEventState = "Event/External/State/{id}_put",
  //#endregion
  //#region Location
  GetLocations = "Location_get",
  GetLocationById = "Location/{id}_get",
  CreateLocation = "Location_post",
  UpdateLocation = "Location/{id}_put",
  DeleteLocationById = "Location/{id}_delete",
  PostLocationGrid = "Location/Grid_post",
  //#endregion
  //#region Performance
  GetPerformances = "Performance_get",
  GetPerformanceById = "Performance/{id}_get",
  CreatePerformance = "Performance_post",
  UpdatePerformance = "Performance/{id}_put",
  DeletePerformanceById = "Performance/{id}_delete",
  PostPerformanceGrid = "Performance/Grid_post",
  DuplicatePerformance = "Performance/Duplicate_post",
  GetExternalPerformanceGrid = "Performance/Grid/External_post",
  UpdateExternalPerformanceState = "Performance/External/State/{id}_put",
  AddChartToCategories = "Performance/External/Add-Chart/{id}_post",
  //#endregion
  //#region Charts
  CreateChart = "Chart_post",
  UpdateChart = "Chart/{id}_put",
  PostChartGrid = "Chart/By-Location/{id}_get",
  DuplicateChart = "Chart/Duplicate_post",
  GetChartById = "Chart/{id}_get",
  //#endregion

  //#region Tickets
  PostTicketGrid = "Ticket/Grid_post",
  GetTicketById = "Ticket/{id}_get",
  UseTicket = "Ticket/Use_put",
  ResendTicket = "Ticket/Resend-Ticket_post",
  DownloadTicketVoucher = "Ticket/Download-Voucher-Admin/{id}_get",
  ExportTickets = "Ticket/Export_post",
  RefoundTickets = "Ticket/Cancel/{id}_post",

  //#endregion
  //#region Slider
  PostSliderData = "Slider/WithEntries_get",
  //#endregion
  //#region EventOrganization
  PostEventOrganization = "Event-Organization_post",
  PutEventOrganizationStateById = "Event-Organization/State/{id}/{state}_put",
  //#endregion
  //#region Event Category
  PostEventcategory = "Event-Category/Ordering_patch",
  //#endregion
  //#region Tickets
  PostGiftCardGrid = "GiftCard/Grid_post",
  UpdateGiftCard = "GiftCard/{id}_put",
  //#endregion
}
