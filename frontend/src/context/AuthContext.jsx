import { createContext, useContext, useState, useEffect } from "react";
import {
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
  seedAdminIfNeeded,
} from "../utils/authDB";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // On mount: seed default admin, then restore any saved session
  useEffect(() => {
    (async () => {
      try {
        await seedAdminIfNeeded();
        const user = await restoreSession();
        setCurrentUser(user);
      } catch (err) {
        console.error("Session restore failed:", err);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  async function login(email, password) {
    const user = await loginUser({ email, password });
    setCurrentUser(user);
    return user;
  }

  async function register(name, email, password) {
    const user = await registerUser({ name, email, password });
    // Auto-login after registration
    const loggedIn = await loginUser({ email, password });
    setCurrentUser(loggedIn);
    return loggedIn;
  }

  async function logout() {
    await logoutUser();
    setCurrentUser(null);
  }

  const isAdmin = currentUser?.role === "admin";
  const isAuthenticated = !!currentUser;

  return (
    <AuthContext.Provider
      value={{ currentUser, authLoading, isAuthenticated, isAdmin, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
