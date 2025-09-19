import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IFacilityGroup } from "store/interface/facilityGroup";
import { EFacilityType } from "../../facility/enum";

export const columns: IColumn<IFacilityGroup>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Type",
    field: "type",
    layout: (record: IFacilityGroup) => {
      const facilityTypeTitle = EFacilityType[record?.type];
      return <>{facilityTypeTitle}</>;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IFacilityGroup) => {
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
    layout: (record: IFacilityGroup) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
