import { useState, useEffect } from "react";
import { Image, Upload, Trash2, Download, FolderOpen, Plus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { getEvidenceByUser, getReportsByUser, addEvidence, deleteEvidence } from "../utils/reportDB";

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(2)} MB`;
}

function EvidenceCard({ item, onDelete }) {
  const dl = () => {
    const a = document.createElement("a");
    a.href = item.dataUrl;
    a.download = item.name;
    a.click();
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
      <div className="bg-gray-50 h-40 flex items-center justify-center overflow-hidden">
        {item.dataUrl?.startsWith("data:image") ? (
          <img src={item.dataUrl} alt={item.name} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-gray-300">
            <FolderOpen className="w-10 h-10" />
            <p className="text-xs">No preview</p>
          </div>
        )}
      </div>
      <div className="p-3 flex-grow space-y-1">
        <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
        {item.description && <p className="text-xs text-gray-500 line-clamp-2">{item.description}</p>}
        <p className="text-xs text-gray-400">{formatBytes(item.size)} · {new Date(item.createdAt).toLocaleDateString()}</p>
        {item.reportId && <p className="text-xs text-purple-500">Report #{item.reportId}</p>}
      </div>
      <div className="flex border-t border-gray-100">
        <button onClick={dl}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-purple-600 hover:bg-purple-50 transition-colors">
          <Download className="w-3.5 h-3.5" /> Download
        </button>
        <div className="w-px bg-gray-100" />
        <button onClick={() => onDelete(item.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors">
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
      </div>
    </div>
  );
}

export default function Evidence() {
  const { currentUser } = useAuth();
  const [items, setItems]       = useState([]);
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filterReport, setFilterReport] = useState("all");

  const [form, setForm] = useState({ reportId: "", description: "" });
  const [pendingFiles, setPendingFiles] = useState([]);

  const load = async () => {
    if (!currentUser) return;
    const [ev, reps] = await Promise.all([
      getEvidenceByUser(currentUser.id),
      getReportsByUser(currentUser.id),
    ]);
    setItems(ev);
    setReports(reps);
    setLoading(false);
  };

  useEffect(() => { load(); }, [currentUser]);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    const readers = files.map(
      (file) =>
        new Promise((res) => {
          const r = new FileReader();
          r.onload = (ev) => res({ file, dataUrl: ev.target.result });
          r.readAsDataURL(file);
        })
    );
    Promise.all(readers).then((results) => setPendingFiles((p) => [...p, ...results]));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (pendingFiles.length === 0) { toast.error("Select at least one file."); return; }
    setUploading(true);
    try {
      for (const { file, dataUrl } of pendingFiles) {
        await addEvidence({
          userId: currentUser.id,
          reportId: form.reportId ? Number(form.reportId) : null,
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl,
          description: form.description,
        });
      }
      toast.success(`${pendingFiles.length} file(s) saved.`);
      setPendingFiles([]);
      setForm({ reportId: "", description: "" });
      setShowForm(false);
      await load();
    } catch { toast.error("Upload failed."); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this evidence item?")) return;
    await deleteEvidence(id);
    toast.success("Deleted.");
    await load();
  };

  const filtered = filterReport === "all"
    ? items
    : items.filter((i) => String(i.reportId) === filterReport);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Image className="w-7 h-7 text-orange-500" /> Evidence
          </h1>
          <p className="mt-1 text-gray-500 text-sm">
            Upload and organise screenshots and images as evidence for your reports.
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors shrink-0">
          <Plus className="w-4 h-4" /> Upload Evidence
        </button>
      </div>

      {/* Upload form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-semibold text-gray-700">Upload Evidence</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            {/* File picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Files *</label>
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed border-gray-300 text-sm text-gray-500 cursor-pointer hover:bg-gray-50 w-fit">
                <Upload className="w-4 h-4" /> Choose files
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
              </label>
              {pendingFiles.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {pendingFiles.map(({ file, dataUrl }, i) => (
                    <div key={i} className="relative group">
                      <img src={dataUrl} alt={file.name} className="w-16 h-16 rounded-xl object-cover border border-gray-200" />
                      <button type="button" onClick={() => setPendingFiles((p) => p.filter((_, j) => j !== i))}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Link to report */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Link to Report (optional)</label>
              <select value={form.reportId} onChange={(e) => setForm((f) => ({ ...f, reportId: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white">
                <option value="">— Unlinked —</option>
                {reports.map((r) => <option key={r.id} value={r.id}>#{r.id} · {r.title}</option>)}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Note (optional)</label>
              <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Brief note about this evidence…"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={uploading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-50 transition-colors">
                <Upload className="w-4 h-4" /> {uploading ? "Saving…" : "Save Evidence"}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setPendingFiles([]); }}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-500 hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter */}
      {reports.length > 0 && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">Filter by report:</span>
          <select value={filterReport} onChange={(e) => setFilterReport(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white">
            <option value="all">All</option>
            {reports.map((r) => <option key={r.id} value={String(r.id)}>#{r.id} · {r.title}</option>)}
          </select>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <p className="text-gray-400 text-sm text-center py-10">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 gap-2">
          <Image className="w-8 h-8" />
          <p className="text-sm">No evidence uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.map((item) => <EvidenceCard key={item.id} item={item} onDelete={handleDelete} />)}
        </div>
      )}
    </div>
  );
}
