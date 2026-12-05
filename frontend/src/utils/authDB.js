/**
 * authDB.js
 * IndexedDB-backed user authentication and session management.
 * No backend required — all data lives in the browser.
 *
 * Stores:
 *   "users"    — { id, email, passwordHash, name, role, createdAt, avatar }
 *   "sessions" — { id, userId, token, createdAt }
 *
 * Passwords are hashed with SHA-256 via the Web Crypto API.
 * Sessions are stored in localStorage (token) + IndexedDB (record).
 */

const DB_NAME = "shieldher_auth";
const DB_VERSION = 1;

export const ROLES = { USER: "user", ADMIN: "admin" };
const SESSION_KEY = "shieldher_session";

// ─── DB bootstrap ───────────────────────────────────────────────────────────

function openAuthDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("users")) {
        const us = db.createObjectStore("users", { keyPath: "id", autoIncrement: true });
        us.createIndex("email", "email", { unique: true });
      }
      if (!db.objectStoreNames.contains("sessions")) {
        db.createObjectStore("sessions", { keyPath: "token" });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

// ─── Crypto helpers ──────────────────────────────────────────────────────────

async function hashPassword(plain) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(plain)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateToken() {
  return crypto.randomUUID();
}

// ─── Seed default admin (called once at app start) ───────────────────────────

export async function seedAdminIfNeeded() {
  const db = await openAuthDB();
  return new Promise((resolve) => {
    const tx = db.transaction("users", "readonly");
    const req = tx.objectStore("users").index("email").get("admin@shieldher.com");
    req.onsuccess = async () => {
      if (!req.result) {
        const hash = await hashPassword("admin123");
        const wtx = db.transaction("users", "readwrite");
        wtx.objectStore("users").add({
          email: "admin@shieldher.com",
          passwordHash: hash,
          name: "Administrator",
          role: ROLES.ADMIN,
          createdAt: Date.now(),
          avatar: null,
        });
        wtx.oncomplete = resolve;
      } else {
        resolve();
      }
    };
  });
}

// ─── Registration ─────────────────────────────────────────────────────────────

export async function registerUser({ name, email, password }) {
  const db = await openAuthDB();
  // Check duplicate
  const existing = await new Promise((res, rej) => {
    const tx = db.transaction("users", "readonly");
    const req = tx.objectStore("users").index("email").get(email.toLowerCase());
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
  if (existing) throw new Error("An account with this email already exists.");

  const passwordHash = await hashPassword(password);
  const id = await new Promise((res, rej) => {
    const tx = db.transaction("users", "readwrite");
    const req = tx.objectStore("users").add({
      email: email.toLowerCase(),
      passwordHash,
      name,
      role: ROLES.USER,
      createdAt: Date.now(),
      avatar: null,
    });
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
  return { id, email: email.toLowerCase(), name, role: ROLES.USER };
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function loginUser({ email, password }) {
  const db = await openAuthDB();
  const user = await new Promise((res, rej) => {
    const tx = db.transaction("users", "readonly");
    const req = tx.objectStore("users").index("email").get(email.toLowerCase());
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
  if (!user) throw new Error("No account found with that email.");

  const hash = await hashPassword(password);
  if (hash !== user.passwordHash) throw new Error("Incorrect password.");

  const token = generateToken();
  await new Promise((res, rej) => {
    const tx = db.transaction("sessions", "readwrite");
    const req = tx.objectStore("sessions").put({ token, userId: user.id, createdAt: Date.now() });
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });

  localStorage.setItem(SESSION_KEY, token);
  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
}

// ─── Restore session ──────────────────────────────────────────────────────────

export async function restoreSession() {
  const token = localStorage.getItem(SESSION_KEY);
  if (!token) return null;
  const db = await openAuthDB();

  const session = await new Promise((res) => {
    const tx = db.transaction("sessions", "readonly");
    const req = tx.objectStore("sessions").get(token);
    req.onsuccess = () => res(req.result);
    req.onerror = () => res(null);
  });
  if (!session) return null;

  const user = await new Promise((res) => {
    const tx = db.transaction("users", "readonly");
    const req = tx.objectStore("users").get(session.userId);
    req.onsuccess = () => res(req.result);
    req.onerror = () => res(null);
  });
  if (!user) return null;

  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutUser() {
  const token = localStorage.getItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  if (!token) return;
  const db = await openAuthDB();
  const tx = db.transaction("sessions", "readwrite");
  tx.objectStore("sessions").delete(token);
}

// ─── Get all users (admin) ────────────────────────────────────────────────────

export async function getAllUsers() {
  const db = await openAuthDB();
  return new Promise((res, rej) => {
    const tx = db.transaction("users", "readonly");
    const req = tx.objectStore("users").getAll();
    req.onsuccess = () =>
      res(req.result.map(({ passwordHash: _, ...u }) => u));
    req.onerror = () => rej(req.error);
  });
}
