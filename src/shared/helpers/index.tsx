import {
  parse,
  format,
  differenceInMonths,
  isAfter,
  parseISO,
  set,
} from "date-fns";
import { IAdminRoutesList } from "routes/constants";
import { PermissionsGroup } from "store/interface/permission";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const convertDateToString = (date: string) => {
  if (!date) {
    return "";
  }
  const initialDate = parse(date, "yyyy-MM-dd'T'HH:mm:ss.SSSX", new Date());
  const formattedTime = format(initialDate, "HH:mm");
  const formattedDate = format(initialDate, "dd/MM/yyyy");

  return `${formattedDate} ${formattedTime}`;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const debounce = (func: (...args: any) => void, timeout = 600) => {
  let timer: NodeJS.Timeout;
  return (...args: []) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func(...args);
    }, timeout);
  };
};

export const checkSubset = (parentArray, subsetArray) => {
  return subsetArray.every((el) => {
    return parentArray?.includes(el) || false;
  });
};

export const formatNameWithIndex = (str: string) => {
  const string = str.replace(/[\W_]/g, " ");
  const [prefix, index] = string.split(" ");
  return {
    prefix,
    index,
  };
};

export const extractUniqueKeys = (route: PermissionsGroup[]) => {
  const keys = new Set<string>();
  route?.forEach((endpoint) => {
    const path = endpoint.path;
    const subString = path.split("/").slice(2); // Remove first two segments (/v1/)
    subString.forEach((str) => {
      if (!str.startsWith(":")) {
        const key = str.toLowerCase();
        keys.add(key);
      }
    });
  });

  return Array.from(keys);
};

export const filterRoutesByPermissions = (
  routes: IAdminRoutesList[],
  filteredUniqPaths: string[]
) => {
  const filteredRoutes = routes
    ?.map((route) => {
      if (route.key === "dashboard") {
        return route;
      }
      if (route.children) {
        const filteredChildren = route.children.filter((child) =>
          filteredUniqPaths.some(
            (path) => child?.key && child?.key?.includes(path as string)
          )
        );

        if (filteredChildren.length > 0) {
          return {
            ...route,
            children: filteredChildren,
          };
        }
      } else if (
        filteredUniqPaths.some((path) => route.key.includes(path as string))
      ) {
        return route;
      }

      return null;
    })
    .filter((route): route is IAdminRoutesList => !!route);
  return filteredRoutes;
};

export const formatDatesToLocaleString = (
  date: Date | null | undefined
): string => {
  if (date) {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    };
    const formattedDate = date.toLocaleDateString("en-US", options);
    return formattedDate;
  }
  return "";
};

export const validateDates = (start, end) => {
  if (!start || !end) return true;

  const startDate = parseISO(new Date(start).toISOString());
  const endDate = parseISO(new Date(end).toISOString());

  if (isAfter(startDate, endDate)) {
    return "Start date cannot be after end date";
  }
  if (differenceInMonths(endDate, startDate) > 2) {
    return "Date range cannot be more than 3 months";
  }

  return true;
};

export const observeStore = (store, onChange) => {
  let currentState;

  function handleChange() {
    const nextState = store.getState();
    if (nextState !== currentState) {
      currentState = nextState;
      onChange(currentState);
    }
  }

  const unsubscribe = store.subscribe(handleChange);
  handleChange();
  return unsubscribe;
};

export const truncateText = (text, length = 7) => {
  if (!text) return "";
  return text.length > length ? text.slice(0, length) + "..." : text;
};

export const formatNumberToDecimal = (number) => {
  const floatNumber = parseFloat(number).toFixed(2);

  const parts = floatNumber.split(".");

  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return parts.join(".");
};

export const generate = (length = 8) => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};

export const exportToExcel = (data, fileName) => {
  let worksheet;
  if (Array.isArray(data) && data.length > 0) {
    if (typeof data[0] === "object" && !Array.isArray(data[0])) {
      // If the first item is an object, assume all items are objects with the same keys
      worksheet = XLSX.utils.json_to_sheet(data);
    } else {
      // If the items are primitives or arrays, convert them to objects with a single key 'item'
      const formattedData = data.map((item) => ({ coupon: item }));
      worksheet = XLSX.utils.json_to_sheet(formattedData);
    }
  } else {
    // If data is empty or not an array, create an empty sheet
    worksheet = XLSX.utils.aoa_to_sheet([["No data available"]]);
  }

  // Create a new workbook and append the worksheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Generate a buffer from the workbook
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  // Create a Blob from the buffer
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

  // Save the file using FileSaver
  saveAs(blob, `${fileName}.xlsx`);
};

export const setTimeFromDate = (fromDate, toDate) => {
  const updatedFromDate = new Date(fromDate);
  const updatedToDate = new Date(toDate);
  // Extract hours, minutes, and seconds from fromDate

  const hours = updatedFromDate.getHours();
  const minutes = updatedFromDate.getMinutes();
  const seconds = updatedFromDate.getSeconds();

  // Set hours, minutes, and seconds to toDate
  return set(updatedToDate, { hours, minutes, seconds });
};

export function renameFile(originalFile, newName, preserveExtension = true) {
  // Validate inputs
  if (!(originalFile instanceof File)) {
    throw new Error("First parameter must be a File object");
  }

  if (typeof newName !== "string" || newName.trim() === "") {
    throw new Error("New name must be a non-empty string");
  }

  let finalName = newName.trim();
  let extension = "";
  if (preserveExtension) {
    // Extract extension from original file
    const originalName = originalFile.name;
    const lastDotIndex = originalName.lastIndexOf(".");

    if (lastDotIndex !== -1) {
      extension = originalName.substring(lastDotIndex);

      // Check if new name already has an extension
      const newNameDotIndex = finalName.lastIndexOf(".");
      const hasExtension =
        newNameDotIndex !== -1 && newNameDotIndex > finalName.lastIndexOf("/");

      if (!hasExtension) {
        finalName += extension;
      }
    }
  }

  // Create a new File object with the same content but different name
  const renamedFile = new File(
    [originalFile], // File content as an array of parts
    finalName, // New file name with extension
    {
      type: originalFile.type, // Preserve MIME type
      lastModified: originalFile.lastModified, // Preserve last modified timestamp
    }
  );

  return { file: renamedFile, extension };
}
