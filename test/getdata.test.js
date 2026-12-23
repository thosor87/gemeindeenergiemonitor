// Wächtertests für den Proxy. Start: node --test test/
const test = require("node:test");
const assert = require("node:assert");
const https = require("https");
const { EventEmitter } = require("node:events");

const handler = require("../api/getdata.js");

// Ersetzt https.request: kein Netz in den Tests.
let upstreamCalls = [];
let upstreamMode = "ok";
https.request = (options, onResponse) => {
  const reqEm = new EventEmitter();
  let timeoutCb = null;
  reqEm.setTimeout = (_ms, cb) => { timeoutCb = cb; };
  reqEm.destroy = (err) => { process.nextTick(() => reqEm.emit("error", err || new Error("destroyed"))); };
  reqEm.end = (payload) => {
    upstreamCalls.push({ options, payload });
    process.nextTick(() => {
      if (upstreamMode === "timeout") return timeoutCb();
      if (upstreamMode === "error") return reqEm.emit("error", new Error("ECONNRESET intern-host-10.0.0.1"));
      const up = new EventEmitter();
      up.statusCode = 200;
      onResponse(up);
      up.emit("data", Buffer.from('[{"ErzeugungSumme":1}]'));
      up.emit("end");
    });
  };
  return reqEm;
};

function call(method, body, { stream = false } = {}) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.destroy = () => {};
    if (!stream) req.body = body;
    const res = {
      headers: {},
      statusCode: 200,
      sent: 0,
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      status(c) { this.statusCode = c; return this; },
      json(o) { return this.send(JSON.stringify(o)); },
      send(b) { this.sent += 1; this.body = String(b); resolve(this); return this; },
      end() { this.sent += 1; resolve(this); return this; },
    };
    handler(req, res);
    if (stream) {
      process.nextTick(() => {
        req.emit("data", Buffer.from(body));
        req.emit("end");
      });
    }
  });
}

test.beforeEach(() => {
  upstreamCalls = [];
  upstreamMode = "ok";
  handler._cache.clear();
});

test("reicht eine bekannte Gemeinde durch, auch für fremde Herkunft", async () => {
  const res = await call("POST", { municipalityKey: "03454008", communes: [] });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body, '[{"ErzeugungSumme":1}]');
  assert.strictEqual(res.headers["access-control-allow-origin"], "*");
  assert.strictEqual(res.headers["x-content-type-options"], "nosniff");
  assert.strictEqual(upstreamCalls.length, 1);
  assert.strictEqual(upstreamCalls[0].options.hostname, "wattmonitor.ewe-netz.de");
});

test("sendet nur die geprüften Felder weiter", async () => {
  await call("POST", { municipalityKey: "03454008", communes: ["x"], extra: "y".repeat(500) });
  assert.strictEqual(upstreamCalls[0].payload, '{"municipalityKey":"03454008","communes":[]}');
});

test("liest auch einen ungeparsten Body", async () => {
  const res = await call("POST", '{"municipalityKey":"03454060","communes":[]}', { stream: true });
  assert.strictEqual(res.statusCode, 200);
});

test("lehnt unbekannte Schlüssel und kaputte Eingaben ab, ohne weiterzuleiten", async () => {
  for (const body of [{ municipalityKey: "01001000" }, { municipalityKey: 3454008 }, {}, "kein json", null, []]) {
    const res = await call("POST", body);
    assert.strictEqual(res.statusCode, 400);
  }
  assert.strictEqual(upstreamCalls.length, 0);
});

test("lehnt übergroße Eingaben ab", async () => {
  const res = await call("POST", "x".repeat(5000), { stream: true });
  assert.ok([400, 413].includes(res.statusCode));
  assert.strictEqual(upstreamCalls.length, 0);
});

test("beantwortet wiederholte Abfragen kurz aus dem Zwischenspeicher", async () => {
  await call("POST", { municipalityKey: "03454008" });
  const res = await call("POST", { municipalityKey: "03454008" });
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(upstreamCalls.length, 1);
});

test("antwortet bei Zeitüberschreitung genau einmal mit 504", async () => {
  upstreamMode = "timeout";
  const res = await call("POST", { municipalityKey: "03454008" });
  await new Promise((r) => setTimeout(r, 10));
  assert.strictEqual(res.statusCode, 504);
  assert.strictEqual(res.sent, 1);
});

test("gibt bei Fehlern keine internen Meldungen aus", async () => {
  upstreamMode = "error";
  const res = await call("POST", { municipalityKey: "03454008" });
  assert.strictEqual(res.statusCode, 502);
  assert.ok(!res.body.includes("ECONNRESET"));
});

test("OPTIONS und andere Methoden wie bisher", async () => {
  assert.strictEqual((await call("OPTIONS")).statusCode, 204);
  assert.strictEqual((await call("GET")).statusCode, 405);
});

test("die Schlüsselliste deckt die Gemeinden der Oberfläche ab", () => {
  const html = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "index.html"), "utf8");
  const keys = [...html.matchAll(/key:\s*"(\d{8})"/g)].map((m) => m[1]);
  assert.strictEqual(keys.length, 9);
  for (const k of keys) assert.ok(handler.ALLOWED_KEYS.has(k), k);
});
