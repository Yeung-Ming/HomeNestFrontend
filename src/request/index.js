import axios from "axios";
import message from "../plugins/message";
const instance = axios.create({
  baseURL: "http://192.168.3.12:8080",
  timeout: 3000,
});

instance.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (
      error.code === "ECONNABORTED" ||
      error.message?.includes("timeout") ||
      error.message?.includes("超时")
    ) {
      message.error("后端请求超时。请检查硬件电源情况和服务是否启动");
    }

    return Promise.reject(error);
  }
);
export default instance;
