/* Site logic. Content lives in js/data.js.
   Phone API for the 3D chat:
     Site.select("07")                       -> selects an activity (updates screen, keys, detail panel)
     document.addEventListener("activity:select", e => e.detail.id)  -> listen for selections
     Site.message(status, big, text)         -> write to the phone screen
     Site.openProof("P07-01")                -> opens the proof panel
     Site.stage(a)                           -> { key, word } for an activity's stage light */
{
  const D = window.SITE;
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = Object.fromEntries(D.activities.map((a) => [a.id, a]));
  const proofById = Object.fromEntries(D.evidence.map((p) => [p.id, p]));
  const keyToId = (k) => (k === "0" ? "10" : /^[1-9]$/.test(k) ? "0" + k : null);
  const idToKey = (id) => String(Number(id) % 10);
  const tbc = (on) => (on ? '<span class="tbc">to confirm</span>' : "");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = null;

  /* ---------- stages: only from the activity file; null = unknown ---------- */
  const STAGES = { finished: "Finished", ongoing: "Ongoing", demo: "Demo", planned: "Planned" };
  function stage(a) {
    const key = STAGES[a.stage] ? a.stage : "unknown";
    return { key, word: key === "unknown" ? "Stage unknown" : STAGES[key] };
  }
  const led = (a) => `<span class="led led-${stage(a).key}" aria-hidden="true"></span>`;
  const legend = () => `<ul class="legend" aria-label="What the lights mean">${["finished", "ongoing", "demo", "planned", "unknown"]
    .map((k) => `<li><span class="led led-${k}" aria-hidden="true"></span>${k === "unknown" ? "Not confirmed yet" : STAGES[k]}</li>`).join("")}</ul>`;

  /* ---------- phone: keys with a label and a stage light underneath ---------- */
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  $("#keypad").innerHTML = keys.map((k) => {
    const a = byId[keyToId(k)];
    if (!a) return `<div class="kc"><button class="key dim" data-k="${k}" aria-label="Key ${k}">${k}</button><span class="klabel" aria-hidden="true"></span></div>`;
    return `<div class="kc"><button class="key" data-k="${k}" aria-label="${esc(`Key ${k}: ${a.title}. ${stage(a).word}.`)}">${k}</button>` +
      `<span class="klabel" aria-hidden="true">${led(a)}${esc(a.label)}</span></div>`;
  }).join("");

  function message(status, big, text) {
    $("#scr-status").textContent = status;
    $("#scr-num").textContent = big;
    $("#scr-text").textContent = text;
  }

  const proofLink = (pid) => (pid ? `<button type="button" class="pid" data-proof="${esc(pid)}" aria-label="Proof ${esc(pid)}">${esc(pid)}</button>` : "");

  function select(id) {
    const a = byId[id];
    if (!a) return;
    current = id;
    message("CALLING", a.id, a.short);
    document.querySelectorAll(".key").forEach((b) => b.classList.toggle("on", keyToId(b.dataset.k) === id));
    document.querySelectorAll(".acts [data-sel]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.sel === id)));
    const st = stage(a);
    $("#detail").innerHTML = `
      <div class="meta">${esc(a.id)} · ${esc(a.grades)} · ${led(a)} ${esc(st.word)}${tbc(a.stageConfirm && st.key !== "unknown")}</div>
      <h2>${esc(a.title)}</h2>
      <p>${esc(a.summary)}</p>
      <p class="role">${esc(a.role)}</p>
      <ul class="results">${a.results.map((r) => `<li>${esc(r.text)}${proofLink(r.proof)}${tbc(r.confirm)}</li>`).join("")}</ul>
      ${a.caseId ? `<a class="more" href="#${esc(a.caseId)}">Read the full story →</a>` : ""}`;
    document.dispatchEvent(new CustomEvent("activity:select", { detail: { id } }));
  }

  /* ---------- dialling: each key opens its activity at once ---------- */
  function dial(k) { const id = keyToId(k); if (id) select(id); }
  $("#keypad").addEventListener("click", (e) => {
    const b = e.target.closest(".key");
    if (b) dial(b.dataset.k);
  });
  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) return;
    if (!$("#home").hidden && /^[0-9]$/.test(e.key)) dial(e.key);
  });

  /* ---------- home: intro and the activity list, 1 to 0 in keypad order ---------- */
  $("#problem").textContent = D.problem;
  $("#intro").textContent = D.intro;
  $("#updated").textContent = "Updated " + D.updated;
  $("#detail").innerHTML = `<p class="empty">Nothing called yet. Try 3.</p>`;
  const order = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"];
  $("#acts").innerHTML = `<div class="acts-head"><h2>All ten</h2>${legend()}</div><ol class="acts">${order.map((id) => {
    const a = byId[id], st = stage(a);
    return `<li><button type="button" data-sel="${id}" aria-current="false">
      <span class="n">${idToKey(id)}</span>
      <span class="t"><b>${esc(a.title)}</b><span class="l">${esc(a.line)}${tbc(!a.line)}</span></span>
      <span class="st">${led(a)}${esc(st.word)}${tbc(a.stageConfirm && st.key !== "unknown")}</span>
      <span class="y">${esc(a.grades)}${tbc(!a.grades)}</span></button></li>`;
  }).join("")}</ol>`;
  $("#acts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sel]");
    if (!b) return;
    select(b.dataset.sel);
    $("#phone-stage").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
  });

  /* ---------- proof panel: opens wherever a proof ID is tapped ---------- */
  const panel = document.createElement("dialog");
  panel.className = "proof-panel";
  panel.setAttribute("aria-labelledby", "pp-title");
  document.body.append(panel);
  const ready = (p) => !!(p.url || p.preview);
  const sampleThumb = () => `<svg viewBox="0 0 240 160" role="img" aria-label="Sample preview: a document with private details covered" class="thumb-svg">
    <rect x="58" y="10" width="124" height="140" fill="#FBFAF6" stroke="#2340A8" stroke-width="1.5"/>
    <path d="M72 30h70M72 44h96M72 58h84" stroke="#2340A8" stroke-width="2"/><rect x="72" y="72" width="62" height="10" fill="#1B1E22"/>
    <path d="M72 96h96M72 110h60" stroke="#2340A8" stroke-width="2"/><rect x="72" y="122" width="44" height="10" fill="#1B1E22"/>
    <text x="120" y="88" text-anchor="middle" transform="rotate(-18 120 88)" font-family="Archivo, sans-serif" font-weight="800" font-size="22" fill="#B4471F" opacity=".85">SAMPLE</text></svg>`;
  function proofBody(p, isSample) {
    const a = byId[p.act];
    const thumb = isSample ? sampleThumb() : p.preview ? `<img src="${esc(p.preview)}" alt="${esc(`Preview of ${p.id}: ${p.what}`)}" loading="lazy">` : "";
    const action = isSample ? `<p class="pp-note">Sample. Not a real proof. Real ones get “Open full file” (a view-only link) or “Private. Available on request.”</p>`
      : p.public === false ? `<p class="pp-note">Private. Available on request.</p>`
      : p.url ? `<a class="pp-open" href="${esc(p.url)}" target="_blank" rel="noopener">Open full file</a>`
      : `<p class="pp-note">Not online yet. Available on request.</p>`;
    return `${thumb ? `<div class="pp-thumb">${thumb}</div>` : ""}
      <dl class="pp-facts"><div><dt>Shows</dt><dd>${esc(p.what)}</dd></div>
      ${a ? `<div><dt>Activity</dt><dd>${esc(idToKey(a.id))} · ${esc(a.title)}</dd></div>` : ""}
      ${p.date ? `<div><dt>Date</dt><dd>${esc(p.date)}</dd></div>` : ""}</dl>${action}`;
  }
  function openProof(pid) {
    const isSample = pid === D.proofSample.id;
    const p = isSample ? D.proofSample : proofById[pid];
    if (!p) return;
    panel.innerHTML = `<div class="pp-head"><h2 id="pp-title">${isSample ? "Sample proof" : `Proof ${esc(p.id)}`}</h2>
      <button type="button" class="pp-close" aria-label="Close">×</button></div>${proofBody(p, isSample)}`;
    if (!panel.open) panel.showModal();
    panel.querySelector(".pp-close").focus();
  }
  panel.addEventListener("click", (e) => { if (e.target === panel || e.target.closest(".pp-close")) panel.close(); });
  document.addEventListener("click", (e) => { if (e.target.closest(".pl-print")) print(); });
  document.addEventListener("click", (e) => {
    const p = e.target.closest("[data-proof]");
    if (!p) return;
    e.preventDefault();
    openProof(p.dataset.proof);
  });

  /* ---------- pages ---------- */
  const back = `<a class="back" href="#">← Back to the phone</a>`;

  // Plain list: the fast, printable version. Same parts in every row, from the activity files.
  function listPage() {
    return `<div class="plain">${back}
      <h1>All ten activities</h1>
      <p class="pl-meta">${esc(D.name)} · ${esc(D.updated)} · Proof IDs (like P07-01) refer to the Proof page${D.siteUrl ? ` at ${esc(D.siteUrl)}/#evidence` : " on this site"}.
        <button type="button" class="pl-print">Print or save as PDF</button></p>
      <ol class="pl">${order.map((id) => {
        const a = byId[id], st = stage(a), r = a.results[a.key ?? 0];
        const miss = (v) => (v ? esc(v) : "") + (v ? "" : " (to confirm)");
        return `<li><span class="pl-n">${esc(id)}</span><div>
          <h2>${esc(a.title)}</h2>
          <p>${miss(a.did)}</p>
          <p class="pl-row"><span>Years: ${miss(a.grades)}</span><span>Time: ${miss(a.hours)}</span><span>Stage: ${st.key === "unknown" ? "unknown (to confirm)" : esc(st.word) + (a.stageConfirm ? " (to confirm)" : "")}</span></p>
          <p class="pl-row"><span>Result: ${r ? esc(r.text) + (r.confirm ? " (to confirm)" : "") + " " + (r.proof ? proofLink(r.proof) : "(proof to add)") : "(to confirm)"}</span></p>
        </div></li>`;
      }).join("")}</ol></div>`;
  }

  function casePage(cid) {
    const c = D.cases[cid], a = byId[c.activity], st = stage(a);
    const proofs = D.evidence.filter((e) => e.act === a.id && e.public !== false);
    const fig = window.FIGURES?.[cid] ? window.FIGURES[cid]() : "";
    return `${back}<div class="page-head"><div class="meta">${esc(idToKey(a.id))} · ${esc(a.grades)} · ${led(a)} ${esc(st.word)}${tbc(a.stageConfirm && st.key !== "unknown")}</div><h1>${esc(a.title)}</h1><p>${esc(a.role)}</p></div>
      <div class="case"><div>
        ${fig}
        <div class="figure">${esc(c.figure)}</div>
        ${c.sections.map(([h, p]) => `<section><h2>${esc(h)}</h2><p>${esc(p)}</p></section>`).join("")}
      </div><aside class="side">
        <h2>Results</h2><ul class="results">${a.results.map((r) => `<li>${esc(r.text)}${proofLink(r.proof)}</li>`).join("")}</ul>
        <h2 style="margin-top:28px">Proof</h2><ul class="results">${proofs.map((e) => `<li>${esc(e.what)}${proofLink(e.id)}</li>`).join("")}</ul>
      </aside></div>`;
  }

  // Proofs: grouped by activity in keypad order. Only proofs that are ready appear.
  function evidencePage() {
    const list = D.evidence.filter(ready);
    const card = (p, isSample) => `<li class="pf${isSample ? " pf-sample" : ""}"><button type="button" class="pf-open" data-proof="${esc(p.id)}">
      <span class="pf-thumb">${isSample ? sampleThumb() : p.preview ? `<img src="${esc(p.preview)}" alt="" loading="lazy">` : `<span class="pf-type">${esc(p.type)}</span>`}</span>
      <span class="pf-id">${isSample ? "Sample, not a real proof" : esc(p.id)}</span><span class="pf-what">${esc(p.what)}</span>
      <span class="pf-date">${esc(p.date)}</span></button></li>`;
    const groups = order.map((id) => ({ a: byId[id], ps: list.filter((p) => p.act === id) })).filter((g) => g.ps.length);
    return `${back}<div class="page-head"><h1>Proof</h1><p>The record behind each result, grouped by activity. Tap one to see it. Private records (call logs, letters, anything with someone else’s details) never appear here.</p></div>
      ${list.length > 8 ? `<div class="filters"><input id="q" type="search" aria-label="Search proof" placeholder="Search proof, e.g. certificate, map, P07"></div>` : ""}
      ${groups.length ? groups.map((g) => `<section class="pf-group" data-act="${g.a.id}"><h2><span class="n">${idToKey(g.a.id)}</span>${esc(g.a.title)}</h2><ul class="pf-list">${g.ps.map((p) => card(p)).join("")}</ul></section>`).join("")
        : `<section class="pf-group"><h2>How a proof will look</h2><ul class="pf-list">${card(D.proofSample, true)}</ul></section>`}`;
  }
  function filterEvidence() {
    const q = ($("#q")?.value || "").toLowerCase();
    document.querySelectorAll(".pf").forEach((li) => { li.hidden = !!q && !li.textContent.toLowerCase().includes(q); });
    document.querySelectorAll(".pf-group").forEach((s) => { s.hidden = !s.querySelector(".pf:not([hidden])"); });
  }

  function aboutPage() {
    return `${back}<div class="page-head"><h1>About</h1></div><div class="about">${D.about.map((p) => `<p>${esc(p)}</p>`).join("")}</div>`;
  }

  function route() {
    const h = location.hash.slice(1);
    const home = !h || !(h === "list" || h === "evidence" || h === "about" || D.cases[h]);
    $("#home").hidden = !home;
    $("#page").hidden = home;
    document.body.dataset.view = home ? "home" : D.cases[h] ? "case" : h;
    if (panel.open) panel.close();
    if (home) return;
    const page = $("#page");
    page.innerHTML = h === "list" ? listPage() : h === "evidence" ? evidencePage() : h === "about" ? aboutPage() : casePage(h);
    $("#q")?.addEventListener("input", filterEvidence);
    window.scrollTo(0, 0);
  }
  addEventListener("hashchange", route);
  route();

  window.Site = { select, message, openProof, stage, legend, data: D, get current() { return current; } };
}
