import axios from "axios";
import { ELocalStorage } from "../enums/index";
import toast from "react-hot-toast";

export const api = axios.create({
  responseType: "json",
});

export const API_URL = import.meta.env.VITE_API_URL;

api.interceptors.request.use(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async (config: any) => {
    config.headers = {
      "Content-Type": "application/json",
      Authorization: localStorage.getItem(ELocalStorage.Auth),
      ln: localStorage.getItem(ELocalStorage.Language),
      ...config.headers,
    };
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (err) => {
    if (err.response.status === 401) {
      // localStorage.removeItem(LStorage.AUTH);
      // window.location.href = "/login";
    }
    const errorMessage: string = err?.response?.data?.message;

    return new Promise((_, reject) => {
      if (err?.response?.data?.message) {
        toast.error(errorMessage);
        reject(err);
      } else {
        toast.error("SMT Went Wrong");
        reject(err);
      }
    });
  }
);
