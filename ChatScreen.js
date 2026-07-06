import axios from "axios";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

export const API_URL = Constants.expoConfig?.extra?.apiUrl || "http://localhost:4000";

export const api = axios.create({ baseURL: API_URL });

// Attach the JWT to every request automatically once the user is logged in.
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("landlord_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If a request ever comes back 401, the token is dead — the AuthContext listens for this
// via the rejected promise and logs the user out cleanly rather than looping forever.
api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(err)
);

export async function saveToken(token) {
  await SecureStore.setItemAsync("landlord_token", token);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync("landlord_token");
}

export async function getToken() {
  return SecureStore.getItemAsync("landlord_token");
}
