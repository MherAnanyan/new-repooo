import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { IColumn } from "../DataTable/constants";
import { Fragment } from "react/jsx-runtime";
import useTranslation from "shared/hooks/useTranslation";

const MinimalisticTable = <T,>({
  columns,
  gridData,
}: {
  columns: IColumn<T>[];
  gridData: T[];
}) => {
  const { t } = useTranslation();
  return (
    <TableContainer>
      <Table
        sx={{
          mt: 2,
          minWidth: 700,
          "& th,td": {
            borderBottom: "none",
          },
        }}
        aria-label="customized table"
      >
        <TableHead>
          <TableRow>
            {columns.map((column, index) => {
              return <TableCell key={index}>{t(column.label)}</TableCell>;
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {gridData.map((row, index) => {
            return (
              <TableRow key={index}>
                {columns?.map((column, i) => {
                  const field = column?.field as keyof T;
                  const value = row[field] as string | number;
                  return (
                    <Fragment key={i}>
                      {column?.layout ? (
                        <TableCell size="small" scope="row">
                          <Box sx={{ width: "max-content" }}>
                            {column.layout(row)}
                          </Box>
                        </TableCell>
                      ) : (
                        <TableCell size="small" scope="row">
                          {field ? value : "-"}
                        </TableCell>
                      )}
                    </Fragment>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default MinimalisticTable;
