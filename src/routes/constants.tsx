import { OverridableComponent } from "@mui/material/OverridableComponent";
import { SvgIconTypeMap } from "@mui/material";
import {
  Person,
  Settings,
  Event,
  Public,
  Dashboard,
  Key,
  ManageAccounts,
  PersonPin,
  Group,
  Contacts,
  Https,
  Book,
  House,
  Category,
  CorporateFare,
  StarRate,
  FolderSpecial,
  Bed as BedIcon,
  Feedback,
  Flag,
  LocationCity,
  LocationOn,
  Translate,
  Subtitles,
  Rule,
  Paid,
  Article,
  EventNote,
  Image,
  CategoryOutlined,
  ScannerOutlined,
  CardGiftcard,
} from "@mui/icons-material";
import Users from "pages/main/crm/users";
import Role from "pages/main/roleManager/role";
import Permission from "pages/main/roleManager/permission";
import Translations from "pages/main/settings/translations";
import UserProfile from "pages/main/crm/users/components/UserProfile";
import CustomerGroups from "pages/main/crm/customerGroups";
import Customers from "pages/main/crm/customers";
import Languages from "pages/main/settings/languages";
import Organizations from "pages/main/booking/organizations";
import Countries from "pages/main/geolocation/countries";
import Cities from "pages/main/geolocation/cities";
import Sights from "pages/main/geolocation/sights";
import AddEditPermission from "pages/main/roleManager/permission/components/editPermission";
import AddEditRole from "pages/main/roleManager/role/components/AddEditRole";
import Property from "pages/main/booking/property";
import AddEditSpecification from "pages/main/booking/specification/components/AddEditSpecification";
import Facility from "pages/main/booking/facility";
import AddEditFacility from "pages/main/booking/facility/components/AddEditFacility";
import FacilityGroups from "pages/main/booking/facilityGroups";
import AddEditFacilityGroup from "pages/main/booking/facilityGroups/components/addEditFacilityGroup";
import Review from "pages/main/booking/review";
import AddEditBed from "pages/main/booking/bed/components/AddEditBed";
import Bed from "pages/main/booking/bed";
import { ERoutes } from "./routes.enum";

import UnitCategory from "pages/main/booking/unitCategory";
import AddEditUnitCategory from "pages/main/booking/unitCategory/components/AdEditUnitCategory";
import UnitDetail from "pages/main/booking/unit/components/UnitDetail";
import Unit from "pages/main/booking/unit";
import AddEditProperty from "pages/main/booking/property/components/AddEditProperty";
import PropertyDetails from "pages/main/booking/property/components/PropertyDetails";
import Specification from "pages/main/booking/specification";
import ExtensionIcon from "@mui/icons-material/Extension";
import DashboardPage from "pages/main/dashboard";
import Reservation from "pages/main/booking/reservation";
import Orders from "pages/main/order";
import OrderDetail from "pages/main/order/components/OrderDetail";
import { AddReservation } from "pages/main/booking/reservation/components/addReservation";
import { EPermissions } from "resources/permissions.enum";
import AddEditUnit from "pages/main/booking/unit/components/AddEditUnit";
import Discounts from "pages/main/discount";
import DiscountIcon from "@mui/icons-material/Discount";
import AddEditDiscount from "pages/main/discount/components/AddEditDiscount";
import Notifications from "pages/main/notifications";
import Template from "pages/main/crm/templates";
import OfflineReservations from "pages/main/booking/unit/components/OfflineReservations";
import MediaUpload from "shared/components/MediaUpload";
import BookingLogs from "pages/main/booking/log";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import EventIcon from "@mui/icons-material/Event";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import LocalActivityIcon from "@mui/icons-material/LocalActivity";
import EventPage from "pages/main/ticket-section/event";
import ExternalEventsPage from "pages/main/ticket-section/ExternalEvents";
import Performance from "pages/main/ticket-section/performance";
import Location from "pages/main/ticket-section/location";
import AddEditEvent from "pages/main/ticket-section/event/components/AddEditEvent";
import AddEditEventLocation from "pages/main/ticket-section/location/components/AddEditEventLocation";
import AddEditPerformance from "pages/main/ticket-section/performance/components/AddEditPerformance";
import Charts from "pages/main/ticket-section/location/components/Charts";
import ManageEventChart from "pages/main/ticket-section/performance/components/ManageEventChart";
import EventNoteIcon from "@mui/icons-material/EventNote";
import Ticket from "pages/main/ticket-section/ticket";
import { JSX } from "react";
import PerformancePreview from "pages/main/ticket-section/performance/components/Preview";
import SliderMain from "pages/main/ticket-section/slider";
import EventCategoryMain from "pages/main/ticket-section/eventCategory";
import { EventOrganizations } from "pages/main/ticket-section/eventOrganizations";
import TicketScannerPage from "pages/main/settings/scanner";
import GiftCard from "pages/main/ticket-section/gift-card";
import EventMediaUpload from "pages/main/ticket-section/event/components/EventMediaUpload";
import EditExternalEvent from "pages/main/ticket-section/ExternalEvents/components/EditEvent";
import ExternalPerformancePage from "pages/main/ticket-section/externalPerformance";
import { ETicketSource } from "store/interface/externalEvent";

export interface IAdminRoute {
  key: ERoutes | string;
  label: string;
  element?: JSX.Element;
  icon?: OverridableComponent<SvgIconTypeMap<object, "svg">> & {
    muiName: string;
  };
  hidden?: boolean;
  permission?: string;
  singleSidebarRoute?: boolean;
  children?: IAdminRoute[];
}

export interface IAdminRoutesList extends IAdminRoute {
  children?: IAdminRoute[];
}

export const routesWithoutPermission = [
  ERoutes.Dashboard,
  ERoutes.Profile,
  ERoutes.BookingExtras,
  ERoutes.Geolocation,
  ERoutes.Settings,
];

export const alwaysActivePermission = {
  path: "User/Profile",
  method: "get",
};

export const adminRoutesList: IAdminRoutesList[] = [
  {
    key: ERoutes.Dashboard,
    label: "Dashboard",
    element: <DashboardPage />,
    icon: Dashboard,
    singleSidebarRoute: true,
  },
  {
    key: ERoutes.Crm,
    label: "CRM",
    icon: Person,
    children: [
      {
        key: ERoutes.Users,
        label: "Users",
        element: <Users />,
        icon: ManageAccounts,
        permission: EPermissions.PostUserGrid,
      },
      {
        key: ERoutes.Customer,
        label: "Customers",
        element: <Customers />,
        icon: PersonPin,
        permission: EPermissions.PostCustomerGrid,
      },
      {
        key: ERoutes.CustomerGroup,
        label: "Customer Groups",
        element: <CustomerGroups />,
        icon: Group,
        permission: EPermissions.GetCustomerGroup,
      },
      {
        key: ERoutes.Template,
        label: "Subscription Templates",
        element: <Template />,
        icon: Article,
        permission: EPermissions.PostTemplateGrid,
      },
    ],
  },
  {
    key: ERoutes.RoleManager,
    label: "Role Manager",
    icon: Key,
    children: [
      {
        key: ERoutes.Role,
        label: "Roles",
        element: <Role />,
        icon: Contacts,
        permission: EPermissions.PostRoleGrid,
      },
      {
        key: ERoutes.Permission,
        label: "Permissions",
        element: <Permission />,
        icon: Https,
        permission: EPermissions.PostPermissionGrid,
      },
    ],
  },

  {
    key: `${ERoutes.RoleEdit}/:id`,
    label: "Edit",
    element: <AddEditRole />,
    hidden: true,
    permission: EPermissions.UpdateRole,
  },
  {
    key: `${ERoutes.RoleAdd}`,
    label: "Add",
    element: <AddEditRole />,
    hidden: true,
    permission: EPermissions.CreateRole,
  },

  {
    key: `${ERoutes.permissionEdit}/:id`,
    label: "Edit",
    element: <AddEditPermission />,
    hidden: true,
    permission: EPermissions.UpdatePermission,
  },
  {
    key: ERoutes.Profile,
    label: "",
    element: <UserProfile />,
    hidden: true,
  },
  {
    key: `${ERoutes.Order}`,
    label: "Orders",
    element: <Orders />,
    icon: Paid,
    permission: EPermissions.PostOrderGrid,
    singleSidebarRoute: true,
  },
  {
    key: `${ERoutes.OfflineReservations}/:id`,
    label: "Offline Reservations",
    element: <OfflineReservations />,
    permission: EPermissions.CreateOfflineReservation,
    hidden: true,
  },
  {
    key: `/${ERoutes.Order}/:id`,
    label: "Order",
    element: <OrderDetail />,
    hidden: true,
    permission: EPermissions.GetOrderById,
  },
  {
    key: `/${ERoutes.Notification}`,
    label: "Notification",
    element: <Notifications />,
    hidden: true,
    permission: EPermissions.GetOrderById,
  },
  {
    key: `${ERoutes.Discount}`,
    label: "Discount",
    element: <Discounts />,
    icon: DiscountIcon,
    permission: EPermissions.PostDiscountGrid,
    singleSidebarRoute: true,
  },
  {
    key: `${ERoutes.Discount}/edit/:id`,
    label: "Edit",
    element: <AddEditDiscount />,
    hidden: true,
    permission: EPermissions.UpdateDiscount,
  },
  {
    key: `${ERoutes.Discount}/add`,
    label: "Add",
    element: <AddEditDiscount />,
    hidden: true,
    permission: EPermissions.CreateDiscount,
  },
  {
    key: ERoutes.Booking,
    label: "Booking",
    icon: Event,
    children: [
      {
        key: ERoutes.Reservation,
        label: "Reservation",
        element: <Reservation />,
        icon: Book,
        permission: EPermissions.PostReservationGrid,
      },
      {
        key: ERoutes.Property,
        label: "Properties",
        element: <Property />,
        icon: House,
        permission: EPermissions.PostPropertyGrid,
      },

      {
        key: ERoutes.Organizations,
        label: "Organization",
        element: <Organizations />,
        icon: CorporateFare,
        permission: EPermissions.PostBookingOrganizationGrid,
      },
      {
        key: ERoutes.BookingExtras,
        label: "Extras",
        icon: ExtensionIcon,
        children: [
          {
            key: ERoutes.UnitCategory,
            label: "Unit Categories",
            element: <UnitCategory />,
            icon: Category,
            permission: EPermissions.PostUnitCategoryGrid,
          },
          {
            key: ERoutes.HouseRules,
            label: "House Rules",
            element: <Specification />,
            icon: Rule,
            permission: EPermissions.PostPropertyGrid,
          },
          {
            key: ERoutes.Bed,
            label: "Beds",
            element: <Bed />,
            icon: BedIcon,
            permission: EPermissions.GetPropertyById,
          },
          {
            key: ERoutes.Facility,
            label: "Facilities",
            element: <Facility />,
            icon: StarRate,
            permission: EPermissions.PostFacilityGrid,
          },
          {
            key: ERoutes.FacilityGroup,
            label: "Facility groups",
            element: <FacilityGroups />,
            icon: FolderSpecial,
            permission: EPermissions.GetFacilityGroup,
          },
          {
            key: ERoutes.BookingLogs,
            label: "Booking Logs",
            element: <BookingLogs />,
            icon: EventNote,
            permission: EPermissions.GetBookingLogGrid,
          },
        ],
      },
    ],
  },
  {
    key: ERoutes.TicketSection,
    label: "Events",
    icon: EventNoteIcon,
    children: [
      {
        key: ERoutes.Ticket,
        label: "Tickets",
        element: <Ticket />,
        icon: ConfirmationNumberIcon,
        permission: EPermissions.PostTicketGrid,
      },
      {
        key: ERoutes.Events,
        label: "Events",
        element: <EventPage />,
        icon: EventIcon,
        permission: EPermissions.PostEventGrid,
      },
      {
        key: ERoutes.Performance,
        label: "Performances",
        element: <Performance />,
        icon: LocalActivityIcon,
        permission: EPermissions.PostPerformanceGrid,
      },
      {
        key: ERoutes.EventLocation,
        label: "Locations",
        element: <Location />,
        icon: LocationOnIcon,
        permission: EPermissions.PostLocationGrid,
      },
      {
        key: ERoutes.EventCategories,
        label: "Event Categories",
        element: <EventCategoryMain />,
        icon: CategoryOutlined,
        permission: EPermissions.PostEventcategory,
      },
      {
        key: ERoutes.EventOrganizations,
        label: "Event Organizations",
        element: <EventOrganizations />,
        icon: CorporateFare,
        permission: EPermissions.PostEventOrganization,
      },
      {
        key: ERoutes.EventSlider,
        label: "Slider",
        element: <SliderMain />,
        icon: Image,
        permission: EPermissions.PostSliderData,
      },
      {
        key: ERoutes.GiftCard,
        label: "Gift Cards",
        element: <GiftCard />,
        icon: CardGiftcard,
        permission: EPermissions.PostGiftCardGrid,
      },
    ],
  },
  {
    key: ERoutes.ExternalEvents,
    label: "External Events",
    icon: EventNoteIcon,
    children: [
      {
        key: `${ERoutes.ExternalEvents}/${ERoutes.Haytoms}`,
        label: "Haytoms Events",
        element: <ExternalEventsPage source={ETicketSource.HayToms} />,
        icon: EventIcon,
        permission: EPermissions.PostEventGrid,
      },
      {
        key: `${ERoutes.ExternalEvents}/${ERoutes.EventHub}`,
        label: "EventHub Events",
        element: <ExternalEventsPage source={ETicketSource.EventHub} />,
        icon: EventIcon,
        permission: EPermissions.PostEventGrid,
      },
      {
        key: `${ERoutes.ExternalPerformance}/${ERoutes.Haytoms}`,
        label: "Haytoms performances",
        element: <ExternalPerformancePage source={ETicketSource.HayToms} />,
        icon: LocalActivityIcon,
        permission: EPermissions.GetExternalPerformanceGrid,
      },

      {
        key: `${ERoutes.ExternalPerformance}/${ERoutes.EventHub}`,
        label: "Eventhub performances",
        element: <ExternalPerformancePage source={ETicketSource.EventHub} />,
        icon: LocalActivityIcon,
        permission: EPermissions.GetExternalPerformanceGrid,
      },
    ],
  },
  {
    key: `${ERoutes.Performance}/${ERoutes.Chart}/:id`,
    label: "get",
    element: <ManageEventChart />,
    hidden: true,
    permission: EPermissions.UpdatePerformance,
  },
  {
    key: `${ERoutes.Performance}/${ERoutes.PerformancePreview}/:id`,
    label: "get",
    element: <PerformancePreview />,
    hidden: true,
    permission: EPermissions.GetPerformanceById,
  },
  {
    key: `${ERoutes.EventLocation}/${ERoutes.Chart}/:id`,
    label: "get",
    element: <Charts />,
    hidden: true,
    permission: EPermissions.PostChartGrid,
  },

  {
    key: `${ERoutes.Events}/edit/:id`,
    label: "Edit",
    element: <AddEditEvent />,
    hidden: true,
    permission: EPermissions.UpdateEvent,
  },
  {
    key: `${ERoutes.ExternalEvents}/edit/:id`,
    label: "Edit",
    element: <EditExternalEvent />,
    hidden: true,
    permission: EPermissions.UpdateEvent,
  },
  {
    key: `${ERoutes.Events}/add`,
    label: "Add",
    element: <AddEditEvent />,
    hidden: true,
    permission: EPermissions.CreateEvent,
  },
  {
    key: `${ERoutes.Events}/media/:id`,
    label: "Upload Media",
    element: <EventMediaUpload />,
    hidden: true,
    permission: EPermissions.UploadEventImage,
  },

  {
    key: `${ERoutes.Events}/media/:id`,
    label: "Media",
    element: <div>Edit Media</div>,
    hidden: true,
    permission: EPermissions.UploadEventImage,
  },
  {
    key: `${ERoutes.Performance}/edit/:id`,
    label: "Edit",
    element: <AddEditPerformance />,
    hidden: true,
    permission: EPermissions.UpdatePerformance,
  },
  {
    key: `${ERoutes.Performance}/add`,
    label: "Add",
    element: <AddEditPerformance />,
    hidden: true,
    permission: EPermissions.CreatePerformance,
  },
  {
    key: `${ERoutes.EventLocation}/edit/:id`,
    label: "Edit",
    element: <AddEditEventLocation />,
    hidden: true,
    permission: EPermissions.UpdateLocation,
  },
  {
    key: `${ERoutes.EventLocation}/add`,
    label: "Add",
    element: <AddEditEventLocation />,
    hidden: true,
    permission: EPermissions.CreateLocation,
  },

  {
    key: `${ERoutes.Property}/:id`,
    label: "View",
    element: <PropertyDetails />,
    hidden: true,
    permission: EPermissions.GetPropertyById,
  },
  {
    key: `${ERoutes.Property}/edit/:id`,
    label: "Edit",
    element: <AddEditProperty />,
    hidden: true,
    permission: EPermissions.UpdateProperty,
  },
  {
    key: `${ERoutes.Property}/add`,
    label: "Add",
    element: <AddEditProperty />,
    hidden: true,
    permission: EPermissions.CreateProperty,
  },
  {
    key: `${ERoutes.Property}/media/:id`,
    label: "Edit",
    element: <MediaUpload />,
    hidden: true,
    permission: EPermissions.UpdateProperty,
  },
  {
    key: `/property/:id/${ERoutes.Unit}`,
    label: "Units",
    element: <Unit />,
    hidden: true,
    permission: EPermissions.PostUnitGrid,
  },
  {
    key: `${ERoutes.Unit}/edit/:id`,
    label: "Edit",
    element: <AddEditUnit />,
    hidden: true,
    permission: EPermissions.UpdateUnit,
  },
  {
    key: `${ERoutes.Unit}/:id/add`,
    label: "Add",
    element: <AddEditUnit />,
    hidden: true,
    permission: EPermissions.CreateUnit,
  },
  {
    key: `${ERoutes.Unit}/media/:id`,
    label: "Edit",
    element: <MediaUpload />,
    hidden: true,
    permission: EPermissions.UpdateUnit,
  },

  {
    key: `${ERoutes.UnitDetail}/:id`,
    label: "View",
    element: <UnitDetail />,
    hidden: true,
    permission: EPermissions.GetUnitById,
  },

  {
    key: `${ERoutes.UnitCategory}/add`,
    label: "Add",
    element: <AddEditUnitCategory />,
    hidden: true,
    permission: EPermissions.CreateUnitCategory,
  },
  {
    key: `${ERoutes.UnitCategory}/edit/:id`,
    label: "Edit",
    element: <AddEditUnitCategory />,
    hidden: true,
    permission: EPermissions.UpdateUnitCategory,
  },
  {
    key: `${ERoutes.Reservation}/add`,
    label: "Add",
    element: <AddReservation />,
    hidden: true,
    permission: EPermissions.CreateReservation,
  },
  {
    key: `${ERoutes.HouseRulesAdd}`,
    label: "Add",
    element: <AddEditSpecification />,
    hidden: true,
    permission: EPermissions.CreateSpecification,
  },
  {
    key: `${ERoutes.HouseRulesUpdate}/:id`,
    label: "Edit",
    element: <AddEditSpecification />,
    hidden: true,
    permission: EPermissions.UpdateSpecification,
  },
  {
    key: `${ERoutes.Facility}/edit/:id`,
    label: "Edit",
    element: <AddEditFacility />,
    hidden: true,
    permission: EPermissions.UpdateFacility,
  },
  {
    key: `${ERoutes.Facility}/add`,
    label: "Add",
    element: <AddEditFacility />,
    hidden: true,
    permission: EPermissions.CreateFacility,
  },
  {
    key: `${ERoutes.FacilityGroupEdit}/edit/:id`,
    label: "Edit",
    element: <AddEditFacilityGroup />,
    hidden: true,
    permission: EPermissions.UpdateFacilityGroup,
  },
  {
    key: `${ERoutes.FacilityGroupAdd}/add`,
    label: "Add",
    element: <AddEditFacilityGroup />,
    hidden: true,
    permission: EPermissions.CreateFacilityGroup,
  },
  {
    key: `${ERoutes.Bed}/edit/:id`,
    label: "Edit",
    element: <AddEditBed />,
    hidden: true,
    permission: EPermissions.UpdateBed,
  },
  {
    key: `${ERoutes.Bed}/add`,
    label: "Add",
    element: <AddEditBed />,
    hidden: true,
    permission: EPermissions.CreateBed,
  },
  {
    key: ERoutes.Review,
    label: "Reviews",
    element: <Review />,
    icon: Feedback,
    permission: EPermissions.PostReviewGrid,
    singleSidebarRoute: true,
  },
  {
    key: ERoutes.Geolocation,
    label: "Geolocation",
    icon: Public,
    children: [
      {
        key: ERoutes.Countries,
        label: "Countries",
        element: <Countries />,
        icon: Flag,
        permission: EPermissions.PostCountryGrid,
      },
      {
        key: ERoutes.Cities,
        label: "Cities",
        element: <Cities />,
        icon: LocationCity,
        permission: EPermissions.PostCityGrid,
      },
      {
        key: ERoutes.Sights,
        label: "Sights",
        element: <Sights />,
        icon: LocationOn,
        permission: EPermissions.PostSightGrid,
      },
    ],
  },
  {
    key: ERoutes.Settings,
    label: "Settings",
    icon: Settings,
    children: [
      {
        key: ERoutes.Translations,
        label: "Translations",
        element: <Translations />,
        icon: Subtitles,
        permission: EPermissions.PostTranslationGrid,
      },
      {
        key: ERoutes.Languages,
        label: "Languages",
        element: <Languages />,
        icon: Translate,
        permission: EPermissions.CreateLanguage,
      },
      {
        key: ERoutes.Scanner,
        label: "Scanner",
        element: <TicketScannerPage />,
        icon: ScannerOutlined,
        permission: EPermissions.UseTicket,
      },
    ],
  },
];
