import { useState, useEffect } from "react";
import { Lock, Plus, Trash2, CheckCircle, XCircle, Clock, Upload, FileText } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { registerConsent, getConsentByUser, updateConsent, deleteConsent } from "../utils/reportDB";

const STATUS_BADGE = {
  active:   "bg-green-100 text-green-700",
  revoked:  "bg-red-100 text-red-600",
  expired:  "bg-gray-100 text-gray-500",
};

function ConsentCard({ record, onRevoke, onDelete }) {
  const isActive = record.status === "active";
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {record.imageDataUrl && (
        <div className="h-36 bg-gray-50 overflow-hidden">
          <img src={record.imageDataUrl} alt={record.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-gray-900 text-sm">{record.title}</p>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${STATUS_BADGE[record.status] ?? STATUS_BADGE.active}`}>
            {record.status}
          </span>
        </div>
        {record.description && (
          <p className="text-xs text-gray-500 line-clamp-2">{record.description}</p>
        )}
        <p className="text-xs text-gray-400">
          <strong>Allowed:</strong> {record.allowedUsers || "Specified users only"}
        </p>
        <p className="text-xs text-gray-400">
          <strong>Permissions:</strong> {record.permissions || "View only"}
        </p>
        {record.expiresAt && (
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Expires: {record.expiresAt}
          </p>
        )}
        <p className="text-xs text-gray-300">{new Date(record.createdAt).toLocaleDateString()}</p>
      </div>
      <div className="flex border-t border-gray-100">
        {isActive && (
          <>
            <button
              onClick={() => onRevoke(record.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-orange-500 hover:bg-orange-50 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" /> Revoke
            </button>
            <div className="w-px bg-gray-100" />
          </>
        )}
        <button
          onClick={() => onDelete(record.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
      </div>
    </div>
  );
}

export default function ConsentVault() {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageDataUrl, setImageDataUrl] = useState(null);

  const [form, setForm] = useState({
    title: "", description: "", allowedUsers: "", permissions: "View only", expiresAt: "",
  });

  const load = async () => {
    if (!currentUser) return;
    const data = await getConsentByUser(currentUser.id);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [currentUser]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImageDataUrl(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) { toast.error("Title is required."); return; }
    setSubmitting(true);
    try {
      await registerConsent({ ...form, userId: currentUser.id, imageDataUrl });
      toast.success("Content registered in Consent Vault.");
      setShowForm(false);
      setForm({ title: "", description: "", allowedUsers: "", permissions: "View only", expiresAt: "" });
      setImageDataUrl(null);
      await load();
    } catch { toast.error("Failed to register consent."); }
    finally { setSubmitting(false); }
  };

  const handleRevoke = async (id) => {
    await updateConsent(id, { status: "revoked" }, currentUser.id, "Revoked consent");
    toast.success("Permission revoked.");
    await load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this consent record?")) return;
    await deleteConsent(id);
    toast.success("Record deleted.");
    await load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Lock className="w-7 h-7 text-teal-600" /> Consent Vault
          </h1>
          <p className="mt-1 text-gray-500 text-sm">
            Register your digital content and control who is allowed to use it.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> Register Content
        </button>
      </div>

      {/* Registration form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-5">Register New Content</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Content Title *</label>
                <input name="title" value={form.title} onChange={handleChange} placeholder="My photo"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Permissions</label>
                <select name="permissions" value={form.permissions} onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white">
                  <option>View only</option>
                  <option>Share with attribution</option>
                  <option>No reproduction</option>
                  <option>All rights reserved</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={3}
                placeholder="Describe the content and usage context…"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Allowed Users / Platforms</label>
                <input name="allowedUsers" value={form.allowedUsers} onChange={handleChange}
                  placeholder="e.g. @username, instagram.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Expiry Date (optional)</label>
                <input type="date" name="expiresAt" value={form.expiresAt} onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Attach Image (optional)</label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600 cursor-pointer hover:bg-gray-50">
                  <Upload className="w-4 h-4" /> Choose file
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
                </label>
                {imageDataUrl && (
                  <img src={imageDataUrl} alt="attached" className="h-10 w-10 rounded-lg object-cover border border-gray-200" />
                )}
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 transition-colors">
                <CheckCircle className="w-4 h-4" /> {submitting ? "Saving…" : "Register"}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-500 hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Records grid */}
      {loading ? (
        <p className="text-gray-400 text-sm text-center py-10">Loading…</p>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 gap-2">
          <FileText className="w-8 h-8" />
          <p className="text-sm">No content registered yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {records.map((r) => (
            <ConsentCard key={r.id} record={r} onRevoke={handleRevoke} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
