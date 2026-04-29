import { createContext, useState, useEffect, useContext } from "react";
import { jwtDecode } from "jwt-decode";
import axiosInstance from "../services/axiosInstance";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("job_portal_token");
    const savedUser = localStorage.getItem("job_portal_user");

    if (token && savedUser) {
      try {
        const decoded = jwtDecode(token);
        // Check expiry
        if (decoded.exp * 1000 > Date.now()) {
          setUser(JSON.parse(savedUser));
        } else {
          // Token expired — try refreshing via the interceptor on next API call
          // Keep user data for now; the interceptor handles the actual refresh
          const refreshToken = localStorage.getItem("job_portal_refresh_token");
          if (refreshToken) {
            setUser(JSON.parse(savedUser));
          } else {
            clearAuth();
          }
        }
      } catch {
        clearAuth();
      }
    }
    setLoading(false);
  }, []);

  const clearAuth = () => {
    localStorage.removeItem("job_portal_token");
    localStorage.removeItem("job_portal_user");
    localStorage.removeItem("job_portal_refresh_token");
    setUser(null);
  };

  const login = async (email, password) => {
    try {
      const response = await axiosInstance.post("/auth/login", {
        email,
        password,
      });
      const { token, refreshToken, role, userId, fullName } =
        response?.data?.data || {};
      if (!token) {
        throw new Error("Invalid login response");
      }
      const userData = { id: userId, email, name: fullName, role };

      localStorage.setItem("job_portal_token", token);
      localStorage.setItem("job_portal_user", JSON.stringify(userData));
      if (refreshToken) {
        localStorage.setItem("job_portal_refresh_token", refreshToken);
      }
      setUser(userData);

      return { success: true, user: userData };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Login failed. Please check your credentials.";
      return { success: false, message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axiosInstance.post("/auth/register", userData);
      const { token, refreshToken, role, userId, fullName } =
        response?.data?.data || {};
      const user = { id: userId, email: userData.email, name: fullName, role };

      localStorage.setItem("job_portal_token", token);
      localStorage.setItem("job_portal_user", JSON.stringify(user));
      if (refreshToken) {
        localStorage.setItem("job_portal_refresh_token", refreshToken);
      }
      setUser(user);

      return { success: true, user };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        (typeof error.response?.data === "string"
          ? error.response?.data
          : JSON.stringify(error.response?.data)) ||
        error.message ||
        "Registration failed.";
      return { success: false, message };
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("job_portal_refresh_token");
    if (refreshToken) {
      try {
        await axiosInstance.post("/auth/logout", { refreshToken });
      } catch {
        // Ignore errors during logout — clear local state regardless
      }
    }
    clearAuth();
  };

  const getRolePath = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "ADMIN":
        return "/admin/dashboard";
      case "EMPLOYER":
        return "/employer/dashboard";
      case "JOB_SEEKER":
        return "/seeker/dashboard";
      default:
        return "/login";
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    getRolePath,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
