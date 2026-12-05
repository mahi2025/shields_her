import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider, useAuth } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";

import Home          from "./pages/Home";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import Dashboard     from "./pages/Dashboard";
import Analyze       from "./pages/Analyze";
import ConsentVault  from "./pages/ConsentVault";
import Report        from "./pages/Report";
import Evidence      from "./pages/Evidence";
import TrackReports  from "./pages/TrackReports";
import Admin         from "./pages/Admin";
import Support       from "./pages/Support";
import About         from "./pages/About";

// Redirects unauthenticated users to /login, preserving the intended destination
function RequireAuth({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-400 text-sm">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

// Redirects already-authenticated users away from login/register
function RedirectIfAuth({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  if (authLoading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  return (
    <MainLayout>
      <Routes>
        {/* Public */}
        <Route path="/"        element={<Home />} />
        <Route path="/support" element={<Support />} />
        <Route path="/about"   element={<About />} />
        <Route path="/analyze" element={<Analyze />} />

        {/* Auth — redirect away if already logged in */}
        <Route path="/login"    element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
        <Route path="/register" element={<RedirectIfAuth><Register /></RedirectIfAuth>} />

        {/* Protected — require login */}
        <Route path="/dashboard"     element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/consent"       element={<RequireAuth><ConsentVault /></RequireAuth>} />
        <Route path="/report"        element={<RequireAuth><Report /></RequireAuth>} />
        <Route path="/evidence"      element={<RequireAuth><Evidence /></RequireAuth>} />
        <Route path="/track-reports" element={<RequireAuth><TrackReports /></RequireAuth>} />
        <Route path="/admin"         element={<RequireAuth><Admin /></RequireAuth>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MainLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
