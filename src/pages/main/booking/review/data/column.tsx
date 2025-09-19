import { Tooltip, Typography } from "@mui/material";
import { useCallback, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { Link } from "react-router";
import { TableState } from "shared/components/tableState";
import { convertDateToString, truncateText } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IReview } from "store/interface/review";
import { getCustomerByIds, selectCustomerByIds } from "store/slices/customer";
import { AppDispatch } from "store/store";

const useFetchCustomers = (data) => {
  const dispatch = useDispatch<AppDispatch>();
  const customers = useSelector(selectCustomerByIds);

  const customerIds = useMemo(
    () => [...new Set(data?.map((record) => record.customer_id))],
    [data]
  );

  const init = useCallback(async () => {
    const params = new URLSearchParams();

    customerIds.forEach((id) => {
      params.append("ids", id as string);
    });

    const queryString = params.toString();
    await dispatch(getCustomerByIds(queryString));
  }, [dispatch, customerIds]);

  useEffect(() => {
    if (customerIds?.length) {
      init();
    }
  }, [customerIds, init]);

  return customers;
};

export const RenderColumns = ({ data }) => {
  const customers = useFetchCustomers(data);

  const columns: IColumn<IReview>[] = useMemo(
    () => [
      {
        label: "ID",
        field: "id",
      },
      {
        label: "Customer",
        field: "customer_id",
        layout: (record: IReview) => {
          const customerName =
            customers?.find((item) => item.id === record.customer_id)
              ?.fullName || "Not found";
          return <div>{customerName}</div>;
        },
      },
      {
        label: "Property",
        field: "propertyName",
        layout: (record: IReview) => {
          return (
            <Link to={`/property/${record?.propertyId}`}>
              {record?.propertyName}
            </Link>
          );
        },
      },
      {
        label: "Unit",
        field: "unitName",
        layout: (record: IReview) => {
          return (
            <Link to={`/unitDetail/${record?.unitId}`}>{record?.unitName}</Link>
          );
        },
      },
      {
        label: "Avg Rating",
        field: "avg_rating",
      },
      {
        label: "Negative",
        field: "negative_text",
        layout: (record: IReview) => {
          const slicedText = truncateText(record?.negative_text);
          const tooltipTitle =
            slicedText < record?.negative_text && record?.negative_text;
          return (
            <Tooltip title={tooltipTitle}>
              <Typography>{slicedText}</Typography>
            </Tooltip>
          );
        },
      },
      {
        label: "Positive",
        field: "positive_text",
        layout: (record: IReview) => {
          const slicedText = truncateText(record?.positive_text);
          const tooltipTitle =
            slicedText < record?.positive_text && record?.positive_text;
          return (
            <Tooltip title={tooltipTitle}>
              <Typography>{slicedText}</Typography>
            </Tooltip>
          );
        },
      },
      {
        label: "Overall",
        field: "overall_text",
        layout: (record: IReview) => {
          const slicedText = truncateText(record?.overall_text);

          const tooltipTitle =
            slicedText < record?.overall_text && record?.overall_text;
          return (
            <Tooltip title={tooltipTitle}>
              <Typography>{slicedText}</Typography>
            </Tooltip>
          );
        },
      },
      {
        label: "State",
        field: "state",
        layout: (record: IReview) => {
          return <TableState state={record?.state} />;
        },
      },
      {
        label: "Created date",
        field: "createdDate",
        layout: (record: IReview) => {
          if (record?.createdDate) {
            const date = convertDateToString(record?.createdDate);
            return <div>{date}</div>;
          }
          return <div />;
        },
      },
    ],
    [customers]
  );

  return columns;
};
