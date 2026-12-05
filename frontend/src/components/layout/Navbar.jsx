import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShieldCheck, Menu, X, ChevronDown,
  LayoutDashboard, Shield, FileText, Image,
  Lock, ScanSearch, Users, LogOut, LogIn,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_LINKS = [
  { name: "Home",     path: "/" },
  { name: "Analyze",  path: "/analyze" },
  { name: "Report",   path: "/report" },
  { name: "Support",  path: "/support" },
  { name: "About",    path: "/about" },
];

const USER_MENU = [
  { name: "Dashboard",     path: "/dashboard",     icon: LayoutDashboard },
  { name: "Analyze",       path: "/analyze",       icon: Shield },
  { name: "Consent Vault", path: "/consent",       icon: Lock },
  { name: "Evidence",      path: "/evidence",      icon: Image },
  { name: "Track Reports", path: "/track-reports", icon: ScanSearch },
];

const ADMIN_MENU = [
  { name: "Admin Panel",   path: "/admin",         icon: Users },
];

function UserDropdown({ currentUser, isAdmin, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const initials = currentUser.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const items = [...USER_MENU, ...(isAdmin ? ADMIN_MENU : [])];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-amber-50 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold">
          {initials}
        </div>
        <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
          {currentUser.name.split(" ")[0]}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
          {/* Identity */}
          <div className="px-4 py-2 border-b border-gray-100 mb-1">
            <p className="text-sm font-semibold text-gray-900 truncate">{currentUser.name}</p>
            <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
            {isAdmin && (
              <span className="mt-1 inline-block text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                Admin
              </span>
            )}
          </div>

          {items.map(({ name, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Icon className="w-4 h-4 text-gray-400" />
              {name}
            </Link>
          ))}

          <div className="border-t border-gray-100 mt-1 pt-1">
            <button
              onClick={() => { setOpen(false); onLogout(); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { currentUser, isAdmin, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="bg-[#fdf8f3] border-b border-amber-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <ShieldCheck size={32} className="text-purple-700" />
          <span className="text-xl font-bold text-gray-900">
            ShieldHer
          </span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ name, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? "text-purple-700" : "text-gray-600 hover:text-purple-700"
                }`
              }
            >
              {name}
            </NavLink>
          ))}
        </div>

        {/* Right side */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <UserDropdown currentUser={currentUser} isAdmin={isAdmin} onLogout={handleLogout} />
          ) : (
            <>
              <Link to="/login"
                className="text-sm font-medium text-gray-600 hover:text-purple-700 transition">
                Sign In
              </Link>
              <Link to="/register"
                className="bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-800 transition">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden text-gray-700"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t px-6 py-4 space-y-1">
          {NAV_LINKS.map(({ name, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block py-2.5 text-sm font-medium rounded-lg px-3 transition ${
                  isActive ? "bg-purple-50 text-purple-700" : "text-gray-600 hover:bg-gray-50"
                }`
              }
            >
              {name}
            </NavLink>
          ))}

          <div className="border-t border-gray-100 pt-3 mt-2 space-y-1">
            {isAuthenticated ? (
              <>
                <div className="px-3 py-2">
                  <p className="text-sm font-semibold text-gray-900">{currentUser.name}</p>
                  <p className="text-xs text-gray-400">{currentUser.email}</p>
                </div>
                {[...USER_MENU, ...(isAdmin ? ADMIN_MENU : [])].map(({ name, path, icon: Icon }) => (
                  <Link key={path} to={path} onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition">
                    <Icon className="w-4 h-4 text-gray-400" /> {name}
                  </Link>
                ))}
                <button onClick={() => { setMenuOpen(false); handleLogout(); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">
                  <LogIn className="w-4 h-4" /> Sign In
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold bg-purple-600 text-white rounded-xl hover:bg-purple-700">
                  <ShieldCheck className="w-4 h-4" /> Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
