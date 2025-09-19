import { Box } from "@mui/material";
import { Link } from "react-router";
import { ERoutes } from "routes/routes.enum";
import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { BasicTypography } from "shared/ui/Typography";
import { EBookingLogAction } from "store/enums";
import { IBookingLog } from "store/interface/booking-log";

export const columns: IColumn<IBookingLog>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Changed by",
    field: "changed_by",
  },
  {
    label: "Changed at",
    field: "changed_at",
    layout: (record: IBookingLog) => {
      if (record?.changed_at) {
        const date = convertDateToString(record?.changed_at);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
  {
    label: "Changed field",
    field: "state",
    layout: (record: IBookingLog) => {
      if (record.action_type === EBookingLogAction.Organization) {
        return (
          <Link
            to={`/${ERoutes.Organizations}`}
            state={{ organization_name: record.organization.name }}
          >
            {record.organization.name}
          </Link>
        );
      } else {
        return (
          <Link to={`/${ERoutes.UnitDetail}/${record?.unitId}`}>
            {record.unitName}
          </Link>
        );
      }
    },
  },
  {
    label: "Changed field",
    field: "state",
    layout: (record: IBookingLog) => {
      if (record.action_type === EBookingLogAction.Organization) {
        const directorDocumentChanged = `${record.changes?.directorDocument?.newValue ? "Director document has been chnaged." : ""}`;
        const taxRegistrationChanged = `${record.changes?.taxRegistration?.newValue ? "Tax registration document has been chnaged." : ""}`;
        return (
          <Box>
            {directorDocumentChanged && (
              <BasicTypography title={directorDocumentChanged} component="p" />
            )}
            {taxRegistrationChanged && (
              <BasicTypography title={taxRegistrationChanged} component="p" />
            )}
          </Box>
        );
      }
      if (record.action_type === EBookingLogAction.UnitAddEdit) {
        const title = `Unit info has been changed`;
        return <BasicTypography title={title} />;
      }
      if (record.action_type === EBookingLogAction.UnitAvailability) {
        const title = `Unit available quantity has been changed from 
        ${record.changes?.available_quantity?.oldValue} to ${record.changes?.available_quantity?.newValue}`;
        return <BasicTypography title={title} />;
      }
      if (record.action_type === EBookingLogAction.UnitPrice) {
        return (
          <Box>
            {record.changes?.base_price?.newValue && (
              <BasicTypography
                title={`Base price has been changed from ${record.changes?.base_price.oldValue} to ${record.changes?.base_price?.newValue}.`}
                component="p"
              />
            )}
            {record.changes?.prices?.newValue?.length && (
              <BasicTypography
                title={`Pricing values hae been changed.`}
                component="p"
              />
            )}
          </Box>
        );
      }

      return <></>;
    },
  },
];
