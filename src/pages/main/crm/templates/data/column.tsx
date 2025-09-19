import { IColumn } from "shared/ui/DataTable/constants";
import { ITemplate } from "store/interface/template";

export const columns: IColumn<ITemplate>[] = [
  {
    label: "ID",
    field: "id",
    sortable: true,
  },
  {
    label: "Template id",
    field: "template_id",
  },
  {
    label: "Title",
    field: "title",
  },
  {
    label: "Content",
    field: "content",
  },
];
