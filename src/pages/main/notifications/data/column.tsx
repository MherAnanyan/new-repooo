import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { BasicTypography } from "shared/ui/Typography";
import { INotification } from "store/interface/notification";

export const columns: IColumn<INotification>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Title",
    field: "title",
  },
  {
    label: "Content",
    field: "content",
    layout: (record: INotification) => {
      const notificationContent = record?.content.slice(0, 20);
      return <div>{notificationContent}</div>;
    },
  },
  {
    label: "Status",
    field: "is_read",
    layout: (record: INotification) => {
      const readText = record?.is_read ? "Read" : "Not read";
      const fontWeight = record?.is_read ? 300 : 500;
      return <BasicTypography title={readText} sx={{ fontWeight }} />;
    },
  },

  {
    label: "Created date",
    field: "createdDate",
    layout: (record: INotification) => {
      if (record?.createdDate) {
        const date = convertDateToString(record?.createdDate);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
  {
    label: "Updated date",
    field: "updatedDate",
    layout: (record: INotification) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
