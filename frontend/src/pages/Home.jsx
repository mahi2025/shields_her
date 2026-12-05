import { Link } from "react-router-dom";
import {
  Shield, BrainCircuit, FileText, Image, Lock,
  ScanSearch, ArrowRight, CheckCircle, Star,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const FEATURES = [
  { icon: Shield,      gradient: "from-purple-500 to-violet-600",  glow: "hover:shadow-purple-100",  title: "Invisible Watermarking",  desc: "Embed a hidden ownership marker into your photos so you can always prove they're yours.",                              to: "/analyze" },
  { icon: ScanSearch,  gradient: "from-amber-500 to-orange-500",   glow: "hover:shadow-amber-100",   title: "Watermark Verification",  desc: "Upload any image to instantly check whether it carries a ShieldHer ownership mark.",                               to: "/analyze" },
  { icon: BrainCircuit,gradient: "from-rose-500 to-pink-600",      glow: "hover:shadow-rose-100",    title: "AI Image Detection",      desc: "Analyse pixel patterns, colour distribution, and edges to detect AI-generated deepfakes.",                        to: "/analyze" },
  { icon: Lock,        gradient: "from-teal-500 to-emerald-600",   glow: "hover:shadow-teal-100",    title: "Consent Vault",           desc: "Register your content, set who may use it, define permissions, and revoke access anytime.",                       to: "/consent" },
  { icon: FileText,    gradient: "from-brown-500 to-amber-700",    glow: "hover:shadow-orange-100",  title: "Abuse Reporting",         desc: "Submit structured incident reports with evidence attachments and track every update.",                             to: "/report"  },
  { icon: Image,       gradient: "from-sky-500 to-cyan-600",       glow: "hover:shadow-sky-100",     title: "Evidence Management",     desc: "Upload and organise screenshots linked directly to your incident reports.",                                        to: "/evidence"},
];

const STEPS = [
  { step: "01", label: "Create an account",  desc: "Register in seconds to unlock all features." },
  { step: "02", label: "Upload your image",  desc: "Drag and drop any JPG, PNG, or WebP file." },
  { step: "03", label: "Protect or analyse", desc: "Watermark for ownership or run AI detection." },
  { step: "04", label: "Report if needed",   desc: "Submit a full incident report with evidence." },
];

const STATS = [
  { value: "100%", label: "Private by design" },
  { value: "0",    label: "Files sent to servers" },
  { value: "6",    label: "Protection tools" },
  { value: "24/7", label: "Available offline" },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="overflow-x-hidden">

      {/* ── Hero ── warm brown gradient */}
      <section className="relative min-h-[90vh] flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-stone-800 via-amber-900 to-stone-900 -z-10" />
        <div className="absolute top-20 right-10 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-orange-300/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-6xl mx-auto px-6 py-24 w-full">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-amber-200 border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold mb-8">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              Trusted digital safety platform for women
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-[1.1] mb-6">
              Protect your images.{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-300">
                Detect AI abuse.
              </span>{" "}
              Own your identity.
            </h1>

            <p className="text-lg text-stone-300 max-w-xl leading-relaxed mb-10">
              ShieldHer gives women the tools to watermark photos, detect AI-generated deepfakes,
              manage consent, and report online image abuse — safely and privately.
            </p>

            <div className="flex flex-wrap gap-4">
              {isAuthenticated ? (
                <Link to="/dashboard"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-amber-50 text-stone-800 font-bold hover:bg-white transition-all shadow-lg">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link to="/register"
                    className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-amber-50 text-stone-800 font-bold hover:bg-white transition-all shadow-lg">
                    Get Started Free <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/analyze"
                    className="flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/30 text-white font-semibold hover:bg-white/10 transition-all backdrop-blur-sm">
                    Try without account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="bg-[#fdf8f3] border-b border-amber-100">
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <p className="text-3xl font-extrabold text-amber-700">{value}</p>
              <p className="text-sm text-stone-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── warm cream background */}
      <section className="bg-gradient-to-b from-[#fdf8f3] to-[#fef3e2] py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-stone-800">Everything you need</h2>
            <p className="mt-3 text-stone-500 text-lg max-w-lg mx-auto">
              Six powerful tools — all running privately in your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, gradient, glow, title, desc, to }) => (
              <Link key={title} to={to}
                className={`group bg-white rounded-3xl border border-amber-100 p-7 space-y-4
                            hover:shadow-xl ${glow} hover:-translate-y-1 transition-all duration-300`}>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-stone-800 text-lg">{title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{desc}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 group-hover:gap-2.5 transition-all">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-24 bg-[#fef9f4]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold text-stone-800">How it works</h2>
            <p className="mt-3 text-stone-500 text-lg">Four steps to protect yourself online.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map(({ step, label, desc }, i) => (
              <div key={step} className="relative flex flex-col items-center text-center gap-4">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-7 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] h-px bg-amber-200" />
                )}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-stone-700 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-amber-200">
                  {step}
                </div>
                <p className="font-bold text-stone-800">{label}</p>
                <p className="text-sm text-stone-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── warm brown */}
      <section className="py-24 bg-gradient-to-br from-stone-800 via-amber-900 to-stone-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-orange-300/10 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto px-6 text-center relative">
          <Shield className="w-14 h-14 text-amber-300 mx-auto mb-6" />
          <h2 className="text-4xl font-extrabold text-white mb-5">Your safety, your control</h2>
          <p className="text-stone-300 text-lg leading-relaxed mb-8 max-w-xl mx-auto">
            ShieldHer stores everything — images, reports, consent records, evidence —
            locally in your browser. Nothing leaves your device.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            {["Fully private", "No tracking", "Works offline", "Open detection logic"].map((p) => (
              <div key={p} className="flex items-center gap-2 text-amber-200 text-sm font-medium">
                <CheckCircle className="w-4 h-4 text-green-400" /> {p}
              </div>
            ))}
          </div>
          {!isAuthenticated && (
            <Link to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-amber-50 text-stone-800 font-bold text-base hover:bg-white transition-all shadow-xl">
              Create Free Account <ArrowRight className="w-5 h-5" />
            </Link>
          )}
        </div>
      </section>

    </div>
  );
}
