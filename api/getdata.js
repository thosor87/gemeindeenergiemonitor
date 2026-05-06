const https = require("https");

module.exports = function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") return res.status(405).end();

  let raw = "";
  req.on("data", (chunk) => (raw += chunk));
  req.on("end", () => {
    const options = {
      hostname: "wattmonitor.ewe-netz.de",
      path: "/api/getdata",
      method: "POST",
      headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(raw) },
    };
    const upstream = https.request(options, (up) => {
      res.status(up.statusCode).setHeader("Content-Type", "application/json");
      up.pipe(res);
    });
    upstream.on("error", (e) => res.status(502).json({ error: e.message }));
    upstream.setTimeout(8000, () => { upstream.destroy(); res.status(504).json({ error: "timeout" }); });
    upstream.write(raw);
    upstream.end();
  });
};
