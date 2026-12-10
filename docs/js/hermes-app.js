/* =====================================================================
   HERMES — browser console (hermes.html)
   Plain-English deal -> tombstone + portfolio split + new deals.js
   The parsing/rendering logic lives in js/hermes-core.js.
   ===================================================================== */
(function () {
  var S = window.IMPACT214, H = window.Hermes, Site = window.Site;
  var $ = function (s) { return document.querySelector(s); };
  var esc = Site.esc, money = H.fmtMoney;
  var KEY = "impact214.hermes.deals";
  var form = $("#deal-form");
  var editingId = null;

  /* ---------- Working copy (published deals + local edits) ---------- */
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return JSON.parse(JSON.stringify(window.IMPACT214_DEALS || []));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(deals)); } catch (e) {} }
  var deals = load();

  /* ---------- Form <-> deal ---------- */
  form.cause.innerHTML = '<option value="">Select…</option>' + S.causes.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + "</option>"; }).join("");
  form.instrument.innerHTML = '<option value="">Select…</option>' + H.instruments.map(function (n) { return "<option>" + esc(n) + "</option>"; }).join("");
  $("#places").innerHTML = Object.keys(H.places).map(function (p) { return '<option value="' + esc(p) + '">'; }).join("");

  function readForm() {
    var loc = form.location.value.trim();
    var coords = H.places[loc] || null;
    var existing = editingId && deals.find(function (d) { return d.id === editingId; });
    var d = {
      id: H.slugify(form.name.value),
      name: form.name.value.trim(),
      cause: form.cause.value,
      instrument: form.instrument.value,
      amount: Math.round(+form.amount.value || 0),
      date: form.date.value,
      location: loc,
      lat: coords ? coords[0] : (existing ? existing.lat : null),
      lng: coords ? coords[1] : (existing ? existing.lng : null),
      status: "Active",
      summary: form.summary.value.trim(),
      metric: form.metric.value.trim(),
      sample: form.sample.checked
    };
    if (form.rate.value) d.rate = +form.rate.value;
    if (form.termMonths.value) d.termMonths = +form.termMonths.value;
    return d;
  }
  function writeForm(d) {
    ["name", "cause", "instrument", "amount", "date", "location", "summary", "metric", "rate", "termMonths"].forEach(function (k) {
      form[k].value = d[k] == null || d[k] === 0 && k !== "amount" ? "" : d[k];
    });
    if (!d.amount) form.amount.value = "";
    form.sample.checked = !!d.sample;
    refresh();
  }

  /* ---------- Live outputs ---------- */
  function refresh() {
    var d = readForm();
    var previewDeal = Object.assign({}, d, { name: d.name || "Organization name" });
    $("#preview").innerHTML = Site.tomb(previewDeal);
    var pending = d.name && d.amount && !deals.some(function (x) { return x.id === d.id; }) ? [d] : [];
    var all = deals.filter(function (x) { return x.id !== editingId; }).concat(editingId ? [d] : pending);
    var sp = H.portfolioSplit(all, S.fund.raised, S.causes);
    Site.renderSplit($("#split"), sp);
    $("#split-meta").textContent = "· " + money(sp.deployed) + " of " + money(sp.raised) + " deployed" + (pending.length ? " (incl. draft)" : "");
    $("#split-warn").innerHTML = sp.overCommitted
      ? '<strong style="color:var(--accent)">Over-committed by ' + money(sp.deployed - sp.raised) + ".</strong> Update the fund size in data/site-data.js if new capital was raised."
      : "Cash reserve after this deal: " + money(sp.reserve);
    $("#add-btn").textContent = editingId ? "Save changes" : "Add to portfolio";
    renderList();
  }

  function renderList() {
    $("#count").textContent = "· " + deals.length + " deals";
    $("#drafts").innerHTML = deals.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (d) {
      return '<li><span><strong style="font-weight:500">' + esc(d.name) + "</strong> · " + money(d.amount) + (d.sample ? ' <span class="badge">Sample</span>' : "") + '</span><span><button type="button" data-edit="' + d.id + '">edit</button> <button type="button" data-del="' + d.id + '">remove</button></span></li>';
    }).join("") || '<li class="muted">No deals yet.</li>';
  }

  /* ---------- Chat ---------- */
  function say(who, html) {
    var m = document.createElement("div");
    m.className = "msg " + (who === "me" ? "me" : "bot");
    m.innerHTML = '<span class="who">' + (who === "me" ? "You" : "Hermes") + "</span>" + html;
    $("#log").appendChild(m);
    $("#log").scrollTop = $("#log").scrollHeight;
  }

  function splitText() {
    var sp = H.portfolioSplit(deals, S.fund.raised, S.causes);
    return "Fund: " + money(sp.raised) + " · deployed " + money(sp.deployed) + " (" + Math.round(sp.deployedShare * 100) + "%) · reserve " + money(sp.reserve) + "<br>" +
      sp.byCause.map(function (c) { return esc(c.name) + ": " + money(c.amount) + " (" + Math.round(c.share * 100) + "%)"; }).join("<br>");
  }

  function handle(text) {
    var t = text.trim(); if (!t) return;
    say("me", esc(t));
    var low = t.toLowerCase();
    if (/^(help|\?)$/.test(low)) {
      return say("bot", "Describe a deal: amount, organization, instrument, cause area, location and date. I’ll fill in the form and draw the tombstone.<br>Other commands: <b>split</b> (portfolio split), <b>remove &lt;name&gt;</b>, <b>export</b>.");
    }
    if (/^(split|portfolio|status)\b/.test(low)) return say("bot", splitText());
    if (/^export\b/.test(low)) { exportFile(); return say("bot", "Downloaded <code>deals.js</code>. Replace <code>data/deals.js</code> with it and push to publish."); }
    var rm = t.match(/^(?:remove|delete)\s+(.+)/i);
    if (rm) {
      var q = rm[1].toLowerCase();
      var hit = deals.find(function (d) { return d.name.toLowerCase().indexOf(q) !== -1 || d.id === H.slugify(q); });
      if (!hit) return say("bot", "I couldn’t find a deal matching “" + esc(rm[1]) + "”.");
      deals = deals.filter(function (d) { return d !== hit; }); save(); refresh();
      return say("bot", "Removed " + esc(hit.name) + ". " + splitText());
    }

    var d = H.parseDeal(t);
    editingId = null;
    writeForm(d);
    var miss = H.missingFields(d);
    var cause = (S.causes.find(function (c) { return c.id === d.cause; }) || {}).name;
    var got = [
      d.name && "<b>" + esc(d.name) + "</b>", d.amount && money(d.amount), d.instrument && esc(d.instrument),
      cause && esc(cause), d.location && esc(d.location), d.date && H.fmtMonth(d.date),
      d.rate && d.rate + "%", d.termMonths && d.termMonths + " months"
    ].filter(Boolean).join(" · ");
    say("bot", "Got it: " + (got || "nothing yet") + ".<br>" +
      (miss.length ? "Still need: <b>" + miss.join(", ") + "</b> — fill them in below or tell me." : "Looks complete. Check the preview, then hit <b>Add to portfolio</b>."));
  }

  $("#chat-form").addEventListener("submit", function (e) { e.preventDefault(); handle($("#chat-text").value); $("#chat-text").value = ""; });
  $("#chat-text").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#chat-form").requestSubmit(); } });

  var EXAMPLES = [
    "We invested $5,000 in Fresh Start Kitchens through a SAFE note for healthy food access in West Dallas on Oct 12, 2026",
    "Approved a $3.5k low-interest loan to Bright Minds Academy at 3% for 24 months for education in Pleasant Grove",
    "split",
    "help"
  ];
  $("#examples").innerHTML = EXAMPLES.map(function (x) { return '<button type="button">' + esc(x.length > 60 ? x.slice(0, 58) + "…" : x) + "</button>"; }).join("");
  Array.prototype.forEach.call(document.querySelectorAll("#examples button"), function (b, i) {
    b.addEventListener("click", function () { $("#chat-text").value = EXAMPLES[i]; $("#chat-text").focus(); });
  });

  /* ---------- Actions ---------- */
  form.addEventListener("input", refresh);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var d = readForm();
    if (!editingId && deals.some(function (x) { return x.id === d.id; })) { say("bot", "A deal with that name already exists — click <b>edit</b> on it instead."); return; }
    if (editingId) deals = deals.map(function (x) { return x.id === editingId ? d : x; });
    else deals.push(d);
    save();
    say("bot", (editingId ? "Updated " : "Added ") + "<b>" + esc(d.name) + "</b>. " + splitText() + "<br>Click <b>Download deals.js</b> when you’re ready to publish.");
    editingId = null; form.reset(); refresh();
  });
  $("#clear-btn").addEventListener("click", function () { editingId = null; form.reset(); refresh(); });

  $("#drafts").addEventListener("click", function (e) {
    var del = e.target.getAttribute("data-del"), edit = e.target.getAttribute("data-edit");
    if (del) { deals = deals.filter(function (d) { return d.id !== del; }); save(); refresh(); }
    if (edit) { editingId = edit; writeForm(deals.find(function (d) { return d.id === edit; })); form.scrollIntoView({ behavior: "smooth" }); }
  });

  function exportFile() { Site.download("deals.js", new Blob([H.serializeDeals(deals)], { type: "text/javascript" })); }
  $("#export").addEventListener("click", exportFile);
  $("#copy").addEventListener("click", function () {
    var txt = H.serializeDeals(deals);
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
      function () { say("bot", "Copied the full <code>deals.js</code> to your clipboard."); },
      function () { exportFile(); });
  });
  $("#dl-all").addEventListener("click", function () {
    deals.forEach(function (d, i) { setTimeout(function () { Site.downloadPNG(d); }, i * 400); });
  });
  $("#reset").addEventListener("click", function () {
    if (!confirm("Discard local changes and reload the published deals?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    deals = JSON.parse(JSON.stringify(window.IMPACT214_DEALS || [])); editingId = null; form.reset(); refresh();
  });
  $("#dl-png").addEventListener("click", function () { var d = readForm(); if (d.name) Site.downloadPNG(d); });
  $("#dl-svg").addEventListener("click", function () { var d = readForm(); if (d.name) Site.downloadSVG(d); });

  say("bot", "Hi, I’m Hermes. Tell me about a deal the committee closed and I’ll make the tombstone and update the portfolio split. Type <b>help</b> for commands.");
  refresh();
})();
