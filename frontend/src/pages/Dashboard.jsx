import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Shield, FileText, Lock, Activity, Image, ChevronRight, Clock, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllImages } from "../utils/imageDB";
import { getReportsByUser, getConsentByUser, getActivityByUser } from "../utils/reportDB";

function StatCard({ icon: Icon, label, value, gradient, to }) {
  return (
    <Link to={to}
      className="group bg-white rounded-3xl border border-amber-100 shadow-sm p-6 flex items-center gap-5 hover:shadow-lg transition-all hover:-translate-y-0.5">
      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg shrink-0`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <div>
        <p className="text-3xl font-black text-stone-800">{value}</p>
        <p className="text-sm text-stone-500 mt-0.5">{label}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-amber-200 ml-auto group-hover:text-amber-500 transition-colors" />
    </Link>
  );
}

const ACTIVITY_ICONS = {
  report_submitted:   FileText,
  evidence_uploaded:  Image,
  consent_registered: Lock,
  consent_updated:    Lock,
};

function ActivityItem({ item }) {
  const Icon = ACTIVITY_ICONS[item.type] || Activity;
  return (
    <div className="flex items-start gap-4 py-3.5 border-b border-amber-50 last:border-0">
      <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-stone-800 truncate">{item.description}</p>
        <p className="text-xs text-stone-400 flex items-center gap-1 mt-1">
          <Clock className="w-3 h-3" />
          {new Date(item.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

const QUICK_ACTIONS = [
  { label: "Protect Image",  to: "/analyze",  icon: Shield,   gradient: "from-purple-500 to-violet-600" },
  { label: "Submit Report",  to: "/report",   icon: FileText, gradient: "from-rose-500 to-pink-600" },
  { label: "Add Evidence",   to: "/evidence", icon: Image,    gradient: "from-amber-500 to-orange-600" },
  { label: "Consent Vault",  to: "/consent",  icon: Lock,     gradient: "from-teal-500 to-emerald-600" },
];

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({ images: 0, reports: 0, consent: 0 });
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    (async () => {
      try {
        const [images, reports, consent, acts] = await Promise.all([
          getAllImages(),
          getReportsByUser(currentUser.id),
          getConsentByUser(currentUser.id),
          getActivityByUser(currentUser.id),
        ]);
        setStats({ images: images.length, reports: reports.length, consent: consent.length });
        setActivity(acts.slice(0, 10));
      } finally {
        setLoading(false);
      }
    })();
  }, [currentUser]);

  return (
    <div className="min-h-screen bg-[#fdf8f3]">
      {/* Top banner ── warm brown */}
      <div className="bg-gradient-to-r from-stone-800 via-amber-900 to-stone-800 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="text-amber-300 text-sm font-medium">Your Dashboard</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome back, {currentUser?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-stone-300 text-sm mt-1">Here's an overview of your ShieldHer activity.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard icon={Shield}   label="Protected Images"  value={loading ? "—" : stats.images}  gradient="from-purple-500 to-violet-600" to="/analyze" />
          <StatCard icon={FileText} label="Reports Submitted" value={loading ? "—" : stats.reports} gradient="from-rose-500 to-pink-600"     to="/track-reports" />
          <StatCard icon={Lock}     label="Consent Records"   value={loading ? "—" : stats.consent}  gradient="from-teal-500 to-emerald-600"  to="/consent" />
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-lg font-bold text-stone-800 mb-5">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {QUICK_ACTIONS.map(({ label, to, icon: Icon, gradient }) => (
              <Link key={to} to={to}
                className="group bg-white rounded-3xl border border-amber-100 shadow-sm p-6 flex flex-col items-center gap-3
                           hover:shadow-lg hover:-translate-y-1 transition-all text-center">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-md`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-stone-700 group-hover:text-amber-700 transition-colors">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Activity */}
        <div>
          <h2 className="text-lg font-bold text-stone-800 mb-5">Recent Activity</h2>
          <div className="bg-white rounded-3xl border border-amber-100 shadow-sm p-6">
            {loading ? (
              <p className="text-sm text-stone-400 text-center py-8">Loading…</p>
            ) : activity.length === 0 ? (
              <div className="flex flex-col items-center py-12 gap-3 text-stone-400">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center">
                  <Activity className="w-7 h-7 text-amber-300" />
                </div>
                <p className="text-sm font-medium">No activity yet</p>
                <p className="text-xs text-stone-300">Start by protecting an image above.</p>
              </div>
            ) : (
              activity.map((item) => <ActivityItem key={item.id} item={item} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
