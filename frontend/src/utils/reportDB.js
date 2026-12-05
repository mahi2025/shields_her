/**
 * reportDB.js
 * IndexedDB stores for reports, evidence, consent vault, and activity log.
 *
 * Stores:
 *   "reports"      — abuse/misuse reports
 *   "evidence"     — uploaded screenshots / files linked to reports
 *   "consent"      — content registrations and permission records
 *   "activity"     — per-user activity log
 */

const DB_NAME = "shieldher_data";
const DB_VERSION = 1;

function openDataDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;

      if (!db.objectStoreNames.contains("reports")) {
        const rs = db.createObjectStore("reports", { keyPath: "id", autoIncrement: true });
        rs.createIndex("userId", "userId");
        rs.createIndex("status", "status");
        rs.createIndex("createdAt", "createdAt");
      }

      if (!db.objectStoreNames.contains("evidence")) {
        const ev = db.createObjectStore("evidence", { keyPath: "id", autoIncrement: true });
        ev.createIndex("reportId", "reportId");
        ev.createIndex("userId", "userId");
        ev.createIndex("createdAt", "createdAt");
      }

      if (!db.objectStoreNames.contains("consent")) {
        const co = db.createObjectStore("consent", { keyPath: "id", autoIncrement: true });
        co.createIndex("userId", "userId");
        co.createIndex("createdAt", "createdAt");
      }

      if (!db.objectStoreNames.contains("activity")) {
        const ac = db.createObjectStore("activity", { keyPath: "id", autoIncrement: true });
        ac.createIndex("userId", "userId");
        ac.createIndex("createdAt", "createdAt");
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

// ─── Generic helpers ──────────────────────────────────────────────────────────

async function addRecord(storeName, record) {
  const db = await openDataDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(storeName, "readwrite");
    const req = tx.objectStore(storeName).add({ ...record, createdAt: Date.now() });
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

async function getAllByIndex(storeName, indexName, value) {
  const db = await openDataDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).index(indexName).getAll(value);
    req.onsuccess = () => res([...req.result].sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => rej(req.error);
  });
}

async function getAllFromStore(storeName) {
  const db = await openDataDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(storeName, "readonly");
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => res([...req.result].sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => rej(req.error);
  });
}

async function updateRecord(storeName, id, updates) {
  const db = await openDataDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const updated = { ...getReq.result, ...updates, updatedAt: Date.now() };
      const putReq = store.put(updated);
      putReq.onsuccess = () => res(updated);
      putReq.onerror = () => rej(putReq.error);
    };
    getReq.onerror = () => rej(getReq.error);
  });
}

async function deleteRecord(storeName, id) {
  const db = await openDataDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(storeName, "readwrite");
    const req = tx.objectStore(storeName).delete(id);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export const REPORT_STATUS = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under Review",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

/**
 * @param {{ userId, title, description, incidentUrl, category }} data
 */
export async function createReport(data) {
  const id = await addRecord("reports", { ...data, status: REPORT_STATUS.PENDING, adminNote: "" });
  await logActivity(data.userId, "report_submitted", `Submitted report: ${data.title}`);
  return id;
}

export const getReportsByUser = (userId) => getAllByIndex("reports", "userId", userId);
export const getAllReports = () => getAllFromStore("reports");
export const updateReportStatus = (id, status, adminNote = "") =>
  updateRecord("reports", id, { status, adminNote });

// ─── Evidence ─────────────────────────────────────────────────────────────────

/**
 * @param {{ userId, reportId, name, type, size, dataUrl, description }} data
 */
export async function addEvidence(data) {
  const id = await addRecord("evidence", data);
  await logActivity(data.userId, "evidence_uploaded", `Uploaded evidence: ${data.name}`);
  return id;
}

export const getEvidenceByReport = (reportId) => getAllByIndex("evidence", "reportId", reportId);
export const getEvidenceByUser = (userId) => getAllByIndex("evidence", "userId", userId);
export const getAllEvidence = () => getAllFromStore("evidence");
export const deleteEvidence = (id) => deleteRecord("evidence", id);

// ─── Consent Vault ────────────────────────────────────────────────────────────

/**
 * @param {{ userId, title, description, imageDataUrl, allowedUsers, permissions, expiresAt }} data
 */
export async function registerConsent(data) {
  const id = await addRecord("consent", { ...data, status: "active", history: [] });
  await logActivity(data.userId, "consent_registered", `Registered content: ${data.title}`);
  return id;
}

export const getConsentByUser = (userId) => getAllByIndex("consent", "userId", userId);
export const getAllConsent = () => getAllFromStore("consent");

export async function updateConsent(id, updates, userId, action) {
  const updated = await updateRecord("consent", id, updates);
  if (userId && action) {
    await logActivity(userId, "consent_updated", `${action}: ${updated.title}`);
  }
  return updated;
}

export const deleteConsent = (id) => deleteRecord("consent", id);

// ─── Activity Log ─────────────────────────────────────────────────────────────

export async function logActivity(userId, type, description) {
  return addRecord("activity", { userId, type, description });
}

export const getActivityByUser = (userId) => getAllByIndex("activity", "userId", userId);
export const getAllActivity = () => getAllFromStore("activity");
