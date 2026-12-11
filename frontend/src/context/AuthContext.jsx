import React, { createContext, useCallback, useEffect, useState } from "react";
import { apiRequest, getToken, setToken } from "../services/api";

export const AuthContext = createContext(null);

export function deriveSegments(user) {
  if (!user) {
    return { customer: false, vendor: false, admin: false, activeSegment: "CUSTOMER" };
  }
  const admin = user.segments?.admin ?? user.role === "ADMIN";
  const vendor =
    user.segments?.vendor ?? Boolean(user.role === "EMPLOYER" || user.companyProfile);
  const customer =
    user.segments?.customer ?? (!admin && Boolean(user.isCustomer ?? true));
  const activeSegment =
    user.activeSegment || (admin ? "ADMIN" : vendor ? "VENDOR" : "CUSTOMER");
  return { customer, vendor, admin, activeSegment };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiRequest("/api/auth/me");
      setUser(data.user);
      return data.user;
    } catch {
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    const handleUnauth = () => setUser(null);
    window.addEventListener("tb:unauthorized", handleUnauth);
    return () => window.removeEventListener("tb:unauthorized", handleUnauth);
  }, [refreshUser]);

  async function login(email, password, portal) {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        ...(portal ? { portal } : {}),
      }),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function switchSegment(segment) {
    const data = await apiRequest("/api/users/segment", {
      method: "PATCH",
      body: JSON.stringify({ segment }),
    });
    setUser(data.user);
    return data.user;
  }

  async function enableVendorSegment(payload) {
    const data = await apiRequest("/api/users/vendor/enable", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
  }

  const segments = deriveSegments(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        segments,
        activeSegment: segments.activeSegment,
        login,
        register,
        switchSegment,
        enableVendorSegment,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
