import axios from "axios";

// Create instance pointing to backend server
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
});

// Auto-inject Authorization headers if token exists in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("etmam_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercept 401 Unauthorized errors to automatically logout invalid sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("etmam_token");
      localStorage.removeItem("etmam_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
