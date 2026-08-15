import { useState } from "react";
import { AuthContext } from "./AuthContext";
import api, { setToken } from "../api";

const USER_KEY = "auth_user";

function readStoredUser() {
  const raw = localStorage.getItem(USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  function persist(authToken, authUser) {
    setToken(authToken);
    setUser(authUser);

    if (authUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(authUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  async function login(email, password) {
    const data = await api("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    persist(data.token, data.user);

    return data.user;
  }

  async function register(name, email, password) {
    const data = await api("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    persist(data.token, data.user);

    return data.user;
  }

  function logout() {
    persist(null, null);
  }

  function updateUser(authUser) {
    setUser(authUser);
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
  }

  return (
    <AuthContext
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext>
  );
}
