import { startOfMonth, endOfMonth, getYear } from "date-fns";

export const getFirstAndLastDateOfMonth = (month) => {
  const year = getYear(new Date());
  const date = new Date(year, month);
  const from_date = startOfMonth(date);
  const to_date = endOfMonth(date);

  return { from_date, to_date };
};

export const monthList = [
  { id: 0, month: "January" },
  { id: 1, month: "February" },
  { id: 2, month: "March" },
  { id: 3, month: "April" },
  { id: 4, month: "May" },
  { id: 5, month: "June" },
  { id: 6, month: "July" },
  { id: 7, month: "August" },
  { id: 8, month: "September" },
  { id: 9, month: "October" },
  { id: 10, month: "November" },
  { id: 11, month: "December" },
].map((item) => {
  const { from_date, to_date } = getFirstAndLastDateOfMonth(item.id);
  return {
    ...item,
    from_date,
    to_date,
  };
});
