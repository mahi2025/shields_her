import { useState, useEffect } from "react";
import {
  Users, FileText, Image, Activity, Shield, ChevronDown, ChevronUp,
  CheckCircle, AlertCircle, Clock, XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getAllUsers } from "../utils/authDB";
import {
  getAllReports, getAllEvidence, getAllConsent, getAllActivity,
  updateReportStatus, REPORT_STATUS,
} from "../utils/reportDB";

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "overview",  label: "Overview",  icon: Shield },
  { id: "users",     label: "Users",     icon: Users },
  { id: "reports",   label: "Reports",   icon: FileText },
  { id: "evidence",  label: "Evidence",  icon: Image },
  { id: "activity",  label: "Activity",  icon: Activity },
];

const STATUS_COLORS = {
  [REPORT_STATUS.PENDING]:       "bg-yellow-100 text-yellow-700",
  [REPORT_STATUS.UNDER_REVIEW]:  "bg-blue-100 text-blue-700",
  [REPORT_STATUS.RESOLVED]:      "bg-green-100 text-green-700",
  [REPORT_STATUS.CLOSED]:        "bg-gray-100 text-gray-500",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

// ─── Report management row ────────────────────────────────────────────────────
function AdminReportRow({ report, onStatusChange }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(report.adminNote || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (newStatus) => {
    setSaving(true);
    try {
      await updateReportStatus(report.id, newStatus, note);
      onStatusChange();
      toast.success(`Report marked as "${newStatus}".`);
    } catch { toast.error("Failed to update report."); }
    finally { setSaving(false); }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button onClick={() => setOpen((v) => !v)}
        className="w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-gray-900">{report.title}</p>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[report.status]}`}>
              {report.status}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {report.category} · {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
      </button>

      {open && (
        <div className="border-t border-gray-100 p-4 space-y-4">
          <p className="text-sm text-gray-700 leading-relaxed">{report.description}</p>

          {report.incidentUrl && (
            <p className="text-xs">
              <span className="font-medium text-gray-500">URL: </span>
              <a href={report.incidentUrl} target="_blank" rel="noopener noreferrer"
                className="text-purple-600 hover:underline break-all">{report.incidentUrl}</a>
            </p>
          )}

          {/* Admin note */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Admin Note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              placeholder="Add a response or update for the user…"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none" />
          </div>

          {/* Status actions */}
          <div className="flex flex-wrap gap-2">
            {Object.values(REPORT_STATUS).map((s) => (
              <button key={s} disabled={saving || report.status === s}
                onClick={() => handleSave(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40
                  ${STATUS_COLORS[s] ?? "bg-gray-100 text-gray-600"} hover:opacity-80`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main admin page ──────────────────────────────────────────────────────────
export default function Admin() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState({ users: [], reports: [], evidence: [], consent: [], activity: [] });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [users, reports, evidence, consent, activity] = await Promise.all([
        getAllUsers(),
        getAllReports(),
        getAllEvidence(),
        getAllConsent(),
        getAllActivity(),
      ]);
      setData({ users, reports, evidence, consent, activity });
    } finally { setLoading(false); }
  };

  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
          <XCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
        <p className="text-gray-500 text-sm max-w-sm">
          This page is restricted to administrators. Sign in with admin credentials to continue.
        </p>
      </div>
    );
  }

  const pendingCount = data.reports.filter((r) => r.status === REPORT_STATUS.PENDING).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-7 h-7 text-purple-600" /> Admin Dashboard
        </h1>
        <p className="mt-1 text-gray-500 text-sm">
          Manage users, review reports, and monitor platform activity.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all whitespace-nowrap
              ${tab === id ? "bg-white shadow text-purple-700" : "text-gray-500 hover:text-gray-700"}`}>
            <Icon className="w-4 h-4" />
            {label}
            {id === "reports" && pendingCount > 0 && (
              <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400 text-sm text-center py-10">Loading data…</p>
      ) : (
        <>
          {/* Overview */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatCard icon={Users}    label="Registered Users"  value={data.users.length}    color="bg-purple-500" />
                <StatCard icon={FileText} label="Total Reports"     value={data.reports.length}  color="bg-rose-500" />
                <StatCard icon={Image}    label="Evidence Items"    value={data.evidence.length} color="bg-orange-500" />
                <StatCard icon={Activity} label="Activity Events"   value={data.activity.length} color="bg-teal-500" />
              </div>

              {/* Pending reports alert */}
              {pendingCount > 0 && (
                <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-2xl border border-yellow-200">
                  <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
                  <p className="text-sm text-yellow-700">
                    <strong>{pendingCount} report{pendingCount > 1 ? "s" : ""}</strong> awaiting review.{" "}
                    <button onClick={() => setTab("reports")} className="underline font-medium">Review now</button>
                  </p>
                </div>
              )}

              {/* Recent activity */}
              <div>
                <h2 className="text-base font-semibold text-gray-700 mb-3">Recent Activity</h2>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
                  {data.activity.slice(0, 8).map((a) => (
                    <div key={a.id} className="flex items-center gap-3 p-3">
                      <Activity className="w-4 h-4 text-gray-300 shrink-0" />
                      <p className="text-sm text-gray-700 flex-1 truncate">{a.description}</p>
                      <p className="text-xs text-gray-300 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                  {data.activity.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-6">No activity yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Users */}
          {tab === "users" && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {["ID", "Name", "Email", "Role", "Joined"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-400 text-xs">#{u.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{u.name}</td>
                      <td className="px-4 py-3 text-gray-500">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
                          ${u.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.users.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-8">No users registered yet.</p>
              )}
            </div>
          )}

          {/* Reports */}
          {tab === "reports" && (
            <div className="space-y-3">
              {data.reports.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-10">No reports submitted yet.</p>
              ) : (
                data.reports.map((r) => (
                  <AdminReportRow key={r.id} report={r} onStatusChange={load} />
                ))
              )}
            </div>
          )}

          {/* Evidence */}
          {tab === "evidence" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {data.evidence.length === 0 ? (
                <p className="text-gray-400 text-sm col-span-3 text-center py-10">No evidence uploaded yet.</p>
              ) : (
                data.evidence.map((ev) => (
                  <div key={ev.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {ev.dataUrl?.startsWith("data:image") ? (
                      <img src={ev.dataUrl} alt={ev.name} className="w-full h-40 object-cover" />
                    ) : (
                      <div className="w-full h-40 bg-gray-50 flex items-center justify-center">
                        <Image className="w-8 h-8 text-gray-300" />
                      </div>
                    )}
                    <div className="p-3 space-y-1">
                      <p className="text-sm font-semibold text-gray-900 truncate">{ev.name}</p>
                      <p className="text-xs text-gray-400">User #{ev.userId} · Report #{ev.reportId ?? "unlinked"}</p>
                      <p className="text-xs text-gray-300">{new Date(ev.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Activity */}
          {tab === "activity" && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
              {data.activity.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-8">No activity logged yet.</p>
              ) : (
                data.activity.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 p-4">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
                      <Activity className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 truncate">{a.description}</p>
                      <p className="text-xs text-gray-400">User #{a.userId} · {a.type}</p>
                    </div>
                    <p className="text-xs text-gray-300 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
