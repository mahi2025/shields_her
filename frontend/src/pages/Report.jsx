import { useState } from "react";
import {
  FileText,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
  LockKeyhole,
  Send,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createReport, addEvidence } from "../utils/reportDB";
import { toast } from "sonner";

const INCIDENT_TYPES = [
  "AI-generated or manipulated images",
  "Deepfake videos",
  "Voice cloning or impersonation",
  "Online harassment or threats",
  "Fake identity or impersonation",
  "Other digital abuse",
];

const PLATFORMS = [
  "Facebook",
  "Instagram",
  "TikTok",
  "Telegram",
  "WhatsApp",
  "X (Twitter)",
  "Other website or platform",
  "Not sure",
];

export default function Report() {
  const { currentUser } = useAuth();

  const [formData, setFormData] = useState({
    incidentType: "",
    incidentDate: "",
    platform: "",
    description: "",
    referenceLink: "",
    anonymous: true,
  });

  const [errors, setErrors]       = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [evidenceFiles, setEvidenceFiles] = useState([]);

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleEvidenceFiles = (e) => {
    const files = Array.from(e.target.files);
    const readers = files.map(
      (file) =>
        new Promise((res) => {
          const r = new FileReader();
          r.onload = (ev) => res({ file, dataUrl: ev.target.result });
          r.readAsDataURL(file);
        })
    );
    Promise.all(readers).then((results) =>
      setEvidenceFiles((prev) => [...prev, ...results])
    );
  };

  const removeEvidence = (idx) =>
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== idx));

  const validate = () => {
    const errs = {};
    if (!formData.incidentType) errs.incidentType = "Please select an incident type.";
    if (!formData.incidentDate) {
      errs.incidentDate = "Please select the incident date.";
    } else if (formData.incidentDate > today) {
      errs.incidentDate = "Incident date cannot be in the future.";
    }
    if (!formData.platform) errs.platform = "Please select a platform.";
    if (!formData.description.trim()) {
      errs.description = "Please describe the incident.";
    } else if (formData.description.trim().length < 20) {
      errs.description = "Please provide at least 20 characters.";
    }
    if (formData.referenceLink.trim()) {
      try {
        const url = new URL(formData.referenceLink);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      } catch {
        errs.referenceLink = "Please enter a valid HTTP or HTTPS URL.";
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const reportId = await createReport({
        title: formData.incidentType,
        category: formData.incidentType,
        description: formData.description,
        incidentUrl: formData.referenceLink,
        incidentDate: formData.incidentDate,
        platform: formData.platform,
        anonymous: formData.anonymous,
        userId: currentUser?.id ?? null,
      });

      for (const { file, dataUrl } of evidenceFiles) {
        await addEvidence({
          reportId,
          userId: currentUser?.id ?? null,
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl,
          description: "",
        });
      }

      setSubmitted(true);
      toast.success("Report submitted successfully.");
    } catch (err) {
      toast.error("Submission failed. Please try again.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({ incidentType: "", incidentDate: "", platform: "", description: "", referenceLink: "", anonymous: true });
    setErrors({});
    setSubmitted(false);
    setEvidenceFiles([]);
  };

  /* ── Success screen ───────────────────────────────────────────────────── */
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#fdf8f3] px-6 py-20">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-amber-100 p-8 md:p-12 text-center">

          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={45} className="text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-stone-900 mt-6">Report Submitted</h1>

          <p className="text-stone-600 leading-7 mt-4">
            Your incident has been recorded and stored securely in your browser.
            You can track its status from the <strong>Track Reports</strong> page.
          </p>

          <div className="bg-amber-50 rounded-xl p-5 text-left mt-7 border border-amber-100">
            <h3 className="font-bold text-stone-800 mb-3">Report Summary</h3>
            <p className="text-sm text-stone-600 mb-2"><strong>Incident:</strong> {formData.incidentType}</p>
            <p className="text-sm text-stone-600 mb-2"><strong>Date:</strong> {formData.incidentDate}</p>
            <p className="text-sm text-stone-600 mb-2"><strong>Platform:</strong> {formData.platform}</p>
            <p className="text-sm text-stone-600"><strong>Reporting:</strong>{" "}{formData.anonymous ? "Anonymous" : "Not anonymous"}</p>
          </div>

          <div className="flex gap-3 justify-center mt-8">
            <button onClick={handleReset}
              className="bg-amber-700 text-white px-7 py-3 rounded-xl font-semibold hover:bg-amber-800 transition">
              Submit Another Report
            </button>
            <a href="/track-reports"
              className="border border-stone-200 text-stone-700 px-7 py-3 rounded-xl font-semibold hover:bg-stone-50 transition">
              Track Reports
            </a>
          </div>

        </div>
      </div>
    );
  }

  /* ── Form ─────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#fdf8f3]">

      {/* Page heading */}
      <section className="bg-gradient-to-br from-stone-800 via-amber-900 to-stone-900">
        <div className="max-w-7xl mx-auto px-6 py-14 text-center">
          <div className="flex justify-center mb-5">
            <div className="bg-white/10 border border-white/20 p-4 rounded-2xl backdrop-blur-sm">
              <FileText size={38} className="text-amber-300" />
            </div>
          </div>
          <p className="text-amber-300 font-semibold uppercase tracking-wider text-sm">
            Incident Reporting
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mt-3">
            Report Digital Abuse
          </h1>
          <p className="text-stone-300 max-w-2xl mx-auto mt-4 leading-7">
            Use this form to describe an incident involving AI-generated abuse,
            deepfakes, online impersonation, or digital harassment.
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="max-w-5xl mx-auto px-6 py-14">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Form column */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}
              className="bg-white rounded-2xl shadow-sm border border-amber-100 p-6 md:p-8">

              <div className="mb-8">
                <h2 className="text-xl font-bold text-stone-900">Incident Information</h2>
                <p className="text-sm text-stone-500 mt-2">
                  Fields marked with <span className="text-red-500">*</span> are required.
                </p>
              </div>

              {/* Incident type */}
              <div className="mb-6">
                <label className="block text-stone-800 font-semibold mb-2">
                  Type of Incident <span className="text-red-500">*</span>
                </label>
                <select name="incidentType" value={formData.incidentType} onChange={handleChange}
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 bg-white text-stone-700">
                  <option value="">Select incident type</option>
                  {INCIDENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                {errors.incidentType && <p className="text-red-500 text-sm mt-2">{errors.incidentType}</p>}
              </div>

              {/* Date + Platform */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-stone-800 font-semibold mb-2">
                    Date of Incident <span className="text-red-500">*</span>
                  </label>
                  <input type="date" name="incidentDate" value={formData.incidentDate}
                    onChange={handleChange} max={today}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 text-stone-700" />
                  {errors.incidentDate && <p className="text-red-500 text-sm mt-2">{errors.incidentDate}</p>}
                </div>

                <div>
                  <label className="block text-stone-800 font-semibold mb-2">
                    Platform <span className="text-red-500">*</span>
                  </label>
                  <select name="platform" value={formData.platform} onChange={handleChange}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 bg-white text-stone-700">
                    <option value="">Select platform</option>
                    {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  {errors.platform && <p className="text-red-500 text-sm mt-2">{errors.platform}</p>}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="block text-stone-800 font-semibold mb-2">
                  Incident Description <span className="text-red-500">*</span>
                </label>
                <textarea name="description" value={formData.description} onChange={handleChange}
                  rows={6} maxLength={2000}
                  placeholder="Please describe what happened. Avoid including unnecessary personal or intimate information."
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 resize-y text-stone-700" />
                <div className="flex justify-between mt-2">
                  {errors.description
                    ? <p className="text-red-500 text-sm">{errors.description}</p>
                    : <p className="text-stone-400 text-xs">Minimum 20 characters.</p>}
                  <p className="text-stone-400 text-xs">{formData.description.length}/2000</p>
                </div>
              </div>

              {/* Reference link */}
              <div className="mb-6">
                <label className="block text-stone-800 font-semibold mb-2">
                  Reference Link <span className="text-stone-400 font-normal text-sm">(Optional)</span>
                </label>
                <input type="url" name="referenceLink" value={formData.referenceLink}
                  onChange={handleChange} placeholder="https://example.com"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-400 text-stone-700" />
                <p className="text-stone-400 text-xs mt-2">
                  Only provide a link if it is safe to share. Do not include private or intimate content links.
                </p>
                {errors.referenceLink && <p className="text-red-500 text-sm mt-2">{errors.referenceLink}</p>}
              </div>

              {/* Evidence upload */}
              <div className="mb-7">
                <label className="block text-stone-800 font-semibold mb-2">
                  Attach Evidence <span className="text-stone-400 font-normal text-sm">(Screenshots, images — Optional)</span>
                </label>
                <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-stone-300 text-sm text-stone-500 cursor-pointer hover:bg-amber-50 w-fit transition-colors">
                  <FileText className="w-4 h-4" /> Add files
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleEvidenceFiles} />
                </label>
                {evidenceFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {evidenceFiles.map(({ file, dataUrl }, i) => (
                      <div key={i} className="relative group">
                        <img src={dataUrl} alt={file.name}
                          className="w-20 h-20 rounded-xl object-cover border border-amber-100" />
                        <button type="button" onClick={() => removeEvidence(i)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          ×
                        </button>
                        <p className="text-[10px] text-stone-400 mt-1 max-w-[80px] truncate">{file.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Anonymous checkbox */}
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-5 mb-7">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input type="checkbox" name="anonymous" checked={formData.anonymous}
                    onChange={handleChange} className="w-5 h-5 mt-1 accent-amber-700" />
                  <div>
                    <span className="font-semibold text-stone-900">Submit anonymously</span>
                    <p className="text-sm text-stone-600 mt-1 leading-6">
                      Keep your identity out of this report form. We do not ask for your name or email address.
                    </p>
                  </div>
                </label>
              </div>

              {/* Submit */}
              <button type="submit" disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-amber-700 text-white py-4 rounded-xl font-semibold hover:bg-amber-800 disabled:opacity-60 disabled:cursor-not-allowed transition">
                <Send size={20} />
                {submitting ? "Submitting…" : "Submit Report"}
              </button>

              <p className="text-xs text-stone-400 text-center mt-4">
                Your report is stored privately in your browser. Nothing is sent to an external server.
              </p>

            </form>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Privacy */}
            <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-3 rounded-xl">
                  <LockKeyhole size={24} className="text-green-700" />
                </div>
                <h3 className="text-lg font-bold text-stone-900">Privacy Matters</h3>
              </div>
              <p className="text-sm text-stone-600 leading-7 mt-4">
                You can submit this form without entering your name or email address.
                Avoid sharing unnecessary identifying or sensitive information.
              </p>
            </div>

            {/* You are not alone */}
            <div className="bg-gradient-to-br from-stone-800 to-amber-900 rounded-2xl p-6 text-white">
              <ShieldCheck size={30} className="text-amber-300" />
              <h3 className="font-bold text-lg mt-4">You Are Not Alone</h3>
              <p className="text-stone-300 text-sm leading-7 mt-3">
                Experiencing digital abuse is not your fault.
                You deserve respect, safety, and support.
              </p>
            </div>

            {/* Before reporting */}
            <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle size={24} className="text-amber-700" />
                <h3 className="font-bold text-stone-900">Before Reporting</h3>
              </div>
              <ul className="text-sm text-stone-600 leading-7 space-y-2">
                <li>• Do not share passwords or account credentials.</li>
                <li>• Avoid uploading intimate images.</li>
                <li>• Do not include unnecessary personal details.</li>
                <li>• Use a safe device if you are concerned about monitoring.</li>
              </ul>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}

export default Report;
