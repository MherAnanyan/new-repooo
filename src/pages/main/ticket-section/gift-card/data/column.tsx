import { convertDateToString, formatNumberToDecimal } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IGiftCardItem } from "store/interface/gift-card";
import { GiftCardState } from "../components/GiftCardState";
import { BasicTypography } from "shared/ui/Typography";

export const columns: IColumn<IGiftCardItem>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Sender",
    field: "Sender",
    layout(record: IGiftCardItem) {
      return (
        <BasicTypography
          title={record?.sender_contact || record?.sender_name}
        />
      );
    },
  },
  {
    label: "Recipient",
    field: "Recipient",
    layout(record: IGiftCardItem) {
      return <BasicTypography title={record?.recipient_contact} />;
    },
  },
  {
    label: "Recipient name",
    field: "recipient_name",
  },
  {
    label: "Code",
    field: "code",
  },
  {
    label: "Amount",
    field: "amount",
    layout(record: IGiftCardItem) {
      const formattedAmount = formatNumberToDecimal(record?.amount);
      return <BasicTypography title={formattedAmount} />;
    },
  },
  {
    label: "Used amount",
    field: "used_amount",
    layout(record: IGiftCardItem) {
      const formattedAmount = formatNumberToDecimal(record?.used_amount);

      return <BasicTypography title={formattedAmount} />;
    },
  },
  {
    label: "State",
    field: "state",
    layout(record: IGiftCardItem) {
      return <GiftCardState state={record?.state} />;
    },
  },
  {
    label: "Activated date",
    field: "activated_at",
    layout: (record: IGiftCardItem) => {
      if (record?.activated_at) {
        const date = convertDateToString(record?.activated_at);
        return <div>{date}</div>;
      }
      return <div>-</div>;
    },
  },
  {
    label: "Updated date",
    field: "updated_at",
    layout: (record: IGiftCardItem) => {
      if (record?.updated_at) {
        const date = convertDateToString(record?.updated_at);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
