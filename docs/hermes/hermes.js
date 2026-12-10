#!/usr/bin/env node
/* =====================================================================
   HERMES CLI — no installs needed, just Node 18+
   ---------------------------------------------------------------------
   node hermes/hermes.js                 validate deals, rebuild tombstones
                                          + data/portfolio-summary.json
   node hermes/hermes.js add "<deal>"    parse a plain-English deal, add it
                                          to data/deals.js, rebuild
   node hermes/hermes.js split           print the portfolio split
   node hermes/hermes.js remove <id>     remove a deal by id
   Runs automatically on GitHub via .github/workflows/hermes.yml
   ===================================================================== */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const Hermes = require("../js/hermes-core.js");

const ROOT = path.join(__dirname, "..");
const DEALS_FILE = path.join(ROOT, "data", "deals.js");
const SITE_FILE = path.join(ROOT, "data", "site-data.js");
const TOMB_DIR = path.join(ROOT, "assets", "tombstones");

function loadWindowFile(file) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { filename: file });
  return sandbox.window;
}

const site = loadWindowFile(SITE_FILE).IMPACT214;
let deals = loadWindowFile(DEALS_FILE).IMPACT214_DEALS || [];

function validate(list) {
  const errors = [];
  const ids = new Set();
  const causeIds = site.causes.map((c) => c.id);
  list.forEach((d, i) => {
    const label = d.name || `deal #${i + 1}`;
    Hermes.missingFields(d).forEach((f) => errors.push(`${label}: missing ${f}`));
    if (d.cause && !causeIds.includes(d.cause)) errors.push(`${label}: unknown cause "${d.cause}" (use ${causeIds.join(", ")})`);
    if (d.date && !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) errors.push(`${label}: date must be YYYY-MM-DD (or leave it blank until known)`);
    if (ids.has(d.id)) errors.push(`${label}: duplicate id "${d.id}"`);
    ids.add(d.id);
  });
  return errors;
}

function printSplit() {
  const sp = Hermes.portfolioSplit(deals, site.fund.raised, site.causes);
  const pct = (x) => `${(x * 100).toFixed(1)}%`.padStart(7);
  console.log(`\nIMPACT 214 portfolio — ${deals.length} deals`);
  console.log(`Fund ${Hermes.fmtMoney(sp.raised)} · deployed ${Hermes.fmtMoney(sp.deployed)} (${pct(sp.deployedShare).trim()}) · reserve ${Hermes.fmtMoney(sp.reserve)}`);
  if (sp.overCommitted) console.log(`!! Over-committed by ${Hermes.fmtMoney(sp.deployed - sp.raised)} — update fund.raised in data/site-data.js`);
  console.log("\nBy cause area");
  sp.byCause.forEach((c) => console.log(`  ${c.name.padEnd(22)} ${Hermes.fmtMoney(c.amount).padStart(9)} ${pct(c.share)}`));
  console.log("\nBy instrument");
  sp.byInstrument.forEach((c) => console.log(`  ${c.name.padEnd(22)} ${Hermes.fmtMoney(c.amount).padStart(9)} ${pct(c.share)}`));
  console.log("");
  return sp;
}

function build() {
  const errors = validate(deals);
  if (errors.length) {
    console.error("Hermes found problems in data/deals.js:\n  - " + errors.join("\n  - "));
    process.exit(1);
  }
  fs.mkdirSync(TOMB_DIR, { recursive: true });
  const keep = new Set();
  deals.forEach((d) => {
    const file = `${d.id}.svg`;
    keep.add(file);
    fs.writeFileSync(path.join(TOMB_DIR, file), Hermes.tombstoneSVG(d, site.causes));
  });
  fs.readdirSync(TOMB_DIR).filter((f) => f.endsWith(".svg") && !keep.has(f)).forEach((f) => fs.unlinkSync(path.join(TOMB_DIR, f)));
  const sp = printSplit();
  fs.writeFileSync(path.join(ROOT, "data", "portfolio-summary.json"), JSON.stringify({ generated: new Date().toISOString(), ...sp }, null, 2) + "\n");
  console.log(`Wrote ${deals.length} tombstones to assets/tombstones/ and data/portfolio-summary.json`);
}

function saveDeals() { fs.writeFileSync(DEALS_FILE, Hermes.serializeDeals(deals)); }

const [cmd, ...rest] = process.argv.slice(2);

if (cmd === "add") {
  const text = rest.join(" ");
  if (!text) { console.error('Usage: node hermes/hermes.js add "We invested $5,000 in ..."'); process.exit(1); }
  const d = Hermes.parseDeal(text);
  const miss = Hermes.missingFields(d);
  if (miss.length) {
    console.error(`Hermes parsed: ${JSON.stringify(d, null, 2)}\n\nStill need: ${miss.join(", ")}. Add them to the sentence and try again.`);
    process.exit(1);
  }
  if (deals.some((x) => x.id === d.id)) { console.error(`A deal with id "${d.id}" already exists.`); process.exit(1); }
  deals.push(d);
  saveDeals();
  console.log(`Added ${d.name} — ${Hermes.fmtMoney(d.amount)} ${d.instrument}, ${d.location}`);
  build();
} else if (cmd === "remove") {
  const id = rest[0];
  const before = deals.length;
  deals = deals.filter((d) => d.id !== id);
  if (deals.length === before) { console.error(`No deal with id "${id}". Ids: ${deals.map((d) => d.id).join(", ")}`); process.exit(1); }
  saveDeals();
  console.log(`Removed ${id}`);
  build();
} else if (cmd === "split") {
  printSplit();
} else if (!cmd || cmd === "build") {
  build();
} else {
  console.log(fs.readFileSync(__filename, "utf8").split("\n").slice(1, 13).join("\n"));
}
