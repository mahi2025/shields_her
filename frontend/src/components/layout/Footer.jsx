import { Link } from "react-router-dom";
import { ShieldCheck, Mail, ArrowRight } from "lucide-react";

const LINKS = [
  { label: "Home",            to: "/" },
  { label: "Analyze Image",   to: "/analyze" },
  { label: "Report Incident", to: "/report" },
  { label: "Consent Vault",   to: "/consent" },
  { label: "Track Reports",   to: "/track-reports" },
  { label: "Support",         to: "/support" },
  { label: "About Us",        to: "/about" },
];

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-white">
      {/* Top bar */}
      <div className="border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center">
                <ShieldCheck size={20} className="text-white" />
              </div>
              <span className="text-lg font-extrabold text-white">
                ShieldHer
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-7 max-w-xs">
              Empowering women to identify, report, and respond to AI-generated digital abuse —
              privately and securely.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500 mb-5">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {LINKS.map(({ label, to }) => (
                <Link key={to} to={to}
                  className="text-sm text-gray-400 hover:text-purple-400 transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Support CTA */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500 mb-5">
              Need Help?
            </h3>
            <p className="text-sm text-gray-400 leading-6 mb-4">
              Explore our support resources for guidance on digital safety and image protection.
            </p>
            <Link to="/support"
              className="inline-flex items-center gap-2 text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors">
              <Mail size={16} /> Visit Support Center <ArrowRight size={14} />
            </Link>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-gray-600 text-xs">
          © {new Date().getFullYear()} ShieldHer. All rights reserved.
        </p>
        <p className="text-gray-600 text-xs">
          Your safety, privacy, and dignity matter.
        </p>
      </div>
    </footer>
  );
}
