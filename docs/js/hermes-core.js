/* =====================================================================
   HERMES CORE — shared by the website, hermes.html and hermes/hermes.js
   ---------------------------------------------------------------------
   parseDeal(text)        plain-English deal  -> deal object
   tombstoneSVG(deal)     deal                -> SVG tombstone (string)
   portfolioSplit(deals)  deals + fund size   -> split by cause/instrument
   serializeDeals(deals)  deals               -> contents of data/deals.js
   ===================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Hermes = factory();
})(typeof self !== "undefined" ? self : this, function () {

  var CAUSE_WORDS = {
    jobs: ["job", "jobs", "workforce", "employment", "career", "apprentice", "hiring", "skills", "trade"],
    education: ["educat", "school", "tutor", "literacy", "college", "student", "stem", "learning", "reading"],
    food: ["food", "grocery", "nutrition", "produce", "farm", "meal", "pantry", "fresh"],
    drugs: ["drug", "substance", "addiction", "recovery", "opioid", "prevention", "sober"]
  };

  var INSTRUMENTS = [
    { name: "SAFE note", words: ["safe"] },
    { name: "DAF grant", words: ["grant", "daf", "donat", "gift"] },
    { name: "Low-interest loan", words: ["loan", "debt", "lend", "lent", "note", "interest"] },
    { name: "Equity", words: ["equity", "shares", "stock"] },
    { name: "Revenue-based financing", words: ["revenue-based", "revenue based", "rbf"] }
  ];

  // Known DFW neighborhoods -> map coordinates. Add more any time.
  var PLACES = {
    "South Dallas": [32.7637, -96.7614], "West Dallas": [32.7787, -96.8770],
    "Oak Cliff": [32.7459, -96.8352], "Pleasant Grove": [32.7196, -96.6880],
    "Fair Park": [32.7792, -96.7600], "Deep Ellum": [32.7845, -96.7820],
    "Vickery Meadow": [32.8687, -96.7580], "East Dallas": [32.8040, -96.7380],
    "North Dallas": [32.9300, -96.8000], "Downtown Dallas": [32.7800, -96.8000],
    "Uptown": [32.8010, -96.8010], "Bachman Lake": [32.8560, -96.8660],
    "Joppa": [32.7110, -96.7480], "Red Bird": [32.6800, -96.8650],
    "Fort Worth": [32.7555, -97.3308], "Irving": [32.8140, -96.9489],
    "Garland": [32.9126, -96.6389], "Arlington": [32.7357, -97.1081],
    "Grand Prairie": [32.7460, -96.9978], "Mesquite": [32.7668, -96.5992],
    "Richardson": [32.9483, -96.7299], "Plano": [33.0198, -96.6989],
    "Denton": [33.2148, -97.1331], "Lancaster": [32.5921, -96.7561],
    "DeSoto": [32.5899, -96.8570], "Duncanville": [32.6518, -96.9083],
    "University Park": [32.8501, -96.8003], "Dallas": [32.7767, -96.7970]
  };

  var MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];

  function slugify(s) {
    return String(s || "deal").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "deal";
  }

  function fmtMoney(n) {
    return "$" + Math.round(Number(n) || 0).toLocaleString("en-US");
  }

  function fmtMonth(iso) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function parseDate(text) {
    var iso = text.match(/\b(20\d\d)-(\d\d)-(\d\d)\b/);
    if (iso) return iso[0];
    var us = text.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d\d|\d\d)\b/);
    if (us) {
      var y = us[3].length === 2 ? "20" + us[3] : us[3];
      return y + "-" + pad(+us[1]) + "-" + pad(+us[2]);
    }
    var re = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(?:(\d{1,2})(?:st|nd|rd|th)?,?\s+)?(20\d\d)\b/i;
    var m = text.match(re);
    if (m) {
      var key = m[1].toLowerCase().slice(0, 3);
      var mi = MONTHS.findIndex(function (x) { return x.slice(0, 3) === key; });
      return m[3] + "-" + pad(mi + 1) + "-" + pad(m[2] ? +m[2] : 1);
    }
    return todayISO();
  }

  function parseAmount(text) {
    var m = text.match(/\$\s?([\d,]+(?:\.\d+)?)\s*(k|m)?\b/i) ||
            text.match(/\b([\d,]+(?:\.\d+)?)\s*(k|m)?\s*(?:dollars|usd)\b/i) ||
            text.match(/\b(\d+(?:\.\d+)?)(k)\b/i);
    if (!m) return 0;
    var n = parseFloat(m[1].replace(/,/g, ""));
    var unit = (m[2] || "").toLowerCase();
    if (unit === "k") n *= 1000;
    if (unit === "m") n *= 1000000;
    return Math.round(n);
  }

  function parseName(text) {
    var q = text.match(/["“]([^"”]{2,60})["”]/);
    if (q) return q[1].trim();
    var m = text.match(/\b(?:in|into|to|for|backed|funded|financed)\s+((?:[A-Z0-9][\w&'.-]*\s?)+(?:(?:of|for|and|&|the)\s+(?:[A-Z0-9][\w&'.-]*\s?)+)*)/);
    if (m) return m[1].trim().replace(/[.,]$/, "");
    var caps = text.match(/((?:[A-Z][\w&'.-]+\s){1,5}[A-Z][\w&'.-]+)/);
    return caps ? caps[1].trim() : "";
  }

  function findWord(lower, words) {
    return words.some(function (w) { return lower.indexOf(w) !== -1; });
  }

  function parseDeal(text) {
    text = String(text || "");
    var lower = text.toLowerCase();
    var deal = {
      id: "", name: parseName(text), cause: "", instrument: "",
      amount: parseAmount(text), date: parseDate(text),
      location: "", lat: null, lng: null, status: "Active",
      summary: "", metric: "", sample: false
    };

    // cause area: first keyword match wins, in a fixed order
    ["drugs", "food", "education", "jobs"].some(function (id) {
      if (findWord(lower, CAUSE_WORDS[id])) { deal.cause = id; return true; }
      return false;
    });

    INSTRUMENTS.some(function (ins) {
      if (findWord(lower, ins.words)) { deal.instrument = ins.name; return true; }
      return false;
    });

    var rate = text.match(/(\d+(?:\.\d+)?)\s?%/);
    if (rate) deal.rate = parseFloat(rate[1]);
    var term = text.match(/(\d+)[\s-]?(month|mo|year|yr)s?\b/i);
    if (term) deal.termMonths = /^y/i.test(term[2]) ? +term[1] * 12 : +term[1];

    Object.keys(PLACES).some(function (p) {
      if (lower.indexOf(p.toLowerCase()) !== -1) {
        deal.location = p; deal.lat = PLACES[p][0]; deal.lng = PLACES[p][1]; return true;
      }
      return false;
    });

    var served = text.match(/(?:serv\w*|reach\w*|mentor\w*|train\w*|help\w*)\s+([\d,]+\s+[a-z]+(?:\s[a-z]+)?)/i);
    if (served) deal.metric = served[1].trim() + " served";

    deal.id = slugify(deal.name);
    return deal;
  }

  function missingFields(deal) {
    var miss = [];
    if (!deal.name) miss.push("organization name");
    if (!deal.amount) miss.push("amount");
    if (!deal.cause) miss.push("cause area");
    if (!deal.instrument) miss.push("instrument");
    if (!deal.location) miss.push("location");
    return miss;
  }

  function termsLine(d) {
    var parts = [d.instrument || "Investment"];
    if (d.rate) parts.push(d.rate + "% rate");
    if (d.termMonths) parts.push(d.termMonths + "-month term");
    return parts.join(" · ");
  }

  /* ---------- Tombstone (finance-style deal announcement), 600x750 SVG ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function wrap(text, max) {
    var words = String(text).split(/\s+/), lines = [], line = "";
    words.forEach(function (w) {
      if ((line + " " + w).trim().length > max && line) { lines.push(line); line = w; }
      else line = (line + " " + w).trim();
    });
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }

  // Classic Wall Street tombstone: navy card, gold double rule, serif type.
  // Colors live here so they're easy to change.
  var TOMB = { bg: "#0B1F3A", gold: "#C5A572", ink: "#FFFFFF", soft: "#B9C3D3", red: "#C8102E" };

  function tombstoneSVG(deal, causes) {
    var cause = (causes || []).find(function (c) { return c.id === deal.cause; }) || { name: "Impact", color: "#111111" };
    var T = TOMB;
    var serif = "'Source Serif 4', Georgia, 'Times New Roman', serif";
    var sans = "Outfit, 'Helvetica Neue', Arial, sans-serif";
    var nameLines = wrap(deal.name || "Organization name", 18);
    var nameSize = nameLines.length > 2 ? 40 : nameLines.length > 1 ? 46 : 54, lh = nameSize * 1.08;
    var sector = deal.sector || cause.name;
    var where = [deal.location, fmtMonth(deal.date)].filter(Boolean).join("  ·  ").toUpperCase();
    var t = function (x, y, size, fill, extra, txt) {
      return '<text x="' + x + '" y="' + Math.round(y) + '" text-anchor="middle" font-size="' + size + '" fill="' + fill + '" ' + extra + ">" + esc(txt) + "</text>";
    };

    var y0 = 196;
    var nameSvg = nameLines.map(function (l, i) { return t(300, y0 + i * lh, nameSize, T.ink, 'font-family="' + serif + '"', l); }).join("");
    var yS = y0 + (nameLines.length - 1) * lh + 44;     // sector line
    var yR1 = yS + 40;                                   // first gold rule
    var yAmt = yR1 + 92;                                 // amount
    var yIns = yAmt + 46;                                // instrument
    var yR2 = yIns + 38;                                 // second gold rule

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750" role="img" aria-label="Tombstone: IMPACT 214 invested ' + esc(fmtMoney(deal.amount)) + " in " + esc(deal.name) + '">' +
      '<rect width="600" height="750" fill="' + T.bg + '"/>' +
      '<rect x="20" y="20" width="560" height="710" fill="none" stroke="' + T.gold + '" stroke-width="2"/>' +
      '<rect x="30" y="30" width="540" height="690" fill="none" stroke="' + T.gold + '" stroke-width="0.75"/>' +
      t(300, 86, 11, T.gold, 'font-family="' + sans + '" letter-spacing="3"', "THIS ANNOUNCEMENT APPEARS AS A MATTER OF RECORD ONLY") +
      '<line x1="250" y1="112" x2="350" y2="112" stroke="' + T.gold + '" stroke-width="0.75"/>' +
      nameSvg +
      t(300, yS, 19, T.soft, 'font-family="' + serif + '" font-style="italic"', sector) +
      '<line x1="120" y1="' + Math.round(yR1) + '" x2="480" y2="' + Math.round(yR1) + '" stroke="' + T.gold + '" stroke-width="1"/>' +
      t(300, yAmt, 72, T.ink, 'font-family="' + serif + '"', fmtMoney(deal.amount)) +
      t(300, yIns, 14, T.gold, 'font-family="' + sans + '" letter-spacing="3"', termsLine(deal).toUpperCase()) +
      '<line x1="120" y1="' + Math.round(yR2) + '" x2="480" y2="' + Math.round(yR2) + '" stroke="' + T.gold + '" stroke-width="1"/>' +
      t(300, 560, 16, T.soft, 'font-family="' + serif + '" font-style="italic"', "Investment made by") +
      '<rect x="190" y="584" width="40" height="40" fill="' + T.red + '"/>' +
      '<text x="210" y="604" text-anchor="middle" dominant-baseline="central" font-family="' + sans + '" font-size="16" font-weight="600" fill="#FFFFFF">214</text>' +
      '<text x="242" y="614" font-family="' + sans + '" font-size="20" font-weight="500" letter-spacing="4" fill="' + T.ink + '">IMPACT 214 FUND</text>' +
      t(300, 652, 12, T.soft, 'font-family="' + sans + '" letter-spacing="2"', "SOUTHERN METHODIST UNIVERSITY  ·  DALLAS, TEXAS") +
      (where ? t(300, 692, 11, T.gold, 'font-family="' + sans + '" letter-spacing="3"', where) : "") +
      (deal.sample ? '<text x="556" y="54" text-anchor="end" font-family="' + sans + '" font-size="10" letter-spacing="2" fill="' + T.soft + '">ILLUSTRATIVE</text>' : "") +
      "</svg>";
  }

  /* ---------- Portfolio split ---------- */
  function portfolioSplit(deals, raised, causes) {
    var deployed = deals.reduce(function (s, d) { return s + (Number(d.amount) || 0); }, 0);
    var byCause = (causes || []).map(function (c) {
      var amt = deals.filter(function (d) { return d.cause === c.id; }).reduce(function (s, d) { return s + d.amount; }, 0);
      return { id: c.id, name: c.name, color: c.color, amount: amt, share: raised ? amt / raised : 0 };
    });
    var reserve = Math.max(0, raised - deployed);
    var instMap = {};
    deals.forEach(function (d) { instMap[d.instrument || "Other"] = (instMap[d.instrument || "Other"] || 0) + d.amount; });
    var byInstrument = Object.keys(instMap).map(function (k) {
      return { name: k, amount: instMap[k], share: deployed ? instMap[k] / deployed : 0 };
    }).sort(function (a, b) { return b.amount - a.amount; });
    var loans = deals.filter(function (d) { return d.rate; });
    var loanTotal = loans.reduce(function (s, d) { return s + d.amount; }, 0);
    var avgRate = loanTotal ? loans.reduce(function (s, d) { return s + d.rate * d.amount; }, 0) / loanTotal : 0;
    return {
      raised: raised, deployed: deployed, reserve: reserve,
      deployedShare: raised ? deployed / raised : 0,
      overCommitted: deployed > raised,
      count: deals.length, byCause: byCause, byInstrument: byInstrument,
      avgLoanRate: avgRate
    };
  }

  function serializeDeals(deals) {
    return "/* =====================================================================\n" +
      "   IMPACT 214 — DEALS (the portfolio)\n" +
      "   ---------------------------------------------------------------------\n" +
      "   Managed by Hermes. Easiest way to add a deal:\n" +
      "     • open hermes.html in the browser, type the deal in plain English,\n" +
      "       click \"Download deals.js\", and replace this file; or\n" +
      "     • run:  node hermes/hermes.js add \"Invested $5,000 in ... \"\n" +
      "   Every page (tombstones, portfolio split, investor KPIs, map) reads\n" +
      "   from this list automatically.\n\n" +
      "   sample: true  -> shows an \"Illustrative\" badge.\n" +
      "   Last updated by Hermes: " + todayISO() + "\n" +
      "   ===================================================================== */\n\n" +
      "window.IMPACT214_DEALS = " + JSON.stringify(deals, null, 2) + ";\n";
  }

  return {
    parseDeal: parseDeal, missingFields: missingFields, tombstoneSVG: tombstoneSVG,
    portfolioSplit: portfolioSplit, serializeDeals: serializeDeals,
    fmtMoney: fmtMoney, fmtMonth: fmtMonth, slugify: slugify, termsLine: termsLine,
    places: PLACES, instruments: INSTRUMENTS.map(function (i) { return i.name; })
  };
});
