const https = require("https");

// Gemeindeschlüssel der Samtgemeinde Dörpen (dieselbe Liste wie in index.html).
// Der Proxy reicht nur Abfragen für diese Gemeinden weiter.
const ALLOWED_KEYS = new Set([
  "03454008", "03454007", "03454020", "03454025", "03454030",
  "03454037", "03454038", "03454056", "03454060",
]);

const MAX_BODY_BYTES = 2048;
const UPSTREAM_TIMEOUT_MS = 8000;
// WattMonitor liefert alle 15 Minuten neue Werte. Eine Minute Zwischenspeicher
// je Gemeinde hält die Zahl der Abfragen dort klein.
const CACHE_TTL_MS = 60 * 1000;
const cache = new Map();

function fetchUpstream(payload) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "wattmonitor.ewe-netz.de",
      path: "/api/getdata",
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) },
    };
    const upstream = https.request(options, (up) => {
      const chunks = [];
      up.on("data", (c) => chunks.push(c));
      up.on("end", () => resolve({ status: up.statusCode, body: Buffer.concat(chunks) }));
      up.on("error", reject);
    });
    upstream.on("error", reject);
    upstream.setTimeout(UPSTREAM_TIMEOUT_MS, () => {
      const err = new Error("timeout");
      err.code = "ETIMEDOUT";
      upstream.destroy(err);
    });
    upstream.end(payload);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    // Vercel stellt den Body bei JSON bereits geparst bereit.
    if (req.body !== undefined) return resolve(req.body);
    let raw = "";
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("too large"), { status: 413 }));
        req.destroy();
        return;
      }
      raw += chunk;
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

function parseKey(body) {
  let data = body;
  if (typeof body === "string" || Buffer.isBuffer(body)) {
    if (body.length > MAX_BODY_BYTES) return null;
    try {
      data = JSON.parse(String(body));
    } catch {
      return null;
    }
  }
  const key = data && typeof data === "object" ? data.municipalityKey : null;
  return typeof key === "string" && ALLOWED_KEYS.has(key) ? key : null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") return res.status(405).end();

  let key;
  try {
    key = parseKey(await readBody(req));
  } catch (e) {
    return res.status(e.status || 400).json({ error: "bad request" });
  }
  if (!key) return res.status(400).json({ error: "unknown municipalityKey" });

  const now = Date.now();
  const hit = cache.get(key);
  if (hit && now - hit.at < CACHE_TTL_MS) {
    res.setHeader("Content-Type", "application/json");
    return res.status(200).send(hit.body);
  }

  try {
    const up = await fetchUpstream(JSON.stringify({ municipalityKey: key, communes: [] }));
    if (up.status === 200) cache.set(key, { at: now, body: up.body });
    res.setHeader("Content-Type", "application/json");
    return res.status(up.status).send(up.body);
  } catch (e) {
    if (e && e.code === "ETIMEDOUT") return res.status(504).json({ error: "timeout" });
    return res.status(502).json({ error: "upstream unavailable" });
  }
};

module.exports.ALLOWED_KEYS = ALLOWED_KEYS;
module.exports._cache = cache;
