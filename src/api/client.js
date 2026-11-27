import axios from "axios";

export const tokenStorageKey = "authToken";
export const userStorageKey = "authUser";
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
});

export function getAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(tokenStorageKey);
}

export function setAuthToken(token) {
  localStorage.setItem(tokenStorageKey, token);
}

export function clearAuthToken() {
  localStorage.removeItem(tokenStorageKey);
  localStorage.removeItem(userStorageKey);
}

export function getAuthUser() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return JSON.parse(localStorage.getItem(userStorageKey));
  } catch {
    return null;
  }
}

export function setAuthUser(user) {
  localStorage.setItem(userStorageKey, JSON.stringify(user ?? null));
}

export function isAdmin() {
  return getAuthUser()?.role === "admin";
}

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      clearAuthToken();
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);
