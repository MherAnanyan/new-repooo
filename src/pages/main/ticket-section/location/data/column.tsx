import { Check, Close } from "@mui/icons-material";
import { Typography } from "@mui/material";
import { IColumn } from "shared/ui/DataTable/constants";
import { ELocationType } from "store/enums";
import { IEventLocationChart } from "store/interface/chart";
import { IEventLocationGridRes } from "store/interface/location";

export const columns: IColumn<IEventLocationGridRes>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Address",
    field: "address",
  },
  {
    label: "Url",
    field: "url",
  },
  {
    label: "Is with Chart",
    field: "has_chart",
    layout: (record: IEventLocationGridRes) => {
      return record.has_chart ? (
        <Check htmlColor={"green"} />
      ) : (
        <Close htmlColor={"red"} />
      );
    },
  },
  {
    label: "Type",
    field: "type",
    layout: (record: IEventLocationGridRes) => {
      return <Typography>{ELocationType[record.type]}</Typography>;
    },
  },
];

export const chartColumns: IColumn<IEventLocationChart>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Key",
    field: "key",
  },
];
