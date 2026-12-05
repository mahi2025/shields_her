import { Mail, BookOpen, Shield, ExternalLink, ChevronDown, ChevronUp, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const FAQS = [
  { q: "Is my data safe? Does ShieldHer upload my images anywhere?",
    a: "No. Every image is processed entirely inside your browser using the Canvas API and stored in IndexedDB. Nothing is sent to any server." },
  { q: "How does the AI detection work?",
    a: "ShieldHer analyses three pixel-level properties: high-frequency noise (AI images are smoother), colour histogram uniformity (AI images have flatter distributions), and edge variance (AI images have more uniform edges). The result is a probability score, not a definitive verdict." },
  { q: "What is the Consent Vault?",
    a: "The Consent Vault lets you register your digital content and record exactly who is permitted to use it, under what conditions, and until when. You can revoke permission at any time." },
  { q: "Can I use ShieldHer without creating an account?",
    a: "Yes. The Analyze page — watermarking, verification, AI detection — is fully public. Creating an account unlocks the Dashboard, Consent Vault, Reports, Evidence, and Track Reports." },
  { q: "What is the default admin account?",
    a: "For demonstration purposes, a default admin is created automatically: email admin@shieldher.com, password admin123." },
  { q: "What happens if I clear my browser data?",
    a: "Because ShieldHer uses IndexedDB, clearing browser storage will erase all saved images, reports, and records. Download anything important beforehand." },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-amber-100 last:border-0">
      <button onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 py-5 text-left group">
        <span className={`font-medium text-sm transition-colors ${open ? "text-amber-700" : "text-stone-800 group-hover:text-amber-700"}`}>
          {q}
        </span>
        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors
          ${open ? "bg-amber-100 text-amber-700" : "bg-stone-100 text-stone-400"}`}>
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
      </button>
      {open && <p className="pb-5 text-sm text-stone-600 leading-relaxed pr-10">{a}</p>}
    </div>
  );
}

const QUICK = [
  { icon: Shield,       gradient: "from-purple-500 to-violet-600", label: "Protect an Image",  desc: "Learn how watermarking works",  to: "/analyze" },
  { icon: Mail,         gradient: "from-rose-500 to-pink-600",     label: "Report Abuse",       desc: "Submit an incident report",     to: "/report" },
  { icon: ExternalLink, gradient: "from-teal-500 to-emerald-600",  label: "Track Reports",      desc: "Check your report status",      to: "/track-reports" },
];

export default function Support() {
  return (
    <div className="overflow-x-hidden">

      {/* ── Hero ── warm brown */}
      <section className="relative bg-gradient-to-br from-stone-800 via-amber-900 to-stone-900 py-20 px-6 text-center overflow-hidden">
        <div className="absolute top-10 right-10 w-72 h-72 bg-amber-400/15 rounded-full blur-3xl" />
        <div className="relative max-w-xl mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mx-auto mb-5">
            <BookOpen className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-3">Support Center</h1>
          <p className="text-stone-300">Find answers to common questions or reach out for help.</p>
        </div>
      </section>

      <div className="bg-[#fdf8f3] min-h-screen">
        <div className="max-w-3xl mx-auto px-6 py-16 space-y-14">

          {/* Quick links */}
          <div>
            <h2 className="text-xl font-bold text-stone-800 mb-6">Quick links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {QUICK.map(({ icon: Icon, gradient, label, desc, to }) => (
                <Link key={label} to={to}
                  className="bg-white rounded-2xl border border-amber-100 shadow-sm p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-md`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-bold text-sm text-stone-800 mb-1">{label}</p>
                  <p className="text-xs text-stone-500">{desc}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div>
            <h2 className="text-xl font-bold text-stone-800 mb-6">Frequently asked questions</h2>
            <div className="bg-white rounded-3xl border border-amber-100 shadow-sm px-7 py-2">
              {FAQS.map((faq) => <FaqItem key={faq.q} {...faq} />)}
            </div>
          </div>

          {/* Help banner ── warm dark */}
          <div className="bg-gradient-to-br from-stone-800 to-amber-900 rounded-3xl p-8 flex items-start gap-5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <MessageCircle className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <p className="font-bold text-white text-base mb-1">Still need help?</p>
              <p className="text-sm text-stone-300 leading-relaxed">
                If you're experiencing digital abuse or image-based harassment, consider reaching out to{" "}
                <a href="https://cybercivilrights.org" target="_blank" rel="noopener noreferrer"
                  className="text-amber-300 underline hover:text-amber-200">Cyber Civil Rights Initiative</a>{" "}
                or{" "}
                <a href="https://www.refuge.org.uk" target="_blank" rel="noopener noreferrer"
                  className="text-amber-300 underline hover:text-amber-200">Refuge</a>.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
