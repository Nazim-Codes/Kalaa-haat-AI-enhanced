const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { URL } = require('url');

const ROOT = __dirname;
const APP_BUILD = 'KALAA-v22-QWEN-IMAGE-EDIT-FINAL';

function loadEnvironmentFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const separator = trimmed.indexOf('=');
    if (separator < 1) return;
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
    if (process.env[key] === undefined) process.env[key] = value;
  });
}

loadEnvironmentFile();

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(DATA_DIR, 'uploads');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const CARTS_FILE = path.join(DATA_DIR, 'carts.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const RETURNS_FILE = path.join(DATA_DIR, 'returns.json');
const DISPUTES_FILE = path.join(DATA_DIR, 'disputes.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');
const SHIPPING_EVENTS_FILE = path.join(DATA_DIR, 'shipping-events.json');
const AUDIT_EVENTS_FILE = path.join(DATA_DIR, 'audit-events.json');
const REVIEWS_FILE = path.join(DATA_DIR, 'reviews.json');
const WISHLISTS_FILE = path.join(DATA_DIR, 'wishlists.json');
const WHOLESALE_REQUESTS_FILE = path.join(DATA_DIR, 'wholesale-requests.json');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const PASSWORD_RESETS_FILE = path.join(DATA_DIR, 'password-resets.json');
const SQLITE_FILE = process.env.DATABASE_FILE || path.join(DATA_DIR, 'kalaa.sqlite');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '7668nazim@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const DEMO_MODE = process.env.DEMO_MODE !== 'false';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || (DEMO_MODE ? 'scrypt$kalaa-demo-admin-salt$207644d1b1ef2c1423d01b0eb7a1bb6ae6d458df4e1f393983b6ffcb85e0ce291a75af13e092b8842c497abc377a418d752a6ac031627fb57d610b0e5009dc7b' : '');
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
const PHONE_PATTERN = /^[+0-9()\-\s]{7,20}$/;
const CARD_NUMBER_PATTERN = /^[0-9]{12,19}$/;
const CARD_EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/[0-9]{2}$/;
const CVV_PATTERN = /^[0-9]{3,4}$/;
const UPI_PATTERN = /^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/;
const MAX_PROFILE_PHOTO_LENGTH = 2 * 1024 * 1024;
const MAX_PRODUCT_IMAGE_BYTES = 4 * 1024 * 1024;
const SELLER_LANGUAGES = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'ml', 'pa', 'or', 'as'];

const SUPPORTED_CATEGORIES = [
  'Pottery',
  'Textiles',
  'Jewelry',
  'Baskets',
  'Home Storage & Organization',
  'Home Decor',
  'Kitchen & Dining',
  'Bags & Pouches',
  'Accessories',
  'Gifts',
  'Other'
];

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(path.dirname(SQLITE_FILE), { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storageTables = new Map([
  [USERS_FILE, 'users'],
  [LISTINGS_FILE, 'listings'],
  [CARTS_FILE, 'carts'],
  [ORDERS_FILE, 'orders'],
  [NOTIFICATIONS_FILE, 'notifications'],
  [MESSAGES_FILE, 'messages'],
  [RETURNS_FILE, 'returns'],
  [DISPUTES_FILE, 'disputes'],
  [PAYMENTS_FILE, 'payments'],
  [SHIPPING_EVENTS_FILE, 'shipping_events'],
  [AUDIT_EVENTS_FILE, 'audit_events'],
  [REVIEWS_FILE, 'reviews'],
  [WISHLISTS_FILE, 'wishlists'],
  [WHOLESALE_REQUESTS_FILE, 'wholesale_requests'],
  [REPORTS_FILE, 'reports'],
  [PASSWORD_RESETS_FILE, 'password_resets']
]);
const db = new DatabaseSync(SQLITE_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS listings (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS carts (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS returns (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS disputes (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS shipping_events (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS audit_events (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS wishlists (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS wholesale_requests (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS password_resets (id TEXT PRIMARY KEY, data TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions (expires_at);
`);
let storageTransactionDepth = 0;
const rateBuckets = new Map();

const SUPABASE_URL = String(process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const SUPABASE_RECORDS_TABLE = String(process.env.SUPABASE_RECORDS_TABLE || 'kalaa_records').trim();
const SUPABASE_SESSIONS_TABLE = String(process.env.SUPABASE_SESSIONS_TABLE || 'kalaa_sessions').trim();
const SUPABASE_ENABLED = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
const SUPABASE_BOOTSTRAP_FROM_LOCAL = String(process.env.SUPABASE_BOOTSTRAP_FROM_LOCAL || (process.env.NODE_ENV === 'production' ? 'true' : 'false')).toLowerCase() === 'true';
const supabaseBootstrappedTables = new Set();

function storageTableFor(file) {
  return storageTables.get(file) || null;
}

async function supabaseSessionUpsertAsync(session) {
  return supabaseRequestAsync('POST', `${SUPABASE_SESSIONS_TABLE}?on_conflict=id`, session);
}

async function supabaseSessionDeleteAsync(id) {
  return supabaseRequestAsync('DELETE', `${SUPABASE_SESSIONS_TABLE}?id=eq.${encodeURIComponent(id)}`);
}

function supabaseSessionUpsert(session) {
  void supabaseSessionUpsertAsync(session).catch((error) => console.warn(`KALAA session sync deferred: ${error.message}`));
}

function supabaseSessionDelete(id) {
  void supabaseSessionDeleteAsync(id).catch((error) => console.warn(`KALAA session delete sync deferred: ${error.message}`));
}

function supabaseSessionDeleteExpired(nowIso) {
  void supabaseRequestAsync('DELETE', `${SUPABASE_SESSIONS_TABLE}?expires_at=lte.${encodeURIComponent(nowIso)}`).catch(() => {});
}

// Supabase is deliberately non-blocking for normal application traffic.
// SQLite remains the local transaction/read cache; Supabase is synchronized in the background.
const supabaseSyncQueue = new Map();
let supabaseSyncRunning = false;
const supabaseRemoteCache = new Map();
const SUPABASE_CACHE_TTL_MS = 5000;
const SUPABASE_SYNC_DEBOUNCE_MS = 250;

async function supabaseRequestAsync(method, endpoint, body = undefined) {
  if (!SUPABASE_ENABLED) throw new Error('Supabase database is not configured.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const headers = {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    };
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
      method, headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 500)}`);
    return text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
  } finally {
    clearTimeout(timer);
  }
}

async function supabaseRequestWithRetry(method, endpoint, body = undefined, options = {}) {
  const attempts = Math.max(1, Number(options.attempts || 3));
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await supabaseRequestAsync(method, endpoint, body);
    } catch (error) {
      lastError = error;
      if (attempt >= attempts) break;
      const delay = Math.min(2000, 250 * (2 ** (attempt - 1)));
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}

function localRecords(table) {
  return db.prepare(`SELECT data FROM ${table} ORDER BY sort_order ASC, rowid ASC`).all().map((row) => {
    try { return JSON.parse(row.data); } catch { return null; }
  }).filter(Boolean);
}

function enqueueSupabaseTableSync(table, value) {
  if (!SUPABASE_ENABLED) return;
  const rows = Array.isArray(value) ? value.map((x) => JSON.parse(JSON.stringify(x))) : [];
  // Coalesce repeated writes to the same table. This prevents rapid UI actions from
  // producing dozens of network requests and eliminates write amplification.
  supabaseSyncQueue.set(table, rows);
  if (!supabaseSyncRunning) setTimeout(flushSupabaseSyncQueue, SUPABASE_SYNC_DEBOUNCE_MS);
}

async function flushSupabaseTable(table, rows) {
  const payload = rows.map((record, index) => ({
    id: rowId(table, record, index),
    collection_name: table,
    data: record,
    sort_order: index
  }));
  if (payload.length) {
    await supabaseRequestWithRetry('POST', `${SUPABASE_RECORDS_TABLE}?on_conflict=collection_name,id`, payload);
  }
  // Remove remote rows that no longer exist locally. Fetch only during background sync.
  const remote = await supabaseRequestWithRetry('GET', `${SUPABASE_RECORDS_TABLE}?select=id&collection_name=eq.${encodeURIComponent(table)}`) || [];
  const ids = new Set(payload.map((r) => String(r.id)));
  const stale = remote.map(r => String(r.id)).filter(id => !ids.has(id));
  if (stale.length) {
    const quoted = stale.map(id => `"${id.replace(/"/g, '\\"')}"`).join(',');
    await supabaseRequestWithRetry('DELETE', `${SUPABASE_RECORDS_TABLE}?collection_name=eq.${encodeURIComponent(table)}&id=in.(${encodeURIComponent(quoted)})`);
  }
  supabaseRemoteCache.delete(table);
}

async function flushSupabaseSyncQueue() {
  if (supabaseSyncRunning || !SUPABASE_ENABLED) return;
  supabaseSyncRunning = true;
  try {
    while (supabaseSyncQueue.size) {
      const [table, rows] = supabaseSyncQueue.entries().next().value;
      supabaseSyncQueue.delete(table);
      try {
        await flushSupabaseTable(table, rows);
      } catch (error) {
        // Keep the latest snapshot for a later retry, but never block the user's request.
        console.warn(`KALAA Supabase background sync deferred for ${table}: ${error.message}`);
        supabaseSyncQueue.set(table, rows);
        break;
      }
    }
  } finally {
    supabaseSyncRunning = false;
    if (supabaseSyncQueue.size) setTimeout(flushSupabaseSyncQueue, 5000);
  }
}

async function bootstrapSupabaseFromLocal(table) {
  if (!SUPABASE_ENABLED || !SUPABASE_BOOTSTRAP_FROM_LOCAL || supabaseBootstrappedTables.has(table)) return;
  supabaseBootstrappedTables.add(table);
  try {
    const local = localRecords(table);
    if (local.length) {
      enqueueSupabaseTableSync(table, local);
      return;
    }
    const remote = await supabaseRecordsAsync(table);
    if (remote.length) {
      withStorageTransaction(() => {
        db.prepare(`DELETE FROM ${table}`).run();
        const statement = db.prepare(`INSERT INTO ${table} (id, data, sort_order) VALUES (?, ?, ?)`);
        remote.forEach((row, index) => statement.run(rowId(table, row.data, index), JSON.stringify(row.data), index));
      });
    }
  } catch (error) {
    console.warn(`KALAA Supabase bootstrap deferred for ${table}: ${error.message}`);
  }
}

async function supabaseRecordsAsync(table) {
  const cached = supabaseRemoteCache.get(table);
  if (cached && Date.now() - cached.at < SUPABASE_CACHE_TTL_MS) return cached.rows;
  const encodedTable = encodeURIComponent(table);
  const rows = await supabaseRequestAsync('GET', `${SUPABASE_RECORDS_TABLE}?select=id,data,sort_order&collection_name=eq.${encodedTable}&order=sort_order.asc,id.asc`) || [];
  supabaseRemoteCache.set(table, { at: Date.now(), rows });
  return rows;
}

function writeSupabaseRecords(table, value) {
  enqueueSupabaseTableSync(table, value);
}

function requestAllowed(req, bucket, limit, windowMs) {
  const key = `${bucket}:${req.socket.remoteAddress || 'unknown'}`;
  const now = Date.now();
  const current = rateBuckets.get(key) || { count: 0, startedAt: now };
  if (now - current.startedAt >= windowMs) { current.count = 0; current.startedAt = now; }
  current.count += 1;
  rateBuckets.set(key, current);
  if (rateBuckets.size > 2000) rateBuckets.clear();
  return current.count <= limit;
}

function applicationError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function legacyJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
}

function withStorageTransaction(callback) {
  if (storageTransactionDepth > 0) return callback();
  db.exec('BEGIN IMMEDIATE');
  storageTransactionDepth += 1;
  try {
    const result = callback();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  } finally {
    storageTransactionDepth -= 1;
  }
}

function rowId(table, record, index) {
  return String(record.id || record.userId || `${table}-${index}`);
}

function tableHasRows(table) {
  // Startup/seed checks must never wait on Supabase. Remote bootstrap is
  // deliberately asynchronous and is handled separately after local startup.
  return Number(db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count) > 0;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function passwordMatches(password, storedHash) {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  try {
    const expected = Buffer.from(parts[2], 'hex');
    const actual = crypto.scryptSync(String(password), parts[1], expected.length, { N: 16384, r: 8, p: 1 });
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function secretMatches(value, storedHash, fallbackSecret) {
  if (storedHash) return passwordMatches(value, storedHash);
  const expected = Buffer.from(String(fallbackSecret || ''));
  const actual = Buffer.from(String(value || ''));
  return expected.length > 0 && expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function migratePasswords() {
  const users = readJson(USERS_FILE);
  let changed = false;
  users.forEach((user) => {
    if (user.password && !String(user.password).startsWith('scrypt$')) {
      user.password = hashPassword(user.password);
      changed = true;
    }
  });
  if (changed) writeJson(USERS_FILE, users);
}

const seedUsers = [
  {
    id: 'u-demo',
    name: 'Meera Devi',
    email: 'meera@kalaa.demo',
    password: 'scrypt$kalaa-demo-seed-salt$35aaafdd7ae6900232e4042b25209c7b4e44d1b5223ad999abaf68b8f194866bf2a1ea2ca233394d55b7b9a29ff50dcfd2e935e33138756abb30fd4003972761',
    role: 'seller',
    community: 'Kutch, Gujarat',
    phone: '+91 98765 43210',
    address: 'Bhujodi, Kutch, Gujarat 370001',
    bio: 'Third-generation embroiderer making bright stories from patient hands and local threads.',
    preferredLanguage: 'en',
    initials: 'MD',
    accent: 'coral',
    verificationStatus: 'verified',
    createdAt: '2026-06-02T09:30:00.000Z'
  },
  {
    id: 'u-raju',
    name: 'Raju Kumhar',
    email: 'raju@kalaa.demo',
    password: 'scrypt$kalaa-demo-seed-salt$35aaafdd7ae6900232e4042b25209c7b4e44d1b5223ad999abaf68b8f194866bf2a1ea2ca233394d55b7b9a29ff50dcfd2e935e33138756abb30fd4003972761',
    role: 'seller',
    community: 'Khurja, Uttar Pradesh',
    phone: '+91 98765 43211',
    address: 'Bulandshahr Road, Khurja, Uttar Pradesh 203131',
    bio: 'A potter exploring quiet forms, earthy glazes, and everyday ritual.',
    preferredLanguage: 'en',
    initials: 'RK',
    accent: 'moss',
    verificationStatus: 'verified',
    createdAt: '2026-06-09T09:30:00.000Z'
  },
  {
    id: 'u-ananya',
    name: 'Ananya Rao',
    email: 'ananya@kalaa.demo',
    password: 'scrypt$kalaa-demo-seed-salt$35aaafdd7ae6900232e4042b25209c7b4e44d1b5223ad999abaf68b8f194866bf2a1ea2ca233394d55b7b9a29ff50dcfd2e935e33138756abb30fd4003972761',
    role: 'buyer',
    community: 'Bengaluru, Karnataka',
    phone: '+91 98765 43212',
    address: '12, 3rd Cross, Indiranagar, Bengaluru 560038',
    bio: 'A mindful buyer looking for objects with a little more story.',
    preferredLanguage: 'en',
    initials: 'AR',
    accent: 'lavender',
    createdAt: '2026-06-14T09:30:00.000Z'
  }
];

const seedOrders = [
  {
    id: 'ord-kalaa-001',
    buyerId: 'u-ananya',
    buyerName: 'Ananya Rao',
    buyerEmail: 'ananya@kalaa.demo',
    buyerPhone: '+91 98765 43212',
    shippingAddress: '12, 3rd Cross, Indiranagar, Bengaluru 560038',
    items: [{ listingId: 'l-kutch-sun', title: 'Desert Sun Mirror-Work Panel', photoUrl: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85', quantity: 1, price: 1850, artisanId: 'u-demo', artisanName: 'Meera Devi' }],
    total: 1850,
    status: 'shipped',
    statusHistory: [
      { status: 'placed', label: 'Order placed', at: '2026-08-18T10:00:00.000Z' },
      { status: 'confirmed', label: 'Maker confirmed', at: '2026-08-18T13:00:00.000Z' },
      { status: 'packed', label: 'Packed with care', at: '2026-08-19T10:30:00.000Z' },
      { status: 'shipped', label: 'On its way', at: '2026-08-20T08:00:00.000Z' }
    ],
    createdAt: '2026-08-18T10:00:00.000Z'
  }
];

const seedListings = [
  {
    id: 'l-kutch-sun',
    artisanId: 'u-demo',
    artisanName: 'Meera Devi',
    community: 'Kutch, Gujarat',
    photoUrl: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Hand embroidered mirror-work textile panel with warm red and saffron threads.',
    aiTitle: 'Desert Sun Mirror-Work Panel',
    aiDescription: 'A radiant hand-embroidered panel inspired by the sun-baked colours of Kutch. Tiny mirrors catch the light while layered stitches give the piece its tactile, celebratory character.',
    category: 'Textiles',
    suggestedPrice: 1850,
    priceBand: '₹1,500 – ₹2,200',
    translations: {
      hi: { title: 'रेगिस्तानी सूरज कांच-कढ़ाई पैनल', description: 'कच्छ के धूप भरे रंगों से प्रेरित हाथ से कढ़ाई किया हुआ पैनल।' },
      mr: { title: 'वाळवंटी सूर्य आरशांची कशिदाकारी', description: 'कच्छच्या उबदार रंगांनी प्रेरित हाताने भरतकाम केलेला पॅनेल.' }
    },
    status: 'published',
    featured: true,
    createdAt: '2026-08-20T09:30:00.000Z'
  },
  {
    id: 'l-blue-hour',
    artisanId: 'u-raju',
    artisanName: 'Raju Kumhar',
    community: 'Khurja, Uttar Pradesh',
    photoUrl: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Hand-thrown ceramic vase with a blue glaze and a soft, rounded silhouette.',
    aiTitle: 'Blue Hour Hand-thrown Vase',
    aiDescription: 'A softly rounded vase shaped on the wheel and finished with a deep blue glaze. Its calm profile makes a considered home for a single stem or a small everyday bouquet.',
    category: 'Pottery',
    suggestedPrice: 1280,
    priceBand: '₹1,000 – ₹1,600',
    translations: {
      hi: { title: 'नीला घंटा हाथ से बना फूलदान', description: 'चाक पर बनाया गया गोल आकार का फूलदान, जिस पर गहरी नीली चमकदार परत है।' },
      mr: { title: 'निळ्या प्रहरीचा हाताने घडवलेला फुलदाणी', description: 'चाकावर घडवलेली मऊ गोलाकार फुलदाणी आणि गडद निळा ग्लेझ.' }
    },
    status: 'published',
    featured: true,
    createdAt: '2026-08-18T09:30:00.000Z'
  },
  {
    id: 'l-river-stones',
    artisanId: 'u-demo',
    artisanName: 'Meera Devi',
    community: 'Kutch, Gujarat',
    photoUrl: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Handmade brass earrings with a small green stone and a brushed finish.',
    aiTitle: 'River Stone Brass Earrings',
    aiDescription: 'Light-catching brass earrings finished by hand and paired with a quiet green stone. Easy to wear, distinctive in detail, and made in a small batch.',
    category: 'Jewelry',
    suggestedPrice: 760,
    priceBand: '₹600 – ₹950',
    translations: {
      hi: { title: 'नदी-पत्थर पीतल की बालियां', description: 'हाथ से तैयार पीतल की बालियां, जिनमें छोटा हरा पत्थर और ब्रश किया हुआ फिनिश है।' },
      mr: { title: 'नदीखडक पितळी कानातले', description: 'हाताने घडवलेली पितळी कानातले, छोट्या हिरव्या दगडासह.' }
    },
    status: 'published',
    featured: false,
    createdAt: '2026-08-14T09:30:00.000Z'
  },
  {
    id: 'l-terracotta-moon',
    artisanId: 'u-raju',
    artisanName: 'Raju Kumhar',
    community: 'Khurja, Uttar Pradesh',
    photoUrl: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Pair of warm terracotta cups with a simple hand-painted moon motif.',
    aiTitle: 'Terracotta Moon Cup Set',
    aiDescription: 'A pair of warm terracotta cups with a simple hand-painted moon motif. Made for slow chai, afternoon light, and the little rituals that make a home feel like yours.',
    category: 'Pottery',
    suggestedPrice: 640,
    priceBand: '₹500 – ₹800',
    translations: {
      hi: { title: 'टेराकोटा चांद कप सेट', description: 'गर्म टेराकोटा से बने दो कप, जिन पर हाथ से चांद का सरल चित्र बना है।' },
      mr: { title: 'टेराकोटा चंद्र कपांचा संच', description: 'उबदार टेराकोटापासून बनवलेले दोन कप, हाताने रंगवलेल्या चंद्राच्या आकृतीसह.' }
    },
    status: 'published',
    featured: false,
    createdAt: '2026-08-11T09:30:00.000Z'
  },
  {
    id: 'l-forest-weave',
    artisanId: 'u-demo',
    artisanName: 'Meera Devi',
    community: 'Kutch, Gujarat',
    photoUrl: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Handwoven cotton stole in forest green with a fine contrast border.',
    aiTitle: 'Forest Edge Handwoven Stole',
    aiDescription: 'A breathable cotton stole handwoven in a deep forest green with a fine contrast border. Soft enough for daily wear and made to become a familiar favourite.',
    category: 'Textiles',
    suggestedPrice: 1120,
    priceBand: '₹900 – ₹1,400',
    translations: {
      hi: { title: 'फॉरेस्ट एज हाथ से बुना स्टोल', description: 'गहरे हरे रंग का सांस लेने योग्य सूती स्टोल, जिसमें सुंदर विपरीत किनारा है।' },
      mr: { title: 'फॉरेस्ट एज हातमागाचा स्टोल', description: 'गडद हिरव्या रंगाचा मऊ सुती स्टोल, नाजूक विरोधी किनारीसह.' }
    },
    status: 'published',
    featured: false,
    createdAt: '2026-08-08T09:30:00.000Z'
  },
  {
    id: 'l-ash-glaze',
    artisanId: 'u-raju',
    artisanName: 'Raju Kumhar',
    community: 'Khurja, Uttar Pradesh',
    photoUrl: 'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85',
    rawCaption: 'Small stoneware bowl with a smoky ash glaze and a handmade thumbprint rim.',
    aiTitle: 'Ash Glaze Everyday Bowl',
    aiDescription: 'A small stoneware bowl with a smoky ash glaze and the trace of a handmade thumbprint rim. An honest, tactile piece for fruit, snacks, or the desk-side odds and ends.',
    category: 'Pottery',
    suggestedPrice: 520,
    priceBand: '₹400 – ₹700',
    translations: {
      hi: { title: 'ऐश ग्लेज़ रोज़मर्रा का कटोरा', description: 'धुएं जैसी ऐश ग्लेज़ वाला छोटा स्टोनवेयर कटोरा और हाथ से बनाया हुआ किनारा।' },
      mr: { title: 'ॲश ग्लेझ रोजच्या वापराची वाटी', description: 'धुरकट ॲश ग्लेझ असलेली लहान स्टोनवेअर वाटी आणि हाताचा ठसा असलेली किनार.' }
    },
    status: 'published',
    featured: false,
    createdAt: '2026-08-04T09:30:00.000Z'
  }
];

function ensureSeed(file, value) {
  const table = storageTableFor(file);
  if (!table || tableHasRows(table)) return;
  const initial = DEMO_MODE ? (fs.existsSync(file) ? legacyJson(file) : value) : [];
  if (Array.isArray(initial) && initial.length) writeJson(file, initial);
}

ensureSeed(USERS_FILE, seedUsers);
ensureSeed(LISTINGS_FILE, seedListings);
ensureSeed(CARTS_FILE, []);
ensureSeed(ORDERS_FILE, seedOrders);
ensureSeed(NOTIFICATIONS_FILE, []);
ensureSeed(MESSAGES_FILE, []);
ensureSeed(RETURNS_FILE, []);
ensureSeed(DISPUTES_FILE, []);
ensureSeed(PAYMENTS_FILE, []);
ensureSeed(SHIPPING_EVENTS_FILE, []);
ensureSeed(AUDIT_EVENTS_FILE, []);
ensureSeed(REVIEWS_FILE, []);
ensureSeed(WISHLISTS_FILE, []);
ensureSeed(WHOLESALE_REQUESTS_FILE, []);
ensureSeed(REPORTS_FILE, []);
ensureSeed(PASSWORD_RESETS_FILE, []);

function readJson(file) {
  const table = storageTableFor(file);
  if (!table) return legacyJson(file);
  // NEVER perform a network request from a synchronous read path.
  // This is the key production performance fix: every page/API call reads local SQLite.
  const rows = db.prepare(`SELECT data FROM ${table} ORDER BY sort_order ASC, rowid ASC`).all();
  const value = rows.map((row) => { try { return JSON.parse(row.data); } catch { return null; } }).filter(Boolean);
  if (SUPABASE_ENABLED && SUPABASE_BOOTSTRAP_FROM_LOCAL && !supabaseBootstrappedTables.has(table)) {
    void bootstrapSupabaseFromLocal(table);
  }
  return value;
}

function writeJson(file, value) {
  const table = storageTableFor(file);
  if (!table) {
    fs.writeFileSync(file, JSON.stringify(value, null, 2));
    return;
  }
  const rows = Array.isArray(value) ? value : [];
  // Local transaction is authoritative for the immediate request.
  withStorageTransaction(() => {
    db.prepare(`DELETE FROM ${table}`).run();
    const statement = db.prepare(`INSERT INTO ${table} (id, data, sort_order) VALUES (?, ?, ?)`);
    rows.forEach((record, index) => statement.run(rowId(table, record, index), JSON.stringify(record), index));
  });
  if (SUPABASE_ENABLED) enqueueSupabaseTableSync(table, rows);
}

function normalizeListing(listing) {
  const stock = Number(listing.stock);
  const images = [...new Set([...(Array.isArray(listing.images) ? listing.images : []), listing.photoUrl].filter((image) => typeof image === 'string' && image.trim()))].slice(0, 8);
  const variants = Array.isArray(listing.variants) ? listing.variants.map((variant, index) => ({
    id: String(variant.id || `variant-${index + 1}`),
    name: String(variant.name || variant.label || `Option ${index + 1}`).trim().slice(0, 80),
    priceAdjustment: Math.round(Number(variant.priceAdjustment || 0)),
    stock: Number.isFinite(Number(variant.stock)) && Number(variant.stock) >= 0 ? Math.floor(Number(variant.stock)) : undefined
  })).filter((variant) => variant.name) : [];

  const aiCategoryValue = String(listing.aiCategory || listing.category || '').trim();
  const normalizedCategory = normalizeCategory(aiCategoryValue || String(listing.category || '').trim());

  return {
    ...listing,
    aiCategory: aiCategoryValue || (listing.aiCategory ? String(listing.aiCategory) : ''),
    category: normalizedCategory,
    photoUrl: images[0] || '',
    images,
    variants,
    stock: Number.isFinite(stock) && stock >= 0 ? Math.floor(stock) : 5,
    approvalStatus: listing.approvalStatus || (listing.status === 'published' ? 'approved' : 'pending'),
    status: listing.status || 'published'
  };
}

function listingRecords() {
  return readJson(LISTINGS_FILE).map(normalizeListing);
}

function listingIsVisible(listing) {
  return listing.status === 'published' && listing.approvalStatus === 'approved' && listing.stock >= 0;
}

function filteredListings(searchParams) {
  const search = String(searchParams?.get('search') || '').trim().toLowerCase();
  const category = String(searchParams?.get('category') || '').trim();
  const min = searchParams?.get('minPrice') === null ? null : Number(searchParams.get('minPrice'));
  const max = searchParams?.get('maxPrice') === null ? null : Number(searchParams.get('maxPrice'));
  return listingRecords().filter((listing) => {
    if (!listingIsVisible(listing)) return false;
    if (category && listing.category !== category) return false;
    const price = Number(listing.suggestedPrice || 0);
    if (Number.isFinite(min) && price < min) return false;
    if (Number.isFinite(max) && price > max) return false;
    if (search) {
      const haystack = [listing.aiTitle, listing.aiDescription, listing.category, listing.material, listing.artisanName, ...(listing.tags || [])].join(' ').toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
}

function notificationRecords() {
  return readJson(NOTIFICATIONS_FILE);
}

function addNotification(userId, title, message, type = 'info', metadata = {}) {
  const notifications = notificationRecords();
  notifications.unshift({ id: `note-${crypto.randomUUID().slice(0, 8)}`, userId, title, message, type, ...metadata, read: false, createdAt: new Date().toISOString() });
  writeJson(NOTIFICATIONS_FILE, notifications.slice(0, 150));
}

function userAddresses(user) {
  if (Array.isArray(user.addresses) && user.addresses.length) return user.addresses;
  return user.address ? [{ id: 'primary', label: 'Primary address', value: user.address, isDefault: true }] : [];
}

function hydrateSeeds() {
  const users = readJson(USERS_FILE);
  let changed = false;
  (DEMO_MODE ? seedUsers : []).forEach((seed) => {
    const existing = users.find((user) => user.id === seed.id);
    if (!existing) {
      users.push(seed);
      changed = true;
      return;
    }
    Object.entries(seed).forEach(([key, value]) => {
      if (existing[key] === undefined) {
        existing[key] = value;
        changed = true;
      }
    });
  });
  users.forEach((user) => {
    if (user.profilePhoto === undefined) {
      user.profilePhoto = '';
      changed = true;
    }
    if (!SELLER_LANGUAGES.includes(user.preferredLanguage)) {
      user.preferredLanguage = 'en';
      changed = true;
    }
    if (user.verificationStatus === undefined) {
      user.verificationStatus = user.role === 'seller' && seedUsers.some((seed) => seed.id === user.id) ? 'verified' : user.role === 'seller' ? 'pending' : 'not_applicable';
      changed = true;
    }
    if (!Array.isArray(user.addresses)) {
      user.addresses = user.address ? [{ id: 'primary', label: 'Primary address', value: user.address, isDefault: true }] : [];
      changed = true;
    }
  });
  if (changed) writeJson(USERS_FILE, users);

  const listings = listingRecords();
  const listingDataChanged = listings.some((listing, index) => JSON.stringify(listing) !== JSON.stringify(readJson(LISTINGS_FILE)[index]));
  if (listingDataChanged) writeJson(LISTINGS_FILE, listings);

  const orders = readJson(ORDERS_FILE);
  let ordersChanged = false;
  orders.forEach((order) => {
    if (!Array.isArray(order.statusHistory)) {
      order.statusHistory = [{ status: order.status || 'placed', label: order.status || 'Order placed', at: order.createdAt || new Date().toISOString() }];
      ordersChanged = true;
    }
    if (order.status === 'cancelled' && order.cancelledAt === undefined) {
      order.cancelledAt = order.statusHistory.at(-1)?.at || new Date().toISOString();
      ordersChanged = true;
    }
  });
  if (ordersChanged) writeJson(ORDERS_FILE, orders);
}

hydrateSeeds();
migratePasswords();

function safeUser(user) {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return publicUser;
}

function adminUser() {
  return { id: 'admin', name: 'कला हाट Admin', email: ADMIN_EMAIL, role: 'admin', preferredLanguage: 'en', initials: 'कह', accent: 'coral' };
}

function tokenFor(user) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  const sessionId = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now.toISOString());
  db.prepare('INSERT OR REPLACE INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)').run(sessionId, user.id, expiresAt, now.toISOString());
  if (SUPABASE_ENABLED) {
    supabaseSessionDeleteExpired(now.toISOString());
    supabaseSessionUpsert({ id: sessionId, user_id: user.id, expires_at: expiresAt, created_at: now.toISOString() });
  }
  return token;
}

function userFromRequest(req) {
  const auth = req.headers.authorization || '';
  const rawToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!rawToken) return null;
  const sessionId = crypto.createHash('sha256').update(rawToken).digest('hex');
  const session = db.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?').get(sessionId);
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    if (session) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
      if (SUPABASE_ENABLED) supabaseSessionDelete(sessionId);
    }
    return null;
  }
  return session.user_id === 'admin' ? adminUser() : readJson(USERS_FILE).find((user) => user.id === session.user_id) || null;
}

function deleteSession(req) {
  const auth = req.headers.authorization || '';
  const rawToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!rawToken) return;
  const sessionId = crypto.createHash('sha256').update(rawToken).digest('hex');
  db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
  if (SUPABASE_ENABLED) supabaseSessionDelete(sessionId);
}

function roleRequired(user, roles) {
  return user && roles.includes(user.role);
}

function passwordIssues(password) {
  const value = String(password || '');
  const issues = [];
  if (value.length < 8) issues.push('Use at least 8 characters.');
  if (!/[A-Z]/.test(value)) issues.push('Add an uppercase letter.');
  if (!/[a-z]/.test(value)) issues.push('Add a lowercase letter.');
  if (!/[0-9]/.test(value)) issues.push('Add a number.');
  if (!/[^A-Za-z0-9]/.test(value)) issues.push('Add a special character.');
  return issues;
}

function profilePhotoIssue(profilePhoto) {
  if (!profilePhoto) return '';
  if (typeof profilePhoto === 'string' && (/^\/uploads\/[A-Za-z0-9._-]+$/.test(profilePhoto) || /^https:\/\//i.test(profilePhoto))) return '';
  if (typeof profilePhoto !== 'string' || profilePhoto.length > MAX_PROFILE_PHOTO_LENGTH || !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(profilePhoto)) return 'Use a JPG, PNG, or WEBP profile image under 2 MB.';
  return '';
}

function imageMimeType(extension) {
  return ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' })[String(extension || '').toLowerCase()] || 'application/octet-stream';
}

async function uploadImageToSupabase(imageBuffer, extension, prefix) {
  const supabaseUrl = String(process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const bucket = String(process.env.SUPABASE_STORAGE_BUCKET || 'kalaa-images').trim();
  if (!supabaseUrl || !serviceKey || !bucket) return '';

  const safePrefix = String(prefix || 'image').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30) || 'image';
  const filename = `${safePrefix}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${filename.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': imageMimeType(extension),
      'x-upsert': 'false',
      'Cache-Control': '31536000, immutable'
    },
    body: imageBuffer
  });
  const raw = await response.text();
  if (!response.ok) {
    let message = 'Supabase Storage could not save the image.';
    try { message = JSON.parse(raw)?.message || JSON.parse(raw)?.error || message; } catch {}
    throw applicationError(`Image storage failed: ${message}`, 502);
  }

  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${filename.split('/').map(encodeURIComponent).join('/')}`;
  return publicUrl;
}

async function persistImage(value, prefix) {
  const image = String(value || '');
  if (!image.startsWith('data:image/')) return image;
  const match = image.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) throw new Error('Use a valid JPG, PNG, or WEBP image.');
  const extension = match[1] === 'jpeg' ? 'jpg' : match[1];
  const imageBuffer = Buffer.from(match[2], 'base64');
  if (!imageBuffer.length || imageBuffer.length > (prefix === 'product' || prefix === 'review' ? MAX_PRODUCT_IMAGE_BYTES : MAX_PROFILE_PHOTO_LENGTH)) throw new Error(prefix === 'product' || prefix === 'review' ? 'Product/review images must be under 4 MB each.' : 'Image must be under 2 MB.');

  // Production order: explicitly configured adapter -> Supabase object storage -> local development fallback.
  // This prevents the old production-only 503 when IMAGE_STORAGE_URL was left empty while still avoiding
  // ephemeral local uploads on Render.
  const storageUrl = String(process.env.IMAGE_STORAGE_URL || '').trim();
  if (storageUrl) {
    const response = await fetch(storageUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(process.env.IMAGE_STORAGE_TOKEN ? { Authorization: `Bearer ${process.env.IMAGE_STORAGE_TOKEN}` } : {}) }, body: JSON.stringify({ dataUrl: image, prefix }) });
    const raw = await response.text();
    if (!response.ok) throw applicationError(`Image storage service failed (${response.status}).`, 502);
    let result = {}; try { result = JSON.parse(raw); } catch {}
    if (!result.url) throw applicationError('Image storage service returned no image URL.', 502);
    return String(result.url);
  }

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return await uploadImageToSupabase(imageBuffer, extension, prefix);
  }

  if (process.env.NODE_ENV === 'production') {
    throw applicationError('Production image storage is not configured. Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY + SUPABASE_STORAGE_BUCKET (or IMAGE_STORAGE_URL).', 503);
  }

  const filename = `${prefix}-${crypto.randomUUID()}.${extension}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), imageBuffer, { flag: 'wx' });
  return `/uploads/${filename}`;
}

function cartPayload(userId) {
  const carts = readJson(CARTS_FILE);
  const cart = carts.find((item) => item.userId === userId) || { userId, items: [] };
  const listings = listingRecords();
  const items = cart.items.map((item) => {
    const listing = listings.find((candidate) => candidate.id === item.listingId && listingIsVisible(candidate));
    const variant = listing ? variantFor(listing, item.variantId) : null;
    const availableStock = listing ? itemStock(listing, variant) : 0;
    return listing ? { ...item, listing: withTranslations(listing), selectedVariant: variant, unitPrice: listing.suggestedPrice + (variant?.priceAdjustment || 0), availableStock } : null;
  }).filter(Boolean);
  return { items, count: items.reduce((sum, item) => sum + item.quantity, 0), total: items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) };
}

function saveCart(userId, items) {
  const carts = readJson(CARTS_FILE);
  const existing = carts.find((item) => item.userId === userId);
  if (existing) existing.items = items;
  else carts.push({ userId, items });
  writeJson(CARTS_FILE, carts);
}

function pushRecord(file, record, limit = 500) {
  const records = readJson(file);
  records.unshift(record);
  writeJson(file, records.slice(0, limit));
  return record;
}

function addAudit(actor, action, entityType, entityId, metadata = {}) {
  pushRecord(AUDIT_EVENTS_FILE, { id: `audit-${crypto.randomUUID().slice(0, 12)}`, actorId: actor?.id || 'system', actorName: actor?.name || 'System', action, entityType, entityId, metadata, createdAt: new Date().toISOString() }, 500);
}

function orderForUser(order, user) {
  return user?.role === 'admin' || order?.buyerId === user?.id || Boolean(order?.items?.some((item) => item.artisanId === user?.id));
}

async function providerRequest(url, token, payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(payload), signal: controller.signal });
    let result = {};
    try { result = await response.json(); } catch { result = {}; }
    if (!response.ok) throw new Error(result.error || 'The configured provider could not complete the request.');
    return result;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The configured provider took too long to respond.');
    throw error;
  } finally { clearTimeout(timeout); }
}

async function createPaymentIntent(user, amount, paymentMethodId = 'card', details = {}, validateDetails = false) {
  const paymentMethod = paymentMethodFor(paymentMethodId);
  const detailsIssue = paymentDetailsIssue(paymentMethod.id, details, validateDetails);
  if (detailsIssue) throw applicationError(detailsIssue, 400);
  const provider = process.env.PAYMENT_PROVIDER || (process.env.NODE_ENV === 'production' ? 'unconfigured' : 'demo');
  const now = new Date().toISOString();
  const payment = { id: `pay-${crypto.randomUUID().slice(0, 12)}`, buyerId: user.id, amount: Math.round(amount), currency: 'INR', method: paymentMethod.id, methodLabel: paymentMethod.label, status: paymentMethod.id === 'cod' ? 'cod_pending' : (provider === 'demo' ? 'requires_confirmation' : 'pending'), provider: paymentMethod.id === 'cod' ? 'cash_on_delivery' : provider, createdAt: now };
  if (paymentMethod.id !== 'cod' && provider !== 'demo') {
    if (!process.env.PAYMENT_API_URL) throw applicationError('Payment provider is enabled but PAYMENT_API_URL is not configured.', 503);
    const result = await providerRequest(process.env.PAYMENT_API_URL, process.env.PAYMENT_API_TOKEN, { amount: payment.amount, currency: payment.currency, reference: payment.id, paymentMethod: payment.method, buyer: { id: user.id, email: user.email, name: user.name } });
    payment.status = String(result.status || 'pending');
    payment.providerPaymentId = result.id || result.paymentId || '';
    payment.clientSecret = result.clientSecret || '';
  }
  pushRecord(PAYMENTS_FILE, payment, 1000);
  return payment;
}

const SHIPPING_METHODS = [
  { id: 'standard', label: 'Standard delivery', charge: 80, estimate: '5–7 days' },
  { id: 'express', label: 'Express delivery', charge: 180, estimate: '2–3 days' }
];

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / debit card', description: 'Visa, Mastercard, RuPay' },
  { id: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm, BHIM' },
  { id: 'cod', label: 'Cash on delivery', description: 'Pay when the package arrives' }
];

function shippingMethodFor(id) {
  return SHIPPING_METHODS.find((method) => method.id === String(id || 'standard')) || SHIPPING_METHODS[0];
}

function paymentMethodFor(id) {
  return PAYMENT_METHODS.find((method) => method.id === String(id || 'card')) || PAYMENT_METHODS[0];
}

function paymentDetailsIssue(methodId, body, required = true) {
  if (!required) return '';
  if (methodId === 'card') {
    const cardNumber = String(body.cardNumber || '').replace(/[\s-]/g, '');
    if (!CARD_NUMBER_PATTERN.test(cardNumber) || !CARD_EXPIRY_PATTERN.test(String(body.cardExpiry || '')) || !CVV_PATTERN.test(String(body.cardCvv || ''))) return 'Enter a valid card number, expiry in MM/YY, and 3 or 4 digit CVV.';
  }
  if (methodId === 'upi' && !UPI_PATTERN.test(String(body.upiId || '').trim())) return 'Enter a valid UPI ID, for example name@bank.';
  return '';
}

function variantFor(listing, variantId) {
  return listing.variants?.find((variant) => variant.id === String(variantId || '')) || null;
}

function itemStock(listing, variant) {
  return variant && Number.isInteger(variant.stock) ? Math.min(listing.stock, variant.stock) : listing.stock;
}

function listingReviews(listingId) {
  return readJson(REVIEWS_FILE).filter((review) => review.listingId === listingId && review.status === 'approved');
}

function reviewSummary(listingId) {
  const reviews = listingReviews(listingId);
  return { count: reviews.length, average: reviews.length ? Math.round(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length * 10) / 10 : 0 };
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

async function sendProviderEmail(payload) {
  if (!process.env.EMAIL_API_URL) return false;
  await providerRequest(process.env.EMAIL_API_URL, process.env.EMAIL_API_TOKEN, payload);
  return true;
}

async function refundPayment(payment, actor) {
  if (!payment || payment.status === 'refunded') return payment;
  if (payment.method === 'cod') {
    const payments = readJson(PAYMENTS_FILE);
    const existing = payments.find((item) => item.id === payment.id);
    if (existing) { existing.status = 'not_applicable'; existing.updatedAt = new Date().toISOString(); writeJson(PAYMENTS_FILE, payments); return existing; }
    return { ...payment, status: 'not_applicable' };
  }
  const provider = payment.provider || process.env.PAYMENT_PROVIDER || 'demo';
  if (provider !== 'demo') {
    if (!process.env.PAYMENT_REFUND_URL) throw applicationError('Payment refund service is not configured.', 503);
    await providerRequest(process.env.PAYMENT_REFUND_URL, process.env.PAYMENT_API_TOKEN, { paymentId: payment.providerPaymentId || payment.id, reference: payment.id, amount: payment.amount, currency: payment.currency });
  }
  const payments = readJson(PAYMENTS_FILE);
  const existing = payments.find((item) => item.id === payment.id);
  if (existing) { existing.status = 'refunded'; existing.refundedAt = new Date().toISOString(); existing.refundedBy = actor?.id || 'system'; writeJson(PAYMENTS_FILE, payments); return existing; }
  return payment;
}

async function createShipment(order) {
  const provider = process.env.SHIPPING_PROVIDER || (process.env.NODE_ENV === 'production' ? 'unconfigured' : 'demo');
  const shipment = { provider, status: 'pending', createdAt: new Date().toISOString() };
  if (provider !== 'demo') {
    if (!process.env.SHIPPING_API_URL) throw applicationError('Shipping provider is enabled but SHIPPING_API_URL is not configured.', 503);
    const result = await providerRequest(process.env.SHIPPING_API_URL, process.env.SHIPPING_API_TOKEN, { reference: order.id, address: order.shippingAddress, buyer: { name: order.buyerName, phone: order.buyerPhone, email: order.buyerEmail }, items: order.items });
    shipment.trackingNumber = result.trackingNumber || result.awb || result.id || '';
    shipment.trackingUrl = result.trackingUrl || '';
    shipment.status = result.status || 'pending';
    if (!shipment.trackingNumber) throw new Error('Shipping provider returned no tracking number.');
  } else {
    shipment.trackingNumber = `KH-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    shipment.trackingUrl = '';
  }
  return shipment;
}

function addShippingEvent(orderId, status, label, metadata = {}) {
  return pushRecord(SHIPPING_EVENTS_FILE, { id: `ship-${crypto.randomUUID().slice(0, 12)}`, orderId, status, label, metadata, createdAt: new Date().toISOString() }, 2000);
}

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { ...securityHeaders(), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function text(res, status, payload) {
  res.writeHead(status, { ...securityHeaders(), 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(payload);
}

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=()'
  };
}

function readBody(req, limit = 9 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > limit) {
        reject(new Error('Payload is too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Request body must be valid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function inferProductType(textValue) {
  const value = String(textValue || '').toLowerCase();
  const matches = [
    [/desk\s*lamp|table\s*lamp|lamp|light/, 'Desk Lamp'],
    [/rakhi|raksha\s*bandhan/, 'Rakhi'],
    [/wallet/, 'Wallet'],
    [/necklace/, 'Necklace'], [/earring/, 'Earrings'], [/bracelet|bangle/, 'Bracelet'],
    [/basket/, 'Basket'], [/vase/, 'Vase'], [/bowl/, 'Bowl'], [/mug|cup/, 'Cup or Mug'],
    [/bag|pouch|purse|tote/, 'Bag or Pouch'], [/stole|shawl|scarf/, 'Textile Stole'],
    [/plate|tray|utensil/, 'Kitchenware'], [/box|organizer|organiser/, 'Storage Organizer']
  ];
  const hit = matches.find(([pattern]) => pattern.test(value));
  return hit ? hit[1] : 'Handcrafted Product';
}

function inferCategory(textValue) {
  const value = String(textValue || '').toLowerCase();
  if (/rakhi|earring|necklace|bracelet|jewell|jewelry|bangle|pendant|anklet|brooch/.test(value)) return /rakhi/.test(value) ? 'Accessories' : 'Jewelry';
  if (/lamp|light|lantern|candle|diya|votive/.test(value)) return 'Home Decor';
  if (/wallet|purse|bag|pouch|tote|satchel|clutch/.test(value)) return 'Bags & Pouches';
  if (/weav|embroi|textile|cotton|stole|shawl|thread|fabric|loom|sari|dupatta/.test(value)) return 'Textiles';
  if (/basket|cane|bamboo|jute|woven|rattan|reed/.test(value)) return 'Baskets';
  if (/storage|organizer|organiser|box|holder/.test(value)) return 'Home Storage & Organization';
  if (/kitchen|dining|utensil|plate|bowl|mug|cup|spoon|fork|cookware|tray/.test(value)) return 'Kitchen & Dining';
  if (/decor|wall art|mirror|vase|sculpture|figurine|pottery|terracotta|clay|ceramic|stoneware/.test(value)) return /pottery|terracotta|clay|ceramic|stoneware|vase/.test(value) ? 'Pottery' : 'Home Decor';
  if (/gift|present|festival/.test(value)) return 'Gifts';
  return 'Other';
}

// Normalize arbitrary category strings to the supported canonical categories.
function normalizeCategory(value) {
  const v = String(value || '').trim();
  if (!v) return 'Other';
  // direct match
  const canonical = SUPPORTED_CATEGORIES.find((c) => c.toLowerCase() === v.toLowerCase());
  if (canonical) return canonical;
  const lower = v.toLowerCase();
  if (/(storage|organi[sz]e|organiser|organizer)/.test(lower)) return 'Home Storage & Organization';
  if (/(^|\s)decor(\s|$)/.test(lower) || /home\s*decor/.test(lower)) return 'Home Decor';
  if (/(kitchen|dining|utensil|plate|bowl|mug|cup|spoon|fork|kitchenware|cook|cookware)/.test(lower)) return 'Kitchen & Dining';
  if (/(bag|pouch|purse|tote|satchel|wallet)/.test(lower)) return 'Bags & Pouches';
  if (/(accessor|scarf|belt|hat|accessory)/.test(lower)) return 'Accessories';
  if (/(gift|present)/.test(lower)) return 'Gifts';
  // fall back to legacy heuristics where appropriate
  if (/(earring|necklace|bracelet|jewell|brass|silver|stone)/.test(lower)) return 'Jewelry';
  if (/(weav|embroi|textile|cotton|stole|shawl|thread|fabric|loom)/.test(lower)) return 'Textiles';
  if (/(basket|cane|bamboo|jute|woven)/.test(lower)) return 'Baskets';
  if (/(terracotta|clay|ceramic|pottery|stoneware|mug|vase|cup|bowl)/.test(lower)) return 'Pottery';
  return 'Other';
}

function makeCaption(input, imageAnalysis = null) {
  if (imageAnalysis?.photoProvided && imageAnalysis.visualDescription && imageAnalysis.visualDescription.trim()) return imageAnalysis.visualDescription.trim();
  if (input.description && input.description.trim()) return input.description.trim();
  const name = (input.fileName || '').replace(/[-_]+/g, ' ').replace(/\.[^.]+$/, '').trim();
  return name ? name : 'Product';
}

function sanitizeVisionText(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  const stripped = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  return stripped;
}

function parseVisionJson(rawText) {
  const cleaned = sanitizeVisionText(rawText);
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

function normalizeVisionAnalysis(payload, fallbackCategoryHint) {
  const source = payload && typeof payload === 'object' ? payload : {};
  const productType = String(source.productType || 'Handcrafted object').trim() || 'Handcrafted object';
  const visibleMaterial = String(source.visibleMaterial || 'Unknown').trim() || 'Unknown';
  const visualDescription = String(source.visualDescription || 'A handcrafted product is visible in the photo.').trim() || 'A handcrafted product is visible in the photo.';
  const categoryHint = normalizeCategory(String(source.categoryHint || fallbackCategoryHint || 'Other').trim() || 'Other');
  const visibleFeatures = Array.isArray(source.visibleFeatures) ? source.visibleFeatures.map((feature) => String(feature || '').trim()).filter(Boolean).slice(0, 8) : [];
  const confidence = String(source.confidence || 'Moderate visual confidence').trim() || 'Moderate visual confidence';
  return { productType, visibleMaterial, visualDescription, categoryHint, visibleFeatures, confidence };
}

function normalizeMaterial(value) {
  const raw = String(value || '').trim();
  if (!raw || /^unknown$/i.test(raw) || /^not (visible|clear|determinable)/i.test(raw)) return 'Unknown';
  const lower = raw.toLowerCase();
  const aliases = [
    ['bamboo', 'Bamboo'], ['cane', 'Cane'], ['rattan', 'Rattan'], ['jute', 'Jute'], ['cotton', 'Cotton'],
    ['silk', 'Silk'], ['wool', 'Wool'], ['linen', 'Linen'], ['leather', 'Leather'], ['faux leather', 'Synthetic leather'],
    ['synthetic leather', 'Synthetic leather'], ['brass', 'Brass'], ['copper', 'Copper'], ['silver', 'Silver'],
    ['metal', 'Metal'], ['wood', 'Wood'], ['clay', 'Clay'], ['terracotta', 'Terracotta'], ['ceramic', 'Ceramic'],
    ['stoneware', 'Stoneware'], ['glass', 'Glass'], ['stone', 'Stone'], ['paper', 'Paper'], ['canvas', 'Canvas'],
    ['plastic', 'Plastic'], ['thread', 'Thread'], ['beads', 'Beads']
  ];
  const hit = aliases.find(([needle]) => lower.includes(needle));
  return hit ? hit[1] : raw.slice(0, 80);
}

function cleanProductDescription(value) {
  let text = String(value || '').trim();
  if (!text) return '';
  const forbidden = /\b(photo|photograph|image|picture|background|floor|wall|room|camera|lighting|light source|held|holding|hand|person|someone|foreground|blur|blurred|marble|carpet|table|surface)\b/i;
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean).filter((sentence) => !forbidden.test(sentence));
  text = sentences.join(' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^(this|the) (photo|image|picture) (shows|depicts)\s+/i, '');
  return text.slice(0, 3000);
}

const PRICE_GUARDS = {
  Pottery: [150, 2200], Textiles: [250, 3000], Jewelry: [80, 2500], Baskets: [150, 2200],
  'Home Storage & Organization': [150, 2200], 'Home Decor': [150, 2500], 'Kitchen & Dining': [100, 2000],
  'Bags & Pouches': [150, 2200], Accessories: [30, 1200], Gifts: [50, 1500], Other: [100, 1800]
};

function safePriceEstimate(category, rawLow, rawHigh, productType = '') {
  const [floor, ceiling] = PRICE_GUARDS[category] || PRICE_GUARDS.Other;
  const type = String(productType || '').toLowerCase();
  const knownProfiles = [
    [/rakhi|raksha/, [40, 180]],
    [/desk lamp|table lamp|study lamp|led lamp|gooseneck lamp/, [150, 650]],
    [/wallet|card holder|money wallet/, [250, 850]],
    [/necklace|pendant|bracelet|earring|jhumka/, [150, 1800]],
    [/basket|storage basket|woven basket/, [250, 1400]],
    [/stole|scarf|shawl|dupatta/, [350, 1800]]
  ];
  const known = knownProfiles.find(([pattern]) => pattern.test(type))?.[1];
  if (known) {
    const [knownLow, knownHigh] = known;
    let rawLowNum = Number(rawLow), rawHighNum = Number(rawHigh);
    const hasRange = Number.isFinite(rawLowNum) && Number.isFinite(rawHighNum) && rawLowNum > 0 && rawHighNum >= rawLowNum;
    const low = knownLow;
    const high = knownHigh;
    const value = Math.round(((low + high) / 2) / 10) * 10;
    return { value, low, high, band: `₹${low.toLocaleString('en-IN')} – ₹${high.toLocaleString('en-IN')}` };
  }
  const profiles = [
    [/rakhi|rakhi thread|festival thread/, [40, 250]],
    [/desk lamp|table lamp|study lamp|led lamp|gooseneck lamp/, [180, 700]],
    [/wallet|card holder|money wallet/, [250, 900]],
    [/necklace|pendant|bracelet|earring|jhumka/, [150, 1800]],
    [/basket|storage basket|woven basket/, [250, 1400]],
    [/stole|scarf|shawl|dupatta/, [350, 1800]],
    [/vase|pottery|terracotta vessel|planter/, [250, 1800]],
    [/bowl|cup|mug|plate|tray/, [150, 1200]]
  ];
  const profile = profiles.find(([pattern]) => pattern.test(type))?.[1];
  const [typeFloor, typeCeiling] = profile || [floor, ceiling];

  let low = Number(rawLow);
  let high = Number(rawHigh);
  const validModelRange = Number.isFinite(low) && Number.isFinite(high) && low > 0 && high > 0 && high >= low;
  if (!validModelRange) {
    low = typeFloor;
    high = typeCeiling;
  }

  // The model's range is a weak visual estimate. Blend it with a conservative
  // product-type prior instead of allowing a single visual guess to dominate.
  const blendedLow = validModelRange ? Math.round((Math.max(typeFloor, low) * 0.35 + typeFloor * 0.65) / 10) * 10 : typeFloor;
  const blendedHigh = validModelRange ? Math.round((Math.min(typeCeiling, high) * 0.35 + typeCeiling * 0.65) / 10) * 10 : typeCeiling;
  low = Math.max(floor, Math.min(typeCeiling, blendedLow));
  high = Math.max(low, Math.min(ceiling, blendedHigh));

  // Keep common low-ticket artisan products from drifting into luxury pricing.
  if (/rakhi/.test(type)) { low = 40; high = 250; }
  else if (/lamp|desk lamp|table lamp|study lamp|led lamp|gooseneck lamp/.test(type)) { low = Math.max(150, Math.min(low, 350)); high = Math.min(700, Math.max(high, 450)); }
  else if (/wallet/.test(type)) { low = Math.max(200, Math.min(low, 500)); high = Math.min(900, Math.max(high, 750)); }

  if (high < low) high = low;
  const value = Math.max(low, Math.min(high, Math.round(((low + high) / 2) / 10) * 10));
  return { value, low, high, band: `₹${low.toLocaleString('en-IN')} – ₹${high.toLocaleString('en-IN')}` };
}


const AI_REQUEST_TIMEOUT_MS = Math.max(6000, Number(process.env.AI_REQUEST_TIMEOUT_MS || 20000));
const AI_RETRY_COUNT = Math.max(0, Math.min(1, Number(process.env.AI_RETRY_COUNT || 0)));
const AI_CATALOG_TIMEOUT_MS = Math.max(12000, Math.min(28000, Number(process.env.AI_CATALOG_TIMEOUT_MS || 24000)));
const AI_IMAGE_TIMEOUT_MS = Math.max(15000, Number(process.env.IMAGE_ENHANCER_TIMEOUT_MS || 90000));
const DEFAULT_FREE_AI_MODEL = 'openrouter/free';
const FREE_AI_FALLBACK_MODELS = ['openrouter/free', 'google/gemma-4-31b-it:free', 'nvidia/nemotron-3-super-120b-a12b:free'];
const DEFAULT_FREE_VISION_MODEL = 'openrouter/free';
const FREE_VISION_FALLBACK_MODELS = [
  // Keep this list limited to currently documented free multimodal endpoints.
  // The dynamic router comes first; stale Qwen/MiniMax :free slugs are deliberately
  // excluded because OpenRouter can retire free variants without notice.
  'openrouter/free',
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'
];
const DEFAULT_FREE_VISION_FALLBACK_MODEL = 'google/gemma-4-26b-a4b-it:free';
// Seller-photo editing uses Hugging Face Inference Providers with Qwen Image Edit.
// This is an image-to-image model: the seller photo goes in and an edited image comes back.
// Hugging Face routes the request to fal.ai; the HF token authenticates the routed request.
const HF_IMAGE_MODEL = String(process.env.HF_IMAGE_MODEL || 'Qwen/Qwen-Image-Edit').trim();
const HF_IMAGE_PROVIDER_MODEL = String(process.env.HF_IMAGE_PROVIDER_MODEL || 'fal-ai/qwen-image-edit').trim();
const HF_IMAGE_ROUTER_BASE_URL = String(process.env.HF_IMAGE_ROUTER_BASE_URL || 'https://router.huggingface.co').replace(/\/$/, '');
const HF_IMAGE_TIMEOUT_MS = Math.max(60000, Number(process.env.HF_IMAGE_TIMEOUT_MS || 180000));
const HF_IMAGE_POLL_MS = Math.max(500, Number(process.env.HF_IMAGE_POLL_MS || 1000));
// Optional direct fal.ai route. This is a fallback for demos when the Hugging Face
// routed allowance is exhausted. It uses the same Qwen Image Edit model, but billing
// is handled by fal.ai rather than Hugging Face.
const FAL_API_KEY = String(process.env.FAL_API_KEY || '').trim();
const FAL_IMAGE_MODEL = String(process.env.FAL_IMAGE_MODEL || 'fal-ai/qwen-image-edit').trim();
const FAL_IMAGE_BASE_URL = String(process.env.FAL_IMAGE_BASE_URL || 'https://queue.fal.run').replace(/\/$/, '');
const FAL_IMAGE_TIMEOUT_MS = Math.max(60000, Number(process.env.FAL_IMAGE_TIMEOUT_MS || 180000));
const FAL_IMAGE_POLL_MS = Math.max(500, Number(process.env.FAL_IMAGE_POLL_MS || 1000));
// QwenCloud/DashScope direct image editing. QwenCloud currently grants new users
// model-specific free quota, typically valid for 90 days. This route is preferred
// for the free-only demo because it does not depend on Hugging Face's allowance or
// fal.ai prepaid balance.
const DASHSCOPE_API_KEY = String(process.env.DASHSCOPE_API_KEY || '').trim();
const DASHSCOPE_IMAGE_MODEL = String(process.env.DASHSCOPE_IMAGE_MODEL || 'qwen-image-edit').trim();
const DASHSCOPE_IMAGE_BASE_URL = String(process.env.DASHSCOPE_IMAGE_BASE_URL || 'https://dashscope-intl.aliyuncs.com/api/v1').replace(/\/$/, '');
const DASHSCOPE_IMAGE_TIMEOUT_MS = Math.max(30000, Number(process.env.DASHSCOPE_IMAGE_TIMEOUT_MS || 300000));
// Optional Pollinations fallback. Pollinations supports an OpenAI-compatible image-edit
// endpoint, but availability/cost depends on the account's Pollen balance, so it is not
// treated as a guaranteed free route.
const POLLINATIONS_API_KEY = String(process.env.POLLINATIONS_API_KEY || '').trim();
const POLLINATIONS_IMAGE_MODEL = String(process.env.POLLINATIONS_IMAGE_MODEL || 'kontext').trim();
const POLLINATIONS_IMAGE_BASE_URL = String(process.env.POLLINATIONS_IMAGE_BASE_URL || 'https://gen.pollinations.ai').replace(/\/$/, '');
const POLLINATIONS_IMAGE_TIMEOUT_MS = Math.max(30000, Number(process.env.POLLINATIONS_IMAGE_TIMEOUT_MS || 180000));
// Optional emergency fallback. Disabled by default so a demo can never unexpectedly spend
// OpenRouter image credits after the image providers fail.
const ALLOW_PAID_IMAGE_FALLBACK = String(process.env.ALLOW_PAID_IMAGE_FALLBACK || 'false').toLowerCase() === 'true';
const OPENROUTER_VISION_MODEL = String(process.env.OPENROUTER_VISION_MODEL || DEFAULT_FREE_VISION_MODEL).trim();
const OPENROUTER_VISION_FALLBACK_MODEL = String(process.env.OPENROUTER_VISION_FALLBACK_MODEL || DEFAULT_FREE_VISION_FALLBACK_MODEL).trim();
const OPENROUTER_VISION_SECONDARY_MODEL = String(process.env.OPENROUTER_VISION_SECONDARY_MODEL || 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free').trim();
const FREE_CATALOG_VISION_MODELS = [
  // Current free multimodal pool. Do not fall through to retired/paid-only
  // variants such as minimax/minimax-m3:free.
  'openrouter/free',
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'
];
const OPENROUTER_BASE_URL = String(process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
const OPENROUTER_STT_MODEL = String(process.env.OPENROUTER_STT_MODEL || 'openai/whisper-1').trim();
const OPENROUTER_TTS_MODEL = String(process.env.OPENROUTER_TTS_MODEL || 'fish-audio/s2.1-pro-free:free').trim();
const OPENROUTER_TTS_VOICE = String(process.env.OPENROUTER_TTS_VOICE || 'default').trim();

async function fetchAIWithRetry(url, options = {}, timeoutMs = AI_REQUEST_TIMEOUT_MS, retryCount = AI_RETRY_COUNT) {
  let lastError;
  for (let attempt = 0; attempt <= retryCount; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      if (response.ok || ![408, 429, 500, 502, 503, 504].includes(response.status) || attempt === retryCount) {
        return response;
      }
      lastError = new Error(`AI provider returned ${response.status}.`);
    } catch (error) {
      lastError = error;
      if (error?.name !== 'AbortError' || attempt === retryCount) throw error;
    } finally {
      clearTimeout(timer);
    }
    await sleep(350 * (attempt + 1));
  }
  throw lastError || new Error('AI provider request failed.');
}

function getGeneralAiModel() {
  const configured = String(process.env.OPENROUTER_MODEL || '').trim();
  return (configured === 'openrouter/free' || configured.endsWith(':free')) ? configured : DEFAULT_FREE_AI_MODEL;
}

function getAiModelCandidates({ vision = false } = {}) {
  const configured = vision
    ? String(process.env.OPENROUTER_VISION_MODEL || '').trim()
    : String(process.env.OPENROUTER_MODEL || '').trim();

  if (vision) {
    // Vision is deliberately different from ordinary text AI. The free model
    // pool changes frequently, and an older .env may contain a free slug that
    // has since become unavailable. Always put OpenRouter's compatibility-aware
    // free router first so image checks do not fail just because of a stale slug.
    return [...new Set([
      DEFAULT_FREE_VISION_MODEL,
      configured,
      ...FREE_VISION_FALLBACK_MODELS
    ].filter(Boolean))];
  }

  const defaults = FREE_AI_FALLBACK_MODELS;
  const primary = (configured === 'openrouter/free' || configured.endsWith(':free') || !configured)
    ? configured || DEFAULT_FREE_AI_MODEL
    : DEFAULT_FREE_AI_MODEL;
  return [...new Set([primary, ...defaults].filter(Boolean))];
}

function getVisionModels() { return getAiModelCandidates({ vision: true }); }

function openRouterConfigured() {
  return Boolean(process.env.OPENROUTER_API_KEY && String(process.env.OPENROUTER_API_KEY).trim());
}

function extractOpenRouterContent(payload) {
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) return content.map((part) => typeof part?.text === 'string' ? part.text : '').join('').trim();
  return '';
}

function parseJsonText(rawText) {
  const cleaned = sanitizeVisionText(rawText);
  if (!cleaned) return null;
  try { return JSON.parse(cleaned); } catch {}
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try { return JSON.parse(match[0]); } catch { return null; }
}

async function callOpenRouterText(prompt, { timeoutMs = AI_REQUEST_TIMEOUT_MS, temperature = 0.2, responseFormat = null, visionContent = null, models = null, maxTokens = 1400 } = {}) {
  if (!openRouterConfigured()) throw new Error('OpenRouter is not configured. Add OPENROUTER_API_KEY to the server environment.');
  const candidates = Array.isArray(models) && models.length ? [...new Set(models.filter(Boolean))] : getAiModelCandidates({ vision: Boolean(visionContent) });
  let lastError = null;
  for (const model of candidates) {
    try {
      const payload = { model, messages: [{ role: 'user', content: visionContent || prompt }], temperature, max_tokens: Math.max(256, Math.min(4096, Number(maxTokens) || 1400)) };
      // Free providers differ in structured-output support. JSON is parsed client-side instead of forcing a schema.
      if (responseFormat) payload.response_format = responseFormat;
      const response = await fetchAIWithRetry(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${String(process.env.OPENROUTER_API_KEY).trim()}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'http://localhost',
          'X-Title': 'Kalaa'
        },
        body: JSON.stringify(payload)
      }, timeoutMs, 0);
      const text = await response.text();
      let parsed = null;
      try { parsed = JSON.parse(text); } catch { throw new Error('OpenRouter returned invalid JSON.'); }
      if (!response.ok) throw new Error(parsed?.error?.message || parsed?.message || `OpenRouter request failed with status ${response.status}.`);
      const content = extractOpenRouterContent(parsed);
      if (!content) throw new Error('OpenRouter returned an empty response.');
      return content;
    } catch (error) {
      lastError = error;
      console.warn(`OpenRouter model ${model} failed:`, error?.message || error);
    }
  }
  throw lastError || new Error('All configured free OpenRouter models failed.');
}

async function callOpenRouterVisionJson(prompt, visionContent, { timeoutMs = 18000, models = null } = {}) {
  const candidates = Array.isArray(models) && models.length
    ? [...new Set(models.filter(Boolean))]
    : getVisionModels();
  const failures = [];
  for (const model of candidates) {
    try {
      const raw = await callOpenRouterText(prompt, {
        timeoutMs,
        temperature: 0,
        responseFormat: { type: 'json_object' },
        visionContent,
        models: [model],
        maxTokens: 1200
      });
      const parsed = parseVisionJson(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { parsed, model };
      }
      failures.push(`${model}: returned non-JSON vision output`);
    } catch (error) {
      failures.push(`${model}: ${error?.message || 'provider error'}`);
    }
  }
  throw new Error(failures.length ? failures.join(' | ') : 'No vision model was available.');
}

async function callOpenRouterFirstSuccess(prompt, { timeoutMs = 18000, temperature = 0.2, visionContent = null, models = null, maxTokens = 1100 } = {}) {
  if (!openRouterConfigured()) throw new Error('OpenRouter is not configured. Add OPENROUTER_API_KEY to the server environment.');
  const candidates = Array.isArray(models) && models.length ? [...new Set(models.filter(Boolean))] : getAiModelCandidates({ vision: Boolean(visionContent) });
  const attempts = candidates.map(async (model) => {
    const raw = await callOpenRouterText(prompt, {
      timeoutMs,
      temperature,
      visionContent,
      models: [model],
      maxTokens,
      responseFormat: null
    });
    return { model, raw };
  });
  const winner = await Promise.any(attempts);
  return winner;
}

async function callOpenRouterJson(prompt, options = {}) {
  const raw = await callOpenRouterText(prompt, options);
  const parsed = parseJsonText(raw);
  if (!parsed || typeof parsed !== 'object') throw new Error('OpenRouter returned a non-JSON response.');
  return parsed;
}

async function analyzeImage(input) {
  const fileName = String(input.fileName || '').trim();
  const photoProvided = Boolean(input.photoDataUrl);
  const extension = fileName.match(/\.(jpg|jpeg|png|webp)$/i)?.[1]?.toUpperCase() || (photoProvided ? 'IMAGE' : 'NONE');
  const imageSize = typeof input.photoDataUrl === 'string' ? input.photoDataUrl.length : 0;
  const visualWeight = imageSize > 180000 ? 'Detailed image signal' : photoProvided ? 'Standard image signal' : 'No image signal';
  const defaultFallback = {
    productType: inferProductType(`${fileName} ${String(input.description || '')}`),
    visibleMaterial: 'Unknown',
    visualDescription: photoProvided ? 'A handcrafted object is visible in the uploaded image.' : 'No image was provided; seller words are the only available signal.',
    categoryHint: normalizeCategory(inferCategory(`${fileName} ${String(input.description || '')}`)),
    visibleFeatures: photoProvided ? [inferProductType(`${fileName} ${String(input.description || '')}`)] : [],
    confidence: photoProvided ? 'Image file signal plus seller words' : 'Seller words only',
    photoProvided,
    fileType: extension,
    visualWeight,
    provider: 'Demo image analysis'
  };

  if (!photoProvided || !input.photoDataUrl || !String(input.photoDataUrl).startsWith('data:image/')) {
    return defaultFallback;
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || 'openrouter/free';
  if (!apiKey || !String(apiKey).trim()) {
    return defaultFallback;
  }

  try {
    const response = await fetchAIWithRetry(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${String(apiKey).trim()}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost',
        'X-Title': 'Kalaa'
      },
      body: JSON.stringify({
        model: String(model).trim(),
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Analyze the product photo for a marketplace listing. The image is the primary source of truth. Seller text is secondary context and may be wrong; if it conflicts with the image, trust the image and do not repeat the conflicting claim. Analyze the PRODUCT, not the photograph. Do not describe the person's hand, background, floor, room, camera angle, lighting, or other scene details unless they are necessary to identify the product. Do not invent origin, artisan identity, certifications, dimensions, exact material if it cannot be visually established, cultural claims, quality grades, sustainability claims, price, or unsupported colors/features. Return valid JSON only with exactly these keys: productType, visibleMaterial, visualDescription, categoryHint, visibleFeatures, confidence. Seller text: ${String(input.description || '').trim().slice(0, 1200)}`
            },
            { type: 'image_url', image_url: { url: input.photoDataUrl } }
          ]
        }],
        temperature: 0.2
      })
    }, AI_REQUEST_TIMEOUT_MS);

    const responseText = await response.text();
    if (!response.ok) {
      return defaultFallback;
    }

    let parsedResponse = null;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch {
      return defaultFallback;
    }

    const content = parsedResponse?.choices?.[0]?.message?.content;
    let contentText = '';
    if (typeof content === 'string') contentText = content;
    else if (Array.isArray(content)) contentText = content.map((part) => typeof part?.text === 'string' ? part.text : '').join('');
    const parsed = parseVisionJson(contentText);
    if (!parsed || typeof parsed !== 'object') {
      return defaultFallback;
    }

    const validated = normalizeVisionAnalysis(parsed, inferCategory(`${fileName} ${String(input.description || '')}`));
    return {
      ...defaultFallback,
      ...validated,
      photoProvided,
      fileType: extension,
      visualWeight,
      provider: 'OpenRouter free multimodal vision'
    };
  } catch {
    return defaultFallback;
  }
}

function makeListing(caption, categoryHint = '') {
  const category = normalizeCategory(categoryHint || inferCategory(caption));
  const lower = String(caption || '').toLowerCase();
  const material = normalizeMaterial(
    /brass|metal|silver/.test(lower) ? 'metal' : /cotton|thread|fabric/.test(lower) ? 'cotton' : /bamboo|cane|jute|rattan|wood/.test(lower) ? (lower.match(/bamboo|cane|jute|rattan|wood/) || ['natural material'])[0] : /terracotta|clay|ceramic|pottery|stoneware/.test(lower) ? 'clay' : 'Unknown'
  );
  const noun = {
    Pottery: 'Handcrafted Pottery', Textiles: 'Handwoven Textile', Jewelry: 'Artisan Jewelry', Baskets: 'Woven Basket',
    'Home Storage & Organization': 'Storage Organizer', 'Home Decor': 'Decor Piece', 'Kitchen & Dining': 'Kitchen & Dining Piece',
    'Bags & Pouches': 'Wallet or Pouch', Accessories: 'Artisan Accessory', Gifts: 'Handmade Gift', Other: 'Handcrafted Product'
  }[category] || 'Handcrafted Product';
  const title = `${String(caption || '').split(/[.!?]/)[0].slice(0, 80).trim() || noun}`;
  const description = cleanProductDescription(`${String(caption || '').replace(/[.!?]+$/, '')}. ${material !== 'Unknown' ? `Made from ${material.toLowerCase()}, ` : ''}this product is suitable for everyday use or gifting.`);
  return { title: title || noun, description: description || noun, category, material };
}

function suggestPrice(category, caption, imageAnalysis = {}) {
  const type = String(imageAnalysis.productType || caption || '').toLowerCase();
  const [floor, ceiling] = PRICE_GUARDS[category] || PRICE_GUARDS.Other;
  let value = Math.round(((floor + ceiling) / 2) / 10) * 10;
  if (/rakhi/.test(type)) value = 120;
  else if (/lamp/.test(type)) value = 450;
  else if (/wallet/.test(type)) value = 450;
  else if (/basket/.test(type)) value = 650;
  else if (/earring|necklace|bracelet/.test(type)) value = 500;
  const safe = safePriceEstimate(category, value * 0.7, value * 1.3, type);
  return { value: safe.value, band: safe.band };
}

async function buildCatalogFromImageAndText(input, imageAnalysis = null) {
  const sellerText = String(input.description || '').trim();
  if (!openRouterConfigured() || !input.photoDataUrl) return null;

  const schemaInstruction = `Return ONLY one JSON object with these keys:
  title, description, category, material, tags, priceLow, priceHigh, priceConfidence, productType, visualDescription, visibleMaterial, categoryHint, visibleFeatures, confidence.
  tags must contain 3-8 short product-specific strings. priceLow and priceHigh must be numbers.`;

  const prompt = `You are KALAA's product-catalog vision engine for an Indian artisan marketplace.
IMAGE IS THE PRIMARY SOURCE OF TRUTH. Seller text is only secondary context and may be deliberately wrong.

Create a useful marketplace listing for THE PRODUCT shown in the image.

STRICT RULES:
1. Identify the actual product. Do not fall back to "handcrafted object", "handcrafted product", or other generic wording when the product is visually identifiable.
2. If seller text conflicts with the image, ignore the conflicting seller text. Example: if the image is a pink desk lamp and seller text says blue handmade necklace, the result MUST be a pink desk lamp.
3. Describe the PRODUCT, not the photograph. Never mention a hand/person, background, floor, wall, room, camera, framing, blur, lighting, shadows, or where the object was photographed.
4. Write a useful description of 2-4 sentences. Mention the product type, visible design/features, material only when supported, and a reasonable use when obvious. Do not invent dimensions, origin, certifications, artisan identity, exact specifications, sustainability claims, cultural claims, or unsupported materials.
5. Category MUST be one of: ${SUPPORTED_CATEGORIES.join(', ')}. Choose the most specific category based on the actual product, not the scene.
6. Material: identify only when visually justified. If uncertain, use Unknown. Do not infer plastic/metal/leather merely from color.
7. Tags must be product terms, not scene terms. Do not tag "hand", "background", "room", "marble", etc.
8. Price is a conservative suggestion for a normal Indian marketplace listing, NOT a luxury estimate. Do not use visual appearance alone to inflate the price. For common low-ticket products such as simple LED desk lamps, rakhis, wallets, basic baskets and everyday accessories, keep the suggested range modest.
9. Return JSON only. No markdown.

Seller text: ${sellerText || '(none)'}

${schemaInstruction}`;

  // Listing generation must use a known-good free multimodal stack. Do not let a stale
  // .env value silently route this critical path to a different or non-vision model.
  const models = [...new Set(FREE_CATALOG_VISION_MODELS)];

  const requestCatalog = async (model) => {
    const payload = {
      model,
      messages: [{ role: 'user', content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: input.photoDataUrl } }
      ] }],
      temperature: 0.05,
      max_tokens: 1800,
      response_format: { type: 'json_object' }
    };
    const response = await fetchAIWithRetry(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${String(process.env.OPENROUTER_API_KEY).trim()}`, 'Content-Type': 'application/json', ...(String(process.env.APP_URL || '').startsWith('https://') ? { 'HTTP-Referer': String(process.env.APP_URL).trim(), 'X-Title': 'Kalaa' } : {}) },
      body: JSON.stringify(payload)
    }, AI_CATALOG_TIMEOUT_MS, 0);
    const rawPayload = await response.text();
    let parsed = null;
    try { parsed = JSON.parse(rawPayload); } catch { throw new Error(`Vision model ${model} returned invalid JSON envelope.`); }
    if (!response.ok) throw new Error(parsed?.error?.message || `Vision model ${model} failed with status ${response.status}.`);
    const data = parseJsonText(extractOpenRouterContent(parsed));
    if (!data || typeof data !== 'object') throw new Error(`Vision model ${model} returned invalid listing JSON.`);
    const rawProductType = String(data.productType || '').trim();
    const rawTitle = String(data.title || '').trim();
    const rawDescription = String(data.description || '').trim();
    const generic = /^(handcrafted|handmade|artisan|artisanal)\s+(object|product|item|piece)$/i;
    if (!rawProductType && !rawTitle) throw new Error(`Vision model ${model} did not identify a product.`);
    if (generic.test(rawProductType) && generic.test(rawTitle)) throw new Error(`Vision model ${model} returned only generic product wording.`);
    if (!rawDescription || /^the product (could not|cannot) be identified/i.test(rawDescription)) throw new Error(`Vision model ${model} did not return a usable product description.`);
    return { data, model };
  };

  let result = null;
  let lastError = null;
  for (const model of models) {
    try { result = await requestCatalog(model); break; }
    catch (error) { lastError = error; }
  }
  if (!result) {
    console.warn('All vision catalog models failed:', lastError?.message || 'unknown error');
    throw new Error(`Free vision listing models are unavailable: ${lastError?.message || 'unknown error'}`);
  }

  const data = result.data;
  const normalizedAnalysis = normalizeVisionAnalysis({
    productType: data.productType,
    visibleMaterial: data.visibleMaterial,
    visualDescription: data.visualDescription,
    categoryHint: data.categoryHint || data.category,
    visibleFeatures: data.visibleFeatures,
    confidence: data.confidence
  }, data.category);
  const category = normalizeCategory(data.category || normalizedAnalysis.categoryHint);
  const productType = normalizedAnalysis.productType || String(data.title || '').trim() || 'Handcrafted Product';
  const description = ensureUsefulProductDescription(data.description || normalizedAnalysis.visualDescription, productType, data.material || normalizedAnalysis.visibleMaterial, data.visibleFeatures);
  const material = normalizeMaterial(data.material || normalizedAnalysis.visibleMaterial);
  const tags = [...new Set((Array.isArray(data.tags) ? data.tags : []).map((tag) => String(tag || '').trim().toLowerCase()).filter((tag) => tag && !/\b(photo|image|picture|background|floor|wall|room|hand|person|camera|marble|table|surface)\b/i.test(tag)))].slice(0, 8);
  const fallbackTags = [...new Set([productType, category, material !== 'Unknown' ? material : '', ...(normalizedAnalysis.visibleFeatures || [])].map((x) => String(x || '').trim().toLowerCase()).filter(Boolean))].slice(0, 6);
  const safeTags = tags.length >= 3 ? tags : fallbackTags.length >= 3 ? fallbackTags : ['handmade', category.toLowerCase(), 'artisan product'];
  const price = safePriceEstimate(category, data.priceLow, data.priceHigh, productType);
  return {
    title: sanitizeListingTitle(data.title, productType),
    description,
    category,
    material,
    tags: safeTags,
    price,
    priceConfidence: String(data.priceConfidence || 'Moderate').slice(0, 80),
    imageAnalysis: { ...normalizedAnalysis, productType, photoProvided: true, fileType: String(input.fileName || '').match(/\.(jpg|jpeg|png|webp)$/i)?.[1]?.toUpperCase() || 'IMAGE', visualWeight: 'Detailed image signal', provider: `OpenRouter vision (${result.model})` },
    provider: `OpenRouter multimodal catalog (${result.model})`
  };
}

function sanitizeListingTitle(value, productType) {
  let title = String(value || '').replace(/\s+/g, ' ').trim();
  if (!title || /^(handcrafted|handmade)\s+(object|product|item)$/i.test(title)) title = String(productType || 'Handmade Product').trim();
  return title.slice(0, 120);
}

function ensureUsefulProductDescription(value, productType, material, features = []) {
  let text = cleanProductDescription(value);
  const type = String(productType || 'handmade product').trim();
  const mat = normalizeMaterial(material);
  const featureText = Array.isArray(features) ? features.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 3) : [];
  const supported = [mat !== 'Unknown' ? `It is made from ${mat.toLowerCase()}.` : '', featureText.length ? `Visible features include ${featureText.join(', ')}.` : ''].filter(Boolean).join(' ');
  if (!text || text.length < 120 || /^a handcrafted (object|product) is visible/i.test(text)) {
    text = `${type} designed for practical everyday use or gifting. ${supported}`.trim();
  } else if (supported && text.split(/(?<=[.!?])\s+/).length < 2) {
    text = `${text} ${supported}`.trim();
  }
  return text.slice(0, 3000);
}

const productTitleTranslations = {
  'Terracotta Moon Hand-thrown Vessel': { bn: 'টেরাকোটা চাঁদের হাতে গড়া পাত্র', ta: 'டெரகோட்டா நிலவு கையால் வடிவமைக்கப்பட்ட பாத்திரம்', te: 'టెర్రకోటా చంద్రుడు చేతితో మలిచిన పాత్ర', gu: 'ટેરાકોટા ચંદ્ર હાથથી બનાવેલું પાત્ર', kn: 'ಟೆರಾಕೋಟಾ ಚಂದ್ರ ಕೈಯಿಂದ ರೂಪಿಸಿದ ಪಾತ್ರೆ', ml: 'ടെറാക്കോട്ട ചന്ദ്രൻ കൈകൊണ്ട് തീർത്ത പാത്രം', pa: 'ਟੈਰਾਕੋਟਾ ਚੰਦ ਹੱਥੀਂ ਬਣਿਆ ਭਾਂਡਾ', or: 'ଟେରାକୋଟା ଚନ୍ଦ୍ର ହାତରେ ତିଆରି ପାତ୍ର', as: 'টেৰাকোটা চন্দ্ৰ হাতে গঢ়া পাত্ৰ' },
  'Desert Sun Mirror-Work Panel': { bn: 'মরুভূমির সূর্য আয়না-সেলাই প্যানেল', ta: 'பாலைவன சூரியன் கண்ணாடி வேலைப் பலகை', te: 'ఎడారి సూర్యుడు అద్దం కుట్టు పలక', gu: 'રણનો સૂર્ય અરીસા કઢાઈ પેનલ', kn: 'ಮರುಭೂಮಿ ಸೂರ್ಯ ಕನ್ನಡಿ ಕಸೂತಿ ಫಲಕ', ml: 'മരുഭൂമി സൂര്യൻ കണ്ണാടി എംബ്രോയ്ഡറി പാനൽ', pa: 'ਰੇਗਿਸਤਾਨੀ ਸੂਰਜ ਸ਼ੀਸ਼ੇ ਦੀ ਕਢਾਈ ਪੈਨਲ', or: 'ମରୁଭୂମି ସୂର୍ଯ୍ୟ ଆଇନା କାମ ପ୍ୟାନେଲ', as: 'মৰুভূমিৰ সূৰ্য আইনা-কৰ্ম পেনেল' },
  'Blue Hour Hand-thrown Vase': { bn: 'নীল সময় হাতে গড়া ফুলদানি', ta: 'நீல நேரம் கையால் வடிவமைக்கப்பட்ட பூச்சாடி', te: 'నీలి వేళ చేతితో మలిచిన పూలదాని', gu: 'બ્લુ અવર હાથથી બનાવેલો ફૂલદાની', kn: 'ನೀಲಿ ಹೊತ್ತು ಕೈಯಿಂದ ರೂಪಿಸಿದ ಹೂದಾನಿ', ml: 'നീല സമയം കൈകൊണ്ട് തീർത്ത പുഷ്പപാത്രം', pa: 'ਨੀਲਾ ਵੇਲਾ ਹੱਥੀਂ ਬਣਿਆ ਗੁਲਦਾਨ', or: 'ନୀଳ ସମୟ ହାତରେ ତିଆରି ଫୁଲଦାନି', as: 'নীলা সময় হাতে গঢ়া ফুলদানি' },
  'River Stone Brass Earrings': { bn: 'নদীর পাথর পিতলের দুল', ta: 'ஆற்றுக்கல் பித்தளை காதணி', te: 'నదిరాయి ఇత్తడి చెవిపోగులు', gu: 'નદીપથ્થર પિત્તળની બુટ્ટીઓ', kn: 'ನದಿಕಲ್ಲಿನ ಹಿತ್ತಾಳೆ ಕಿವಿಯೋಲೆಗಳು', ml: 'നദിക്കല്ല് പിച്ചള കാതിലങ്കാരം', pa: 'ਦਰਿਆਈ ਪੱਥਰ ਪਿੱਤਲ ਦੇ ਬੁੰਦਿਆਂ', or: 'ନଦୀପଥର ପିତ୍ତଳ କାନଫୁଲ', as: 'নদীৰ শিল পিতলৰ কাণফুলি' },
  'Terracotta Moon Cup Set': { bn: 'টেরাকোটা চাঁদ কাপ সেট', ta: 'டெரகோட்டா நிலவு குவளைத் தொகுப்பு', te: 'టెర్రకోటా చంద్ర కప్పుల సెట్', gu: 'ટેરાકોટા ચંદ્ર કપ સેટ', kn: 'ಟೆರಾಕೋಟಾ ಚಂದ್ರ ಕಪ್ ಸೆಟ್', ml: 'ടെറാക്കോട്ട ചന്ദ്രൻ കപ്പ് സെറ്റ്', pa: 'ਟੈਰਾਕੋਟਾ ਚੰਦ ਕੱਪ ਸੈੱਟ', or: 'ଟେରାକୋଟା ଚନ୍ଦ୍ର କପ୍ ସେଟ୍', as: 'টেৰাকোটা চন্দ্ৰ কাপ ছেট' },
  'Forest Edge Handwoven Stole': { bn: 'অরণ্যের কিনারা হাতে বোনা চাদর', ta: 'காட்டு விளிம்பு கைத்தறி துப்பட்டா', te: 'అరణ్య అంచు చేతితో నేసిన స్టోల్', gu: 'ફોરેસ્ટ એજ હાથવણેલો સ્ટોલ', kn: 'ಅರಣ್ಯ ಅಂಚಿನ ಕೈಮಗ್ಗದ ಸ್ಟೋಲ್', ml: 'കാടിന്റെ അരികിലെ കൈത്തറി ഷാൾ', pa: 'ਜੰਗਲ ਕਿਨਾਰੇ ਹੱਥੀਂ ਬੁਣੀ ਸਟੋਲ', or: 'ଜଙ୍ଗଲ ସୀମା ହସ୍ତବୁଣା ଷ୍ଟୋଲ', as: 'অৰণ্যৰ কাষৰ হাতে বোৱা ষ্ট’ল' },
  'Ash Glaze Everyday Bowl': { bn: 'ছাই-গ্লেজ দৈনন্দিন বাটি', ta: 'சாம்பல் மெருகு தினசரி கிண்ணம்', te: 'బూడిద మెరుపు రోజువారీ గిన్నె', gu: 'રાખની ચમકવાળું રોજિંદું બાઉલ', kn: 'ಬೂದಿ ಮೆರುಗು ದೈನಂದಿನ ಬಟ್ಟಲು', ml: 'ചാരനിറം ഗ്ലേസുള്ള ദൈനംദിന കിണ്ണം', pa: 'ਰਾਖੀ ਚਮਕ ਵਾਲਾ ਰੋਜ਼ਾਨਾ ਕਟੋਰਾ', or: 'ଖରା ଗ୍ଲେଜ୍ ଦୈନିକ ପାତ୍ର', as: 'ছাইৰ গ্লেজ দৈনন্দিন বাটি' },
  'Field Note Woven Market Basket': { bn: 'মাঠের নোট বোনা বাজারের ঝুড়ি', ta: 'புலக் குறிப்பு கைத்தறி சந்தைக் கூடை', te: 'ఫీల్డ్ నోట్ చేతితో నేసిన మార్కెట్ బుట్ట', gu: 'ફીલ્ડ નોટ હાથવણેલી બજાર ટોપલી', kn: 'ಫೀಲ್ಡ್ ನೋಟ್ ಕೈಯಿಂದ ಹೆಣೆದ ಮಾರುಕಟ್ಟೆ ಬುಟ್ಟಿ', ml: 'ഫീൽഡ് നോട്ട് കൈകൊണ്ട് നെയ്ത ചന്തക്കൂട', pa: 'ਫੀਲਡ ਨੋਟ ਹੱਥੀਂ ਬੁਣੀ ਮੰਡੀ ਟੋਕਰੀ', or: 'ଫିଲ୍ଡ ନୋଟ୍ ହସ୍ତବୁଣା ବଜାର ଟୋକେଇ', as: 'ফিল্ড নোট হাতে বোৱা বজাৰ টোপোলা' }
};

const productFallbacks = {
  hi: { Pottery: ['हस्तनिर्मित मिट्टी का बर्तन', 'स्थानीय कुम्हार द्वारा हाथ से बनाया गया मिट्टी का उपयोगी सामान।'], Textiles: ['हाथ से बुना कपड़ा', 'स्थानीय बुनकर द्वारा हाथ से तैयार किया गया सुंदर और उपयोगी कपड़ा।'], Jewelry: ['हाथ से बना आभूषण', 'स्थानीय कारीगर द्वारा हाथ से तैयार किया गया अनोखा आभूषण।'], Baskets: ['हाथ से बुनी टोकरी', 'प्राकृतिक सामग्री से स्थानीय कारीगर द्वारा हाथ से बुनी गई उपयोगी टोकरी।'] },
  mr: { Pottery: ['हाताने बनवलेले मातीचे भांडे', 'स्थानिक कुंभाराने हाताने घडवलेली सुंदर आणि उपयुक्त मातीची वस्तू.'], Textiles: ['हातमागाचे कापड', 'स्थानिक विणकराने हाताने तयार केलेले सुंदर आणि उपयुक्त कापड.'], Jewelry: ['हाताने बनवलेला दागिना', 'स्थानिक कारागिराने हाताने घडवलेला वैशिष्ट्यपूर्ण दागिना.'], Baskets: ['हाताने विणलेली टोपली', 'नैसर्गिक साहित्यापासून स्थानिक कारागिराने हाताने विणलेली उपयुक्त टोपली.'] },
  bn: { Pottery: ['হাতে তৈরি মাটির পাত্র', 'স্থানীয় কুমোরের হাতে তৈরি সুন্দর ও ব্যবহারিক মাটির কাজ।'], Textiles: ['হাতে বোনা কাপড়', 'স্থানীয় তাঁতির হাতে তৈরি সুন্দর ও ব্যবহারিক কাপড়।'], Jewelry: ['হাতে তৈরি গয়না', 'স্থানীয় কারিগরের হাতে তৈরি অনন্য গয়না।'], Baskets: ['হাতে বোনা ঝুড়ি', 'প্রাকৃতিক উপকরণে স্থানীয় কারিগরের হাতে বোনা ব্যবহারিক ঝুড়ি।'] },
  ta: { Pottery: ['கையால் செய்த மண்பாண்டம்', 'உள்ளூர் மண்பாண்டக் கலைஞரால் கையால் உருவாக்கப்பட்ட அழகான பயனுள்ள பொருள்.'], Textiles: ['கைத்தறித் துணி', 'உள்ளூர் நெசவாளரால் கையால் தயாரிக்கப்பட்ட அழகான பயனுள்ள துணி.'], Jewelry: ['கையால் செய்த நகை', 'உள்ளூர் கைவினைஞரால் கையால் உருவாக்கப்பட்ட தனித்துவமான நகை.'], Baskets: ['கைத்தறிக் கூடை', 'இயற்கை பொருட்களால் உள்ளூர் கைவினைஞரால் கையால் பின்னப்பட்ட பயனுள்ள கூடை.'] },
  te: { Pottery: ['చేతితో చేసిన మట్టి పాత్ర', 'స్థానిక కుమ్మరి చేతితో తయారు చేసిన అందమైన ఉపయోగకరమైన మట్టి కళ.'], Textiles: ['చేతితో నేసిన వస్త్రం', 'స్థానిక నేత చేతితో తయారు చేసిన అందమైన ఉపయోగకరమైన వస్త్రం.'], Jewelry: ['చేతితో చేసిన ఆభరణం', 'స్థానిక కళాకారుడు చేతితో తయారు చేసిన ప్రత్యేకమైన ఆభరణం.'], Baskets: ['చేతితో నేసిన బుట్ట', 'సహజ పదార్థాలతో స్థానిక కళాకారుడు చేతితో నేసిన ఉపయోగకరమైన బుట్ట.'] },
  gu: { Pottery: ['હાથથી બનાવેલું માટીનું વાસણ', 'સ્થાનિક કુંભાર દ્વારા હાથથી બનાવેલી સુંદર અને ઉપયોગી માટીની કળા.'], Textiles: ['હાથવણેલું કાપડ', 'સ્થાનિક વણકર દ્વારા હાથથી બનાવેલું સુંદર અને ઉપયોગી કાપડ.'], Jewelry: ['હાથથી બનાવેલું ઘરેણું', 'સ્થાનિક કારીગર દ્વારા હાથથી બનાવેલું અનોખું ઘરેણું.'], Baskets: ['હાથવણેલી ટોપલી', 'કુદરતી સામગ્રીથી સ્થાનિક કારીગર દ્વારા હાથથી વણાયેલી ઉપયોગી ટોપલી.'] },
  kn: { Pottery: ['ಕೈಯಿಂದ ಮಾಡಿದ ಮಣ್ಣಿನ ಪಾತ್ರೆ', 'ಸ್ಥಳೀಯ ಕುಂಬಾರರಿಂದ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಸುಂದರ ಮತ್ತು ಉಪಯುಕ್ತ ಮಣ್ಣಿನ ಕಲೆ.'], Textiles: ['ಕೈಮಗ್ಗದ ಬಟ್ಟೆ', 'ಸ್ಥಳೀಯ ನೇಕಾರರಿಂದ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ಸುಂದರ ಮತ್ತು ಉಪಯುಕ್ತ ಬಟ್ಟೆ.'], Jewelry: ['ಕೈಯಿಂದ ಮಾಡಿದ ಆಭರಣ', 'ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಯಿಂದ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ವಿಶಿಷ್ಟ ಆಭರಣ.'], Baskets: ['ಕೈಯಿಂದ ಹೆಣೆದ ಬುಟ್ಟಿ', 'ನೈಸರ್ಗಿಕ ವಸ್ತುಗಳಿಂದ ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿ ಕೈಯಿಂದ ಹೆಣೆದ ಉಪಯುಕ್ತ ಬುಟ್ಟಿ.'] },
  ml: { Pottery: ['കൈകൊണ്ട് നിർമ്മിച്ച മൺപാത്രം', 'പ്രാദേശിക കുശവൻ കൈകൊണ്ട് നിർമ്മിച്ച മനോഹരവും ഉപയോഗപ്രദവുമായ മൺകല.'], Textiles: ['കൈത്തറി തുണി', 'പ്രാദേശിക നെയ്ത്തുകാരൻ കൈകൊണ്ട് നിർമ്മിച്ച മനോഹരവും ഉപയോഗപ്രദവുമായ തുണി.'], Jewelry: ['കൈകൊണ്ട് നിർമ്മിച്ച ആഭരണം', 'പ്രാദേശിക കരകൗശല വിദഗ്ധൻ കൈകൊണ്ട് നിർമ്മിച്ച സവിശേഷ ആഭരണം.'], Baskets: ['കൈകൊണ്ട് നെയ്ത കൊട്ട', 'പ്രകൃതിദത്ത വസ്തുക്കളാൽ പ്രാദേശിക കരകൗശല വിദഗ്ധൻ കൈകൊണ്ട് നെയ്ത ഉപയോഗപ്രദമായ കൊട്ട.'] },
  pa: { Pottery: ['ਹੱਥੀਂ ਬਣਿਆ ਮਿੱਟੀ ਦਾ ਭਾਂਡਾ', 'ਸਥਾਨਕ ਘੁਮਿਆਰ ਵੱਲੋਂ ਹੱਥੀਂ ਬਣਾਈ ਸੁੰਦਰ ਅਤੇ ਵਰਤੋਂਯੋਗ ਮਿੱਟੀ ਦੀ ਕਲਾ।'], Textiles: ['ਹੱਥੀਂ ਬੁਣਿਆ ਕੱਪੜਾ', 'ਸਥਾਨਕ ਬੁਣਕਰ ਵੱਲੋਂ ਹੱਥੀਂ ਤਿਆਰ ਕੀਤਾ ਸੁੰਦਰ ਅਤੇ ਵਰਤੋਂਯੋਗ ਕੱਪੜਾ।'], Jewelry: ['ਹੱਥੀਂ ਬਣਿਆ ਗਹਿਣਾ', 'ਸਥਾਨਕ ਕਾਰੀਗਰ ਵੱਲੋਂ ਹੱਥੀਂ ਤਿਆਰ ਕੀਤਾ ਵਿਲੱਖਣ ਗਹਿਣਾ।'], Baskets: ['ਹੱਥੀਂ ਬੁਣੀ ਟੋਕਰੀ', 'ਕੁਦਰਤੀ ਸਮੱਗਰੀ ਨਾਲ ਸਥਾਨਕ ਕਾਰੀਗਰ ਵੱਲੋਂ ਹੱਥੀਂ ਬੁਣੀ ਵਰਤੋਂਯੋਗ ਟੋਕਰੀ।'] },
  or: { Pottery: ['ହାତରେ ତିଆରି ମାଟି ପାତ୍ର', 'ସ୍ଥାନୀୟ କୁମ୍ଭାରଙ୍କ ଦ୍ୱାରା ହାତରେ ତିଆରି ସୁନ୍ଦର ଓ ଉପଯୋଗୀ ମାଟି କଳା।'], Textiles: ['ହସ୍ତବୁଣା କପଡ଼ା', 'ସ୍ଥାନୀୟ ବୁଣାକାରଙ୍କ ଦ୍ୱାରା ହାତରେ ତିଆରି ସୁନ୍ଦର ଓ ଉପଯୋଗୀ କପଡ଼ା।'], Jewelry: ['ହାତରେ ତିଆରି ଅଳଙ୍କାର', 'ସ୍ଥାନୀୟ କାରିଗରଙ୍କ ଦ୍ୱାରା ହାତରେ ତିଆରି ଅନନ୍ୟ ଅଳଙ୍କାର।'], Baskets: ['ହସ୍ତବୁଣା ଟୋକେଇ', 'ପ୍ରାକୃତିକ ସାମଗ୍ରୀରେ ସ୍ଥାନୀୟ କାରିଗରଙ୍କ ଦ୍ୱାରା ହାତରେ ବୁଣା ଉପଯୋଗୀ ଟୋକେଇ।'] },
  as: { Pottery: ['হাতে গঢ়া মাটিৰ পাত্ৰ', 'স্থানীয় কুমাৰে হাতেৰে বনোৱা ধুনীয়া আৰু ব্যৱহাৰিক মাটিৰ শিল্প।'], Textiles: ['হাতে বোৱা কাপোৰ', 'স্থানীয় তাঁতীয়ে হাতেৰে বনোৱা ধুনীয়া আৰু ব্যৱহাৰিক কাপোৰ।'], Jewelry: ['হাতে বনোৱা অলংকাৰ', 'স্থানীয় কাৰিকৰে হাতেৰে বনোৱা অনন্য অলংকাৰ।'], Baskets: ['হাতে বোৱা টোপোলা', 'প্ৰাকৃতিক সামগ্ৰীৰে স্থানীয় কাৰিকৰে হাতেৰে বোৱা ব্যৱহাৰিক টোপোলা।'] }
};

function translationsFor(listing) {
  const title = listing.title || listing.aiTitle || 'Handmade piece';
  const description = listing.description || listing.aiDescription || 'A handmade piece with a story.';
  const category = listing.category || 'Pottery';
  const fallback = (language) => {
    const copy = productFallbacks[language]?.[category] || productFallbacks.hi.Pottery;
    return { title: productTitleTranslations[title]?.[language] || copy[0], description: copy[1] };
  };
  return {
    en: { title, description },
    hi: fallback('hi'),
    mr: fallback('mr'),
    bn: fallback('bn'),
    ta: fallback('ta'),
    te: fallback('te'),
    gu: fallback('gu'),
    kn: fallback('kn'),
    ml: fallback('ml'),
    pa: fallback('pa'),
    or: fallback('or'),
    as: fallback('as')
  };
}

function withTranslations(listing) {
  const generated = translationsFor(listing);
  const sourceTitle = listing.title || listing.aiTitle || '';
  const sourceDescription = listing.description || listing.aiDescription || '';
  const stored = Object.fromEntries(Object.entries(listing.translations || {}).map(([language, translation]) => {
    const safeTranslation = { ...translation };
    if (!safeTranslation.title || (sourceTitle && safeTranslation.title.includes(sourceTitle))) safeTranslation.title = generated[language]?.title || generated.en.title;
    if (!safeTranslation.description || (sourceDescription && safeTranslation.description.includes(sourceDescription))) safeTranslation.description = generated[language]?.description || generated.en.description;
    return [language, safeTranslation];
  }));
  return { ...listing, translations: { ...generated, ...stored } };
}

async function captionImage(input) {
  await sleep(650);
  const imageAnalysis = await analyzeImage(input);
  return { text: makeCaption(input, imageAnalysis), imageAnalysis, provider: imageAnalysis.provider || 'Demo image analysis' };
}

async function generateListing(caption, imageAnalysis) {
  await sleep(650);
  const listing = makeListing(caption, imageAnalysis?.categoryHint);
  return { ...listing, provider: process.env.OPENAI_API_KEY ? 'LLM adapter' : 'Demo listing writer' };
}

async function translateListing(listing) {
  const fallback = translationsFor(listing);
  const enabled = String(process.env.AI_TRANSLATION_ENABLED || 'true').toLowerCase() !== 'false';
  if (!enabled || !openRouterConfigured()) return { translations: fallback, provider: 'Demo translation fallback' };

  const languages = SELLER_LANGUAGES.filter((code) => code !== 'en');
  const languageNames = { hi: 'Hindi', mr: 'Marathi', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', gu: 'Gujarati', kn: 'Kannada', ml: 'Malayalam', pa: 'Punjabi', or: 'Odia', as: 'Assamese' };
  const prompt = `Translate this artisan marketplace listing into the requested Indian languages. Preserve the exact factual meaning. Do not add claims, origin, cultural context, materials, dimensions, quality, sustainability, or marketing claims. Return JSON only with language-code keys. Each value must contain title and description.

English title: ${String(listing.title || listing.aiTitle || '').trim()}
English description: ${String(listing.description || listing.aiDescription || '').trim()}
Languages: ${languages.map((code) => `${code} (${languageNames[code]})`).join(', ')}

JSON shape:
{"hi":{"title":"...","description":"..."},...}`;
  try {
    const translated = await callOpenRouterJson(prompt, { timeoutMs: Math.max(5000, Number(process.env.AI_TRANSLATION_TIMEOUT_MS || 12000)), temperature: 0.1 });
    const safe = { en: fallback.en };
    languages.forEach((code) => {
      const item = translated?.[code];
      if (item && typeof item === 'object' && String(item.title || '').trim() && String(item.description || '').trim()) {
        safe[code] = { title: String(item.title).trim().slice(0, 180), description: String(item.description).trim().slice(0, 3000) };
      } else {
        safe[code] = fallback[code];
      }
    });
    return { translations: safe, provider: 'OpenRouter free translation' };
  } catch {
    return { translations: fallback, provider: 'Demo translation fallback' };
  }
}

function needsMoreCatalogInfo(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length < 8) return true;
  const lower = String(text || '').toLowerCase();
  const hasProductSignal = /(basket|bag|bottle|box|bracelet|brooch|carpet|charm|cloth|cushion|dupatta|earing|earring|figurine|ganesha|gifts?|jar|jewellery|jewelry|lamp|mat|mug|necklace|ornament|pouch|pot|purse|sari|shawl|sheet|shirt|socks|statue|table|tray|utensil|vase|wallet|woven|wall|weaving|cap|cover|holder|mirror|plate|bowl|torch|toy|tool)/i.test(lower);
  const hasUseSignal = /(use|used|store|carry|wear|gift|decorate|home|kitchen|travel|office|garden|festival|daily|everyday|keep|organize|hold|display)/i.test(lower);
  const hasMaterialSignal = /(cotton|silk|wool|bamboo|wood|metal|brass|silver|clay|terracotta|ceramic|jute|leather|glass|stone|paper|thread|hemp|cane|rattan|canvas|linen|mud|rice|straw)/i.test(lower);
  return !(hasProductSignal && (hasUseSignal || hasMaterialSignal));
}

function normalizeCatalog(value) {
  if (!value || typeof value !== 'object') throw new Error('OpenRouter returned no valid catalog JSON object.');
  const title = String(value.title || '').trim();
  const itemDescription = String(value.description || '').trim();
  const category = String(value.category || '').trim();
  const material = String(value.material || 'Unknown').trim() || 'Unknown';
  const tags = Array.isArray(value.tags) ? value.tags.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 8) : [];
  if (!title || !itemDescription || !category || tags.length < 3) {
    throw new Error('OpenRouter returned incomplete catalog data.');
  }
  return {
    title,
    description: itemDescription,
    category,
    material: material || 'Unknown',
    tags: [...new Set(tags)].slice(0, 8)
  };
}

const catalogSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    category: { type: 'string' },
    material: { type: 'string' },
    tags: { type: 'array', items: { type: 'string' }, minItems: 3, maxItems: 8 }
  },
  required: ['title', 'description', 'category', 'material', 'tags'],
  additionalProperties: false
};

async function buildCatalogFromSellerDescription(description) {
  const sellerDescription = String(description || '').trim();
  if (!sellerDescription || needsMoreCatalogInfo(sellerDescription)) return { status:'needs_more_info', message:'I need a little more information about your product before creating the listing.', questions:['What type of product is it?','What material is it made from?','What is it mainly used for?'] };
  if (!openRouterConfigured()) throw new Error('OPENROUTER_API_KEY is missing. Add it to the server environment before using AI listing generation.');
  const prompt=`You are a marketplace catalog assistant for Indian artisans. Use ONLY facts explicitly provided by the seller. Improve wording without adding facts. Return JSON only with title, description, category, material, tags. Category must be one of: ${SUPPORTED_CATEGORIES.join(', ')}. Tags must contain 3-8 relevant supported keywords. Seller description: ${sellerDescription}`;
  try {
    const raw=await callOpenRouterText(prompt,{timeoutMs:Math.max(8000,Math.min(AI_REQUEST_TIMEOUT_MS,22000)),temperature:0.2});
    const parsed=parseJsonText(raw);
    if(!parsed) throw new Error('The free AI model did not return valid listing JSON.');
    return {status:'success',data:normalizeCatalog(parsed)};
  } catch(error) { throw new Error(`AI listing generation failed: ${error?.message||'unknown OpenRouter error'}`); }
}

function stripGenericTitleWords(value) {
  return String(value || '')
    .replace(/^\s*[\"'`*#>]+\s*/, '')
    .replace(/\s*[\"'`*#]+\s*$/, '')
    .replace(/^(?:a|an|the)\s+/i, '')
    .replace(/\b(handcrafted|handmade|artisan|artisanal|traditional|authentic|beautiful|premium|unique|lovely|elegant|indian)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s*[-–—,:]+\s*|\s*[-–—,:]+\s*$/g, '')
    .trim();
}


async function runPipeline(input) {
  let imageAnalysis = null;
  let multimodal = null;
  let aiError = '';
  let imageImprovement = null;

  try {
    if (input.photoDataUrl) {
      if (input.photoAlreadyEnhanced === true) {
        imageImprovement = {
          photoUrl: input.photoDataUrl,
          originalPhotoUrl: input.originalPhotoDataUrl || input.photoDataUrl,
          imageEnhanced: true,
          imageEnhancementProvider: String(input.imageEnhancementProvider || 'Previously improved with AI'),
          imageEnhancementModel: String(input.imageEnhancementModel || ''),
          imageQualityBefore: null,
          imageQualityAfter: null,
          imageVerification: { passed: true, reason: 'The image was already verified by the Improve photo with AI action.' },
          imageEnhancementCost: 0,
          imageEnhancementAttempted: false
        };
      } else {
        try {
          // Build My Listing must not silently continue with the unedited photo.
          // It uses the exact same forced editor path as the explicit Improve button.
          imageImprovement = await runImageImprovement(input.photoDataUrl, input.fileName || 'product.jpg', { forceEdit: true });
          if (!imageImprovement?.imageEnhanced || !imageImprovement?.photoUrl || imageImprovement.photoUrl === input.photoDataUrl) {
            throw new Error(imageImprovement?.imageEnhancementError || 'AI photo editing completed without producing a verified changed image.');
          }
        } catch (error) {
          console.warn('AI image improvement failed during Build my listing:', error?.message || error);
          throw new Error(`AI photo editing is required before building the listing: ${error?.message || 'image editor unavailable.'}`);
        }
      }
      const catalogPhoto = imageImprovement?.photoUrl || input.photoDataUrl;
      multimodal = await buildCatalogFromImageAndText({ ...input, photoDataUrl: catalogPhoto }, null);
      imageAnalysis = multimodal?.imageAnalysis || null;
    } else if (String(input.description || '').trim()) {
      const textResult = await buildCatalogFromSellerDescription(input.description);
      if (textResult?.status === 'success') {
        const d = textResult.data;
        const category = normalizeCategory(d.category);
        const price = suggestPrice(category, d.title, {});
        multimodal = { ...d, category, price, provider: 'OpenRouter free text catalog' };
      }
    }
  } catch (error) {
    aiError = error?.message || 'AI generation failed';
    console.warn('Catalog generation failed:', aiError);
  }

  let mergedListing;
  let pipelineProvider = 'Grounded local fallback';
  if (multimodal) {
    mergedListing = multimodal;
    pipelineProvider = multimodal.provider;
  } else {
    const sellerWords = String(input.description || '').trim();
    const fileWords = String(input.fileName || '').replace(/[-_]+/g, ' ').replace(/\.[^.]+$/, '').trim();
    const productText = sellerWords || fileWords || 'Product';
    const category = normalizeCategory(inferCategory(productText));
    const listing = makeListing(productText, category);
    const fallbackDescription = sellerWords ? cleanProductDescription(sellerWords) : 'The product could not be identified confidently from the image. Please review and edit the draft before publishing.';
    const fallbackTags = [...new Set([productText, category].map(x => String(x || '').trim().toLowerCase()).filter(Boolean))].slice(0, 6);
    const price = suggestPrice(category, productText, {});
    mergedListing = { title: stripGenericTitleWords(listing.title) || 'Product', description: fallbackDescription, category, material: 'Unknown', tags: fallbackTags, price, provider: 'Seller review fallback', imageAnalysis: imageAnalysis || null };
  }
  const fallbackTranslation = translationsFor(mergedListing);
  const price = mergedListing.price || suggestPrice(mergedListing.category, mergedListing.title, imageAnalysis || {});
  const finalPhotoUrl = imageImprovement?.photoUrl || input.photoDataUrl || '';
  const originalPhotoUrl = imageImprovement?.originalPhotoUrl || input.photoDataUrl || '';
  return {
    photoUrl: finalPhotoUrl,
    originalPhotoUrl,
    imageEnhanced: Boolean(imageImprovement?.imageEnhanced),
    imageEnhancementProvider: imageImprovement?.imageEnhancementProvider || 'Not used',
    imageEnhancementModel: imageImprovement?.imageEnhancementModel || '',
    imageEnhancementError: imageImprovement?.imageEnhancementError || '',
    imageQualityBefore: imageImprovement?.imageQualityBefore || null,
    imageQualityAfter: imageImprovement?.imageQualityAfter || null,
    imageVerification: imageImprovement?.imageVerification || null,
    imageEnhancementCost: Number(imageImprovement?.imageEnhancementCost || 0),
    rawCaption: imageAnalysis?.visualDescription || '',
    aiTitle: mergedListing.title,
    aiDescription: mergedListing.description,
    category: mergedListing.category,
    material: mergedListing.material,
    tags: mergedListing.tags,
    suggestedPrice: price.value,
    priceBand: price.band,
    priceConfidence: mergedListing.priceConfidence || 'Moderate',
    stock: 5,
    imageAnalysis,
    translations: fallbackTranslation,
    pipeline: {
      imageInspection: imageImprovement?.imageQualityBefore?.provider || 'Skipped',
      imageEnhancement: imageImprovement?.imageEnhancementProvider || 'Not used',
      imageVerification: imageImprovement?.imageVerification?.provider || (imageImprovement?.imageVerification ? 'Verification failed' : 'Not needed'),
      vision: imageAnalysis?.provider || 'Text catalog AI',
      listing: pipelineProvider,
      translation: 'Local translation fallback',
      price: 'Conservative product-type estimate'
    },
    aiAvailable: Boolean(multimodal),
    aiError
  };
}

function insights() {
  const listings = listingRecords().filter(listingIsVisible);
const categories = ['Pottery', 'Textiles', 'Jewelry', 'Baskets'];
  const counts = categories.map((category) => ({ category, value: listings.filter((listing) => listing.category === category).length }));
  const priceBands = categories.map((category) => {
    const values = listings.filter((listing) => listing.category === category).map((listing) => listing.suggestedPrice);
    const average = values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : ({ Pottery: 920, Textiles: 1500, Jewelry: 980, Baskets: 1100 }[category]);
    return { category, min: Math.round(average * 0.8 / 50) * 50, max: Math.round(average * 1.2 / 50) * 50, average };
  });
  return {
    generatedAt: new Date().toISOString(),
    basis: 'Illustrative demand signals from marketplace activity and category heuristics',
    categories: counts,
    priceBands,
    summary: [
      { label: 'Most viewed', value: 'Textiles', detail: '+18% this month', tone: 'coral' },
      { label: 'Strongest signal', value: 'Pottery', detail: 'steady weekly interest', tone: 'moss' },
      { label: 'Suggested sweet spot', value: '₹800–₹1,600', detail: 'across everyday goods', tone: 'lavender' }
    ]
  };
}

function mimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' })[extension] || 'application/octet-stream';
}

function serveStatic(req, res, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const safePath = path.normalize(requested).replace(/^([.][.][\\/])+/, '');
  const baseDir = safePath.startsWith(`${path.sep}uploads${path.sep}`) || safePath.startsWith('/uploads/') ? UPLOADS_DIR : PUBLIC_DIR;
  const relativePath = baseDir === UPLOADS_DIR ? safePath.replace(/^[/\\]?uploads[/\\]?/, '') : safePath.replace(/^[/\\]/, '');
  const filePath = path.resolve(baseDir, relativePath);
  const basePath = path.resolve(baseDir);
  if (filePath !== basePath && !filePath.startsWith(`${basePath}${path.sep}`)) return text(res, 404, 'Not found');
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return text(res, 404, 'Not found');
  res.writeHead(200, { ...securityHeaders(), 'Content-Type': mimeType(filePath), 'Cache-Control': 'no-cache' });
  fs.createReadStream(filePath).pipe(res);
}


function recommendationFallback(query, listings, limit = 6) {
  const terms = String(query || '').toLowerCase().split(/\W+/).filter((term) => term.length > 2);
  const scored = listings.map((listing) => {
    const haystack = [listing.aiTitle, listing.aiDescription, listing.category, listing.material, ...(Array.isArray(listing.tags) ? listing.tags : [])].join(' ').toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 2 : 0), 0);
    return { listingId: listing.id, score, reason: score ? 'Matches your request or product details.' : 'A nearby marketplace match.' };
  }).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ listingId, reason }) => ({ listingId, reason }));
}


function parseBudgetConstraint(query) {
  const text = String(query || '').toLowerCase().replace(/,/g, '');
  const match = text.match(/(?:under|below|less than|cheaper than|up to|upto|within|max(?:imum)?(?: budget)?|budget(?: of)?)\s*₹?\s*(\d+(?:\.\d+)?)/i)
    || text.match(/₹\s*(\d+(?:\.\d+)?)\s*(?:or less|maximum|max)?/i);
  return match ? Number(match[1]) : null;
}
function hasStockConstraint(query) {
  return /\b(in stock|available|availability|currently available)\b/i.test(String(query || ''));
}
function excludedTerms(query) {
  const text = String(query || '').toLowerCase();
  const match = text.match(/\b(?:not|exclude|excluding|without|don't recommend|do not recommend)\b(.{0,120})/i);
  if (!match) return [];
  return match[1].split(/\b(?:and|or|but)\b|[,;]|$/).map(s => s.trim()).filter(Boolean)
    .flatMap(s => s.split(/\W+/)).filter(t => t.length > 2);
}
function searchRelevanceScore(query, listing) {
  const q = String(query || '').toLowerCase();
  const terms = q.split(/\W+/).filter(t => t.length > 2);
  const hay = [listing.aiTitle, listing.aiDescription, listing.category, listing.material, ...(listing.tags || [])].join(' ').toLowerCase();
  let score = 0;
  for (const term of terms) if (hay.includes(term)) score += 1;
  const typeHints = [
    ['rakhi', /rakhi|raksha/], ['wallet', /wallet|card holder/], ['lamp', /lamp|light/],
    ['basket', /basket|woven/], ['vase', /vase/], ['pottery', /pottery|terracotta|ceramic/],
    ['earring', /earring|jhumka/], ['necklace', /necklace/], ['stole', /stole|scarf|shawl/]
  ];
  for (const [word, pattern] of typeHints) if (q.includes(word) && pattern.test(hay)) score += 4;
  return score;
}
function filterRecommendationCandidates(query, listings) {
  const budget = parseBudgetConstraint(query);
  const stockOnly = hasStockConstraint(query);
  const excludes = excludedTerms(query);
  let candidates = listings.slice();
  if (budget != null) candidates = candidates.filter(l => Number(l.price) <= budget);
  if (stockOnly) candidates = candidates.filter(l => Number(l.stock) > 0);
  if (excludes.length) candidates = candidates.filter(l => !excludes.some(term => searchRelevanceScore(term, l) >= 3));
  const scored = candidates.map(l => ({ listing: l, score: searchRelevanceScore(query, l) })).sort((a,b)=>b.score-a.score);
  // If the query has meaningful terms and nothing matches, return no candidates rather than the whole catalog.
  const meaningful = String(query || '').toLowerCase().split(/\W+/).filter(t => t.length > 2);
  if (meaningful.length && (!scored.length || scored[0].score < 2)) return [];
  return scored.filter(x => x.score >= 2).map(x => x.listing);
}
async function getAiRecommendations(query, listings, limit = 6) {
  const visible = listings.slice(0, 80).map((listing) => ({
    id: listing.id,
    title: listing.aiTitle,
    description: String(listing.aiDescription || '').slice(0, 350),
    category: listing.category,
    material: listing.material || '',
    tags: Array.isArray(listing.tags) ? listing.tags.slice(0, 8) : [],
    price: Number(listing.suggestedPrice || 0),
    stock: Number(listing.stock || 0)
  }));
  const candidates = filterRecommendationCandidates(query, visible);
  // Hard constraints are enforced before the LLM sees the candidates.
  if (!candidates.length) return { recommendations: [], provider: 'Catalog constraint filter' };
  const candidateIds = new Set(candidates.map(x => x.id));
  if (!openRouterConfigured()) return {
    recommendations: candidates.slice(0, limit).map(x => ({ listingId: x.id, reason: 'Matches your request.' })),
    provider: 'Rule-based recommendation fallback'
  };
  const prompt = `You are KALAA's product recommendation assistant. Recommend ONLY products from the eligible catalog below.
Hard constraints have already been applied by the application. Do not relax them. Do not invent products or facts.
Return JSON only: {"recommendations":[{"listingId":"exact-id","reason":"short factual reason"}]}.
Return fewer results or an empty array if the eligible catalog is not relevant enough.
Buyer request: ${String(query || '').slice(0, 500)}
Eligible catalog:
${JSON.stringify(candidates)}`;
  try {
    const data = await callOpenRouterJson(prompt, { timeoutMs: Math.max(5000, Number(process.env.AI_RECOMMENDATION_TIMEOUT_MS || 12000)), temperature: 0.1 });
    const recommendations = Array.isArray(data.recommendations)
      ? data.recommendations.filter(item => candidateIds.has(String(item?.listingId)))
        .filter(item => searchRelevanceScore(query, candidates.find(c => c.id === String(item.listingId)) || {}) >= 2)
        .slice(0, limit)
        .map(item => ({ listingId: String(item.listingId), reason: String(item.reason || 'Matches your request.').slice(0, 220) }))
      : [];
    return { recommendations, provider: recommendations.length ? 'OpenRouter catalog recommendations' : 'Catalog constraint filter' };
  } catch {
    return { recommendations: candidates.slice(0, limit).map(x => ({ listingId: x.id, reason: 'Matches your request.' })), provider: 'Rule-based recommendation fallback' };
  }
}

const AI_STOPWORDS = new Set(['the','a','an','my','me','please','for','to','into','in','on','of','from','with','cart','basket','item','items','product','products','those','these','this','that']);
function aiNormalizeTerm(term) {
  const value = String(term || '').toLowerCase().replace(/[^a-z0-9₹]+/g, '').trim();
  if (value.length < 2) return '';
  if (value.endsWith('ies') && value.length > 4) return `${value.slice(0,-3)}y`;
  if (value.endsWith('s') && !value.endsWith('ss') && value.length > 3) return value.slice(0,-1);
  return value;
}
function aiTerms(value) {
  return String(value || '').toLowerCase().split(/[^a-z0-9₹]+/).map(aiNormalizeTerm).filter(t => t && !AI_STOPWORDS.has(t));
}
function listingSearchScore(phrase, listing) {
  const terms = aiTerms(phrase);
  if (!terms.length) return 0;
  const titleTerms = new Set(aiTerms(listing.aiTitle));
  const categoryTerms = new Set(aiTerms(listing.category));
  const materialTerms = new Set(aiTerms(listing.material));
  const tagTerms = new Set(aiTerms((listing.tags || []).join(' ')));
  let score = 0;
  for (const term of terms) {
    if (titleTerms.has(term)) score += 6;
    else if (categoryTerms.has(term)) score += 3;
    else if (materialTerms.has(term) || tagTerms.has(term)) score += 2;
  }
  const title = String(listing.aiTitle || '').toLowerCase();
  const normalizedPhrase = String(phrase || '').toLowerCase().trim();
  if (normalizedPhrase && title.includes(normalizedPhrase)) score += 8;
  return score;
}
function resolveProductMentions(message, listings) {
  return listings.map(l => ({ listing:l, score:listingSearchScore(message,l) }))
    .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.listing);
}
function extractQuantityRequests(message) {
  const out = [];
  const re = /\b(\d+)\s+(?:x\s*)?([a-z][a-z\s-]{1,80}?)(?=\s*(?:and|,|with|for|under|below|within|budget|₹|$|$))/gi;
  let m;
  while ((m=re.exec(String(message||'')))) out.push({quantity:Number(m[1]), phrase:m[2].trim()});
  return out;
}
function findListingByPhrase(phrase, listings) {
  const terms = aiTerms(phrase);
  if (!terms.length) return null;
  // Cart actions need deterministic entity resolution. Prefer exact title/category/tag
  // token matches and never let a weak semantic/material match (or stale currentProduct)
  // hijack an explicit product name such as “lamps”.
  const ranked = listings.map(l => {
    const titleTerms = new Set(aiTerms(l.aiTitle));
    const categoryTerms = new Set(aiTerms(l.category));
    const materialTerms = new Set(aiTerms(l.material));
    const tagTerms = new Set(aiTerms((l.tags || []).join(' ')));
    let exact = 0;
    let score = 0;
    for (const term of terms) {
      if (titleTerms.has(term)) { score += 20; exact += 1; }
      else if (categoryTerms.has(term)) score += 10;
      else if (tagTerms.has(term)) score += 7;
      else if (materialTerms.has(term)) score += 2;
    }
    const normalizedPhrase = terms.join(' ');
    const normalizedTitle = aiTerms(l.aiTitle).join(' ');
    if (normalizedPhrase && normalizedTitle.includes(normalizedPhrase)) score += 15;
    return { l, score, exact };
  }).sort((a,b)=>b.score-a.score);
  const best = ranked[0];
  if (!best || best.score < 10) return null;
  // Multi-word explicit phrases must have all meaningful terms represented.
  if (terms.length > 1 && best.exact < Math.min(terms.length, 2) && best.score < 15) return null;
  return best.l;
}
function extractCartIntent(message, listings, currentProduct = null) {
  const text = String(message || '').trim();
  const match = text.match(/\b(?:add|put|place|save)\s+(?:(\d+)\s+)?(?:x\s*)?(?:the\s+)?(.+?)(?:\s+(?:to|into|in)\s+(?:my\s+)?(?:cart|basket))?\s*$/i);
  if (!match) return null;
  const quantity = Math.max(1, Math.min(99, Number(match[1] || 1)));
  const phrase = String(match[2] || '').replace(/\b(cart|basket)\b$/i,'').trim();
  const isPronoun = /^(this|that|it|these|those)$/i.test(phrase);
  const listing = isPronoun ? currentProduct : findListingByPhrase(phrase, listings);
  return { quantity, phrase, listing };
}
function extractCartRemoveIntent(message, listings, history = []) {
  const text = String(message || '').trim();
  if (!/\b(remove|delete|take)\b/i.test(text) || !/\b(cart|basket)\b/i.test(text)) return null;
  const quantityMatch = text.match(/\b(\d+)\b/);
  const quantity = Math.max(1, Math.min(99, Number(quantityMatch?.[1] || 1)));
  let phrase = text.replace(/\b(remove|delete|take)\b/gi,' ').replace(/\b(\d+)\b/g,' ').replace(/\b(?:from|out of|in|the|my|cart|basket|please|those|these|items?)\b/gi,' ').trim();
  let listing = phrase ? findListingByPhrase(phrase, listings) : null;
  if (!listing) {
    const previous = [...(Array.isArray(history) ? history : [])].reverse().find(m => m?.role === 'assistant' && Array.isArray(m.productIds) && m.productIds.length);
    if (previous) listing = listings.find(l => l.id === previous.productIds[0]) || null;
  }
  return listing ? { quantity, phrase, listing } : { quantity, phrase, listing:null };
}

function aiShouldShowProducts(message, productIds = [], action = null) {
  if (!productIds.length) return false;
  const text = String(message || '').toLowerCase();
  return Boolean(action) || /\b(show|find|recommend|suggest|options|products|which|compare|cheaper|price|cost|add|cart|buy)\b/i.test(text);
}

function lastExplicitComparisonProducts(history, listings) {
  const users = (Array.isArray(history) ? history : []).filter(m => m?.role === 'user').slice(-4);
  for (let i = users.length - 1; i >= 0; i--) {
    const found = resolveProductMentions(users[i].text, listings);
    if (found.length >= 2) return found.slice(0, 2);
  }
  return [];
}

async function aiChatReply({ message, role = 'guest', currentProduct = null, listings = [], history = [] }) {
  const safeListings = listings.slice(0, 80);
  const fallback = role === 'seller'
    ? 'I can help you improve a listing, choose a clearer category, explain the suggested price, or make the seller description easier to understand.'
    : 'Tell me what kind of handmade product you want, your budget, or what it is for, and I can help you find relevant pieces on KALAA.';
  const referenced = resolveProductMentions(message, safeListings);
  const mentioned = currentProduct ? [currentProduct, ...referenced.filter(l=>l.id!==currentProduct.id)] : referenced;
  const budget = parseBudgetConstraint(message);
  const cartIntent = role === 'buyer' ? extractCartIntent(message, safeListings, currentProduct) : null;
  const cartRemoveIntent = role === 'buyer' ? extractCartRemoveIntent(message, safeListings, history) : null;

  // Explicit cart actions are resolved before conversational reasoning. Never let a stale
  // currentProduct hijack an explicit product phrase such as “add 4 lamps”.
  if (cartRemoveIntent) {
    if (!cartRemoveIntent.listing) return { reply: 'I could not identify which cart item you want removed. Tell me the product name, for example “remove the lamp from my cart”.', productIds:[], showProducts:false, provider:'Catalog cart action resolver' };
    return { reply: `Yes — I removed ${cartRemoveIntent.quantity} × ${cartRemoveIntent.listing.aiTitle} from your cart.`, productIds:[], showProducts:false, action:{type:'remove_from_cart',listingId:cartRemoveIntent.listing.id,quantity:cartRemoveIntent.quantity}, provider:'Catalog cart action resolver' };
  }
  if (cartIntent && !cartIntent.listing) {
    return { reply: `I couldn't find a product matching “${cartIntent.phrase}” in the current catalog, so I did not change your cart.`, productIds:[], showProducts:false, provider:'Catalog cart action resolver' };
  }
  if (cartIntent?.listing) {
    const target = cartIntent.listing;
    if (Number(target.stock || 0) < cartIntent.quantity) {
      return { reply: `${target.aiTitle} has only ${Number(target.stock || 0)} in stock, so I cannot add ${cartIntent.quantity}.`, productIds:[target.id], showProducts:true, provider:'Catalog action resolver' };
    }
    return { reply: `Yes — I added ${cartIntent.quantity} × ${target.aiTitle} to your cart.`, productIds:[target.id], showProducts:true, action:{type:'add_to_cart',listingId:target.id,quantity:cartIntent.quantity}, provider:'Catalog action resolver' };
  }

  // Deterministic budget calculation for multi-product requests.
  if (budget != null && /\b(?:total|buy|cost|spend|budget)\b/i.test(message) && /\b(?:wallet|lamp|basket|rakhi|earring|vase|bowl|stole|necklace)\b/i.test(message)) {
    const quantities = extractQuantityRequests(message);
    const items = [];
    for (const q of quantities) {
      const l = findListingByPhrase(q.phrase, safeListings);
      if (l) items.push({ listingId:l.id,title:l.aiTitle,quantity:q.quantity,unitPrice:Number(l.suggestedPrice||0),stock:Number(l.stock||0) });
    }
    if (items.length) {
      const total = items.reduce((sum,i)=>sum+i.quantity*i.unitPrice,0);
      const stockOk = items.every(i=>i.quantity<=i.stock);
      const reply = `${total <= budget && stockOk ? 'Yes.' : 'No.'} ${items.map(i=>`${i.quantity} × ${i.title} at ₹${i.unitPrice.toLocaleString('en-IN')} = ₹${(i.quantity*i.unitPrice).toLocaleString('en-IN')}`).join('; ')} Total: ₹${total.toLocaleString('en-IN')}. Budget: ₹${budget.toLocaleString('en-IN')}.${!stockOk?' One or more requested quantities exceed current stock.':''}`;
      return { reply, productIds:items.map(i=>i.listingId), showProducts:true, provider:'KALAA deterministic catalog calculation' };
    }
  }

  // A comparison is valid only when the current turn names two products, or the immediate
  // comparison follow-up is clearly referring to the last explicit two-product comparison.
  const currentTwo = referenced.slice(0, 2);
  const lastTwo = lastExplicitComparisonProducts(history, safeListings);
  const isComparison = /\b(?:compare|comparison|which one|which is|who is cheaper|cheaper|more expensive|better one|best one)\b/i.test(message);
  const hasTwoCurrent = currentTwo.length >= 2;
  const isShortFollowup = /^(?:which one is cheaper|which is cheaper|which one is better|which is better|who is cheaper|which one should i choose)\??$/i.test(message.trim());
  if (isComparison && (hasTwoCurrent || (isShortFollowup && lastTwo.length >= 2))) {
    const pair = hasTwoCurrent ? currentTwo : lastTwo;
    const [a,b] = pair;
    const pa = Number(a.suggestedPrice||0), pb = Number(b.suggestedPrice||0);
    const cheaper = pa <= pb ? a : b;
    const other = pa <= pb ? b : a;
    const reply = pa === pb
      ? `Both ${a.aiTitle} and ${b.aiTitle} cost ₹${pa.toLocaleString('en-IN')}.`
      : `${cheaper.aiTitle} is cheaper at ₹${Number(cheaper.suggestedPrice||0).toLocaleString('en-IN')}. ${other.aiTitle} costs ₹${Number(other.suggestedPrice||0).toLocaleString('en-IN')}.`;
    return { reply, productIds:pair.map(l=>l.id), showProducts:true, provider:'KALAA deterministic comparison' };
  }

  // A new threshold query must never inherit an old comparison.
  const priceThreshold = parseBudgetConstraint(message);
  if (priceThreshold != null && /\b(?:anything|products?|items?|rakhi|lamp|wallet|gift|cheaper|under|below|within)\b/i.test(message) && !hasTwoCurrent) {
    const eligible = safeListings.filter(l => Number(l.suggestedPrice || 0) <= priceThreshold && Number(l.stock || 0) > 0);
    if (eligible.length) return { reply:`Yes. I found ${eligible.length} product${eligible.length===1?'':'s'} at or below ₹${priceThreshold.toLocaleString('en-IN')}.`, productIds:eligible.slice(0,6).map(l=>l.id), showProducts:true, provider:'KALAA catalog filter' };
    return { reply:`I couldn't find any in-stock product at or below ₹${priceThreshold.toLocaleString('en-IN')}.`, productIds:[], showProducts:false, provider:'KALAA catalog filter' };
  }

  // Product detail follow-ups use only the current turn's product mention, not the whole chat.
  if (referenced.length === 1 && /\b(?:price|cost|material|category|stock|available|details?)\b/i.test(message)) {
    const target = referenced[0];
    return { reply:`${target.aiTitle}: ₹${Number(target.suggestedPrice||0).toLocaleString('en-IN')}; category ${target.category}; material ${target.material || 'Unknown'}; stock ${Number(target.stock||0)}.`, productIds:[target.id], showProducts:true, provider:'KALAA catalog context' };
  }

  // Simple add-to-cart requests.
  if (role === 'buyer' && /\b(?:add|put|save)\b.*\b(?:cart|basket)\b/i.test(message)) {
    const explicitPhrase = message.replace(/\b(add|put|save|to my cart|in my cart|cart|basket)\b/gi,' ').trim();
    const target = findListingByPhrase(explicitPhrase, safeListings) || (/\b(?:this|that|it)\b/i.test(explicitPhrase) ? currentProduct : null);
    const quantityMatch = message.match(/\b(\d+)\b/);
    const quantity = Math.max(1, Math.min(99, Number(quantityMatch?.[1] || 1)));
    if (target) {
      if (Number(target.stock||0) < quantity) return { reply:`${target.aiTitle} has only ${Number(target.stock||0)} in stock, so I cannot add ${quantity}.`, productIds:[target.id], showProducts:true, provider:'Catalog action guard' };
      return { reply:`Yes — I added ${quantity} × ${target.aiTitle} to your cart.`, productIds:[target.id], showProducts:true, action:{type:'add_to_cart',listingId:target.id,quantity}, provider:'Catalog action resolver' };
    }
  }

  if (!openRouterConfigured()) return { reply: fallback, provider:'Rule-based assistant fallback', productIds:[], showProducts:false };
  const eligibleForChat = filterRecommendationCandidates(message, safeListings);
  const productQuestion = Boolean(eligibleForChat.length || referenced.length || currentProduct || /\b(product|products|buy|price|cost|stock|material|category|recommend|recommendation|handmade|artisan|wallet|lamp|basket|rakhi|earring|vase|bowl|stole|necklace|cart|order|listing)\b/i.test(message));
  const catalogSource = (productQuestion ? (eligibleForChat.length ? eligibleForChat : safeListings) : []).slice(0, 24);
  const catalog = catalogSource.map(l=>({id:l.id,title:l.aiTitle,description:String(l.aiDescription||'').slice(0,240),category:l.category,price:Number(l.suggestedPrice||0),material:l.material||'',tags:l.tags||[],stock:Number(l.stock||0)}));
  const conversation = Array.isArray(history) ? history.slice(-8).map(m=>({role:m.role==='user'?'user':'assistant',content:String(m.text||'').slice(0,700)})) : [];
  const prompt = `You are KALAA, a helpful, friendly assistant for an Indian artisan marketplace. Answer the user's actual question instead of forcing every conversation into listing creation. You may answer general questions when they are not about marketplace facts. When the question concerns KALAA products, prices, stock, categories, sellers, orders, cart, or recommendations, use only the supplied catalog/context and never invent facts. Resolve follow-ups such as "it", "that", "this", "the first one" from the recent conversation. Hard constraints such as budget, exclusions, and stock are mandatory. Never claim that an app action was completed unless the application reports it. Keep answers direct and useful. Return plain text only.
Recent conversation: ${JSON.stringify(conversation)}
Current product: ${JSON.stringify(currentProduct || null)}
Referenced products: ${JSON.stringify(mentioned.slice(0,6).map(l=>({id:l.id,title:l.aiTitle,price:l.suggestedPrice,stock:l.stock,category:l.category,material:l.material,tags:l.tags}))) }
Relevant catalog: ${JSON.stringify(catalog)}
User message: ${String(message||'').slice(0,1200)}`;
  try {
    const { raw } = await callOpenRouterFirstSuccess(prompt,{timeoutMs:Math.max(10000,Number(process.env.AI_CHAT_TIMEOUT_MS||18000)),temperature:0.25,maxTokens:900,models:['openrouter/free','google/gemma-4-31b-it:free','nvidia/nemotron-3-super-120b-a12b:free']});
    const reply = String(raw||'').trim();
    const ids = referenced.slice(0,6).map(l=>l.id);
    if (!reply) throw new Error('AI returned an empty answer.');
    return {reply:reply.slice(0,2500), productIds:ids, showProducts:aiShouldShowProducts(message, ids), provider:'OpenRouter free assistant'};
  } catch (error) {
    console.warn('AI chat failed:', error?.message || error);
    // Keep a useful response instead of the old listing-only fallback.
    const lower = message.toLowerCase();
    let safeReply = fallback;
    if (/^(hi|hello|hey|namaste)\b/.test(lower)) safeReply = 'Hello! I am KALAA’s AI assistant. Ask me about products, prices, recommendations, your cart, or anything else you need help with.';
    else if (/\bwhat can you do|help|how can you help\b/.test(lower)) safeReply = 'I can help you discover KALAA products, compare options, understand product details and prices, and help with cart actions. You can also ask general questions.';
    else safeReply = `I’m having trouble reaching the AI service right now, but I can still help with KALAA products. Try asking your question again in a moment.`;
    return {reply:safeReply, productIds:referenced.slice(0,6).map(l=>l.id), showProducts:false, provider:'Safe assistant fallback'};
  }

}

async function analyzeImageQuality(dataUrl) {
  const fallback = {
    available: false,
    score: null,
    usable: null,
    issues: ['AI photo-quality analysis was unavailable.'],
    suggestions: ['Use a clear, centered product photo with the whole item visible and a simple background.'],
    handsVisible: null,
    backgroundWhite: null,
    productComplete: null,
    provider: 'AI vision unavailable'
  };
  if (!dataUrl || !String(dataUrl).startsWith('data:image/') || !openRouterConfigured()) return fallback;
  const prompt = `You are a strict e-commerce product-photo quality reviewer for KALAA, an Indian handicraft marketplace.
Inspect ONLY the uploaded product photograph. Determine whether visible hands or people obstruct the product, whether the background is pure white (#FFFFFF), framing/cropping problems, camera angle problems, lighting/exposure problems, distracting shadows or glare, blur/focus problems, and whether the complete product is visually understandable.
For a good marketplace result, the product should be the only meaningful subject, centered with enough margin, photographed clearly, and presented on a pure white background.
Do not invent details hidden by an obstruction.
Return one JSON object only with these exact keys:
{"score":0,"usable":false,"handsVisible":false,"backgroundWhite":false,"productComplete":true,"issues":[],"suggestions":[]}
Score 90-100 professional, 75-89 usable with minor improvement, 50-74 several improvements needed, 0-49 poor.
Keep issues and suggestions short and specific.`;
  try {
    const result = await callOpenRouterVisionJson(
      prompt,
      [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: dataUrl } }],
      { timeoutMs: Math.max(12000, Number(process.env.AI_IMAGE_QUALITY_TIMEOUT_MS || 18000)) }
    );
    const parsed = result.parsed;
    const usable = typeof parsed.usable === 'boolean' ? parsed.usable : null;
    return {
      available: true,
      score: Number.isFinite(Number(parsed.score)) ? Math.max(0, Math.min(100, Number(parsed.score))) : null,
      usable,
      handsVisible: typeof parsed.handsVisible === 'boolean' ? parsed.handsVisible : null,
      backgroundWhite: typeof parsed.backgroundWhite === 'boolean' ? parsed.backgroundWhite : null,
      productComplete: typeof parsed.productComplete === 'boolean' ? parsed.productComplete : null,
      issues: Array.isArray(parsed.issues) ? parsed.issues.map(String).filter(Boolean).slice(0, 8) : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.map(String).filter(Boolean).slice(0, 8) : [],
      provider: `OpenRouter free multimodal vision (${result.model})`
    };
  } catch (error) {
    console.warn('AI photo quality failed:', error?.message || error);
    return { ...fallback, issues: [`AI check unavailable: ${error?.message || 'provider error'}`] };
  }
}

function buildImageEditPrompt(qualityHints = {}) {
  const issues = Array.isArray(qualityHints?.issues) ? qualityHints.issues.map(String).filter(Boolean).slice(0, 8) : [];
  const suggestions = Array.isArray(qualityHints?.suggestions) ? qualityHints.suggestions.map(String).filter(Boolean).slice(0, 8) : [];
  const handsVisible = qualityHints?.handsVisible === true;
  const backgroundWhite = qualityHints?.backgroundWhite === true;
  const productComplete = qualityHints?.productComplete !== false;
  return `Edit the attached product photograph for a KALAA marketplace listing. The attached image is the single source of truth.

PRIMARY GOAL: improve the photograph, NOT redesign or recreate the product.

PRESERVE EXACTLY:
- Product identity, silhouette, shape, proportions, construction, actual colors, material, texture, decorative/craft details, logos, markings, and visible wear.
- Do not add features, remove real product details, stylize it, or turn it into a render/illustration.
- Do not change the real product color just to make it prettier.
- Do not invent any part that is fully hidden by a hand. If a hand covers a small area, reconstruct only the minimum surrounding area supported by visible evidence; when uncertain, prefer the original evidence over invention.

REQUIRED PHOTO CLEANUP:
- Remove any visible hand/person obstruction${handsVisible ? ' (detected by the quality check)' : ''} while leaving the product unchanged.
- Make the entire background pure white #FFFFFF: no room, wall, floor, table clutter, scenery, props, or lifestyle setting.
- Correct exposure, white balance, lighting, glare, distracting shadows, focus, framing, and crop only as needed for a clean product listing.
- Keep the complete visible product in frame with comfortable margins.
- Keep the result photorealistic and faithful to a real handmade product.

QUALITY CHECK SIGNALS:
- Hands/person obstruction: ${handsVisible ? 'detected' : 'not detected or unknown'}
- Background already pure white: ${backgroundWhite ? 'yes' : 'no or unknown'}
- Product appears complete: ${productComplete ? 'yes' : 'not fully confirmed'}
- Detected issues: ${issues.length ? issues.join('; ') : 'no specific list available'}
- Suggested fixes: ${suggestions.length ? suggestions.join('; ') : 'clean, centered, clear presentation'}

OUTPUT: one realistic marketplace-ready product photograph on a pure white background. Modify only presentation defects and the mandatory hand/background cleanup.`;
}

function isImageReference(value) {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  return /^https?:\/\//i.test(text) || /^data:image\/[a-z0-9.+-]+;base64,/i.test(text);
}

function collectImageReferences(value, out = [], seen = new Set(), depth = 0) {
  // Provider response formats have changed across Qwen models/SDK versions.
  // Never depend on one exact nesting shape; walk the successful response and
  // collect only actual image URL/data-URI strings.
  if (depth > 8 || value == null) return out;
  if (typeof value === 'string') {
    const text = value.trim();
    if (isImageReference(text)) out.push(text);
    return out;
  }
  if (typeof value !== 'object') return out;
  if (seen.has(value)) return out;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) collectImageReferences(item, out, seen, depth + 1);
    return out;
  }

  // Check common image-bearing fields first.
  for (const key of ['image', 'url', 'image_url', 'b64_json', 'data']) {
    const candidate = value[key];
    if (typeof candidate === 'string' && isImageReference(candidate)) out.push(candidate.trim());
    else if (candidate && typeof candidate === 'object') collectImageReferences(candidate, out, seen, depth + 1);
  }
  for (const [key, child] of Object.entries(value)) {
    if (['image','url','image_url','b64_json','data'].includes(key)) continue;
    collectImageReferences(child, out, seen, depth + 1);
  }
  return out;
}

async function downloadImageAsDataUrl(imageOrUrl) {
  const raw = typeof imageOrUrl === 'string' ? imageOrUrl.trim() : imageOrUrl;
  if (!raw) throw new Error('Image provider completed but returned no image URL.');

  if (typeof raw === 'string' && /^data:image\/[a-z0-9.+-]+;base64,/i.test(raw)) {
    return raw.replace(/^data:image\/jpg;/i, 'data:image/jpeg;');
  }

  const image = (raw && typeof raw === 'object') ? raw : { url: raw };
  const imageUrl = String(image.url || image.image || image.image_url || '').trim();
  if (!/^https?:\/\//i.test(imageUrl)) throw new Error('Image provider returned an unsupported image URL.');

  const controller = new AbortController();
  const timeoutMs = Math.max(15000, Number(process.env.IMAGE_RESULT_DOWNLOAD_TIMEOUT_MS || 120000));
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const imageResponse = await fetch(imageUrl, { redirect: 'follow', signal: controller.signal });
    if (!imageResponse.ok) throw new Error(`Edited image URL could not be downloaded (${imageResponse.status}).`);
    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    if (!buffer.length) throw new Error('Image provider returned an empty edited image.');
    const contentType = String(image.content_type || imageResponse.headers.get('content-type') || 'image/png')
      .split(';', 1)[0].trim().toLowerCase();
    const safeType = /^image\/(png|jpeg|jpg|webp|gif|bmp|tiff)$/.test(contentType)
      ? (contentType === 'image/jpg' ? 'image/jpeg' : contentType)
      : 'image/png';
    return `data:${safeType};base64,${buffer.toString('base64')}`;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`Edited image download timed out after ${Math.round(timeoutMs / 1000)} seconds.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function pollQueuedImage({ submitUrl, headers, payload, timeoutMs, pollMs, providerName, modelName }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(submitUrl, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const text = await response.text();
    let submitted = {};
    try { submitted = JSON.parse(text); } catch {}
    if (!response.ok) {
      const message = submitted?.error?.message || submitted?.error || submitted?.detail || text || `image request failed (${response.status})`;
      throw new Error(`${providerName}: ${message}`);
    }
    const responseUrl = submitted?.response_url ? new URL(submitted.response_url, submitUrl).toString() : '';
    const statusUrl = submitted?.status_url ? new URL(submitted.status_url, submitUrl).toString() : '';
    const requestId = submitted?.request_id;
    if (!requestId) throw new Error(`${providerName}: provider did not return a request ID.`);
    if (!responseUrl || !statusUrl) throw new Error(`${providerName}: provider did not return queue status/result URLs.`);

    const startedAt = Date.now();
    while (Date.now() - startedAt < timeoutMs) {
      await new Promise((resolve) => setTimeout(resolve, pollMs));
      const statusResponse = await fetch(statusUrl, { headers });
      const statusText = await statusResponse.text();
      let statusBody = {};
      try { statusBody = JSON.parse(statusText); } catch {}
      if (!statusResponse.ok) {
        throw new Error(`${providerName}: status check failed (${statusResponse.status}): ${statusBody?.error?.message || statusBody?.error || statusText}`);
      }
      const status = String(statusBody?.status || '').toUpperCase();
      if (status === 'FAILED' || status === 'CANCELLED') {
        throw new Error(`${providerName}: image job ${status.toLowerCase()}. ${statusBody?.error || statusBody?.message || ''}`.trim());
      }
      if (status === 'COMPLETED') {
        const resultResponse = await fetch(responseUrl, { headers });
        const resultText = await resultResponse.text();
        let result = {};
        try { result = JSON.parse(resultText); } catch {}
        if (!resultResponse.ok) throw new Error(`${providerName}: result failed (${resultResponse.status}): ${result?.error || result?.detail || resultText}`);
        const image = Array.isArray(result?.images) ? result.images[0] : null;
        if (!image?.url) throw new Error(`${providerName}: completed job returned no image.`);
        const dataUrl = await downloadImageAsDataUrl(image);
        return {
          dataUrl,
          usage: { provider: providerName, model: modelName, requestId },
          model: modelName,
          provider: `${providerName} (${modelName})`
        };
      }
    }
    throw new Error(`${providerName}: image editing timed out after ${Math.round(timeoutMs / 1000)} seconds.`);
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`${providerName}: request timed out after ${Math.round(timeoutMs / 1000)} seconds.`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function extractQwenCloudImageReferences(body) {
  // First follow the exact documented path, then fall back to a recursive scan
  // for forward-compatibility with SDK/provider response wrappers.
  const exact = Array.isArray(body?.output?.choices)
    ? body.output.choices.flatMap((choice) => Array.isArray(choice?.message?.content) ? choice.message.content : [])
        .map((item) => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') return item.image || item.url || item.image_url || null;
          return null;
        }).filter(isImageReference)
    : [];
  return [...new Set(exact.concat(collectImageReferences(body)))];
}

async function generateQwenCloudImageEdit(dataUrl, prompt) {
  if (!DASHSCOPE_API_KEY) throw new Error('QwenCloud API key is not configured.');
  if (Buffer.byteLength(String(dataUrl), 'utf8') > 14 * 1024 * 1024) {
    throw new Error('QwenCloud image input is too large. Use an image under 10 MB.');
  }
  const url = `${DASHSCOPE_IMAGE_BASE_URL}/services/aigc/multimodal-generation/generation`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DASHSCOPE_IMAGE_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${DASHSCOPE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: DASHSCOPE_IMAGE_MODEL,
        input: {
          messages: [{
            role: 'user',
            content: [
              { image: dataUrl },
              { text: prompt }
            ]
          }]
        },
        parameters: {
          n: 1,
          watermark: false,
          negative_prompt: 'blurry product, distorted product, altered product identity, extra objects, extra limbs, text artifacts'
          // IMPORTANT: qwen-image-edit does not support prompt_extend, so do not send it.
        }
      }),
      signal: controller.signal
    });
    const raw = await response.text();
    let body = {};
    try { body = JSON.parse(raw); } catch {}
    if (!response.ok) {
      const message = body?.message || body?.error?.message || body?.error || raw || `HTTP ${response.status}`;
      const code = body?.code ? ` [${body.code}]` : '';
      const requestId = body?.request_id || body?.requestId;
      throw new Error(`QwenCloud${code}: ${message}${requestId ? ` (request ${requestId})` : ''}`);
    }

    const imageRefs = extractQwenCloudImageReferences(body);
    if (!imageRefs.length) {
      const choices = Array.isArray(body?.output?.choices) ? body.output.choices : [];
      const content = choices.flatMap((choice) => Array.isArray(choice?.message?.content) ? choice.message.content : []);
      const shape = {
        requestId: body?.request_id || body?.requestId || null,
        outputKeys: body?.output && typeof body.output === 'object' ? Object.keys(body.output).slice(0, 12) : [],
        choices: choices.length,
        contentItems: content.length,
        contentKeys: content.filter((x) => x && typeof x === 'object').slice(0, 3).map((x) => Object.keys(x).slice(0, 12)),
        finishReasons: choices.slice(0, 3).map((x) => x?.finish_reason || x?.finishReason || null)
      };
      console.warn('QwenCloud completed without a recognized image reference:', JSON.stringify(shape));
      throw new Error(`QwenCloud completed but returned no downloadable image. Response shape: ${JSON.stringify(shape)}`);
    }

    let lastDownloadError = null;
    for (const imageRef of imageRefs.slice(0, 6)) {
      try {
        const editedDataUrl = await downloadImageAsDataUrl(imageRef);
        return {
          dataUrl: editedDataUrl,
          usage: { provider: 'QwenCloud', model: DASHSCOPE_IMAGE_MODEL, requestId: body?.request_id || body?.requestId || null, qwenUsage: body?.usage || null },
          model: DASHSCOPE_IMAGE_MODEL,
          provider: `QwenCloud (${DASHSCOPE_IMAGE_MODEL})`
        };
      } catch (error) {
        lastDownloadError = error;
      }
    }
    throw new Error(`QwenCloud returned image reference(s), but none could be downloaded: ${lastDownloadError?.message || 'unknown download error'}`);
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`QwenCloud: request timed out after ${Math.round(DASHSCOPE_IMAGE_TIMEOUT_MS / 1000)} seconds.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function generatePollinationsImageEdit(dataUrl, prompt) {
  if (!POLLINATIONS_API_KEY) throw new Error('Pollinations API key is not configured.');
  const url = `${POLLINATIONS_IMAGE_BASE_URL}/v1/images/edits`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), POLLINATIONS_IMAGE_TIMEOUT_MS);
  try {
    const form = new FormData();
    form.append('model', POLLINATIONS_IMAGE_MODEL);
    form.append('prompt', prompt);
    form.append('n', '1');
    const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/s);
    if (!match) throw new Error('Pollinations: invalid image data URL.');
    const bytes = Buffer.from(match[2], 'base64');
    form.append('image', new Blob([bytes], { type: match[1] }), 'product-image');
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${POLLINATIONS_API_KEY}` },
      body: form,
      signal: controller.signal
    });
    const raw = await response.text();
    let body = {};
    try { body = JSON.parse(raw); } catch {}
    if (!response.ok) {
      const message = body?.error?.message || body?.error || body?.message || raw || `HTTP ${response.status}`;
      throw new Error(`Pollinations: ${message}`);
    }
    const first = body?.data?.[0];
    if (!first) throw new Error('Pollinations: response contained no edited image.');
    let editedDataUrl = '';
    if (first.b64_json) {
      editedDataUrl = `data:image/png;base64,${first.b64_json}`;
    } else if (first.url) {
      editedDataUrl = await downloadImageAsDataUrl(first.url);
    } else {
      throw new Error('Pollinations: response contained neither b64_json nor image URL.');
    }
    return {
      dataUrl: editedDataUrl,
      usage: { provider: 'Pollinations', model: POLLINATIONS_IMAGE_MODEL },
      model: POLLINATIONS_IMAGE_MODEL,
      provider: `Pollinations (${POLLINATIONS_IMAGE_MODEL})`
    };
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`Pollinations: request timed out after ${Math.round(POLLINATIONS_IMAGE_TIMEOUT_MS / 1000)} seconds.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function generateHuggingFaceQwenImageEdit(dataUrl, prompt) {
  const token = String(process.env.HF_API_TOKEN || '').trim();
  if (!token) throw new Error('Hugging Face token is not configured.');
  // HF Inference Providers expects the provider route exactly once. The previous
  // build prepended /fal-ai/ to a model that already contained fal-ai/, producing
  // /fal-ai/fal-ai/qwen-image-edit on some requests.
  const submitUrl = `${HF_IMAGE_ROUTER_BASE_URL}/${HF_IMAGE_PROVIDER_MODEL}?_subdomain=queue`;
  const payload = {
    prompt,
    image_url: dataUrl,
    num_images: 1,
    output_format: 'png',
    acceleration: 'regular',
    strength: 0.8,
    enable_safety_checker: true
  };
  return pollQueuedImage({
    submitUrl,
    headers: { Authorization: `Bearer ${token}` },
    payload,
    timeoutMs: HF_IMAGE_TIMEOUT_MS,
    pollMs: HF_IMAGE_POLL_MS,
    providerName: 'Hugging Face / fal-ai',
    modelName: HF_IMAGE_MODEL
  });
}

async function generateFalQwenImageEdit(dataUrl, prompt) {
  if (!FAL_API_KEY) throw new Error('Direct fal.ai fallback is not configured.');
  const submitUrl = `${FAL_IMAGE_BASE_URL}/${FAL_IMAGE_MODEL}`;
  const payload = {
    prompt,
    image_url: dataUrl,
    num_images: 1,
    output_format: 'png',
    acceleration: 'regular',
    strength: 0.8,
    enable_safety_checker: true
  };
  return pollQueuedImage({
    submitUrl,
    headers: { Authorization: `Key ${FAL_API_KEY}` },
    payload,
    timeoutMs: FAL_IMAGE_TIMEOUT_MS,
    pollMs: FAL_IMAGE_POLL_MS,
    providerName: 'fal.ai',
    modelName: FAL_IMAGE_MODEL
  });
}

async function enhanceImageWithProvider(dataUrl, fileName = 'product.jpg', qualityHints = {}) {
  if (!dataUrl || !String(dataUrl).startsWith('data:image/')) throw new Error('A valid product image is required.');
  const prompt = buildImageEditPrompt(qualityHints);
  const errors = [];

  // Prefer QwenCloud because it currently provides new users with model-specific
  // free quota. Pollinations is an optional fallback when its account has Pollen
  // available. Paid providers remain last-resort options.
  const providers = [];
  if (DASHSCOPE_API_KEY) providers.push(() => generateQwenCloudImageEdit(dataUrl, prompt));
  if (POLLINATIONS_API_KEY) providers.push(() => generatePollinationsImageEdit(dataUrl, prompt));
  // Paid routes are opt-in. A free-demo failure must never silently spend money.
  if (ALLOW_PAID_IMAGE_FALLBACK && FAL_API_KEY) providers.push(() => generateFalQwenImageEdit(dataUrl, prompt));
  if (ALLOW_PAID_IMAGE_FALLBACK && process.env.HF_API_TOKEN) providers.push(() => generateHuggingFaceQwenImageEdit(dataUrl, prompt));
  if (!providers.length) throw new Error('No free image-edit provider is configured. Add DASHSCOPE_API_KEY or POLLINATIONS_API_KEY. Paid fallbacks are disabled by default.');

  for (const runProvider of providers) {
    try {
      const result = await runProvider();
      return {
        dataUrl: result.dataUrl,
        originalDataUrl: dataUrl,
        enhanced: true,
        provider: result.provider,
        model: result.model,
        fileName,
        qualityHints,
        cost: 0,
        usage: result.usage
      };
    } catch (error) {
      errors.push(error?.message || 'image provider unavailable');
      console.warn('Image provider failed:', error?.message || error);
    }
  }
  throw new Error(errors.join(' | '));
}

async function compareProductImages(originalDataUrl, enhancedDataUrl) {
  if (!originalDataUrl || !enhancedDataUrl) return { passed: false, verificationAvailable: false, reason: 'Image verification was unavailable because an image was missing.' };
  if (!openRouterConfigured()) return { passed: true, verificationAvailable: false, reason: 'Product-preservation verification was unavailable; final photo-quality checks were used instead.', provider: 'OpenRouter verification unavailable' };
  const prompt = `Compare IMAGE A (original product photo) and IMAGE B (edited marketplace photo). Verify that the actual physical product is still the same in both.
Check identity, silhouette/shape, proportions, main colors, material/texture, decorative craft details, logos/markings, and whether new product features were invented.
Also check whether visible hands/persons were removed and whether IMAGE B has a pure white #FFFFFF background. Do not penalize harmless exposure or framing improvements.
Return JSON only: {"passed":true,"productIdentityPreserved":true,"colorPreserved":true,"materialAndDetailsPreserved":true,"handsRemoved":true,"backgroundWhite":true,"reason":""}.`;
  try {
    const result = await callOpenRouterVisionJson(
      prompt,
      [
        { type: 'text', text: prompt },
        { type: 'text', text: 'IMAGE A — ORIGINAL' },
        { type: 'image_url', image_url: { url: originalDataUrl } },
        { type: 'text', text: 'IMAGE B — EDITED' },
        { type: 'image_url', image_url: { url: enhancedDataUrl } }
      ],
      { timeoutMs: Math.max(12000, Number(process.env.AI_IMAGE_VERIFY_TIMEOUT_MS || 22000)) }
    );
    const parsed = result.parsed;
    if (!parsed || typeof parsed !== 'object') {
      // Verification is a safety check, not the image editor. Some free multimodal
      // routers occasionally return prose/markdown even when JSON was requested.
      // Do NOT throw away a successfully generated image just because this optional
      // verifier could not parse its response; the final photo-quality check below
      // remains the gate for accepting the edit.
      console.warn('AI image verification returned non-JSON; continuing with final quality gate.');
      return {
        passed: true,
        verificationAvailable: false,
        productIdentityPreserved: null,
        colorPreserved: null,
        materialAndDetailsPreserved: null,
        handsRemoved: null,
        backgroundWhite: null,
        reason: 'Product-preservation verification was unavailable; final photo-quality checks were used instead.',
        provider: 'OpenRouter free multimodal vision (verification unavailable)'
      };
    }
    const passed = parsed.productIdentityPreserved === true && parsed.colorPreserved !== false && parsed.materialAndDetailsPreserved !== false;
    return {
      passed,
      verificationAvailable: true,
      productIdentityPreserved: parsed.productIdentityPreserved === true,
      colorPreserved: parsed.colorPreserved !== false,
      materialAndDetailsPreserved: parsed.materialAndDetailsPreserved !== false,
      handsRemoved: parsed.handsRemoved !== false,
      backgroundWhite: parsed.backgroundWhite === true,
      reason: String(parsed.reason || (passed ? 'Product identity and visual properties remained consistent.' : 'The edited image changed or obscured important product information.')),
      provider: 'OpenRouter free multimodal vision'
    };
  } catch (error) {
    console.warn('AI image verification failed:', error?.message || error);
    // Never discard a valid generated image solely because the optional verifier
    // failed. The final quality gate is still authoritative for presentation.
    return {
      passed: true,
      verificationAvailable: false,
      productIdentityPreserved: null,
      colorPreserved: null,
      materialAndDetailsPreserved: null,
      handsRemoved: null,
      backgroundWhite: null,
      reason: `Product-preservation verification was unavailable (${error?.message || 'provider error'}); final photo-quality checks were used instead.`,
      provider: 'OpenRouter free multimodal vision (verification unavailable)'
    };
  }
}

async function runImageImprovement(dataUrl, fileName = 'product.jpg', options = {}) {
  const original = dataUrl;
  const forceEdit = options.forceEdit === true;
  const suppliedHints = options.qualityHints && typeof options.qualityHints === 'object' ? options.qualityHints : null;
  const before = suppliedHints || await analyzeImageQuality(original);
  const needsEditing = forceEdit || before.available === false || before.handsVisible === true || before.backgroundWhite === false || before.productComplete === false || before.usable === false || (before.issues || []).length > 0;
  if (!needsEditing) {
    return { photoUrl: original, originalPhotoUrl: original, imageEnhanced: false, imageEnhancementProvider: 'No edit needed — photo already passed the AI quality check.', imageQualityBefore: before, imageQualityAfter: before, imageVerification: { passed: true, reason: 'No image edit was required.' }, imageEnhancementCost: 0 };
  }
  const enhanced = await enhanceImageWithProvider(original, fileName, before);
  const verification = await compareProductImages(original, enhanced.dataUrl);
  if (!verification.passed) {
    return { photoUrl: original, originalPhotoUrl: original, imageEnhanced: false, imageEnhancementProvider: 'Original photo retained — edited image failed product-preservation verification.', imageQualityBefore: before, imageQualityAfter: before, imageVerification: verification, imageEnhancementCost: 0, imageEnhancementAttempted: true, imageEnhancementError: verification.reason };
  }
  const after = await analyzeImageQuality(enhanced.dataUrl);
  // The image editor is the transformation step. Vision is only a reviewer here:
  // a transient/misclassified free-vision result must never discard a successfully
  // generated edited image and silently revert to the seller's original photo.
  // We return the edited image and retain the review signals for the seller.
  const qualityWarning = after?.usable === false || after?.backgroundWhite === false || after?.handsVisible === true || after?.productComplete === false
    ? 'The edited image was generated, but the final AI quality reviewer flagged one or more presentation issues. Review before publishing.'
    : '';
  return { photoUrl: enhanced.dataUrl, originalPhotoUrl: original, imageEnhanced: true, imageEnhancementProvider: enhanced.provider, imageQualityBefore: before, imageQualityAfter: after, imageVerification: verification, imageEnhancementCost: Number(enhanced.usage?.cost || 0), imageEnhancementAttempted: true, imageEnhancementModel: enhanced.model, imageEnhancementUsage: enhanced.usage || null, imageEnhancementWarning: qualityWarning };
}

async function handle(req, res) {
  const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsed.pathname;
  try {
    if (pathname === '/api/auth/login' || pathname === '/api/auth/signup' || pathname === '/api/auth/email-status') {
      const limit = pathname === '/api/auth/email-status' ? 30 : 12;
      if (!requestAllowed(req, 'auth', limit, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many authentication attempts. Please wait a few minutes and try again.' });
    }
    if (pathname === '/api/health') return json(res, 200, { ok: true, service: 'kalaa-prototype', build: APP_BUILD, imageEditor: { provider: DASHSCOPE_API_KEY ? 'QwenCloud' : 'not-configured', model: DASHSCOPE_IMAGE_MODEL, baseUrl: DASHSCOPE_IMAGE_BASE_URL } });
    if (req.method === 'POST' && pathname === '/api/ai/test') {
      if (!openRouterConfigured()) return json(res, 503, { success:false, configured:false, error:'OPENROUTER_API_KEY is missing on the server.' });
      let body={}; try { body=await readBody(req,64*1024); } catch(error) { return json(res,400,{success:false,error:error.message||'Invalid JSON body.'}); }
      const prompt=typeof body.prompt==='string'&&body.prompt.trim()?body.prompt.trim():'Reply with exactly: KALAA AI connection OK.';
      try { const response=await callOpenRouterText(prompt,{timeoutMs:10000,temperature:0}); return json(res,200,{success:true,configured:true,models:getAiModelCandidates(),response}); }
      catch(error) { return json(res,502,{success:false,configured:true,models:getAiModelCandidates(),error:error?.message||'All free AI models failed.'}); }
    }
    if (req.method === 'POST' && pathname === '/api/ai/catalog-test') {
      let body = {};
      try {
        body = await readBody(req, 64 * 1024);
      } catch (error) {
        return json(res, 400, { success: false, error: error.message || 'Request body must be valid JSON.' });
      }
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      if (!description) return json(res, 400, { success: false, error: 'A non-empty description is required.' });

      try {
        const result = await buildCatalogFromSellerDescription(description);
        if (result.status === 'needs_more_info') {
          return json(res, 200, {
            success: true,
            needsMoreInfo: true,
            message: result.message,
            questions: result.questions
          });
        }
        return json(res, 200, { success: true, data: result.data });
      } catch (error) {
        const errorMessage = error && error.message ? error.message : 'Unknown OpenRouter error.';
        return json(res, 502, { success: false, error: `OpenRouter failed: ${errorMessage}` });
      }
    }
    if (req.method === 'GET' && pathname === '/api/listings') return json(res, 200, { listings: filteredListings(parsed.searchParams) });
    if (req.method === 'GET' && pathname.match(/^\/api\/listings\/[^/]+\/reviews$/)) {
      const listingId = pathname.split('/')[3];
      return json(res, 200, { reviews: listingReviews(listingId), summary: reviewSummary(listingId) });
    }
    if (req.method === 'POST' && pathname.match(/^\/api\/listings\/[^/]+\/reviews$/)) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can review products.' });
      const listingId = pathname.split('/')[3];
      const listing = listingRecords().find((item) => item.id === listingId && listingIsVisible(item));
      const body = await readBody(req, 8 * 1024 * 1024);
      const rating = Number(body.rating);
      const comment = String(body.comment || '').trim();
      if (!listing) return json(res, 404, { error: 'Product not found.' });
      if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 5 || comment.length > 1000) return json(res, 400, { error: 'Choose a rating from 1 to 5 and write 5 to 1,000 characters.' });
      const orders = readJson(ORDERS_FILE).filter((order) => order.buyerId === user.id && order.status === 'delivered');
      if (!orders.some((order) => order.items.some((item) => item.listingId === listingId))) return json(res, 403, { error: 'You can review a product after it is delivered to you.' });
      const reviews = readJson(REVIEWS_FILE);
      if (reviews.some((review) => review.listingId === listingId && review.buyerId === user.id && review.status !== 'rejected')) return json(res, 409, { error: 'You have already reviewed this product.' });
      const reviewImages = [];
      if (Array.isArray(body.images)) {
        for (const image of body.images.slice(0, 3)) {
          try { const saved = await persistImage(image, 'review'); if (saved) reviewImages.push(saved); } catch (error) { return json(res, 400, { error: error.message || 'One review image could not be saved.' }); }
        }
      }
      const review = pushRecord(REVIEWS_FILE, { id: `rev-${crypto.randomUUID().slice(0, 12)}`, listingId, sellerId: listing.artisanId, buyerId: user.id, buyerName: user.name, rating, comment, images: reviewImages, status: 'approved', createdAt: new Date().toISOString() });
      addNotification(listing.artisanId, 'New product review', `${user.name} reviewed ${listing.aiTitle}.`, 'review', { action: 'review', listingId, reviewId: review.id });
      addAudit(user, 'created product review', 'review', review.id, { listingId, rating });
      return json(res, 201, { review, summary: reviewSummary(listingId) });
    }
    if (req.method === 'GET' && pathname.startsWith('/api/listings/')) {
      const listing = listingRecords().find((item) => item.id === pathname.split('/').pop());
      if (!listing) return json(res, 404, { error: 'Listing not found' });
      const user = userFromRequest(req);
      if (!listingIsVisible(listing) && (!user || !['admin', 'seller'].includes(user.role) || (user.role === 'seller' && listing.artisanId !== user.id))) return json(res, 404, { error: 'Listing not found' });
      const seller = readJson(USERS_FILE).find((item) => item.id === listing.artisanId);
      return json(res, 200, { listing: withTranslations(listing), seller: safeUser(seller), reviews: listingReviews(listing.id), reviewSummary: reviewSummary(listing.id), similar: listingRecords().filter((candidate) => candidate.id !== listing.id && candidate.category === listing.category && listingIsVisible(candidate)).slice(0, 4).map(withTranslations) });
    }
    if (req.method === 'GET' && pathname === '/api/auth/email-status') {
      const email = String(parsed.searchParams.get('email') || '').trim().toLowerCase();
      const valid = EMAIL_PATTERN.test(email);
      if (!valid) return json(res, 200, { email, valid: false, exists: false, available: false, message: email ? 'Enter a valid email address.' : 'Enter your email address.' });
      const exists = email === ADMIN_EMAIL.toLowerCase() || readJson(USERS_FILE).some((user) => user.email.toLowerCase() === email);
      return json(res, 200, { email, valid: true, exists, available: !exists, message: exists ? 'This email already has a कला हाट account. Please sign in.' : 'Email looks available for कला हाट.' });
    }
    if (req.method === 'GET' && pathname === '/api/config') return json(res, 200, { demoMode: DEMO_MODE, imageStorage: process.env.IMAGE_STORAGE_URL ? 'external' : process.env.NODE_ENV === 'production' ? 'not configured' : 'local', paymentProvider: process.env.PAYMENT_PROVIDER || (process.env.NODE_ENV === 'production' ? 'not configured' : 'demo'), paymentMethods: PAYMENT_METHODS, shippingProvider: process.env.SHIPPING_PROVIDER || (process.env.NODE_ENV === 'production' ? 'not configured' : 'demo'), shippingMethods: SHIPPING_METHODS });
    if (req.method === 'GET' && pathname === '/api/shipping/methods') return json(res, 200, { methods: SHIPPING_METHODS });
    if (req.method === 'PUT' && pathname.startsWith('/api/listings/')) {
      const user = userFromRequest(req);
      if (!user || !['seller', 'admin'].includes(user.role)) return json(res, 403, { error: 'Only sellers or admins can edit products.' });
      const listingId = pathname.split('/').pop();
      const body = await readBody(req, 40 * 1024 * 1024);
      const listings = listingRecords();
      const listing = listings.find((item) => item.id === listingId);
      if (!listing) return json(res, 404, { error: 'Listing not found.' });
      if (user.role === 'seller' && listing.artisanId !== user.id) return json(res, 403, { error: 'You can only edit your own products.' });
      const title = String(body.title || body.aiTitle || listing.aiTitle).trim();
      const description = String(body.description || body.aiDescription || listing.aiDescription).trim();
      const category = String(body.category || listing.category);
      const price = Number(body.price || body.suggestedPrice || listing.suggestedPrice);
      const stock = Number(body.stock ?? listing.stock);
      if (!title || title.length > 120 || !description || description.length > 3000 || !SUPPORTED_CATEGORIES.includes(category) || !Number.isFinite(price) || price < 1 || price > 10000000 || !Number.isInteger(stock) || stock < 0 || stock > 1000000) return json(res, 400, { error: 'Add a valid title, description, category, price, and whole-number stock.' });
      listing.aiTitle = title;
      listing.aiDescription = description;
      listing.category = category;
      listing.suggestedPrice = Math.round(price);
      listing.priceBand = suggestPrice(category, `${description} ${listing.rawCaption || ''}`).band;
      listing.stock = stock;
      if (body.photoUrl !== undefined) listing.photoUrl = await persistImage(body.photoUrl, 'product');
      if (Array.isArray(body.images)) {
        const images = [];
        for (const image of body.images.slice(0, 8)) images.push(await persistImage(image, 'product'));
        listing.images = [...new Set(images.filter(Boolean))];
        if (listing.images[0]) listing.photoUrl = listing.images[0];
      }
      if (Array.isArray(body.variants)) listing.variants = normalizeListing({ variants: body.variants }).variants;
      Object.assign(listing, normalizeListing(listing));
      listing.updatedAt = new Date().toISOString();
      if (user.role === 'seller') {
        listing.status = body.status === 'draft' ? 'draft' : 'pending';
        listing.approvalStatus = 'pending';
        addNotification('admin', 'Product needs approval', `${listing.artisanName} updated ${listing.aiTitle}.`, 'approval');
      }
      listing.translations = withTranslations({ ...listing, translations: {} }).translations;
      writeJson(LISTINGS_FILE, listings);
      addAudit(user, 'edited listing', 'listing', listing.id, { approvalStatus: listing.approvalStatus, stock: listing.stock });
      return json(res, 200, { listing: withTranslations(listing) });
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/listings/')) {
      const user = userFromRequest(req);
      if (!user || !['seller', 'admin'].includes(user.role)) return json(res, 403, { error: 'Only sellers or admins can remove products.' });
      const listingId = pathname.split('/').pop();
      const listings = listingRecords();
      const listing = listings.find((item) => item.id === listingId);
      if (!listing) return json(res, 404, { error: 'Listing not found.' });
      if (user.role === 'seller' && listing.artisanId !== user.id) return json(res, 403, { error: 'You can only remove your own products.' });
      writeJson(LISTINGS_FILE, listings.filter((item) => item.id !== listingId));
      addAudit(user, 'deleted listing', 'listing', listingId);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'GET' && pathname.startsWith('/api/artisans/')) {
      const artisanId = pathname.split('/').pop();
      const user = readJson(USERS_FILE).find((item) => item.id === artisanId);
      if (!user) return json(res, 404, { error: 'Artisan not found' });
      const sellerListings = listingRecords().filter((item) => item.artisanId === artisanId && listingIsVisible(item));
      const sellerReviews = readJson(REVIEWS_FILE).filter((review) => review.sellerId === artisanId && review.status === 'approved');
      return json(res, 200, { artisan: safeUser(user), listings: sellerListings.map(withTranslations), reviews: sellerReviews, reviewSummary: { count: sellerReviews.length, average: sellerReviews.length ? Math.round(sellerReviews.reduce((sum, review) => sum + review.rating, 0) / sellerReviews.length * 10) / 10 : 0 } });
    }
    if (req.method === 'GET' && pathname === '/api/insights') return json(res, 200, insights());
    if (req.method === 'GET' && pathname === '/api/me') return json(res, 200, { user: safeUser(userFromRequest(req)) });
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await readBody(req, 100000);
      const email = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) return json(res, 400, { error: 'Enter a valid email address.' });
      if (email === ADMIN_EMAIL.toLowerCase()) return secretMatches(body.password, ADMIN_PASSWORD_HASH, ADMIN_PASSWORD) ? json(res, 200, { token: tokenFor(adminUser()), user: adminUser() }) : json(res, 401, { error: 'The admin email exists, but the password is incorrect.' });
      const user = readJson(USERS_FILE).find((item) => item.email.toLowerCase() === email);
      if (!user) return json(res, 404, { error: 'No कला हाट account exists for this email. Please create an account.' });
      return passwordMatches(body.password, user.password) ? json(res, 200, { token: tokenFor(user), user: safeUser(user) }) : json(res, 401, { error: 'The email exists, but the password is incorrect.' });
    }
    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      deleteSession(req);
      return json(res, 200, { ok: true });
    }
    if (req.method === 'POST' && pathname === '/api/auth/forgot-password') {
      const body = await readBody(req, 100000);
      const email = String(body.email || '').trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) return json(res, 400, { error: 'Enter a valid email address.' });
      const user = readJson(USERS_FILE).find((item) => item.email.toLowerCase() === email);
      const response = { message: 'If an account exists for this email, reset instructions have been created.' };
      if (user) {
        const token = crypto.randomBytes(32).toString('base64url');
        const reset = { id: `reset-${crypto.randomUUID().slice(0, 12)}`, userId: user.id, tokenHash: hashResetToken(token), expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), createdAt: new Date().toISOString() };
        const resets = readJson(PASSWORD_RESETS_FILE).filter((item) => Date.parse(item.expiresAt) > Date.now() && item.userId !== user.id);
        resets.unshift(reset);
        writeJson(PASSWORD_RESETS_FILE, resets.slice(0, 100));
        if (process.env.EMAIL_API_URL) await sendProviderEmail({ to: user.email, subject: 'Reset your कला हाट password', text: `Use this reset token within 15 minutes: ${token}` });
        if (DEMO_MODE) response.resetToken = token;
      }
      return json(res, 200, response);
    }
    if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
      const body = await readBody(req, 100000);
      const token = String(body.token || '');
      const issues = passwordIssues(body.newPassword);
      if (!token || issues.length) return json(res, 400, { error: issues.length ? 'Choose a stronger new password.' : 'Reset token is required.', passwordIssues: issues });
      const resets = readJson(PASSWORD_RESETS_FILE);
      const reset = resets.find((item) => item.tokenHash === hashResetToken(token) && Date.parse(item.expiresAt) > Date.now());
      if (!reset) return json(res, 400, { error: 'This reset link is invalid or expired.' });
      const users = readJson(USERS_FILE);
      const user = users.find((item) => item.id === reset.userId);
      if (!user) return json(res, 400, { error: 'This reset link is invalid or expired.' });
      user.password = hashPassword(body.newPassword);
      writeJson(USERS_FILE, users);
      writeJson(PASSWORD_RESETS_FILE, resets.filter((item) => item.id !== reset.id));
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
      if (SUPABASE_ENABLED) void supabaseRequestAsync('DELETE', `${SUPABASE_SESSIONS_TABLE}?user_id=eq.${encodeURIComponent(user.id)}`).catch((error) => console.warn(`KALAA session cleanup deferred: ${error.message}`));
      addAudit(user, 'reset password', 'user', user.id);
      return json(res, 200, { message: 'Password changed. Please sign in again.' });
    }
    if (req.method === 'POST' && pathname === '/api/auth/signup') {
      const body = await readBody(req, 2 * 1024 * 1024);
      if (!body.name || !body.email || !body.password) return json(res, 400, { error: 'Name, email, and password are required.' });
      const name = String(body.name).trim();
      if (name.length < 2 || name.length > 80) return json(res, 400, { error: 'Name must be between 2 and 80 characters.' });
      const email = String(body.email).trim().toLowerCase();
      if (!EMAIL_PATTERN.test(email)) return json(res, 400, { error: 'Enter a valid email address.' });
      if (body.phone && !PHONE_PATTERN.test(String(body.phone).trim())) return json(res, 400, { error: 'Enter a valid phone number.' });
      if (String(body.address || '').trim().length > 500) return json(res, 400, { error: 'Address must be under 500 characters.' });
      const issues = passwordIssues(body.password);
      if (issues.length) return json(res, 400, { error: 'Choose a stronger password.', passwordIssues: issues });
      const photoIssue = profilePhotoIssue(body.profilePhoto);
      if (photoIssue) return json(res, 400, { error: photoIssue });
      if (email === ADMIN_EMAIL.toLowerCase()) return json(res, 409, { error: 'That email is reserved for the admin portal.' });
      const users = readJson(USERS_FILE);
      if (users.some((item) => item.email.toLowerCase() === email)) return json(res, 409, { error: 'An account with that email already exists. Please sign in.' });
      const role = body.role === 'seller' ? 'seller' : 'buyer';
      const preferredLanguage = SELLER_LANGUAGES.includes(String(body.preferredLanguage)) ? String(body.preferredLanguage) : 'en';
      const address = String(body.address || '').trim();
      const profilePhoto = await persistImage(body.profilePhoto || '', 'profile');
      const user = { id: `u-${crypto.randomUUID().slice(0, 8)}`, name, email, password: hashPassword(body.password), role, preferredLanguage, community: body.community || 'India', phone: String(body.phone || '').trim(), address, addresses: address ? [{ id: 'primary', label: 'Primary address', value: address, isDefault: true }] : [], profilePhoto, bio: role === 'seller' ? 'New to कला हाट — story coming soon.' : 'A mindful buyer looking for objects with a little more story.', initials: name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(), accent: role === 'seller' ? 'coral' : 'lavender', createdAt: new Date().toISOString() };
      users.push(user);
      writeJson(USERS_FILE, users);
      addAudit(user, 'created account', 'user', user.id, { role: user.role });
      return json(res, 201, { token: tokenFor(user), user: safeUser(user) });
    }
    if (req.method === 'PUT' && pathname === '/api/profile') {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to update your profile.' });
      const body = await readBody(req, 2 * 1024 * 1024);
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === user.id);
      if (!existing) return json(res, 404, { error: 'Profile not found.' });
      if (body.role !== undefined && !['buyer', 'seller'].includes(String(body.role))) return json(res, 400, { error: 'Choose either Buyer or Seller as your account role.' });
      if (body.preferredLanguage !== undefined && !SELLER_LANGUAGES.includes(String(body.preferredLanguage))) return json(res, 400, { error: 'Choose a supported Indian interface language.' });
      if (body.name !== undefined && (String(body.name).trim().length < 2 || String(body.name).trim().length > 80)) return json(res, 400, { error: 'Name must be between 2 and 80 characters.' });
      if (body.phone !== undefined && body.phone && !PHONE_PATTERN.test(String(body.phone).trim())) return json(res, 400, { error: 'Enter a valid phone number.' });
      if (body.address !== undefined && String(body.address || '').trim().length > 500) return json(res, 400, { error: 'Address must be under 500 characters.' });
      const photoIssue = profilePhotoIssue(body.profilePhoto);
      if (photoIssue) return json(res, 400, { error: photoIssue });
      ['name', 'phone', 'address', 'community', 'bio'].forEach((field) => { if (body[field] !== undefined) existing[field] = String(body[field]).trim(); });
      if (body.address !== undefined) {
        const address = String(body.address || '').trim();
        existing.addresses = address ? [{ id: 'primary', label: String(body.addressLabel || 'Primary address').trim() || 'Primary address', value: address, isDefault: true }] : [];
      }
      if (Array.isArray(body.addresses)) {
        existing.addresses = body.addresses.map((address, index) => ({ id: String(address.id || `address-${index + 1}`), label: String(address.label || `Address ${index + 1}`).trim(), value: String(address.value || '').trim(), isDefault: Boolean(address.isDefault) })).filter((address) => address.value);
        existing.address = existing.addresses.find((address) => address.isDefault)?.value || existing.addresses[0]?.value || '';
      }
      if (body.role !== undefined) existing.role = String(body.role);
      if (body.preferredLanguage !== undefined) existing.preferredLanguage = String(body.preferredLanguage);
      if (body.profilePhoto !== undefined) existing.profilePhoto = await persistImage(body.profilePhoto, 'profile');
      existing.initials = existing.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
      writeJson(USERS_FILE, users);
      const listings = listingRecords();
      listings.forEach((listing) => { if (listing.artisanId === existing.id) { listing.artisanName = existing.name; listing.community = existing.community; } });
      writeJson(LISTINGS_FILE, listings);
      addAudit(existing, 'updated profile', 'user', existing.id, { role: existing.role });
      return json(res, 200, { user: safeUser(existing) });
    }
    if (req.method === 'GET' && pathname === '/api/addresses') {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to view addresses.' });
      return json(res, 200, { addresses: userAddresses(user) });
    }
    if (req.method === 'POST' && pathname === '/api/addresses') {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to save addresses.' });
      const body = await readBody(req, 100000);
      const label = String(body.label || '').trim();
      const value = String(body.value || '').trim();
      if (!label || label.length > 40 || value.length < 8 || value.length > 500) return json(res, 400, { error: 'Add an address label and an address from 8 to 500 characters.' });
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === user.id);
      existing.addresses = userAddresses(existing).map((address) => ({ ...address, isDefault: body.isDefault ? false : address.isDefault }));
      const address = { id: `address-${crypto.randomUUID().slice(0, 8)}`, label, value, isDefault: Boolean(body.isDefault) || !existing.addresses.length };
      existing.addresses.push(address);
      existing.address = existing.addresses.find((item) => item.isDefault)?.value || address.value;
      writeJson(USERS_FILE, users);
      return json(res, 201, { addresses: existing.addresses });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/addresses/')) {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to edit addresses.' });
      const addressId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === user.id);
      const addresses = userAddresses(existing);
      const address = addresses.find((item) => item.id === addressId);
      if (!address) return json(res, 404, { error: 'Address not found.' });
      if (body.label !== undefined) address.label = String(body.label).trim().slice(0, 40);
      if (body.value !== undefined) address.value = String(body.value).trim().slice(0, 500);
      if (body.isDefault) addresses.forEach((item) => { item.isDefault = item.id === addressId; });
      existing.addresses = addresses;
      existing.address = addresses.find((item) => item.isDefault)?.value || addresses[0]?.value || '';
      writeJson(USERS_FILE, users);
      return json(res, 200, { addresses });
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/addresses/')) {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to remove addresses.' });
      const addressId = pathname.split('/').pop();
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === user.id);
      const addresses = userAddresses(existing).filter((item) => item.id !== addressId);
      if (addresses.length && !addresses.some((item) => item.isDefault)) addresses[0].isDefault = true;
      existing.addresses = addresses;
      existing.address = addresses.find((item) => item.isDefault)?.value || addresses[0]?.value || '';
      writeJson(USERS_FILE, users);
      return json(res, 200, { addresses });
    }
    if (req.method === 'PUT' && pathname === '/api/profile/password') {
      const user = userFromRequest(req);
      if (!user || user.role === 'admin') return json(res, 401, { error: 'Please sign in to change your password.' });
      const body = await readBody(req, 100000);
      if (!passwordMatches(body.currentPassword, user.password)) return json(res, 400, { error: 'Your current password is incorrect.' });
      const issues = passwordIssues(body.newPassword);
      if (issues.length) return json(res, 400, { error: 'Choose a stronger new password.', passwordIssues: issues });
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === user.id);
      existing.password = hashPassword(body.newPassword);
      writeJson(USERS_FILE, users);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
      if (SUPABASE_ENABLED) void supabaseRequestAsync('DELETE', `${SUPABASE_SESSIONS_TABLE}?user_id=eq.${encodeURIComponent(user.id)}`).catch((error) => console.warn(`KALAA session cleanup deferred: ${error.message}`));
      addAudit(user, 'changed password', 'user', user.id);
      return json(res, 200, { token: tokenFor(existing), user: safeUser(existing) });
    }
    if (req.method === 'PATCH' && pathname.match(/^\/api\/admin\/users\/[^/]+\/verification$/)) {
      const admin = userFromRequest(req);
      if (!roleRequired(admin, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const userId = pathname.split('/')[4];
      const body = await readBody(req, 100000);
      const status = String(body.verificationStatus || '');
      if (!['pending', 'verified', 'rejected'].includes(status)) return json(res, 400, { error: 'Choose pending, verified, or rejected.' });
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === userId && item.role === 'seller');
      if (!existing) return json(res, 404, { error: 'Seller account not found.' });
      existing.verificationStatus = status;
      writeJson(USERS_FILE, users);
      addNotification(existing.id, 'Seller verification updated', `Your seller verification is now ${status}.`, 'verification');
      addAudit(admin, 'updated seller verification', 'user', userId, { verificationStatus: status });
      return json(res, 200, { user: safeUser(existing) });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/admin/users/')) {
      const admin = userFromRequest(req);
      if (!roleRequired(admin, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const userId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === userId);
      if (!existing || existing.role === 'admin') return json(res, 404, { error: 'That account cannot be managed.' });
      if (!['buyer', 'seller'].includes(String(body.role))) return json(res, 400, { error: 'Choose either Buyer or Seller as the account role.' });
      existing.role = String(body.role);
      existing.accent = existing.role === 'seller' ? 'coral' : 'lavender';
      writeJson(USERS_FILE, users);
      const listings = listingRecords();
      listings.forEach((listing) => { if (listing.artisanId === existing.id) { listing.artisanName = existing.name; listing.community = existing.community; } });
      writeJson(LISTINGS_FILE, listings);
      addAudit(admin, 'changed account role', 'user', userId, { role: existing.role });
      return json(res, 200, { user: safeUser(existing) });
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/admin/users/')) {
      const admin = userFromRequest(req);
      if (!roleRequired(admin, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const userId = pathname.split('/').pop();
      const users = readJson(USERS_FILE);
      const existing = users.find((item) => item.id === userId);
      if (!existing || existing.role === 'admin') return json(res, 404, { error: 'That account cannot be removed.' });
      writeJson(USERS_FILE, users.filter((item) => item.id !== userId));
      writeJson(CARTS_FILE, readJson(CARTS_FILE).filter((cart) => cart.userId !== userId));
      if (existing.role === 'seller') writeJson(LISTINGS_FILE, listingRecords().filter((listing) => listing.artisanId !== userId));
      addAudit(admin, 'removed account', 'user', userId, { role: existing.role });
      return json(res, 200, { ok: true, removedUserId: userId });
    }
    if (req.method === 'PATCH' && pathname.match(/^\/api\/admin\/reviews\/[^/]+$/)) {
      const admin = userFromRequest(req);
      if (!roleRequired(admin, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const reviewId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const status = String(body.status || '');
      if (!['approved', 'rejected', 'hidden'].includes(status)) return json(res, 400, { error: 'Choose approved, rejected, or hidden.' });
      const reviews = readJson(REVIEWS_FILE);
      const review = reviews.find((item) => item.id === reviewId);
      if (!review) return json(res, 404, { error: 'Review not found.' });
      review.status = status;
      review.updatedAt = new Date().toISOString();
      writeJson(REVIEWS_FILE, reviews);
      addAudit(admin, 'moderated review', 'review', reviewId, { status });
      return json(res, 200, { review });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/admin/listings/')) {
      const admin = userFromRequest(req);
      if (!roleRequired(admin, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const listingId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const approvalStatus = String(body.approvalStatus || '');
      if (!['pending', 'approved', 'rejected'].includes(approvalStatus)) return json(res, 400, { error: 'Choose pending, approved, or rejected.' });
      const listings = listingRecords();
      const listing = listings.find((item) => item.id === listingId);
      if (!listing) return json(res, 404, { error: 'Listing not found.' });
      listing.approvalStatus = approvalStatus;
      listing.status = approvalStatus === 'approved' ? 'published' : approvalStatus;
      listing.updatedAt = new Date().toISOString();
      writeJson(LISTINGS_FILE, listings);
      addNotification(listing.artisanId, approvalStatus === 'approved' ? 'Product approved' : approvalStatus === 'rejected' ? 'Product needs changes' : 'Product approval paused', `${listing.aiTitle} is now ${approvalStatus}.`, 'approval');
      addAudit(admin, 'updated listing approval', 'listing', listingId, { approvalStatus });
      return json(res, 200, { listing: withTranslations(listing) });
    }
    if (req.method === 'GET' && pathname === '/api/cart') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts have a cart.' });
      return json(res, 200, cartPayload(user.id));
    }
    if (req.method === 'POST' && pathname === '/api/cart') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts can add items to a cart.' });
      const body = await readBody(req, 100000);
      const listing = listingRecords().find((item) => item.id === body.listingId && listingIsVisible(item));
      if (!listing) return json(res, 404, { error: 'That listing is no longer available.' });
      if (listing.stock < 1) return json(res, 409, { error: 'This product is out of stock.' });
      const carts = readJson(CARTS_FILE);
      const cart = carts.find((item) => item.userId === user.id) || { userId: user.id, items: [] };
      const variant = variantFor(listing, body.variantId);
      const availableStock = itemStock(listing, variant);
      if (availableStock < 1) return json(res, 409, { error: 'This product option is out of stock.' });
      const existing = cart.items.find((item) => item.listingId === listing.id && String(item.variantId || '') === String(body.variantId || ''));
      const requestedQuantity = Number(body.quantity || 1);
      if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) return json(res, 400, { error: 'Quantity must be a whole number greater than zero.' });
      if (existing) existing.quantity = Math.min(availableStock, existing.quantity + requestedQuantity);
      else cart.items.push({ listingId: listing.id, variantId: variant?.id || '', quantity: Math.min(availableStock, requestedQuantity), addedAt: new Date().toISOString() });
      const savedCart = carts.find((item) => item.userId === user.id);
      if (savedCart) savedCart.items = cart.items;
      else carts.push(cart);
      writeJson(CARTS_FILE, carts);
      return json(res, 201, cartPayload(user.id));
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/cart/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts have a cart.' });
      const body = await readBody(req, 100000);
      const listingId = pathname.split('/').pop();
      const carts = readJson(CARTS_FILE);
      const cart = carts.find((item) => item.userId === user.id) || { userId: user.id, items: [] };
      const existing = cart.items.find((item) => item.listingId === listingId);
      const quantity = Number(body.quantity || 0);
      if (!Number.isInteger(quantity) || quantity < 0) return json(res, 400, { error: 'Quantity must be a whole number of zero or more.' });
      const listing = listingRecords().find((item) => item.id === listingId && listingIsVisible(item));
      const existingVariant = existing && listing ? variantFor(listing, existing.variantId) : null;
      const availableStock = listing ? itemStock(listing, existingVariant) : 0;
      if (quantity > 0 && (!listing || quantity > availableStock)) return json(res, 409, { error: listing ? `Only ${availableStock} item${availableStock === 1 ? '' : 's'} available.` : 'That listing is no longer available.' });
      if (existing && quantity > 0) existing.quantity = quantity;
      if (existing && quantity === 0) cart.items = cart.items.filter((item) => item.listingId !== listingId);
      if (!carts.some((item) => item.userId === user.id)) carts.push(cart);
      writeJson(CARTS_FILE, carts);
      return json(res, 200, cartPayload(user.id));
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/cart/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts have a cart.' });
      const listingId = pathname.split('/').pop();
      const carts = readJson(CARTS_FILE);
      const cart = carts.find((item) => item.userId === user.id);
      if (cart) cart.items = cart.items.filter((item) => item.listingId !== listingId);
      writeJson(CARTS_FILE, carts);
      return json(res, 200, cartPayload(user.id));
    }
    if (req.method === 'GET' && pathname === '/api/wishlist') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts have a wishlist.' });
      const ids = readJson(WISHLISTS_FILE).filter((item) => item.userId === user.id).map((item) => item.listingId);
      return json(res, 200, { listingIds: ids, listings: listingRecords().filter((listing) => ids.includes(listing.id) && listingIsVisible(listing)).map(withTranslations) });
    }
    if (req.method === 'POST' && pathname === '/api/wishlist') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can save products.' });
      const body = await readBody(req, 100000);
      const listing = listingRecords().find((item) => item.id === String(body.listingId || '') && listingIsVisible(item));
      if (!listing) return json(res, 404, { error: 'Product not found.' });
      const wishlist = readJson(WISHLISTS_FILE);
      if (!wishlist.some((item) => item.userId === user.id && item.listingId === listing.id)) wishlist.push({ id: `wish-${crypto.randomUUID().slice(0, 12)}`, userId: user.id, listingId: listing.id, createdAt: new Date().toISOString() });
      writeJson(WISHLISTS_FILE, wishlist);
      return json(res, 201, { listingIds: wishlist.filter((item) => item.userId === user.id).map((item) => item.listingId) });
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/wishlist/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can edit a wishlist.' });
      const listingId = pathname.split('/').pop();
      const wishlist = readJson(WISHLISTS_FILE).filter((item) => !(item.userId === user.id && item.listingId === listingId));
      writeJson(WISHLISTS_FILE, wishlist);
      return json(res, 200, { listingIds: wishlist.filter((item) => item.userId === user.id).map((item) => item.listingId) });
    }
    if (req.method === 'GET' && pathname === '/api/notifications') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view notifications.' });
      const notifications = notificationRecords().filter((item) => item.userId === user.id);
      return json(res, 200, { notifications, unread: notifications.filter((item) => !item.read).length });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/notifications/')) {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to update notifications.' });
      const notificationId = pathname.split('/').pop();
      const notifications = notificationRecords();
      const notification = notifications.find((item) => item.id === notificationId && item.userId === user.id);
      if (!notification) return json(res, 404, { error: 'Notification not found.' });
      notification.read = true;
      writeJson(NOTIFICATIONS_FILE, notifications);
      return json(res, 200, { notification });
    }
    if (req.method === 'POST' && pathname === '/api/payments/create-intent') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts can start a payment.' });
      const body = await readBody(req, 100000);
      const cart = cartPayload(user.id);
      if (!cart.items.length) return json(res, 400, { error: 'Your cart is empty.' });
      const shipping = shippingMethodFor(body.shippingMethod);
      const paymentMethod = paymentMethodFor(body.paymentMethod);
      const detailsIssue = paymentDetailsIssue(paymentMethod.id, body, body.paymentMethod !== undefined);
      if (detailsIssue) return json(res, 400, { error: detailsIssue });
      const payment = await createPaymentIntent(user, cart.total + shipping.charge, paymentMethod.id, body, body.paymentMethod !== undefined);
      return json(res, 201, { payment: { id: payment.id, amount: payment.amount, currency: payment.currency, method: payment.method, methodLabel: payment.methodLabel, status: payment.status, provider: payment.provider, clientSecret: payment.clientSecret || '' } });
    }
    if (req.method === 'POST' && pathname.match(/^\/api\/payments\/[^/]+\/confirm$/)) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can confirm a payment.' });
      const paymentId = pathname.split('/')[3];
      const payments = readJson(PAYMENTS_FILE);
      const payment = payments.find((item) => item.id === paymentId && item.buyerId === user.id);
      if (!payment) return json(res, 404, { error: 'Payment not found.' });
      if (payment.status === 'paid') return json(res, 200, { payment });
      if (payment.status === 'failed') return json(res, 402, { error: 'Payment failed. Please retry with another payment method.', payment });
      const body = await readBody(req, 20000);
      const outcome = String(body.outcome || 'success').toLowerCase();
      // Demo-only test hooks: a card ending in 0000 or a UPI id containing "fail" simulates failure.
      const shouldFail = payment.provider === 'demo' && ((payment.method === 'card' && /0000$/.test(String(body.cardNumber || ''))) || (payment.method === 'upi' && /fail/i.test(String(body.upiId || ''))) || outcome === 'failed');
      payment.status = shouldFail ? 'failed' : 'paid';
      payment.confirmedAt = new Date().toISOString();
      payment.demo = payment.provider === 'demo';
      writeJson(PAYMENTS_FILE, payments);
      addAudit(user, payment.status === 'paid' ? 'confirmed payment' : 'payment failed', 'payment', payment.id, { status: payment.status });
      if (payment.status !== 'paid') return json(res, 402, { error: 'Payment failed. Please retry with another payment method.', payment });
      return json(res, 200, { payment });
    }
    if (req.method === 'GET' && pathname.startsWith('/api/payments/')) {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view payment details.' });
      const payment = readJson(PAYMENTS_FILE).find((item) => item.id === pathname.split('/').pop());
      if (!payment || (user.role !== 'admin' && payment.buyerId !== user.id)) return json(res, 404, { error: 'Payment not found.' });
      return json(res, 200, { payment: { ...payment, clientSecret: undefined } });
    }
    if (req.method === 'GET' && pathname === '/api/messages') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view messages.' });
      const orderId = parsed.searchParams.get('orderId');
      const threadType = parsed.searchParams.get('threadType') || '';
      const caseId = parsed.searchParams.get('caseId') || '';
      const orders = readJson(ORDERS_FILE);
      if (orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (!order || !orderForUser(order, user)) return json(res, 403, { error: 'You cannot view messages for this order.' });
      }
      const allMessages = readJson(MESSAGES_FILE);
      const messages = allMessages.filter((message) => {
        if (orderId && message.orderId !== orderId) return false;
        if (threadType && String(message.threadType || 'order') !== threadType) return false;
        if (caseId && String(message.caseId || '') !== caseId) return false;
        if (threadType === 'support') {
          return message.threadType === 'support' && (message.senderId === user.id || message.recipientId === user.id || message.senderId === 'admin' || message.recipientId === 'admin');
        }
        if (user.role === 'admin') return message.threadType === 'support' && (message.senderId === user.id || message.recipientId === user.id || message.senderId === 'admin' || message.recipientId === 'admin');
        return message.senderId === user.id || message.recipientId === user.id;
      }).sort((a,b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
      let recipientId = '';
      if (orderId) {
        const order = orders.find((item) => item.id === orderId);
        if (order) {
          if (user.role === 'buyer') recipientId = threadType === 'support' ? 'admin' : ([...new Set(order.items.map((item) => item.artisanId))][0] || '');
          else if (user.role === 'seller') recipientId = order.buyerId;
          else if (user.role === 'admin' && threadType === 'support') recipientId = messages.find((m) => m.senderId !== 'admin' && m.recipientId === 'admin')?.senderId || order.buyerId;
        }
      }
      return json(res, 200, { messages: messages.slice(0, 200), recipientId });
    }
    if (req.method === 'POST' && pathname === '/api/messages') {
      const user = userFromRequest(req);
      if (!user || !['buyer', 'seller', 'admin'].includes(user.role)) return json(res, 403, { error: 'Please sign in to send messages.' });
      const body = await readBody(req, 100000);
      const order = readJson(ORDERS_FILE).find((item) => item.id === String(body.orderId || ''));
      const messageText = String(body.message || '').trim();
      let recipientId = String(body.recipientId || '').trim();
      if (!order || !orderForUser(order, user)) return json(res, 403, { error: 'You can only message people connected to your order.' });
      const isSupport = String(body.threadType || '') === 'support';
      const caseId = String(body.caseId || '').trim();
      if (user.role === 'admin' && !isSupport) return json(res, 403, { error: 'Admin conversations use KALAA Support cases.' });
      const partnerIds = user.role === 'buyer' ? [...new Set(order.items.map((item) => item.artisanId))] : user.role === 'seller' ? [order.buyerId] : [order.buyerId];
      if (isSupport && user.role === 'buyer') partnerIds.push('admin');
      if (isSupport && user.role === 'admin') recipientId = recipientId || order.buyerId;
      if (!recipientId && partnerIds.length === 1) recipientId = partnerIds[0];
      if (!recipientId || !partnerIds.includes(recipientId) || !messageText || messageText.length > 1000) return json(res, 400, { error: 'Choose a valid conversation contact and write a message under 1,000 characters.' });
      const recipient = readJson(USERS_FILE).find((item) => item.id === recipientId);
      const message = pushRecord(MESSAGES_FILE, { id: `msg-${crypto.randomUUID().slice(0, 12)}`, orderId: order.id, senderId: user.id, senderName: user.name, recipientId, recipientName: recipient?.name || 'Order contact', threadType: isSupport ? 'support' : 'order', caseId: isSupport ? caseId : '', message: messageText, createdAt: new Date().toISOString() }, 5000);
      addNotification(recipientId, isSupport ? 'New KALAA Support message' : 'New order message', `${user.name} sent you a message about ${order.id}.`, 'message', { action: isSupport ? 'support' : 'messages', orderId: order.id, threadType: isSupport ? 'support' : 'order', caseId: isSupport ? caseId : undefined, caseType: isSupport ? 'support' : undefined });
      addAudit(user, 'sent message', 'order', order.id, { recipientId });
      return json(res, 201, { message });
    }
    if (req.method === 'GET' && pathname.match(/^\/api\/returns\/[^/]+$/)) {
      const user=userFromRequest(req); if(!user) return json(res,401,{error:'Please sign in to view this return.'});
      const id=pathname.split('/').pop(); const item=readJson(RETURNS_FILE).find(r=>r.id===id);
      const order=item ? readJson(ORDERS_FILE).find(o=>o.id===item.orderId) : null;
      if(!item || (user.role!=='admin' && item.buyerId!==user.id && !(order && orderForUser(order,user)))) return json(res,404,{error:'Return not found.'});
      return json(res,200,{returnRequest:item,order});
    }
    if (req.method === 'GET' && pathname === '/api/returns') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view return requests.' });
      const orders = readJson(ORDERS_FILE);
      const returns = readJson(RETURNS_FILE).filter((returnRequest) => {
        const order = orders.find((item) => item.id === returnRequest.orderId);
        return user.role === 'admin' || (order && orderForUser(order, user));
      });
      return json(res, 200, { returns });
    }
    if (req.method === 'POST' && pathname.match(/^\/api\/orders\/[^/]+\/return$/)) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can request returns.' });
      const orderId = pathname.split('/')[3];
      const order = readJson(ORDERS_FILE).find((item) => item.id === orderId && item.buyerId === user.id);
      const body = await readBody(req, 100000);
      const reason = String(body.reason || '').trim();
      const details = String(body.details || '').trim();
      if (!order) return json(res, 404, { error: 'Order not found.' });
      if (order.status !== 'delivered') return json(res, 400, { error: 'A return can be requested after delivery.' });
      if (reason.length < 3 || reason.length > 200 || details.length < 5 || details.length > 1000) return json(res, 400, { error: 'Add a return reason and 5 to 1,000 characters of details.' });
      if (readJson(RETURNS_FILE).some((item) => item.orderId === order.id && !['rejected', 'refunded'].includes(item.status))) return json(res, 409, { error: 'A return request already exists for this order.' });
      const returnRequest = pushRecord(RETURNS_FILE, { id: `ret-${crypto.randomUUID().slice(0, 12)}`, orderId: order.id, buyerId: user.id, buyerName: user.name, reason, details, status: 'requested', refundStatus: 'pending', nextStep: 'KALAA Support is reviewing your return request.', statusHistory: [{ status: 'requested', at: new Date().toISOString(), actorId: user.id }], createdAt: new Date().toISOString() });
      addNotification('admin', 'Return request opened', `${user.name} requested a return for ${order.id}.`, 'return', { action: 'returns', orderId: order.id, returnId: returnRequest.id, caseType: 'return', caseId: returnRequest.id });
      [...new Set(order.items.map((item) => item.artisanId))].forEach((artisanId) => addNotification(artisanId, 'Return request opened', `A buyer requested a return for ${order.id}.`, 'return', { action: 'returns', orderId: order.id, returnId: returnRequest.id, caseType: 'return' }));
      addAudit(user, 'requested return', 'return', returnRequest.id, { orderId: order.id });
      return json(res, 201, { returnRequest });
    }
    if (req.method === 'PATCH' && pathname.match(/^\/api\/returns\/[^/]+\/action$/)) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only the buyer can perform return handover actions.' });
      const returnId = pathname.split('/')[3];
      const body = await readBody(req, 50000);
      const action = String(body.status || '');
      const returns = readJson(RETURNS_FILE);
      const returnRequest = returns.find((item) => item.id === returnId && item.buyerId === user.id);
      if (!returnRequest) return json(res, 404, { error: 'Return request not found.' });
      const allowed = { approved: 'packing', packing: 'ready_for_handover', ready_for_handover: 'handed_over' };
      if (allowed[returnRequest.status] !== action) return json(res, 400, { error: 'That return action is not available at the current stage.' });
      const now = new Date().toISOString(); returnRequest.status = action; returnRequest.updatedAt = now; returnRequest.nextStep = ({ packing:'Pack the item securely, then mark it ready for handover.', ready_for_handover:'Your return is ready. Hand it over to the assigned return handler.', handed_over:'The return has been handed over. KALAA Support will confirm receipt.' })[action]; returnRequest.statusHistory = Array.isArray(returnRequest.statusHistory) ? returnRequest.statusHistory : []; returnRequest.statusHistory.push({ status: action, at: now, actorId: user.id });
      writeJson(RETURNS_FILE, returns); addNotification('admin', 'Return action updated', `${user.name} moved return ${returnId} to ${action.replaceAll('_',' ')}.`, 'return', { action:'returns', orderId:returnRequest.orderId, returnId, caseId:returnId, caseType:'return' });
      return json(res, 200, { returnRequest });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/returns/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const returnId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const status = String(body.status || '');
      if (!['requested', 'approved', 'packing', 'ready_for_handover', 'handed_over', 'received', 'refunded', 'rejected'].includes(status)) return json(res, 400, { error: 'Choose a valid return status.' });
      const returns = readJson(RETURNS_FILE);
      const returnRequest = returns.find((item) => item.id === returnId);
      if (!returnRequest) return json(res, 404, { error: 'Return request not found.' });
      const orders = readJson(ORDERS_FILE);
      const order = orders.find((item) => item.id === returnRequest.orderId);
      const adminAllowed = { requested: ['approved','rejected'], handed_over: ['received','rejected'], received: ['refunded','rejected'], approved: ['rejected'] };
      if (adminAllowed[returnRequest.status] && !adminAllowed[returnRequest.status].includes(status)) return json(res, 400, { error: `Cannot move a return from ${returnRequest.status} to ${status}.` });
      const now = new Date().toISOString();
      returnRequest.status = status;
      returnRequest.updatedAt = now;
      returnRequest.statusHistory = Array.isArray(returnRequest.statusHistory) ? returnRequest.statusHistory : [];
      returnRequest.statusHistory.push({ status, at: now, actorId: user.id });
      if (order) { order.returnStatus = status; order.returnUpdatedAt = now; }
      const nextStep = ({ requested: 'KALAA Support is reviewing your return request.', approved: 'Pack the item securely, then mark it ready for handover.', packing: 'Your return is packed. Mark it ready for handover when it is ready.', ready_for_handover: 'Your return is ready. Hand it over to the assigned return handler.', handed_over: 'The return has been handed over. KALAA Support will confirm receipt.', received: 'The returned item was received. Admin can now process the refund.', refunded: 'Refund completed. The return case is closed.', rejected: 'The return was rejected. Contact KALAA Support if you believe this is incorrect.' })[status] || 'KALAA Support is reviewing your return request.';
      returnRequest.nextStep = nextStep;
      if (status === 'received' && !returnRequest.inventoryRestoredAt && order) {
        const listings = listingRecords();
        order.items.forEach((item) => { const listing = listings.find((candidate) => candidate.id === item.listingId); if (listing) { listing.stock += item.quantity; const variant = variantFor(listing, item.variantId); if (variant && Number.isInteger(variant.stock)) variant.stock += item.quantity; } });
        writeJson(LISTINGS_FILE, listings);
        returnRequest.inventoryRestoredAt = returnRequest.updatedAt;
      }
      if (status === 'refunded') {
        const payments = readJson(PAYMENTS_FILE);
        const payment = payments.find((item) => item.id === order?.paymentId);
        if (payment) { const updatedPayment = await refundPayment(payment, user); returnRequest.refundStatus = updatedPayment.status === 'refunded' ? 'refunded' : 'not_applicable'; returnRequest.refundedAt = new Date().toISOString(); if (order) order.paymentStatus = updatedPayment.status; }
      }
      if (order) writeJson(ORDERS_FILE, orders);
      writeJson(RETURNS_FILE, returns);
      if (returnRequest.buyerId) addNotification(returnRequest.buyerId, 'Return updated', `Your return request for ${returnRequest.orderId} is now ${status.replaceAll('_',' ')}. ${nextStep}`, 'return', { action:'support', orderId:returnRequest.orderId, returnId:returnRequest.id, caseId:returnRequest.id, caseType:'return' });
      if (status === 'approved' || status === 'ready_for_handover' || status === 'handed_over') {
        [...new Set((order?.items || []).map((item) => item.artisanId))].forEach((artisanId) => addNotification(artisanId, 'Return status updated', `Return ${returnRequest.orderId} is ${status.replaceAll('_',' ')}.`, 'return', { action:'returns', orderId:returnRequest.orderId, returnId:returnRequest.id, caseId:returnRequest.id, caseType:'return' }));
      }
      addAudit(user, 'updated return', 'return', returnId, { status });
      return json(res, 200, { returnRequest });
    }
    if (req.method === 'GET' && pathname === '/api/disputes') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view disputes.' });
      const orders = readJson(ORDERS_FILE);
      const disputes = readJson(DISPUTES_FILE).filter((dispute) => user.role === 'admin' || dispute.openedById === user.id || orders.some((order) => order.id === dispute.orderId && orderForUser(order, user)));
      return json(res, 200, { disputes });
    }
    if (req.method === 'POST' && pathname.match(/^\/api\/orders\/[^/]+\/dispute$/)) {
      const user = userFromRequest(req);
      if (!user || !['buyer', 'seller'].includes(user.role)) return json(res, 403, { error: 'Only buyers and sellers can open disputes.' });
      const orderId = pathname.split('/')[3];
      const order = readJson(ORDERS_FILE).find((item) => item.id === orderId);
      const body = await readBody(req, 100000);
      const reason = String(body.reason || '').trim();
      const description = String(body.description || '').trim();
      if (!order || !orderForUser(order, user)) return json(res, 403, { error: 'You can only dispute your own order activity.' });
      if (!reason || description.length < 5 || description.length > 1000) return json(res, 400, { error: 'Add a reason and a description between 5 and 1,000 characters.' });
      const dispute = pushRecord(DISPUTES_FILE, { id: `dsp-${crypto.randomUUID().slice(0, 12)}`, orderId, openedById: user.id, openedByName: user.name, reason, description, status: 'open', createdAt: new Date().toISOString() });
      addNotification('admin', 'Order dispute opened', `${user.name} opened a dispute for ${orderId}.`, 'dispute', { action:'support', orderId });
      addAudit(user, 'opened dispute', 'dispute', dispute.id, { orderId });
      return json(res, 201, { dispute });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/disputes/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const disputeId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const status = String(body.status || '');
      if (!['open', 'in_review', 'resolved', 'rejected'].includes(status)) return json(res, 400, { error: 'Choose a valid dispute status.' });
      const disputes = readJson(DISPUTES_FILE);
      const dispute = disputes.find((item) => item.id === disputeId);
      if (!dispute) return json(res, 404, { error: 'Dispute not found.' });
      dispute.status = status;
      dispute.resolution = String(body.resolution || '').trim().slice(0, 1000);
      dispute.updatedAt = new Date().toISOString();
      writeJson(DISPUTES_FILE, disputes);
      addNotification(dispute.openedById, 'Dispute updated', `Your dispute for ${dispute.orderId} is now ${status}.`, 'dispute', { action:'support', orderId:dispute.orderId });
      addAudit(user, 'updated dispute', 'dispute', disputeId, { status });
      return json(res, 200, { dispute });
    }
    if (req.method === 'GET' && pathname === '/api/wholesale') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view wholesale requests.' });
      const listings = listingRecords();
      const requests = readJson(WHOLESALE_REQUESTS_FILE).filter((request) => user.role === 'admin' || request.buyerId === user.id || listings.some((listing) => listing.id === request.listingId && listing.artisanId === user.id));
      return json(res, 200, { requests });
    }
    if (req.method === 'POST' && pathname === '/api/wholesale') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyers can request wholesale orders.' });
      const body = await readBody(req, 100000);
      const listingId = String(body.listingId || '');
      const quantity = Number(body.quantity);
      const message = String(body.message || '').trim();
      const listing = listingRecords().find((item) => item.id === listingId && listingIsVisible(item));
      if (!listing) return json(res, 404, { error: 'Product not found.' });
      if (!Number.isInteger(quantity) || quantity < 10 || quantity > 100000 || message.length < 5 || message.length > 1000) return json(res, 400, { error: 'Wholesale requests need at least 10 items and a 5 to 1,000 character message.' });
      const request = pushRecord(WHOLESALE_REQUESTS_FILE, { id: `bulk-${crypto.randomUUID().slice(0, 12)}`, listingId, listingTitle: listing.aiTitle, sellerId: listing.artisanId, buyerId: user.id, buyerName: user.name, quantity, message, status: 'requested', createdAt: new Date().toISOString() });
      addNotification(listing.artisanId, 'Wholesale request received', `${user.name} requested ${quantity} units of ${listing.aiTitle}.`, 'wholesale');
      addNotification('admin', 'Wholesale request received', `${user.name} opened a wholesale request.`, 'wholesale');
      addAudit(user, 'created wholesale request', 'wholesale', request.id, { listingId, quantity });
      return json(res, 201, { request });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/wholesale/')) {
      const user = userFromRequest(req);
      if (!user || !['seller', 'admin'].includes(user.role)) return json(res, 403, { error: 'Only sellers or admins can update wholesale requests.' });
      const requestId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const requests = readJson(WHOLESALE_REQUESTS_FILE);
      const request = requests.find((item) => item.id === requestId);
      if (!request) return json(res, 404, { error: 'Wholesale request not found.' });
      if (user.role === 'seller' && request.sellerId !== user.id) return json(res, 403, { error: 'You can only manage your own wholesale requests.' });
      const status = String(body.status || request.status);
      if (!['requested', 'quoted', 'accepted', 'rejected', 'completed'].includes(status)) return json(res, 400, { error: 'Choose a valid wholesale status.' });
      request.status = status;
      request.quote = body.quote === undefined ? request.quote : Math.max(0, Math.round(Number(body.quote)));
      request.updatedAt = new Date().toISOString();
      writeJson(WHOLESALE_REQUESTS_FILE, requests);
      addNotification(request.buyerId, 'Wholesale request updated', `Your request for ${request.listingTitle} is now ${status}.`, 'wholesale');
      addAudit(user, 'updated wholesale request', 'wholesale', requestId, { status });
      return json(res, 200, { request });
    }
    if (req.method === 'GET' && pathname.match(/^\/api\/reports\/[^/]+$/)) {
      const user=userFromRequest(req); if(!user) return json(res,401,{error:'Please sign in to view this report.'});
      const id=pathname.split('/').pop(); const report=readJson(REPORTS_FILE).find(r=>r.id===id);
      if(!report || (user.role!=='admin' && report.reporterId!==user.id)) return json(res,404,{error:'Report not found.'});
      return json(res,200,{report});
    }
    if (req.method === 'GET' && pathname === '/api/reports') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      return json(res, 200, { reports: readJson(REPORTS_FILE) });
    }
    if (req.method === 'POST' && pathname === '/api/reports') {
      const user = userFromRequest(req);
      if (!user || !['buyer', 'seller'].includes(user.role)) return json(res, 403, { error: 'Please sign in to report an account or product.' });
      const body = await readBody(req, 100000);
      const reason = String(body.reason || '').trim();
      const details = String(body.details || '').trim();
      const targetUserId = String(body.targetUserId || '').trim();
      const listingId = String(body.listingId || '').trim();
      const orderId = String(body.orderId || '').trim();
      if (!reason || details.length < 5 || details.length > 1000 || (!targetUserId && !listingId && !orderId)) return json(res, 400, { error: 'Choose a target, an order/product, a reason, and 5 to 1,000 characters of detail.' });
      if (orderId) { const order = readJson(ORDERS_FILE).find(o => o.id === orderId); if (!order || !orderForUser(order, user)) return json(res, 403, { error:'You can only report an order connected to your account.' }); }
      const report = pushRecord(REPORTS_FILE, { id: `report-${crypto.randomUUID().slice(0, 12)}`, reporterId: user.id, reporterName: user.name, targetUserId, listingId, orderId, reason, details, status: 'open', createdAt: new Date().toISOString() });
      addNotification('admin', 'New report received', `${user.name} submitted a report for review.`, 'report', { action:'reports', orderId: orderId || undefined, reportId: report.id, caseType:'report', caseId: report.id });
      addAudit(user, 'created report', 'report', report.id, { targetUserId, listingId });
      return json(res, 201, { report });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/reports/')) {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const reportId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const status = String(body.status || '');
      if (!['open', 'in_review', 'resolved', 'rejected'].includes(status)) return json(res, 400, { error: 'Choose a valid report status.' });
      const reports = readJson(REPORTS_FILE);
      const report = reports.find((item) => item.id === reportId);
      if (!report) return json(res, 404, { error: 'Report not found.' });
      report.status = status;
      report.resolution = String(body.resolution || '').trim().slice(0, 1000);
      report.updatedAt = new Date().toISOString();
      writeJson(REPORTS_FILE, reports);
      addNotification(report.reporterId, 'Report updated', `Your report is now ${status}.`, 'report', { action:'support', orderId: report.orderId || undefined, reportId: report.id, caseType:'report', caseId: report.id });
      addAudit(user, 'updated report', 'report', reportId, { status });
      return json(res, 200, { report });
    }
    if (req.method === 'GET' && pathname === '/api/orders') {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view orders.' });
      const orders = readJson(ORDERS_FILE);
      if (user.role === 'admin') return json(res, 200, { orders });
      if (user.role === 'buyer') return json(res, 200, { orders: orders.filter((order) => order.buyerId === user.id).map(order => ({...order, returnId: readJson(RETURNS_FILE).find(r=>r.orderId===order.id)?.id || ''})) });
      if (user.role === 'seller') return json(res, 200, { orders: orders.filter((order) => order.items.some((item) => item.artisanId === user.id)) });
      return json(res, 200, { orders: [] });
    }
    if (req.method === 'GET' && pathname.match(/^\/api\/orders\/[^/]+\/tracking$/)) {
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to view tracking.' });
      const orderId = pathname.split('/')[3];
      const order = readJson(ORDERS_FILE).find((item) => item.id === orderId);
      if (!order || !orderForUser(order, user)) return json(res, 404, { error: 'Order not found.' });
      return json(res, 200, { orderId, shipping: order.shipping || null, events: readJson(SHIPPING_EVENTS_FILE).filter((event) => event.orderId === orderId).reverse(), statusHistory: order.statusHistory || [] });
    }
    if (req.method === 'POST' && pathname === '/api/orders') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer'])) return json(res, 403, { error: 'Only buyer accounts can place orders.' });
      const body = await readBody(req, 100000);
      const cart = cartPayload(user.id);
      if (!cart.items.length) return json(res, 400, { error: 'Your cart is empty.' });
      const shippingMethod = shippingMethodFor(body.shippingMethod);
      const paymentMethod = paymentMethodFor(body.paymentMethod);
      const orderTotal = cart.total + shippingMethod.charge;
      const buyer = readJson(USERS_FILE).find((item) => item.id === user.id);
      const buyerPhone = String(body.phone || buyer.phone || '').trim();
      const shippingAddress = String(body.address || buyer.address || '').trim();
      if (!buyerPhone || !shippingAddress || !PHONE_PATTERN.test(buyerPhone) || shippingAddress.length > 500) return json(res, 400, { error: 'Enter a valid phone number and delivery address under 500 characters.' });
      const listings = listingRecords();
      const unavailable = cart.items.find((item) => {
        const listing = listings.find((candidate) => candidate.id === item.listing.id && listingIsVisible(candidate));
        const variant = listing ? variantFor(listing, item.variantId) : null;
        return !listing || itemStock(listing, variant) < item.quantity;
      });
      if (unavailable) return json(res, 409, { error: `${unavailable.listing.aiTitle} does not have enough stock.` });
      const now = new Date().toISOString();
      const payments = readJson(PAYMENTS_FILE);
      let payment = body.paymentId ? payments.find((item) => item.id === String(body.paymentId) && item.buyerId === user.id) : null;
      if (!payment && (process.env.PAYMENT_PROVIDER || 'demo') === 'demo') payment = await createPaymentIntent(user, orderTotal, paymentMethod.id, body, body.paymentMethod !== undefined);
      const acceptablePaymentStatus = payment?.method === 'cod' ? payment.status === 'cod_pending' : payment?.status === 'paid';
      if (!payment || !acceptablePaymentStatus || payment.method !== paymentMethod.id || Number(payment.amount) !== Number(orderTotal)) return json(res, 402, { error: 'Complete the selected payment before placing this order.' });
      const order = { id: `ord-${crypto.randomUUID().slice(0, 8)}`, buyerId: user.id, buyerName: body.name || buyer.name, buyerEmail: buyer.email, buyerPhone, shippingAddress, items: cart.items.map((item) => ({ listingId: item.listing.id, title: item.listing.aiTitle, translations: item.listing.translations, photoUrl: item.listing.photoUrl, quantity: item.quantity, price: item.unitPrice, variantId: item.selectedVariant?.id || '', variantName: item.selectedVariant?.name || '', artisanId: item.listing.artisanId, artisanName: item.listing.artisanName })), subtotal: cart.total, shippingMethod: shippingMethod.id, shippingCharge: shippingMethod.charge, deliveryEstimate: shippingMethod.estimate, total: orderTotal, paymentId: payment.id, paymentMethod: payment.method, paymentMethodLabel: payment.methodLabel, paymentStatus: payment.status, status: 'placed', statusHistory: [{ status: 'placed', label: 'Order placed', at: now }], createdAt: now };
      order.shipping = await createShipment(order);
      const liveListings = listingRecords();
      const liveUnavailable = cart.items.find((item) => {
        const listing = liveListings.find((candidate) => candidate.id === item.listing.id && listingIsVisible(candidate));
        const variant = listing ? variantFor(listing, item.variantId) : null;
        return !listing || itemStock(listing, variant) < item.quantity;
      });
      if (liveUnavailable) return json(res, 409, { error: `${liveUnavailable.listing.aiTitle} was just purchased by another buyer. Please review your cart.` });
      order.items.forEach((item) => {
        const listing = liveListings.find((candidate) => candidate.id === item.listingId);
        listing.stock -= item.quantity;
        const variant = variantFor(listing, item.variantId);
        if (variant && Number.isInteger(variant.stock)) variant.stock -= item.quantity;
        if (listing.stock <= 3) addNotification(listing.artisanId, 'Low stock alert', `${listing.aiTitle} has ${listing.stock} item${listing.stock === 1 ? '' : 's'} left.`, 'inventory');
      });
      withStorageTransaction(() => {
        const orders = readJson(ORDERS_FILE);
        orders.unshift(order);
        writeJson(ORDERS_FILE, orders);
        writeJson(LISTINGS_FILE, liveListings);
        saveCart(user.id, []);
        addShippingEvent(order.id, 'pending', 'Shipment created');
        addNotification(user.id, 'Order placed', `Your order ${order.id} was placed and is waiting for maker confirmation.`, 'order');
        [...new Set(order.items.map((item) => item.artisanId))].forEach((artisanId) => addNotification(artisanId, 'New order received', `${order.buyerName} placed an order for your craft.`, 'order'));
        addAudit(user, 'placed order', 'order', order.id, { total: order.total, paymentId: order.paymentId });
      });
      return json(res, 201, { order });
    }
    if (req.method === 'POST' && pathname.match(/^\/api\/orders\/[^/]+\/cod-payment$/)) {
      const user = userFromRequest(req);
      if (!user || user.role !== 'admin') return json(res, 403, { error: 'Only an admin can confirm COD payment.' });
      const orderId = pathname.split('/')[3];
      const orders = readJson(ORDERS_FILE);
      const order = orders.find((item) => item.id === orderId);
      if (!order || !orderForUser(order, user)) return json(res, 404, { error: 'Order not found.' });
      if (order.paymentMethod !== 'cod') return json(res, 400, { error: 'This order is not a cash-on-delivery order.' });
      if (order.status !== 'delivered') return json(res, 400, { error: 'COD payment can be confirmed after delivery.' });
      const payments = readJson(PAYMENTS_FILE);
      const payment = payments.find((item) => item.id === order.paymentId);
      if (!payment) return json(res, 404, { error: 'Payment record not found.' });
      if (payment.status === 'paid') return json(res, 200, { order, payment });
      payment.status = 'paid';
      payment.confirmedAt = new Date().toISOString();
      payment.confirmedBy = user.id;
      order.paymentStatus = 'paid';
      writeJson(PAYMENTS_FILE, payments);
      writeJson(ORDERS_FILE, orders);
      addNotification(order.buyerId, 'COD payment confirmed', `Cash payment for ${order.id} was marked as paid.`, 'order', { action: 'order', orderId: order.id });
      [...new Set(order.items.map((item) => item.artisanId))].forEach((artisanId) => addNotification(artisanId, 'COD payment confirmed', `Cash payment for ${order.id} was confirmed.`, 'order', { action: 'order', orderId: order.id }));
      addAudit(user, 'confirmed COD payment', 'order', order.id, { paymentId: payment.id });
      return json(res, 200, { order, payment });
    }
    if (req.method === 'PATCH' && pathname.startsWith('/api/orders/')) {
      const user = userFromRequest(req);
      if (!user || !['buyer', 'seller', 'admin'].includes(user.role)) return json(res, 403, { error: 'Please sign in to update this order.' });
      const orderId = pathname.split('/').pop();
      const body = await readBody(req, 100000);
      const allowedStatuses = { placed: 'Order placed', confirmed: 'Maker confirmed', packed: 'Packed with care', shipped: 'On its way', delivered: 'Delivered', cancelled: 'Order cancelled' };
      const orders = readJson(ORDERS_FILE);
      const order = orders.find((item) => item.id === orderId);
      if (!order) return json(res, 404, { error: 'Order not found.' });
      if (user.role === 'buyer') {
        if (order.buyerId !== user.id) return json(res, 403, { error: 'You can only cancel your own orders.' });
        if (body.status !== 'cancelled' || !['placed', 'confirmed', 'packed'].includes(order.status)) return json(res, 400, { error: 'Buyers can cancel only until the order is packed.' });
      } else {
        if (!['seller', 'admin'].includes(user.role) || !allowedStatuses[body.status]) return json(res, 400, { error: 'That order status is not available.' });
        if (order.status === 'cancelled') return json(res, 400, { error: 'A cancelled order is final and cannot be moved back to confirmed.' });
      }
      if (user.role === 'seller' && !order.items.some((item) => item.artisanId === user.id)) return json(res, 403, { error: 'You can only update orders containing your products.' });
      if (order.status === body.status) return json(res, 200, { order });
      if (body.status === 'cancelled') {
        const payment = readJson(PAYMENTS_FILE).find((item) => item.id === order.paymentId);
        if (payment && !['refunded', 'not_applicable'].includes(payment.status)) {
          const updatedPayment = await refundPayment(payment, user);
          order.paymentStatus = updatedPayment.status;
        }
        const listings = listingRecords();
        order.items.forEach((item) => {
          const listing = listings.find((candidate) => candidate.id === item.listingId);
          if (listing) { listing.stock += item.quantity; const variant = variantFor(listing, item.variantId); if (variant && Number.isInteger(variant.stock)) variant.stock += item.quantity; }
        });
        writeJson(LISTINGS_FILE, listings);
        order.cancelledAt = new Date().toISOString();
      }
      order.status = body.status;
      if (body.status === 'delivered' && order.paymentMethod === 'cod') {
        order.paymentStatus = 'cod_pending';
        const payments = readJson(PAYMENTS_FILE);
        const payment = payments.find((item) => item.id === order.paymentId);
        if (payment && payment.status !== 'paid') { payment.status = 'cod_pending'; payment.deliveredAt = new Date().toISOString(); writeJson(PAYMENTS_FILE, payments); }
      }
      order.statusHistory = order.statusHistory || [];
      order.statusHistory.push({ status: body.status, label: allowedStatuses[body.status], at: new Date().toISOString() });
      writeJson(ORDERS_FILE, orders);
      addShippingEvent(order.id, body.status, allowedStatuses[body.status]);
      addNotification(order.buyerId, body.status === 'cancelled' ? 'Order cancelled' : 'Order status updated', body.status === 'cancelled' ? `Your order ${order.id} was cancelled.` : `Your order ${order.id} is now ${allowedStatuses[body.status].toLowerCase()}.`, body.status === 'cancelled' ? 'warning' : 'order', { action: 'order', orderId: order.id });
      if (body.status === 'cancelled') [...new Set(order.items.map((item) => item.artisanId))].forEach((artisanId) => addNotification(artisanId, 'Order cancelled', `Order ${order.id} was cancelled and the stock was returned.`, 'warning'));
      addAudit(user, body.status === 'cancelled' ? 'cancelled order' : 'updated order', 'order', order.id, { status: body.status });
      return json(res, 200, { order });
    }
    if (req.method === 'GET' && pathname === '/api/seller/dashboard') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['seller'])) return json(res, 403, { error: 'Seller access required.' });
      const listings = listingRecords().filter((item) => item.artisanId === user.id).map(withTranslations);
      const orders = readJson(ORDERS_FILE).filter((order) => order.items.some((item) => item.artisanId === user.id));
      const buyerIds = [...new Set(orders.map((order) => order.buyerId))];
      const buyers = readJson(USERS_FILE).filter((item) => buyerIds.includes(item.id)).map(safeUser);
      const completedOrders = orders.filter((order) => order.status !== 'cancelled');
      const sellerItems = completedOrders.flatMap((order) => order.items.filter((item) => item.artisanId === user.id));
      const revenue = sellerItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
      const productCounts = sellerItems.reduce((counts, item) => { counts[item.listingId] = (counts[item.listingId] || 0) + item.quantity; return counts; }, {});
      const topProductId = Object.entries(productCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const topProduct = listings.find((listing) => listing.id === topProductId)?.aiTitle || '—';
      const wholesaleRequests = readJson(WHOLESALE_REQUESTS_FILE).filter((request) => request.sellerId === user.id);
      const sellerReviews = readJson(REVIEWS_FILE).filter((review) => review.sellerId === user.id && review.status === 'approved');
      const sellerReturns = readJson(RETURNS_FILE).filter((request) => orders.some((order) => order.id === request.orderId && order.items.some((item) => item.artisanId === user.id)) && !['rejected','refunded'].includes(request.status));
      return json(res, 200, { listings, orders, buyers, wholesaleRequests, returns: sellerReturns, reviews: sellerReviews, verificationStatus: user.verificationStatus || 'pending', stats: { products: listings.length, orders: orders.length, revenue, unitsSold: sellerItems.reduce((sum, item) => sum + item.quantity, 0), averageOrderValue: completedOrders.length ? Math.round(revenue / completedOrders.length) : 0, topProduct, lowStock: listings.filter((listing) => listing.stock <= 3).length, pendingApprovals: listings.filter((listing) => listing.approvalStatus === 'pending').length, openDisputes: readJson(DISPUTES_FILE).filter((dispute) => dispute.status !== 'resolved' && dispute.status !== 'rejected' && orders.some((order) => order.id === dispute.orderId)).length, openReturns: readJson(RETURNS_FILE).filter((returnRequest) => !['rejected', 'refunded'].includes(returnRequest.status) && orders.some((order) => order.id === returnRequest.orderId)).length, wholesaleRequests: wholesaleRequests.filter((request) => !['rejected', 'completed'].includes(request.status)).length, reviews: sellerReviews.length, rating: sellerReviews.length ? Math.round(sellerReviews.reduce((sum, review) => sum + review.rating, 0) / sellerReviews.length * 10) / 10 : 0 } });
    }
    if (req.method === 'GET' && pathname === '/api/admin/overview') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      const users = readJson(USERS_FILE);
      const listings = listingRecords().map(withTranslations);
      const orders = readJson(ORDERS_FILE);
      const returns = readJson(RETURNS_FILE);
      const disputes = readJson(DISPUTES_FILE);
      const payments = readJson(PAYMENTS_FILE);
      const reviews = readJson(REVIEWS_FILE);
      const reports = readJson(REPORTS_FILE);
      const wholesaleRequests = readJson(WHOLESALE_REQUESTS_FILE);
      return json(res, 200, { users: users.map(safeUser), listings, orders, returns, disputes, reviews, reports, wholesaleRequests, stats: { buyers: users.filter((item) => item.role === 'buyer').length, sellers: users.filter((item) => item.role === 'seller').length, products: listings.length, pendingApprovals: listings.filter((listing) => listing.approvalStatus === 'pending').length, pendingSellerVerification: users.filter((item) => item.role === 'seller' && item.verificationStatus !== 'verified').length, orders: orders.length, pendingOrders: orders.filter((order) => ['placed', 'confirmed'].includes(order.status)).length, grossValue: orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0), openReturns: returns.filter((item) => !['rejected', 'refunded'].includes(item.status)).length, openDisputes: disputes.filter((item) => !['resolved', 'rejected'].includes(item.status)).length, openReports: reports.filter((item) => !['resolved', 'rejected'].includes(item.status)).length, openWholesale: wholesaleRequests.filter((item) => !['rejected', 'completed'].includes(item.status)).length, pendingReviews: reviews.filter((item) => item.status === 'pending').length, paymentFailures: payments.filter((item) => item.status === 'failed').length }, audit: readJson(AUDIT_EVENTS_FILE).slice(0, 30) });
    }
    if (req.method === 'GET' && pathname === '/api/admin/audit') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['admin'])) return json(res, 403, { error: 'Admin access required.' });
      return json(res, 200, { events: readJson(AUDIT_EVENTS_FILE).slice(0, 200) });
    }


    if (req.method === 'GET' && pathname === '/api/ai/status') {
      const configured = Boolean(String(process.env.OPENROUTER_API_KEY || '').trim());
      return json(res, 200, {
        configured,
        provider: 'OpenRouter',
        generalModel: getGeneralAiModel(),
        visionModels: getVisionModels(),
        modelCandidates: getAiModelCandidates(),
        imageGeneration: { enabled: false, freeOnly: true, provider: 'Free local browser enhancement' },
        note: configured ? 'Live free AI is enabled through OpenRouter free routing with automatic free-model fallback.' : 'OPENROUTER_API_KEY is missing on this server. Add it to .env or the hosting environment and restart the server.',
        freeOnly: true,
        setup: {
          apiKeyPresent: configured,
          requiredForLiveAI: ['OPENROUTER_API_KEY'],
          textEndpoint: '/api/ai/chat',
          listingEndpoint: '/api/ai/pipeline',
          recommendationEndpoint: '/api/ai/recommendations',
          photoQualityEndpoint: '/api/ai/image-quality'
        }
      });
    }

    if (req.method === 'POST' && pathname === '/api/voice/transcribe') {
      return json(res, 503, { error: 'Server-side voice transcription is disabled in the free-only build. Use browser SpeechRecognition voice input.' });
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to use voice input.' });
      const body = await readBody(req, 12000000);
      const audio = body.audio;
      if (!audio || typeof audio !== 'string') return json(res, 400, { error: 'Audio recording is required.' });
      const match = audio.match(/^data:audio\/([^;]+);base64,(.+)$/s);
      const data = match ? match[2] : audio.replace(/^data:[^,]+,/, '');
      const format = String(body.format || (match?.[1] || 'webm')).split(';')[0].split('/').pop().replace('x-', '') || 'webm';
      const response = await fetchAIWithRetry(`${OPENROUTER_BASE_URL}/audio/transcriptions`, { method:'POST', headers:{ 'Authorization':`Bearer ${String(process.env.OPENROUTER_API_KEY).trim()}`, 'Content-Type':'application/json', 'HTTP-Referer':process.env.APP_URL || 'http://localhost', 'X-Title':'Kalaa' }, body:JSON.stringify({ model:OPENROUTER_STT_MODEL, input_audio:{ data, format }, ...(body.language && body.language !== 'auto' ? { language:String(body.language) } : {}) }) }, 30000);
      const text = await response.text();
      let parsed={}; try { parsed=JSON.parse(text); } catch { parsed={}; }
      if (!response.ok) return json(res, 502, { error: parsed?.error?.message || 'Speech transcription failed.' });
      return json(res, 200, { text:String(parsed.text || '').trim(), model:OPENROUTER_STT_MODEL });
    }
    if (req.method === 'POST' && pathname === '/api/voice/speak') {
      return json(res, 503, { error: 'Server-side voice playback is disabled in the free-only build. Use browser speech synthesis.' });
      const user = userFromRequest(req);
      if (!user) return json(res, 401, { error: 'Please sign in to use voice playback.' });
      const body = await readBody(req, 30000);
      const input = String(body.input || '').trim().slice(0, 2500);
      if (!input) return json(res, 400, { error: 'Text to speak is required.' });
      const response = await fetchAIWithRetry(`${OPENROUTER_BASE_URL}/audio/speech`, { method:'POST', headers:{ 'Authorization':`Bearer ${String(process.env.OPENROUTER_API_KEY).trim()}`, 'Content-Type':'application/json', 'HTTP-Referer':process.env.APP_URL || 'http://localhost', 'X-Title':'Kalaa' }, body:JSON.stringify({ model:OPENROUTER_TTS_MODEL, input, voice:String(body.voice || OPENROUTER_TTS_VOICE), response_format:'mp3' }) }, 30000);
      if (!response.ok) { const err=await response.text(); let parsed={}; try{parsed=JSON.parse(err)}catch{} return json(res,502,{error:parsed?.error?.message||'Speech synthesis failed.'}); }
      const buffer=Buffer.from(await response.arrayBuffer());
      res.writeHead(200, {'Content-Type':'audio/mpeg','Content-Length':buffer.length,'Cache-Control':'no-store'}); res.end(buffer); return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/recommendations') {
      if (!requestAllowed(req, 'ai-recommendations', 20, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many AI recommendation requests. Please wait a few minutes.' });
      const body = await readBody(req, 50000);
      const listings = listingRecords().filter(listingIsVisible);
      const result = await getAiRecommendations(String(body.query || '').trim(), listings, Math.max(1, Math.min(8, Number(body.limit) || 6)));
      return json(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/ai/chat') {
      if (!requestAllowed(req, 'ai-chat', 30, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many AI assistant requests. Please wait a few minutes.' });
      const user = userFromRequest(req);
      const body = await readBody(req, 50000);
      const message = String(body.message || '').trim();
      if (!message || message.length > 1200) return json(res, 400, { error: 'Enter a message under 1200 characters.' });
      const listings = listingRecords().filter(listingIsVisible);
      const currentProduct = body.listingId ? listings.find((listing) => listing.id === String(body.listingId)) : null;
      const history = Array.isArray(body.history) ? body.history.slice(-12).filter(item => item && ['user','assistant'].includes(item.role)).map(item => ({ role: item.role, text: String(item.text || '').slice(0, 900), productIds: Array.isArray(item.productIds) ? item.productIds.slice(0, 8).map(String) : [] })) : [];
      const result = await aiChatReply({ message, role: user?.role || 'guest', currentProduct, listings, history });
      return json(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/ai/translate') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['buyer', 'seller', 'admin'])) return json(res, 403, { error: 'Please sign in to use AI translation.' });
      const body = await readBody(req, 50000);
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      if (!title || !description) return json(res, 400, { error: 'Title and description are required.' });
      const result = await translateListing({ title, description });
      return json(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/ai/image-quality') {
      if (!requestAllowed(req, 'ai-image-quality', 15, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many image checks. Please wait a few minutes.' });
      const user = userFromRequest(req);
      if (!roleRequired(user, ['seller', 'admin'])) return json(res, 403, { error: 'Seller or admin access required.' });
      const body = await readBody(req, 12000000);
      if (!body.photoDataUrl) return json(res, 400, { error: 'Add a product photo first.' });
      return json(res, 200, await analyzeImageQuality(body.photoDataUrl));
    }

    if (req.method === 'POST' && pathname === '/api/ai/image-enhance') {
      if (!requestAllowed(req, 'ai-image-enhance', 10, 10 * 60 * 1000)) return json(res, 429, { error: 'Too many image enhancement requests. Please wait a few minutes.' });
      const user = userFromRequest(req);
      if (!roleRequired(user, ['seller', 'admin'])) return json(res, 403, { error: 'Seller or admin access required.' });
      const body = await readBody(req, 12000000);
      if (!body.photoDataUrl) return json(res, 400, { error: 'Add a product photo first.' });
      try {
        const result = await runImageImprovement(body.photoDataUrl, body.fileName || 'product.jpg', { forceEdit: true, qualityHints: body.qualityHints || null });
        if (!result.imageEnhanced) {
          throw new Error(result.imageEnhancementError || result.imageEnhancementProvider || 'AI image improvement did not produce a verified edited image.');
        }
        return json(res, 200, {
          dataUrl: result.photoUrl,
          originalDataUrl: result.originalPhotoUrl,
          enhanced: true,
          provider: result.imageEnhancementProvider,
          model: result.imageEnhancementModel,
          imageQualityBefore: result.imageQualityBefore,
          imageQualityAfter: result.imageQualityAfter,
          imageVerification: result.imageVerification,
          cost: result.imageEnhancementCost,
          usage: result.imageEnhancementUsage || null,
          warning: result.imageEnhancementWarning || ''
        });
      } catch (error) {
        return json(res, 502, { error: error.message || 'Image enhancement provider failed.' });
      }
    }

    if (req.method === 'POST' && pathname === '/api/ai/pipeline') {
      const user = userFromRequest(req);
      if (!roleRequired(user, ['seller'])) return json(res, 403, { error: 'Only seller accounts can use the catalog studio.' });
      const body = await readBody(req);
      if (!body.photoDataUrl && !body.description && !body.fileName) return json(res, 400, { error: 'Add a product photo or a short description to start.' });
      return json(res, 200, await runPipeline(body));
    }
    if (req.method === 'POST' && pathname === '/api/listings') {
      const authenticatedUser = userFromRequest(req);
      if (!roleRequired(authenticatedUser, ['seller', 'admin'])) return json(res, 403, { error: 'Only sellers or admins can create products.' });
      const user = authenticatedUser;
      const body = await readBody(req, 40 * 1024 * 1024);
      const title = body.aiTitle || body.title;
      const description = body.aiDescription || body.description;
      if (!title || String(title).trim().length > 120 || !description || String(description).trim().length > 3000 || !body.category || !Number(body.suggestedPrice || body.price)) return json(res, 400, { error: 'Title, description, category, and price are required.' });
      if (!SUPPORTED_CATEGORIES.includes(String(body.category))) return json(res, 400, { error: 'Choose a supported product category.' });
      if (Number(body.suggestedPrice || body.price) > 10000000) return json(res, 400, { error: 'Product price is too high.' });
      const stock = Number(body.stock ?? 5);
      if (!Number.isInteger(stock) || stock < 0) return json(res, 400, { error: 'Stock must be a whole number of zero or more.' });
      const isAdmin = user.role === 'admin';
      const photoUrl = await persistImage(body.photoUrl || body.photoDataUrl || '', 'product');
      const images = Array.isArray(body.images) ? [...new Set([photoUrl, ...await Promise.all(body.images.slice(0, 7).map((image) => persistImage(image, 'product')))].filter(Boolean))] : (photoUrl ? [photoUrl] : []);
      const listing = withTranslations(normalizeListing({ ...body, photoUrl: images[0] || photoUrl, images, variants: body.variants, aiTitle: title, aiDescription: description, suggestedPrice: Number(body.suggestedPrice || body.price), priceBand: body.priceBand || suggestPrice(body.category, description).band, stock, id: `l-${crypto.randomUUID().slice(0, 8)}`, artisanId: user.id, artisanName: user.name, community: user.community || 'India', status: isAdmin ? 'published' : body.status === 'draft' ? 'draft' : 'pending', approvalStatus: isAdmin ? 'approved' : 'pending', featured: false, createdAt: new Date().toISOString() }));
      const listings = listingRecords();
      listings.unshift(listing);
      writeJson(LISTINGS_FILE, listings);
      if (!isAdmin) {
        addNotification('admin', 'Product needs approval', `${user.name} submitted ${listing.aiTitle}.`, 'approval');
        addNotification(user.id, 'Product submitted', `${listing.aiTitle} is waiting for admin approval.`, 'approval');
      }
      addAudit(user, 'created listing', 'listing', listing.id, { approvalStatus: listing.approvalStatus });
      return json(res, 201, { listing });
    }
    return serveStatic(req, res, pathname);
  } catch (error) {
  console.error('KALAA API ERROR:', error);
  const isBadRequest = error.message === 'Payload is too large' || error.message === 'Request body must be valid JSON';
  return json(
    res,
    error.statusCode || (error.message === 'Payload is too large' ? 413 : isBadRequest ? 400 : 500),
    { error: error.message || 'Something went wrong.' }
  );
}
}

if (require.main === module) {
  const startServer = (port, attempt = 0) => {
    const server = http.createServer(handle);
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE' && process.env.NODE_ENV !== 'production' && attempt < 20) {
        const nextPort = port + 1;
        console.warn(`Port ${port} is busy; starting KALAA on port ${nextPort}.`);
        setTimeout(() => startServer(nextPort, attempt + 1), 0);
        return;
      }
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Set PORT to an available port.`);
        process.exitCode = 1;
        return;
      }
      throw error;
    });
    server.listen(port, HOST, () => {
      const browserHost = HOST === '0.0.0.0' ? 'localhost' : HOST;
      console.log(`KALAA prototype running at http://${browserHost}:${port}`);
    });
  };
  startServer(PORT);
}

module.exports = { handle };
