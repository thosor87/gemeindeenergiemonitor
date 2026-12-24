const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

// Lädt das Skript aus index.html, ohne loadAll() auszuführen.
function loadPage() {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const src = html.match(/<script>\n([\s\S]*?)<\/script>/)[1].replace(/\nloadAll\(\);\nsetInterval[^\n]*/, "");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + ";this.R={renderCard,renderSankey,MUNICIPALITIES}", ctx);
  return ctx.R;
}

const leer = {
  ErzeugungWind: 0, ErzeugungPv: 0, ErzeugungBiomasse: 0, ErzeugungWasser: 0, ErzeugungSumme: 0,
  ErzeugungWindProzent: 0, ErzeugungPvProzent: 0, ErzeugungBiomasseProzent: 0, ErzeugungWasserProzent: 0,
  VerbrauchGewerbe: 0, VerbrauchPrivat: 0, VerbrauchKommune: 0, VerbrauchSumme: 0,
  VerbrauchGewerbeProzent: 0, VerbrauchPrivatProzent: 0, VerbrauchKommuneProzent: 0,
};

test("Sankey ohne Erzeugung und Verbrauch erzeugt kein NaN im SVG", () => {
  const R = loadPage();
  const svg = R.renderSankey(leer);
  assert.ok(!/NaN|Infinity/.test(svg), "SVG enthält NaN/Infinity");
  assert.ok(R.renderCard(R.MUNICIPALITIES[0], leer).length > 0);
});
