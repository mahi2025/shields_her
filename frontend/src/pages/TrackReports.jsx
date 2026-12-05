import { useState, useEffect } from "react";
import { FileText, Clock, CheckCircle, AlertCircle, XCircle, ChevronDown, ChevronUp, Image } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getReportsByUser, getEvidenceByReport, REPORT_STATUS } from "../utils/reportDB";

const STATUS_CONFIG = {
  [REPORT_STATUS.PENDING]:       { icon: Clock,         color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200" },
  [REPORT_STATUS.UNDER_REVIEW]:  { icon: AlertCircle,   color: "text-blue-600",   bg: "bg-blue-50 border-blue-200" },
  [REPORT_STATUS.RESOLVED]:      { icon: CheckCircle,   color: "text-green-600",  bg: "bg-green-50 border-green-200" },
  [REPORT_STATUS.CLOSED]:        { icon: XCircle,       color: "text-gray-500",   bg: "bg-gray-50 border-gray-200" },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG[REPORT_STATUS.PENDING];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
      <Icon className="w-3.5 h-3.5" /> {status}
    </span>
  );
}

function ReportRow({ report }) {
  const [open, setOpen] = useState(false);
  const [evidence, setEvidence] = useState([]);
  const [evLoaded, setEvLoaded] = useState(false);

  const toggle = async () => {
    if (!open && !evLoaded) {
      const ev = await getEvidenceByReport(report.id);
      setEvidence(ev);
      setEvLoaded(true);
    }
    setOpen((v) => !v);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <button onClick={toggle} className="w-full text-left p-5 flex items-start gap-4 hover:bg-gray-50 transition-colors">
        <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5 text-rose-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="font-semibold text-gray-900 text-sm">{report.title}</p>
            <StatusBadge status={report.status} />
          </div>
          <p className="text-xs text-gray-500 mt-1">{report.category}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Submitted: {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 mt-1" />}
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          {/* Description */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Description</p>
            <p className="text-sm text-gray-700 leading-relaxed">{report.description}</p>
          </div>

          {/* URL */}
          {report.incidentUrl && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Incident URL</p>
              <a href={report.incidentUrl} target="_blank" rel="noopener noreferrer"
                className="text-sm text-purple-600 hover:underline break-all">{report.incidentUrl}</a>
            </div>
          )}

          {/* Admin note */}
          {report.adminNote && (
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-xs font-medium text-blue-600 mb-1">Admin Response</p>
              <p className="text-sm text-blue-800">{report.adminNote}</p>
            </div>
          )}

          {/* Evidence */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Evidence ({evidence.length})
            </p>
            {evidence.length === 0 ? (
              <p className="text-xs text-gray-400">No evidence attached.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {evidence.map((ev) => (
                  <div key={ev.id} className="relative">
                    {ev.dataUrl?.startsWith("data:image") ? (
                      <img src={ev.dataUrl} alt={ev.name}
                        className="w-20 h-20 rounded-xl object-cover border border-gray-200" />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center border border-gray-200">
                        <Image className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <p className="text-[10px] text-gray-400 mt-1 max-w-[80px] truncate">{ev.name}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Timeline */}
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Timeline</p>
            <div className="space-y-2">
              {[
                { label: "Report submitted", date: report.createdAt },
                report.updatedAt && { label: `Status updated to "${report.status}"`, date: report.updatedAt },
              ].filter(Boolean).map((step, i) => (
                <div key={i} className="flex items-center gap-3 text-xs text-gray-500">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                  <span>{step.label}</span>
                  <span className="ml-auto text-gray-300">{new Date(step.date).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackReports() {
  const { currentUser } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!currentUser) return;
    getReportsByUser(currentUser.id).then(setReports).finally(() => setLoading(false));
  }, [currentUser]);

  const counts = Object.values(REPORT_STATUS).reduce((acc, s) => {
    acc[s] = reports.filter((r) => r.status === s).length;
    return acc;
  }, {});

  const filtered = filter === "all" ? reports : reports.filter((r) => r.status === filter);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-7 h-7 text-purple-600" /> Track Reports
        </h1>
        <p className="mt-1 text-gray-500 text-sm">
          View your submitted reports and check for administrator updates.
        </p>
      </div>

      {/* Status summary */}
      {reports.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(counts).map(([status, count]) => {
            const cfg = STATUS_CONFIG[status];
            const Icon = cfg.icon;
            return (
              <button key={status} onClick={() => setFilter(filter === status ? "all" : status)}
                className={`flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all
                  ${filter === status ? `${cfg.bg} border-current` : "bg-white border-gray-100 hover:border-gray-200"}`}>
                <Icon className={`w-5 h-5 ${cfg.color}`} />
                <p className="text-xl font-bold text-gray-900">{count}</p>
                <p className="text-xs text-gray-500">{status}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Report list */}
      {loading ? (
        <p className="text-gray-400 text-sm text-center py-10">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 gap-2">
          <FileText className="w-8 h-8" />
          <p className="text-sm">
            {reports.length === 0 ? "No reports submitted yet." : "No reports match this filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => <ReportRow key={r.id} report={r} />)}
        </div>
      )}
    </div>
  );
}
