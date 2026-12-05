
import { Link, NavLink } from "react-router-dom";
import { ShieldCheck, Menu, X } from "lucide-react";
import { useState } from "react";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Analyze", path: "/analyze" },
    { name: "Report", path: "/report" },
    { name: "Support", path: "/support" },
    { name: "About", path: "/about" },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <ShieldCheck size={34} className="text-purple-700" />
          <span className="text-xl font-bold text-gray-900">
            TruthShield<span className="text-purple-700"> AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `font-medium transition ${
                  isActive
                    ? "text-purple-700"
                    : "text-gray-600 hover:text-purple-700"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Get Started Button */}
        <Link
          to="/analyze"
          className="hidden md:inline-block bg-purple-700 text-white px-5 py-2.5 rounded-lg hover:bg-purple-800 transition"
        >
          Get Started
        </Link>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-gray-700"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t px-6 py-4 space-y-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block font-medium ${
                  isActive ? "text-purple-700" : "text-gray-600"
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
