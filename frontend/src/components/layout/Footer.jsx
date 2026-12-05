
import { Link } from "react-router-dom";
import { ShieldCheck, Mail } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-gray-950 text-white mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck size={32} className="text-purple-400" />
              <h2 className="text-xl font-bold">
                TruthShield AI
              </h2>
            </div>

            <p className="text-gray-400 leading-7">
              Empowering women to identify, report, and respond
              to AI-generated digital abuse.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-gray-400">
              <Link to="/" className="hover:text-purple-400">Home</Link>
              <Link to="/analyze" className="hover:text-purple-400">Analyze Image</Link>
              <Link to="/report" className="hover:text-purple-400">Report Incident</Link>
              <Link to="/support" className="hover:text-purple-400">Support</Link>
              <Link to="/about" className="hover:text-purple-400">About Us</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Contact
            </h3>

            <p className="text-gray-400 leading-7 mb-3">
              Need information about digital safety?
              Explore our support resources.
            </p>

            <Link
              to="/support"
              className="flex items-center gap-2 text-purple-400 hover:text-purple-300"
            >
              <Mail size={18} />
              Visit Support Center
            </Link>
          </div>

        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} TruthShield AI.
            All rights reserved.
          </p>
          <p className="text-gray-500 text-xs mt-2">
            Your safety, privacy, and dignity matter.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
