import {
  Box,
  Checkbox,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { Fragment, JSX, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { selectTableLoadingState } from "store/slices/common";
import TablePaginationActions from "./components/TablePaginationActions";
import {
  ESelectableType,
  IAction,
  IColumn,
  ITableProps,
  rowsPerPageOptions,
} from "./constants";
import { ESortDirections } from "resources/index.enum";
import DotsMenu from "../DotsMenu";
import { useFormContext } from "react-hook-form";
import FilterWrapper from "./components/FilterWrapper";
import AdvancedFiltersWrapper from "./components/AdvancedFilters";
import ButtonLoader from "../ButtonLoader";
import useUserPermission from "shared/hooks/useUserPermission";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { truncateText } from "shared/helpers";
import useTranslation from "shared/hooks/useTranslation";

const skeletonArr = Array(8).fill("");

const BasicTable = <T extends { id: number }>({
  columns,
  data,
  selectable = false,
  sortable = true,
  paginatedData,
  Filter,
  AdvancedFilters,
  onChange,
  getActions,
  enablePagination = true,
  tableTitle = "Basic Table",
  GeneralActions,
  selectedList,
  setSelectedList,
  onAddButtonClick,
  addButtonPermission = "",
  onAdvancedFilterChangeCB,
  disabledRowIds = [],
  truncateLengthValue = 30,
  showSearch = true,
  selectable_type = ESelectableType.Default,
}: ITableProps<T>): JSX.Element => {
  const { t } = useTranslation();
  const { reset, watch } = useFormContext();
  const { hasPermission } = useUserPermission();
  const pageSize = watch("pageSize");
  const pageNumber = watch("pageNumber");
  const sortDirection = watch("sorting.dir");
  const sortColumn = watch("sorting.orderBy");
  const gridData = paginatedData?.data;
  const isTableLoading = useSelector(selectTableLoadingState);

  const handleCheckAll = useCallback(
    (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
      if (checked) {
        let selectedIds: number[] = [];
        switch (selectable_type) {
          case ESelectableType.Tickets:
            selectedIds = enablePagination
              ? gridData
                  ?.filter(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (i: any) =>
                      !disabledRowIds?.includes(i?.orders?.[0]?.order_id)
                  )
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .map((i: any) => i?.orders?.[0]?.order_id) || []
              : // eslint-disable-next-line @typescript-eslint/no-explicit-any
                data?.map((i: any) => i?.orders?.[0]?.order_id) || [];
            break;
          default:
            selectedIds = enablePagination
              ? gridData
                  ?.filter((i) => !disabledRowIds?.includes(i.id))
                  .map((i) => i.id) || []
              : data?.map((i) => i.id) || [];
        }

        setSelectedList?.(selectedIds);
      } else {
        setSelectedList?.([]);
      }
    },
    [
      data,
      disabledRowIds,
      enablePagination,
      gridData,
      selectable_type,
      setSelectedList,
    ]
  );

  const isCheckedAll = useMemo(() => {
    switch (selectable_type) {
      case ESelectableType.Tickets:
        return (
          selectedList &&
          selectedList?.length > 0 &&
          selectedList?.length ===
            (enablePagination
              ? disabledRowIds
                ? gridData?.filter(
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (item: any) =>
                      !disabledRowIds.includes(item?.orders?.[0]?.order_id)
                  )
                : gridData
              : data
            )?.length
        );
      default:
        return (
          selectedList &&
          selectedList?.length > 0 &&
          selectedList?.length ===
            (enablePagination
              ? disabledRowIds
                ? gridData?.filter((item) => !disabledRowIds.includes(item.id))
                : gridData
              : data
            )?.length
        );
    }
  }, [
    data,
    disabledRowIds,
    enablePagination,
    gridData,
    selectable_type,
    selectedList,
  ]);

  const handleCheckRow = useCallback(
    (row, checked: boolean) => {
      switch (selectable_type) {
        case ESelectableType.Tickets:
          if (checked) {
            setSelectedList?.((state: number[]) => [
              ...state,
              row?.orders?.[0]?.order_id,
            ]);
          } else {
            setSelectedList?.((state: number[]) =>
              state.filter((i: number) => i !== row?.orders?.[0]?.order_id)
            );
          }
          break;
        default:
          if (checked) {
            setSelectedList?.((state: number[]) => [...state, row.id]);
          } else {
            setSelectedList?.((state: number[]) =>
              state.filter((i: number) => i !== row.id)
            );
          }
      }
    },
    [selectable_type, setSelectedList]
  );

  const handleRowsPerPageChange: React.ChangeEventHandler<
    HTMLTextAreaElement | HTMLInputElement
  > = (e) => {
    const value = e?.target.value;
    reset({
      ...watch(),
      pageNumber: 1,
      pageSize: value,
    });
    onChange?.({ ...watch() });
  };

  const handleClickAction = useCallback((action: IAction<T>, row: T) => {
    action.onClick(row);
  }, []);

  const getActionColumn = useCallback((): IColumn<T> => {
    return {
      label: " ",
      field: "actions",
      layout: (row: T) => {
        const actions = getActions?.(row) || [];
        const filteredActions = actions.filter(
          (act) => hasPermission(act.permission || "") && !act.hideAction
        );
        if (filteredActions?.length) {
          return (
            <DotsMenu<T>
              actions={filteredActions}
              onActionClick={handleClickAction}
              row={row}
            />
          );
        }
        return <></>;
      },
    };
  }, [getActions, handleClickAction, hasPermission]);

  const columnsData = useMemo(() => {
    const hasActions = !!getActions;

    return hasActions ? [...columns, getActionColumn()] : columns;
  }, [columns, getActionColumn, getActions]);

  const handlePageChange = (
    _: React.MouseEvent<HTMLButtonElement, MouseEvent> | null,
    pageNumber: number
  ) => {
    reset({
      ...watch(),
      pageNumber: pageNumber + 1,
    });
    onChange?.({ ...watch() });
  };

  const handleSort = useCallback(
    (prop: string | undefined, direction: string) => () => {
      const sortDirections: { [key: string]: string } = ESortDirections;
      reset({
        ...watch(),
        sorting: {
          orderBy: prop,
          dir: sortDirections?.[direction],
        },
      });
      onChange?.({ ...watch() });
    },
    [onChange, reset, watch]
  );

  const noResults = useMemo(() => {
    return !(enablePagination ? gridData?.length : data?.length);
  }, [data?.length, enablePagination, gridData?.length]);

  const generateColumns = useMemo(() => {
    return (
      <Fragment>
        {selectable ? (
          <TableCell align="left" size="small">
            {gridData?.length ? (
              <Checkbox checked={isCheckedAll} onChange={handleCheckAll} />
            ) : null}
          </TableCell>
        ) : null}

        {columnsData?.map((column, index) => {
          return (
            <TableCell
              size="small"
              key={index}
              align={column?.field === "actions" ? "right" : "left"}
            >
              {sortable ? (
                <TableSortLabel
                  disabled={
                    column.field === "actions" || column?.sortable === undefined
                  }
                  active={sortColumn === column.field}
                  direction={sortDirection?.toLowerCase() || "asc"}
                  onClick={handleSort(
                    column?.field,
                    sortDirection?.toLowerCase() === "asc" ? "desc" : "asc"
                  )}
                  sx={{ width: "max-content" }}
                >
                  <Typography variant="caption" fontWeight={500}>
                    {t(column.label)}
                  </Typography>
                </TableSortLabel>
              ) : (
                <>
                  <Typography
                    fontSize={12}
                    sx={{
                      width: "max-content",
                    }}
                  >
                    {t(column.label)}
                    {column?.postfix && <sup>{column.postfix}</sup>}
                  </Typography>
                </>
              )}
            </TableCell>
          );
        })}
      </Fragment>
    );
  }, [
    columnsData,
    gridData?.length,
    handleCheckAll,
    handleSort,
    isCheckedAll,
    selectable,
    sortColumn,
    sortDirection,
    sortable,
    t,
  ]);

  const generateSingleRow = (row) => {
    let checked = false;
    switch (selectable_type) {
      case ESelectableType.Tickets:
        checked = selectedList?.includes(row?.orders?.[0]?.order_id) || false;
        break;
      default:
        checked = selectedList?.includes(row.id) || false;
    }
    let disabled = false;
    switch (selectable_type) {
      case ESelectableType.Tickets:
        disabled =
          disabledRowIds?.includes(row?.orders?.[0]?.order_id) || false;
        break;
      default:
        disabled = disabledRowIds?.includes(row.id) || false;
    }
    // const isChecked =
    return (
      <Fragment>
        {selectable ? (
          <TableCell size="small" scope="row">
            <Checkbox
              checked={checked}
              onChange={(_, checked) => handleCheckRow(row, checked)}
              disabled={disabled}
            />
          </TableCell>
        ) : null}
        {columnsData?.map((column, index) => {
          const field = column?.field as keyof T;
          const value = column?.layout
            ? column?.layout(row)
            : (row[field] as string | number);
          const isNeedTruncate =
            typeof value === "string" && value?.length > truncateLengthValue;
          const slicedValue = isNeedTruncate
            ? truncateText(value, truncateLengthValue)
            : value;

          return (
            <Fragment key={index}>
              <TableCell size="small" scope="row">
                <Tooltip title={isNeedTruncate ? value : ""}>
                  <Typography variant="caption" whiteSpace={"nowrap"}>
                    {slicedValue || "-"}
                  </Typography>
                </Tooltip>
              </TableCell>
            </Fragment>
          );
        })}
      </Fragment>
    );
  };

  const generateRowsPaginated = () => {
    return gridData?.map((row: T, rowIndex) => (
      <Fragment key={rowIndex}>
        <TableRow hover>{generateSingleRow(row)}</TableRow>
      </Fragment>
    ));
  };

  const generateSimpleRows = () => {
    return data?.map((row, rowIndex) => (
      <TableRow key={rowIndex}>{generateSingleRow(row)}</TableRow>
    ));
  };

  const getPagination = (component: React.ElementType = "td") => {
    const count = paginatedData?.totalCount;
    return gridData?.length && enablePagination ? (
      <TablePagination
        labelRowsPerPage={t("Rows per page")}
        component={component}
        count={count || 1}
        rowsPerPage={Number(pageSize)}
        rowsPerPageOptions={rowsPerPageOptions}
        page={pageNumber - 1}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        ActionsComponent={TablePaginationActions}
      />
    ) : null;
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mb: 2,
          alignItems: "center",
          flexFlow: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="h6">{t(tableTitle)}</Typography>
        <Box>
          <Box
            sx={{ display: "flex", gap: { xs: 0.5, sm: 2 }, flexWrap: "wrap" }}
          >
            {GeneralActions ? <Box>{GeneralActions}</Box> : null}
            {onAddButtonClick && hasPermission(addButtonPermission) ? (
              <Box>
                <ButtonLoader
                  isLoading={false}
                  startIcon={<IconComponent variant={EIconVariant.Add} />}
                  onClick={onAddButtonClick}
                  variant={"contained"}
                >
                  <Typography variant="button">{t("Add")}</Typography>
                </ButtonLoader>
              </Box>
            ) : null}

            {!!AdvancedFilters && (
              <AdvancedFiltersWrapper
                fetchData={onChange}
                onChangeCB={onAdvancedFilterChangeCB}
              >
                {AdvancedFilters}
              </AdvancedFiltersWrapper>
            )}
          </Box>
        </Box>
      </Box>
      {!!Filter && (
        <Box mb={2}>
          <FilterWrapper fetchData={onChange} showSearch={showSearch}>
            {Filter}
          </FilterWrapper>
        </Box>
      )}
      {selectable && selectedList?.length ? (
        <Toolbar
          sx={{
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            pl: { sm: 1.3 },
            pr: { xs: 1, sm: 2 },
            ...(selectedList && selectedList?.length > 0
              ? {
                  backgroundColor: "var(--mui-palette-primary-main)",
                  color: "white",
                }
              : {}),
          }}
        >
          {selectedList && selectedList?.length > 0 ? (
            <Typography
              sx={{ flex: "1 1 100%" }}
              color="inherit"
              variant="subtitle1"
              component="div"
            >
              {selectedList?.length} {t("selected")}
            </Typography>
          ) : null}
        </Toolbar>
      ) : null}
      {isTableLoading ? (
        skeletonArr.map((_, i) => {
          return (
            <Skeleton
              key={i}
              variant="rounded"
              animation="wave"
              height={50}
              sx={{ mb: "4px" }}
            />
          );
        })
      ) : (
        <TableContainer component={Paper} sx={{ maxHeight: "auto" }}>
          <Table stickyHeader aria-label="simple table">
            {!noResults && (
              <TableHead sx={{ minHeight: 50 }}>
                <TableRow>{generateColumns}</TableRow>
              </TableHead>
            )}

            {!noResults ? (
              <TableBody>
                <Fragment>
                  {enablePagination
                    ? generateRowsPaginated()
                    : generateSimpleRows()}
                </Fragment>
              </TableBody>
            ) : (
              <TableBody>
                <TableRow>
                  <TableCell>{t("No data")}</TableCell>
                </TableRow>
              </TableBody>
            )}

            <TableFooter
              sx={{
                position: "sticky",
                bottom: 0,
                backgroundColor: "background.paper",
                zIndex: 2,
                "& p": {
                  margin: 0,
                },
              }}
            >
              <TableRow>{getPagination()}</TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default BasicTable;
