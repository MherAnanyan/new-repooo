import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { ITicketGridResponseItem, ITicket } from "store/interface/ticket";
import { TicketState } from "../components/TicketState";
import { Link } from "react-router";
import { Box, Chip, Tooltip, Typography } from "@mui/material";
import { Info } from "@mui/icons-material";

export const columns: IColumn<ITicket>[] = [
  {
    label: "Order id",
    field: "e",
    layout: (record: ITicket) => {
      if (record?.orders?.[0]?.order_id) {
        return (
          <Link to={`/order/${record?.orders?.[0]?.order_id}`} target="_blank">
            {record?.orders?.[0]?.order_id}
          </Link>
        );
      }
      return <div />;
    },
  },
  {
    label: "Transaction",
    field: "a",
    layout(record: ITicket) {
      if (record?.order_info?.transaction_id) {
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2">
              {record?.order_info?.transaction_id}
            </Typography>
            <Tooltip title="This is the transaction ID for the order. It can be used for tracking or reference purposes.">
              <Info color="info" />
            </Tooltip>
          </Box>
        );
      }
      return <></>;
    },
  },
  {
    label: "Contacts",
    field: "c",
    layout(record: ITicket) {
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Chip label={record?.order_info?.email} />
          <Chip label={record?.order_info?.phone} />
        </Box>
      );
    },
  },
  {
    label: "Seat",
    field: "seat_code",
    layout(record: ITicket) {
      if (record?.seat_code_label) {
        return (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {record?.seat_code_label ? (
              <Tooltip title={record?.seat_code_label}>
                <Info color="info" />
              </Tooltip>
            ) : (
              "-"
            )}
          </Box>
        );
      }
      return <></>;
    },
  },
  {
    label: "Amount",
    field: "amount",
  },
  {
    label: "Discounted",
    field: "discounted_amount",
  },
  {
    label: "State",
    field: "state",
    layout(record: ITicketGridResponseItem) {
      return <TicketState state={record?.state} />;
    },
  },
  {
    label: "date",
    field: "s",
    layout: (record: ITicketGridResponseItem) => {
      if (record?.createdDate) {
        const cDate = convertDateToString(record?.createdDate);
        const uDate = convertDateToString(record?.updatedDate);

        return (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              whiteSpace: "wrap",
            }}
          >
            <Typography variant="body2">{cDate}</Typography>
            <Typography variant="body2">{uDate}</Typography>
          </Box>
        );
      }
      return <div />;
    },
  },
];
