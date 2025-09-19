import { createSlice } from "@reduxjs/toolkit";
import { ECurrencies } from "store/enums";
import { ICurrencyInitialState } from "store/interface/currency";
import { RootState } from "store/store";

const initialState: ICurrencyInitialState = {
  currencies: [
    {
      id: 1,
      code: ECurrencies.AMD,
      symbol: "֏",
      country: 1,
      iso_code: "051",
    },
    {
      id: 3,
      code: ECurrencies.USD,
      symbol: "$",
      country: null,
      iso_code: "840",
    },
  ],
};

const name = "currency";

const currencySlice = createSlice({
  name,
  initialState,
  reducers: {},
});

export const selectCurrencies = (state: RootState) => state.currency.currencies;

export default currencySlice.reducer;
