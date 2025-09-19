import { AxiosError, AxiosResponse } from "axios";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const thunkOptions: any = {
  serializeError: (
    error: Record<string, { status: AxiosError; data: AxiosResponse }>
  ) => {
    console.log(error);
    return {
      status: error.response?.status,
      data: error.response?.data,
    };
  },
};

export default thunkOptions;
