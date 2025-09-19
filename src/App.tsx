import { ThemeProvider } from "@mui/material";
import AdminRoutes from "routes/routes";
import { createTheme } from "./theme/create-theme";
import CssBaseline from "@mui/material/CssBaseline";
import { Experimental_CssVarsProvider as CssVarsProvider } from "@mui/material/styles";
import { DEFAULT_LANGUAGE_ID } from "./resources";
import { useEffect } from "react";
import {
  getLanguages,
  selectLanguages,
  setCurrentLanguage,
} from "store/slices/common";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFnsV3";
import { useSelector } from "react-redux";
import { ELocalStorage } from "store/enums";
import ToasterComponent from "shared/components/ToasterComponent";

function App() {
  const dispatch = useAsyncDispatch();
  const languagesList = useSelector(selectLanguages);
  const theme = createTheme();

  const currentLang = localStorage.getItem(ELocalStorage.Language);

  useEffect(() => {
    if (!currentLang) {
      localStorage.setItem(ELocalStorage.Language, String(DEFAULT_LANGUAGE_ID));
      dispatch(setCurrentLanguage(DEFAULT_LANGUAGE_ID));
    }
    if (!languagesList?.length) {
      dispatch(getLanguages());
    }
  }, [currentLang, dispatch, languagesList?.length]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <CssVarsProvider theme={theme}>
        <ToasterComponent />
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <AdminRoutes />
        </LocalizationProvider>
      </CssVarsProvider>
    </ThemeProvider>
  );
}

export default App;
