import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api",
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("clinic_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<string | null> | null = null;
const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("clinic_refresh_token");
  if (!refreshToken) return null;
  if (!refreshing) {
    refreshing = api.post("/auth/refresh", { refreshToken })
      .then(({ data }) => {
        localStorage.setItem("clinic_access_token", data.accessToken);
        localStorage.setItem("clinic_refresh_token", data.refreshToken);
        return data.accessToken as string;
      })
      .catch(() => {
        localStorage.removeItem("clinic_access_token");
        localStorage.removeItem("clinic_refresh_token");
        return null;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
};

api.interceptors.response.use(undefined, async (error) => {
  const original = error.config as typeof error.config & { _retry?: boolean } | undefined;
  if (error.response?.status === 401 && original && !original._retry && !String(original.url).includes("/auth/")) {
    original._retry = true;
    const token = await refreshAccessToken();
    if (token) {
      original.headers = { ...original.headers, Authorization: `Bearer ${token}` };
      return api(original);
    }
  }
  return Promise.reject(error);
});
