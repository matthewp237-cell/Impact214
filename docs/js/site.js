/* =====================================================================
   IMPACT 214 — SITE SCRIPT
   Header, footer, forms, charts and page renderers. Content comes from
   data/site-data.js and data/deals.js — you rarely need to edit this.
   To add a nav link: edit NAV below (it updates every page at once).
   ===================================================================== */
(function () {
  var S = window.IMPACT214, DEALS = window.IMPACT214_DEALS || [], H = window.Hermes;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  var money = H.fmtMoney;
  var pct = function (x) { return (x * 100).toFixed(x > 0 && x < 0.1 ? 1 : 0) + "%"; };
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; };
  var page = document.body.getAttribute("data-page");

  var NAV_LEFT = [["strategy.html", "Strategy"], ["portfolio.html", "Portfolio"], ["investors.html", "Investors"]];
  var NAV_RIGHT = [["team.html", "Team"], ["get-involved.html", "Get involved"]];

  /* ---------- Header ---------- */
  function link(item) {
    var strip = function (p) { return p.replace(/\.html$/, "") || "index"; };
    var here = strip(location.pathname.split("/").pop());
    return '<a href="' + item[0] + '"' + (here === strip(item[0]) ? ' aria-current="page"' : "") + ">" + item[1] + "</a>";
  }
  function renderHeader() {
    var el = $("#site-header"); if (!el) return;
    var a = S.config.announcement;
    el.innerHTML =
      '<a class="skip" href="#main">Skip to content</a>' +
      (a && a.text ? '<div class="announce"><a href="' + a.href + '">' + esc(a.text) + " &rsaquo;</a></div>" : "") +
      '<nav class="nav" aria-label="Main"><div class="nav-inner">' +
        '<a class="mark mark-mobile" href="index.html" aria-label="IMPACT 214 home">214</a>' +
        '<div class="nav-links">' + NAV_LEFT.map(link).join("") +
          '<a class="mark" href="index.html" aria-label="IMPACT 214 home">214</a>' +
          NAV_RIGHT.map(link).join("") + "</div>" +
        '<div class="nav-right"><a class="text-link" href="assets/docs/impact214-fund-brief.pdf" target="_blank" rel="noopener">Fund brief</a>' +
          '<a class="btn sm" href="get-involved.html#invest">Invest</a>' +
          '<button class="menu-btn" aria-label="Open menu" aria-expanded="false"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>' +
      "</div>" +
      '<div class="mobile-menu">' + NAV_LEFT.concat(NAV_RIGHT).concat([["assets/docs/impact214-fund-brief.pdf", "Fund brief"]]).map(link).join("") + "</div></nav>";

    var btn = $(".menu-btn", el), menu = $(".mobile-menu", el);
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
    var nav = $(".nav", el);
    window.addEventListener("scroll", function () { nav.classList.toggle("scrolled", window.scrollY > 10); }, { passive: true });
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    var el = $("#site-footer"); if (!el) return;
    var c = S.config;
    el.innerHTML = '<footer><div class="wrap"><div class="foot">' +
      '<div class="brand"><img src="assets/img/logo.jpg" alt="IMPACT 214 logo"><p class="muted small" style="margin-top:14px;max-width:280px">A student-led, faculty-advised impact investment fund for ' + esc(S.fund.region) + ".</p></div>" +
      "<div><h4>Fund</h4><ul>" +
        '<li><a href="strategy.html">Investment strategy</a></li><li><a href="portfolio.html">Portfolio</a></li>' +
        '<li><a href="investors.html">Investor relations</a></li><li><a href="assets/docs/impact214-fund-brief.pdf" target="_blank" rel="noopener">Fund brief (PDF)</a></li></ul></div>' +
      "<div><h4>Get involved</h4><ul>" +
        '<li><a href="get-involved.html#invest">Invest</a></li><li><a href="get-involved.html#donate">Donate</a></li>' +
        '<li><a href="get-involved.html#mentor">Mentor</a></li><li><a href="get-involved.html#apply">Apply for funding</a></li></ul></div>' +
      "<div><h4>Contact</h4><ul>" +
        '<li><a href="mailto:' + c.contactEmail + '">' + c.contactEmail + "</a></li>" +
        '<li><a href="mailto:' + c.joinEmail + '">' + c.joinEmail + "</a></li>" +
        '<li class="muted">' + esc(c.address) + "</li>" +
        '<li><a href="' + c.linkedin + '" target="_blank" rel="noopener">LinkedIn</a> · <a href="' + c.instagram + '" target="_blank" rel="noopener">Instagram</a></li></ul></div>' +
      '</div><div class="foot-bottom"><span>© ' + new Date().getFullYear() + " IMPACT 214 · A class project in social impact investing at SMU.</span>" +
      '<span><a href="team.html">Team</a> · <a href="hermes.html">Hermes (team tool)</a></span></div></div></footer>';
  }

  /* ---------- Forms: Formspree if configured, else pre-filled email ---------- */
  function initForms() {
    $$("form[data-form]").forEach(function (form) {
      // amount chips
      $$(".amounts .chip", form).forEach(function (chip) {
        chip.addEventListener("click", function () {
          $$(".amounts .chip", form).forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
          chip.setAttribute("aria-pressed", "true");
          var input = $("input[name=amount]", form);
          if (chip.dataset.amount === "other") { input.value = ""; input.focus(); }
          else input.value = chip.dataset.amount;
        });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;
        var data = new FormData(form);
        if (data.get("_gotcha")) return; // spam honeypot
        var kind = form.getAttribute("data-form");
        var msg = $(".form-msg", form);
        var subject = "[IMPACT 214] " + kind + (data.get("name") ? " — " + data.get("name") : "");
        data.append("_subject", subject);
        data.append("form", kind);
        var btn = $("button[type=submit]", form);

        function done(text) { msg.textContent = text; msg.classList.add("show"); form.reset(); $$(".amounts .chip", form).forEach(function (c) { c.setAttribute("aria-pressed", "false"); }); }

        if (S.config.formEndpoint) {
          btn.disabled = true;
          fetch(S.config.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
            .then(function (r) { if (!r.ok) throw new Error(r.status); done(form.dataset.success || "Thanks — we received your submission and will be in touch."); })
            .catch(function () { mailtoFallback(data, subject); done("We opened your email app to finish sending. If nothing opened, email " + S.config.contactEmail + "."); })
            .then(function () { btn.disabled = false; });
        } else {
          mailtoFallback(data, subject);
          done("Your email app should open with everything filled in — just hit send. If it didn't, email " + S.config.contactEmail + ".");
        }
      });
    });
  }
  function mailtoFallback(data, subject) {
    var lines = [];
    data.forEach(function (v, k) { if (k.charAt(0) !== "_" && k !== "form" && v) lines.push(k.replace(/_/g, " ") + ": " + v); });
    location.href = "mailto:" + S.config.contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  /* ---------- Tombstone helpers ---------- */
  function tomb(deal) { return H.tombstoneSVG(deal, S.causes); }
  var CORE = S.causes.filter(function (c) { return !c.portfolioOnly; });
  function causeOf(id) { return S.causes.find(function (c) { return c.id === id; }) || { name: "Other", color: "#8A8578" }; }

  function download(name, blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function downloadSVG(deal) { download(deal.id + "-tombstone.svg", new Blob([tomb(deal)], { type: "image/svg+xml" })); }
  function downloadPNG(deal) {
    var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = 1200; c.height = 1500;
      c.getContext("2d").drawImage(img, 0, 0, 1200, 1500);
      c.toBlob(function (b) { download(deal.id + "-tombstone.png", b); }, "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(tomb(deal));
  }

  function tombCard(deal) {
    var d = document.createElement("article");
    d.className = "tomb"; d.dataset.cause = deal.cause;
    d.innerHTML = tomb(deal) +
      '<div class="meta"><strong>' + esc(deal.name) + "</strong>" + esc(deal.summary || "") +
      (deal.metric ? '<br><span class="small">Impact: ' + esc(deal.metric) + "</span>" : "") + "</div>" +
      '<div class="actions"><button type="button" data-dl="png">Download PNG</button><button type="button" data-dl="svg">SVG</button></div>';
    $("[data-dl=png]", d).addEventListener("click", function () { downloadPNG(deal); });
    $("[data-dl=svg]", d).addEventListener("click", function () { downloadSVG(deal); });
    return d;
  }

  /* ---------- Charts ---------- */
  var tipEl;
  function tip(e, html) {
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "tip"; tipEl.setAttribute("role", "tooltip"); document.body.appendChild(tipEl); }
    if (!html) { tipEl.classList.remove("show"); return; }
    tipEl.innerHTML = html; tipEl.classList.add("show");
    var x = Math.min(e.clientX + 14, window.innerWidth - tipEl.offsetWidth - 8);
    tipEl.style.left = x + "px"; tipEl.style.top = (e.clientY + 14) + "px";
  }

  function renderSplit(el, split) {
    var parts = split.byCause.filter(function (c) { return c.amount > 0; })
      .concat(split.reserve > 0 ? [{ id: "reserve", name: "Cash reserve", amount: split.reserve, share: split.reserve / split.raised }] : []);
    var total = Math.max(split.raised, split.deployed);
    el.innerHTML = '<div class="stack" role="img" aria-label="Portfolio split by cause area">' +
      parts.map(function (p) {
        return '<div class="seg' + (p.id === "reserve" ? " reserve" : "") + '" style="flex:' + p.amount + ";" + (p.color ? "background:" + p.color : "") + '" data-tip="<b>' + esc(p.name) + "</b><br>" + money(p.amount) + " · " + pct(p.amount / total) + '"></div>';
      }).join("") + "</div>" +
      '<div class="legend">' + parts.map(function (p) {
        return "<span><i style=\"" + (p.color ? "background:" + p.color : "background:repeating-linear-gradient(135deg,var(--ink-3) 0 2px,transparent 2px 4px)") + "\"></i>" + esc(p.name) + " <b>" + pct(p.amount / total) + "</b></span>";
      }).join("") + "</div>" +
      '<details class="table-view"><summary>View as table</summary><div class="table-scroll"><table class="data"><thead><tr><th>Segment</th><th class="num">Amount</th><th class="num">Share of fund</th></tr></thead><tbody>' +
      parts.map(function (p) { return "<tr><td>" + esc(p.name) + '</td><td class="num">' + money(p.amount) + '</td><td class="num">' + pct(p.amount / total) + "</td></tr>"; }).join("") +
      "</tbody></table></div></details>";
    $$(".seg", el).forEach(function (s) {
      s.addEventListener("mousemove", function (e) { tip(e, s.dataset.tip); });
      s.addEventListener("mouseleave", function (e) { tip(e, null); });
    });
  }

  function renderInstrumentBars(el, split) {
    var max = Math.max.apply(null, split.byInstrument.map(function (i) { return i.amount; }).concat([1]));
    el.innerHTML = '<div class="bars">' + split.byInstrument.map(function (i) {
      return '<div class="row" data-tip="<b>' + esc(i.name) + "</b><br>" + money(i.amount) + " · " + pct(i.share) + ' of deployed"><span>' + esc(i.name) + '</span><div class="track"><div class="fill" style="width:' + (i.amount / max * 100) + '%"></div></div><span class="val">' + money(i.amount) + "</span></div>";
    }).join("") + "</div>";
    $$(".row", el).forEach(function (r) {
      r.addEventListener("mousemove", function (e) { tip(e, r.dataset.tip); });
      r.addEventListener("mouseleave", function (e) { tip(e, null); });
    });
  }

  /* ---------- In the field (class visits + videos) ---------- */
  function liteVideo(id, title) {
    // Shows a thumbnail; YouTube only loads when the visitor clicks play.
    return '<button type="button" class="lite-yt" data-yt="' + esc(id) + '" aria-label="Play video: ' + esc(title) + '" style="background-image:url(https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg)"><span class="play" aria-hidden="true"></span></button>';
  }
  function bindVideos(root) {
    $$(".lite-yt", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var f = document.createElement("iframe");
        f.src = "https://www.youtube-nocookie.com/embed/" + b.dataset.yt + "?autoplay=1&rel=0";
        f.title = b.getAttribute("aria-label").replace("Play video: ", "");
        f.allow = "accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture";
        f.allowFullscreen = true;
        b.replaceWith(f);
      });
    });
  }
  function renderField(el, opts) {
    if (!el || !S.fieldWork) return;
    opts = opts || {};
    var items = S.fieldWork.slice(0, opts.limit || 99);
    el.innerHTML = '<div class="grid-3 field">' + items.map(function (f) {
      return '<article class="card field-card">' +
        '<img class="card-img" style="aspect-ratio:1" src="' + f.image + '" alt="IMPACT 214 × ' + esc(f.org) + '" loading="lazy">' +
        '<div class="eyebrow">' + esc(f.kind) + " · " + esc(f.date) + '</div>' +
        '<h3 style="margin-top:10px">' + esc(f.org) + ' <span class="badge" style="vertical-align:middle">' + esc(f.tag) + "</span></h3>" +
        '<p class="it" style="color:var(--ink);margin-top:8px">“' + esc(f.quote) + "”</p>" +
        (opts.compact ? "" : '<p class="small" style="margin-top:12px">' + esc(f.about) + "</p>") +
        '<div class="field-links">' +
          (f.post ? '<a href="' + f.post + '" target="_blank" rel="noopener">Instagram post</a>' : "") +
          (f.site ? '<a href="' + f.site + '" target="_blank" rel="noopener">' + esc(f.org) + "</a>" : "") +
        "</div></article>";
    }).join("") + "</div>";
    var vids = items.filter(function (f) { return f.video; });
    if (!opts.compact && vids.length) {
      el.innerHTML += '<div class="grid-2" style="margin-top:32px">' + vids.map(function (f) {
        return '<figure class="video">' + liteVideo(f.video, f.videoTitle) + "<figcaption>" + esc(f.videoTitle) + "</figcaption></figure>";
      }).join("") + "</div>";
      bindVideos(el);
    }
  }

  function split() { return H.portfolioSplit(DEALS, S.fund.raised, S.causes); }
  function hasSamples() { return DEALS.some(function (d) { return d.sample; }); }
  function sampleNotice(el) {
    if (el && hasSamples()) el.innerHTML = '<p class="notice">Deals marked <span class="badge">Illustrative</span> are sample investments showing how the fund will report. They will be replaced as the student committee closes real deals.</p>';
  }
  function fill(sel, val) { $$(sel).forEach(function (e) { e.textContent = val; }); }

  /* ---------- Page: Home ---------- */
  function home() {
    var sp = split();
    fill("[data-stat=raised]", money(S.fund.raised));
    fill("[data-stat=deals]", sp.count);
    fill("[data-stat=causes]", CORE.length);
    fill("[data-stat=founded]", S.fund.founded);

    // YC-style scroller: cause names in the middle, story left, tombstone right
    var names = $("#cause-names"), left = $("#cause-left"), right = $("#cause-right"), cap = $("#cause-right-cap");
    if (names) {
      names.innerHTML = CORE.map(function (c, i) { return '<li><button type="button" data-i="' + i + '">' + esc(c.name) + "</button></li>"; }).join("");
      var idx = 0, timer;
      var show = function (i) {
        idx = i; var c = CORE[i];
        $$("button", names).forEach(function (b, j) { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
        var deals = DEALS.filter(function (d) { return d.cause === c.id; });
        var amt = deals.reduce(function (s, d) { return s + d.amount; }, 0);
        left.innerHTML = (c.image ? '<img class="card-img" src="' + c.image + '" alt="Illustration: ' + esc(c.name) + '">' : "") + '<div><div class="eyebrow"><span class="dot" style="background:' + c.color + '"></span>Cause area 0' + (i + 1) + '</div><h3 style="margin-top:16px;font-size:32px">' + esc(c.name) + "</h3><p>" + esc(c.blurb) + "</p></div>" +
          '<div class="muted small" style="margin-top:16px">' + (deals.length ? money(amt) + " committed across " + deals.length + " deal" + (deals.length > 1 ? "s" : "") : "Pipeline in diligence") + "</div>";
        if (deals[0]) { right.innerHTML = tomb(deals[0]); cap.textContent = deals[0].name + " · " + deals[0].location; }
        else { right.innerHTML = '<div style="padding:60px 24px;text-align:center" class="muted">Your organization could be here.<br><a href="get-involved.html#apply">Apply for funding</a></div>'; cap.textContent = ""; }
      };
      var play = function () { clearInterval(timer); timer = setInterval(function () { show((idx + 1) % CORE.length); }, 4000); };
      names.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { show(+b.dataset.i); play(); } });
      var sc = $(".scroller");
      sc.addEventListener("mouseenter", function () { clearInterval(timer); });
      sc.addEventListener("mouseleave", play);
      show(0);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play();
    }

    renderField($("#home-field"), { compact: true, limit: 3 });
    var strip = $("#home-tombs");
    if (strip) DEALS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 4).forEach(function (d) { strip.appendChild(tombCard(d)); });
  }

  /* ---------- Page: Portfolio ---------- */
  function portfolio() {
    var sp = split();
    sampleNotice($("#sample-notice"));
    fill("[data-stat=raised]", money(sp.raised));
    fill("[data-stat=deployed]", money(sp.deployed));
    fill("[data-stat=reserve]", money(sp.reserve));
    fill("[data-stat=deals]", sp.count);
    fill("[data-stat=deployed-share]", pct(sp.deployedShare));
    renderSplit($("#split-cause"), sp);
    renderInstrumentBars($("#split-instrument"), sp);
    renderField($("#field-list"));

    var grid = $("#tombs"), chips = $("#filters");
    var sorted = DEALS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    sorted.forEach(function (d) { grid.appendChild(tombCard(d)); });
    chips.innerHTML = '<button class="chip" aria-pressed="true" data-f="all">All</button>' +
      S.causes.filter(function (c) { return DEALS.some(function (d) { return d.cause === c.id; }); }).map(function (c) { return '<button class="chip" aria-pressed="false" data-f="' + c.id + '"><span class="sw" style="background:' + c.color + '"></span>' + esc(c.name) + "</button>"; }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chips).forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
      $$(".tomb", grid).forEach(function (t) { t.style.display = b.dataset.f === "all" || t.dataset.cause === b.dataset.f ? "" : "none"; });
    });

    var tbody = $("#deal-table tbody");
    tbody.innerHTML = sorted.map(function (d) {
      return "<tr><td>" + esc(d.name) + (d.sample ? ' <span class="badge">Illustrative</span>' : "") + "</td><td>" + esc(causeOf(d.cause).name) + "</td><td>" + esc(H.termsLine(d)) + "</td><td>" + esc(d.location) + "</td><td>" + esc(H.fmtMonth(d.date)) + '</td><td class="num">' + money(d.amount) + "</td></tr>";
    }).join("");

    if (window.L && $("#map")) {
      var map = L.map("map", { scrollWheelZoom: false }).setView([32.78, -96.85], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap contributors" }).addTo(map);
      var pts = [];
      DEALS.forEach(function (d) {
        if (d.lat == null) return;
        pts.push([d.lat, d.lng]);
        L.circleMarker([d.lat, d.lng], { radius: 9, color: "#fff", weight: 2, fillColor: causeOf(d.cause).color, fillOpacity: 1 })
          .addTo(map).bindPopup("<b>" + esc(d.name) + "</b><br>" + money(d.amount) + " · " + esc(d.instrument) + "<br>" + esc(d.location));
      });
      if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40], maxZoom: 12 });
    }
  }

  /* ---------- Page: Investors ---------- */
  function investors() {
    var sp = split();
    sampleNotice($("#sample-notice"));
    fill("[data-stat=raised]", money(sp.raised));
    fill("[data-stat=deployed]", money(sp.deployed));
    fill("[data-stat=reserve]", money(sp.reserve));
    fill("[data-stat=deals]", sp.count);
    fill("[data-stat=rate]", sp.avgLoanRate ? sp.avgLoanRate.toFixed(1) + "%" : "—");
    renderSplit($("#split-cause"), sp);

    $("#reports tbody").innerHTML = S.reports.map(function (r) {
      var action = r.status === "available" ? '<a class="arrow-link" href="' + r.href + '"' + (/\.pdf$/.test(r.href) ? ' target="_blank" rel="noopener"' : "") + ">Open</a>" : '<span class="badge">Expected ' + esc(r.date) + "</span>";
      return "<tr><td>" + esc(r.title) + '</td><td class="muted">' + esc(r.type) + '</td><td class="muted">' + (r.status === "available" ? esc(r.date) : "—") + '</td><td class="num">' + action + "</td></tr>";
    }).join("");

    $("#timeline").innerHTML = S.updates.map(function (u) {
      return '<li><div class="when">' + esc(u.date) + "</div><h3>" + esc(u.title) + "</h3><p>" + esc(u.body) + "</p></li>";
    }).join("");

    $("#faq").innerHTML = S.faq.map(function (f) { return "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>"; }).join("");
  }

  /* ---------- Page: Team ---------- */
  function team() {
    $("#team").innerHTML = S.team.map(function (g) {
      return '<div style="margin-bottom:64px"><h2 style="margin-bottom:32px">' + esc(g.group) + '</h2><div class="people">' +
        g.members.map(function (m) {
          return '<div class="person"><img src="' + m.photo + '" alt="' + esc(m.name) + '" loading="lazy"><h3>' + esc(m.name) + "</h3><p>" + esc(m.role) + "</p></div>";
        }).join("") +
        '<a class="person join" href="get-involved.html#join"><div><div class="serif" style="font-size:22px">Join the team</div><p class="muted small">Students & mentors welcome</p></div></a>' +
        "</div></div>";
    }).join("");
  }

  /* ---------- Page: Get involved ---------- */
  function involved() {
    var plat = $("#platform-link");
    if (plat) {
      if (S.config.investPlatformUrl) { plat.href = S.config.investPlatformUrl; plat.textContent = "Invest on " + S.config.investPlatformName; }
      else plat.style.display = "none";
    }
    $$("select[name=cause_area]").forEach(function (sel) {
      sel.innerHTML = '<option value="">Select…</option>' + S.causes.map(function (c) { return "<option>" + esc(c.name) + "</option>"; }).join("") + "<option>Other</option>";
    });
    // preselect pledge type from #hash
    var type = $("select[name=pledge_type]");
    var map = { "#invest": "Invest", "#donate": "Donate (tax-deductible DAF grant)" };
    if (type && map[location.hash]) type.value = map[location.hash];
    $$("[data-pledge]").forEach(function (a) {
      a.addEventListener("click", function () { if (type) type.value = a.dataset.pledge; });
    });
  }

  /* ---------- Page: Strategy ---------- */
  function strategy() {
    var el = $("#causes");
    if (el) el.innerHTML = CORE.map(function (c, i) {
      return '<div class="card">' + (c.image ? '<img class="card-img" src="' + c.image + '" alt="" loading="lazy">' : "") + '<div class="num">0' + (i + 1) + '</div><h3><span class="dot" style="display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:10px;background:' + c.color + '"></span>' + esc(c.name) + "</h3><p>" + esc(c.blurb) + "</p></div>";
    }).join("");
    var ins = $("#instruments");
    if (ins) ins.innerHTML = S.instruments.map(function (i) { return '<div class="card"><h3>' + esc(i.name) + "</h3><p>" + esc(i.detail) + "</p></div>"; }).join("");
  }

  renderHeader();
  renderFooter();
  initForms();
  ({ home: home, portfolio: portfolio, investors: investors, team: team, involved: involved, strategy: strategy }[page] || function () {})();

  window.Site = { tomb: tomb, tombCard: tombCard, renderSplit: renderSplit, renderInstrumentBars: renderInstrumentBars, downloadPNG: downloadPNG, downloadSVG: downloadSVG, download: download, causeOf: causeOf, esc: esc };
})();
