import { createContext, useContext, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { api, saveToken, clearToken, getToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On app launch, restore the session if a token is already stored.
  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (token) {
        try {
          const { data } = await api.get("/api/auth/me");
          setUser(data.user);
        } catch {
          await clearToken();
        }
      }
      setLoading(false);
    })();
  }, []);

  // Once logged in, register this device for push notifications.
  useEffect(() => {
    if (!user) return;
    registerForPushNotifications().then((pushToken) => {
      if (pushToken) api.post("/api/auth/push-token", { pushToken }).catch(() => {});
    });
  }, [user?.id]);

  async function login(email, password, totpCode) {
    const { data } = await api.post("/api/auth/login", { email, password, totpCode });
    await saveToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password, role) {
    const { data } = await api.post("/api/auth/register", { name, email, password, role });
    await saveToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    await clearToken();
    setUser(null);
  }

  async function refreshUser() {
    const { data } = await api.get("/api/auth/me");
    setUser(data.user);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

async function registerForPushNotifications() {
  if (!Device.isDevice) return null; // push doesn't work in the simulator
  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (status !== "granted") {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  if (status !== "granted") return null;
  const { data } = await Notifications.getExpoPushTokenAsync();
  return data;
}
