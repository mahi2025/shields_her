import { Shield, Heart, Lock, Eye, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const VALUES = [
  { icon: Shield, gradient: "from-purple-500 to-violet-600", title: "Safety first",      desc: "Every feature is designed with survivor safety in mind. Your data never leaves your device." },
  { icon: Lock,   gradient: "from-teal-500 to-emerald-600",  title: "Privacy by design",  desc: "Local-only storage means no servers, no tracking, and no risk of a data breach." },
  { icon: Eye,    gradient: "from-rose-500 to-pink-600",     title: "Transparency",        desc: "The detection algorithms are openly documented. We explain exactly how every decision is made." },
  { icon: Heart,  gradient: "from-amber-500 to-orange-600",  title: "Empowerment",         desc: "Tools alone aren't enough — ShieldHer aims to give women the confidence to act and seek justice." },
];

const TECH = [
  { label: "IndexedDB",       desc: "Local, persistent storage for images, reports, and consent records." },
  { label: "Canvas API",      desc: "Client-side watermark embedding and pixel-level image analysis." },
  { label: "Web Crypto API",  desc: "SHA-256 password hashing with zero server involvement." },
  { label: "FileReader API",  desc: "In-browser file reading for uploads and evidence." },
];

export default function About() {
  return (
    <div className="overflow-x-hidden">

      {/* ── Hero ── warm brown */}
      <section className="relative bg-gradient-to-br from-stone-800 via-amber-900 to-stone-900 py-24 px-6 text-center overflow-hidden">
        <div className="absolute top-10 right-10 w-80 h-80 bg-amber-400/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-orange-300/10 rounded-full blur-3xl" />
        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 mx-auto mb-6">
            <Shield className="w-10 h-10 text-amber-300" />
          </div>
          <h1 className="text-5xl font-extrabold text-white mb-5">About ShieldHer</h1>
          <p className="text-stone-300 text-lg leading-relaxed">
            Built to give women practical, accessible tools to protect their digital identity
            against AI-generated abuse and non-consensual image sharing.
          </p>
        </div>
      </section>

      {/* ── Mission ── warm cream */}
      <section className="bg-[#fdf8f3] px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl border border-amber-100 shadow-sm p-10 space-y-5">
            <h2 className="text-3xl font-extrabold text-stone-800">The problem we're solving</h2>
            <p className="text-stone-600 leading-relaxed">
              AI-generated deepfakes, non-consensual intimate image sharing, and online image harassment
              disproportionately target women. Victims often lack the tools to prove ownership of their
              own images, detect manipulation, or document abuse effectively enough for legal action.
            </p>
            <p className="text-stone-600 leading-relaxed">
              Existing solutions require uploading sensitive images to third-party servers — creating
              serious privacy risks. ShieldHer takes a different approach: every operation —
              watermarking, detection, storage — happens entirely in the user's browser.
            </p>
            <Link to="/analyze"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 text-white font-semibold hover:bg-amber-800 transition-colors mt-2">
              Try it now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="bg-gradient-to-b from-[#fef3e2] to-[#fdf8f3] py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-stone-800 mb-10 text-center">Our values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {VALUES.map(({ icon: Icon, gradient, title, desc }) => (
              <div key={title}
                className="bg-white rounded-3xl border border-amber-100 shadow-sm p-7 flex gap-5 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-md`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-stone-800 text-base mb-1">{title}</p>
                  <p className="text-sm text-stone-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech ── warm dark */}
      <section className="bg-[#fdf8f3] px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-stone-800 to-stone-900 rounded-3xl p-10 text-white">
            <h2 className="text-2xl font-extrabold mb-2">Technology stack</h2>
            <p className="text-stone-400 mb-8">Built with React 19, Tailwind CSS v4, and browser-native APIs.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {TECH.map(({ label, desc }) => (
                <div key={label} className="bg-white/5 rounded-2xl p-5 border border-white/10">
                  <p className="font-bold text-amber-300 mb-1">{label}</p>
                  <p className="text-sm text-stone-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
