import { useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { ERoutes } from "routes/routes.enum";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import { IOrder } from "store/interface/order";
import { getOrdersGrid } from "store/slices/order";
import { columns } from "./data/column";
import { useSelector } from "react-redux";
import { selectCurrencies } from "store/slices/currency";
import { EPermissions } from "resources/permissions.enum";
import Filter from "./components/Filter";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";

const Orders = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        payment_method: "",
        orderState: "",
      },
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IOrder>({
    fetchFunction: getOrdersGrid,
    watch,
  });

  const currencies = useSelector(selectCurrencies);

  const getActions = (rowData: IOrder) => {
    return [
      {
        label: t("View"),
        onClick: () => {
          navigate(`/${ERoutes.Order}/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.View} />,
        permission: EPermissions.GetOrderById,
      },
    ];
  };

  const columnsData = [
    ...columns,
    {
      label: "Amount",
      layout: (record: IOrder) => {
        const currency = currencies.find(
          (i) => i.code === record.currency
        )?.code;

        return (
          <BasicTypography
            title={`${record.discounted_amount ?? record.amount} ${currency}`}
          />
        );
      },
    },
  ];

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IOrder>
        tableTitle={"Orders"}
        columns={columnsData}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        AdvancedFilters={<Filter />}
      />
    </FormProvider>
  );
};

export default Orders;
