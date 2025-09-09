import { BASE_URL } from "@/utils/envConfig";
import axios from "axios";
import { REFRESH_TOKEN_ENDPOINT } from "./path";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor → siempre manda el token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor → refresca el token si expira
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Caso: token expirado y no hemos intentado refrescar aún
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = sessionStorage.getItem("refreshToken");

        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        const res = await axios.post(REFRESH_TOKEN_ENDPOINT, {
          refresh: refreshToken,
        });


        const { access } = res.data.data;

        // Guardamos el nuevo access token
        sessionStorage.setItem("token", access);

        // Reintenta la request original con el nuevo token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        console.error("Error refrescando token", err);
        sessionStorage.clear();
        window.location.href = "/"; // 👈 redirige al login
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
