/* 3D keypad phone. Progressive enhancement over the 2D phone in index.html.

   How it works
   - The 2D phone always renders first. This module swaps in a WebGL canvas on capable
     devices, phones and tablets included (WebGL2 on a hardware GPU, 4+ cores, 4GB+ memory,
     no reduced motion, no data saver) and goes back to 2D if frames come in slow.
   - It rests at a slight three-quarter angle and turns round to its back as you scroll past.
     Key 3 acts out a Poochho call; while it rings, the phone buzzes.
   - It stops drawing after CONFIG.idleMs without input, to save battery, and wakes on any touch,
     mouse move, key or selection.
   - The 2D phone stays in the page, visually hidden, in 3D mode. Its buttons keep
     tab focus and screen-reader labels; a focused button lights its 3D key.
   - The 3D screen mirrors #scr-status / #scr-num / #scr-text, so anything written with
     Site.message(status, big, text) appears on it. 3D keys click the matching 2D key,
     which runs app.js dial() -> Site.select(id), so dialling 1122 still works.

   Swapping in a Blender model later
     Export phone.glb, set CONFIG.model = "models/phone.glb". Node names:
       key_1 … key_9, key_0, key_star, key_hash   (each key presses along its local -Z)
       screen                                      (a mesh with 0..1 UVs, ~1.37:1)
     Phone upright, screen facing +Z. It is scaled to 4.8 units tall and centred.
     If anything is missing the built-in model is used instead.

   Testing: ?phone=3d forces 3D, ?phone=2d forces 2D. Phone3D.why says why 3D was skipped.
   Key caps carry the same short label and stage light as the 2D keys (keyAct/drawLed, from data.js). */

const CONFIG = {
  model: null,                       // "models/phone.glb" once the Blender model exists
  demo: { key: "3", activity: "03", src: null }, // Poochho demo audio, e.g. "audio/poochho-demo.mp3"
  tiltDeg: 6,                        // max tilt towards the cursor
  restDeg: [5, -16],                 // resting angle [x, y]: a three-quarter view so it reads as an object
  slowFrameMs: 40,                   // median frame time above this -> back to 2D (iOS Low Power runs at 30 fps = 33 ms)
  idleMs: 20000,                     // stop drawing after this long with no input
};

const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const force = new URLSearchParams(location.search).get("phone"); // "3d" | "2d" | null
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const WEAR = { 1: 0.7, 2: 0.55, 3: 0.95, 4: 0.35, 5: 0.6, 6: 0.3, 7: 0.25, 8: 0.35, 9: 0.3, 0: 0.5, "*": 0.15, "#": 0.15 };
const C = { lcd: "#A9C08C", lcdInk: "#1E2B14", lcdEdge: "#8EA672", key: "#363B42", keyDim: "#2A2E34", ink: "#E9EAEB", inkDim: "#8A9097", focus: "#A3C985" };
const nodeName = (k) => "key_" + (k === "*" ? "star" : k === "#" ? "hash" : k);

/* ---------- Poochho: key 3 acts out a call (2D and 3D) ----------
   The phone plays the real flow: a missed call, the line rings back, the 1122 message
   first, then advice in Saraiki or Urdu. Always labelled a demo; no real caller, no number.
   Picking Poochho from the lists offers a button instead of starting by itself.
   When the recording exists (CONFIG.demo.src or Phone3D.setDemo(src)), it plays from the
   moment the call is answered and the "advice" step waits for it to finish. */
const CALL = [
  { ms: 1800, s: "DIALLING", b: "03", t: "POOCHHO" },
  { ms: 1500, s: "HUNG UP", b: "1", t: "MISSED CALL" },
  { ms: 1700, s: "WAITING", b: "...", t: "LINE CALLS BACK" },
  { ms: 2800, s: "INCOMING", b: "03", t: "POOCHHO CALLING", ring: true },
  { ms: 3000, s: "ANSWERED", b: "1122", t: "EMERGENCY? CALL 1122", answer: true },
  { ms: 2600, s: "ADVICE", b: "03", t: "SARAIKI OR URDU", wait: true },
  { ms: 0, s: "DEMO", b: "03", t: "NO REAL CALLER" },
];
let lastKey = null, lastKeyAt = 0;
const noteKey = (k) => { lastKey = k; lastKeyAt = performance.now(); };
document.addEventListener("keydown", (e) => { if (/^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) noteKey(e.key); }, true);
$("#keypad")?.addEventListener("click", (e) => { const b = e.target.closest(".key"); if (b) noteKey(b.dataset.k); }, true);

const Demo = {
  src: CONFIG.demo.src, audio: null, timer: 0, on: false,
  label(html) {
    let n = $(".demo-note");
    if (!n) { n = document.createElement("p"); n.className = "demo-note"; $("#detail")?.append(n); }
    n.innerHTML = html;
  },
  ring(on) {
    document.querySelector("#phone-stage .phone")?.classList.toggle("ringing", on);
    document.dispatchEvent(new CustomEvent("poochho:ring", { detail: { on } }));
  },
  play() {
    this.stop();
    this.on = true;
    this.label('<b>Demo:</b> how a call works. You give a missed call, and the line rings you back. No real caller. <button type="button" data-demo="stop">Stop</button>');
    let i = 0;
    const next = () => {
      if (!this.on) return;
      const st = CALL[i++];
      window.Site.message(st.s, st.b, st.t);
      this.ring(!!st.ring);
      if (st.answer && this.src) {
        const a = (this.audio = new Audio(this.src));
        a.addEventListener("ended", () => { this.audio = null; if (this.waiting) { this.waiting = false; next(); } });
        a.play().catch(() => { this.audio = null; });
      }
      if (!st.ms) return this.finish();
      this.timer = setTimeout(() => { if (st.wait && this.audio) this.waiting = true; else next(); }, st.ms);
    };
    next();
  },
  finish() {
    this.on = false;
    this.label('<b>Demo over.</b> No real caller. <button type="button" data-demo="play">Play again</button>');
  },
  stop() {
    this.on = false; this.waiting = false;
    clearTimeout(this.timer);
    this.audio?.pause(); this.audio = null;
    this.ring(false);
    document.querySelectorAll(".demo-note").forEach((n) => n.remove());
  },
};
document.addEventListener("activity:select", (e) => {
  Demo.stop();
  if (e.detail.id !== CONFIG.demo.activity) return;
  if (lastKey === CONFIG.demo.key && performance.now() - lastKeyAt < 500) Demo.play();
  else Demo.label('<button type="button" data-demo="play">See how a call works</button>');
});
document.addEventListener("click", (e) => {
  const b = e.target.closest?.("[data-demo]");
  if (!b) return;
  if (b.dataset.demo === "play") { window.Site.select(CONFIG.demo.activity); Demo.play(); }
  else { Demo.stop(); window.Site.message("CALLING", CONFIG.demo.activity, "POOCHHO"); }
});

/* ---------- capability check ---------- */
function blocker() {
  if (force === "2d") return "forced 2D";
  if (force === "3d") return null;
  try { if (sessionStorage.getItem("phone3d-slow")) return "slow last time"; } catch {}
  if (reduced.matches) return "reduced motion";
  if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || "")) return "data saver / slow network";
  if ((navigator.hardwareConcurrency || 8) < 4) return "few CPU cores";
  if ((navigator.deviceMemory || 8) < 4) return "low memory";
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return "no WebGL2";
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return "software GPU";
  return null;
}

/* ---------- small canvas helpers ---------- */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function roundRect(shape, w, h, rTop, rBot = rTop) {
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + rBot, y);
  shape.lineTo(x + w - rBot, y); shape.quadraticCurveTo(x + w, y, x + w, y + rBot);
  shape.lineTo(x + w, y + h - rTop); shape.quadraticCurveTo(x + w, y + h, x + w - rTop, y + h);
  shape.lineTo(x + rTop, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - rTop);
  shape.lineTo(x, y + rBot); shape.quadraticCurveTo(x, y, x + rBot, y);
  return shape;
}

/* ---------- screen texture: same content as the 2D LCD ---------- */
function makeScreen(THREE) {
  const W = 512, H = 373, cv = canvas(W, H), ctx = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const fit = (text, size, max) => { let s = size; do { ctx.font = `${s}px VT323, monospace`; } while (ctx.measureText(text).width > max && (s -= 2) > 20); };
  function draw() {
    const status = $("#scr-status")?.textContent || "", big = $("#scr-num")?.textContent || "", text = ($("#scr-text")?.textContent || "").toUpperCase();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#B3C996"); g.addColorStop(1, "#9FB682");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(30,43,20,.035)";
    for (let x = 0; x < W; x += 4) ctx.fillRect(x, 0, 1, H);
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    ctx.lineWidth = 12; ctx.strokeStyle = C.lcdEdge; ctx.strokeRect(6, 6, W - 12, H - 12);
    const ink = (fn) => { ctx.fillStyle = "rgba(30,43,20,.13)"; fn(3, 3); ctx.fillStyle = C.lcdInk; fn(0, 0); };
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i < 3 ? C.lcdInk : "rgba(30,43,20,.25)"; ctx.fillRect(36 + i * 16, 58 - (i + 1) * 7, 10, (i + 1) * 7); }
    ctx.textBaseline = "alphabetic";
    fit(status, 42, W - 200); ctx.textAlign = "right"; ink((dx, dy) => ctx.fillText(status, W - 34 + dx, 60 + dy));
    fit(big, 170, W - 68); ctx.textAlign = "left"; ink((dx, dy) => ctx.fillText(big, 32 + dx, 205 + dy));
    fit(text, 60, W - 68); ink((dx, dy) => ctx.fillText(text, 34 + dx, H - 40 + dy));
    tex.needsUpdate = true;
  }
  draw();
  const api = { tex, draw, onDraw: null };
  const mo = new MutationObserver(() => { draw(); api.onDraw?.(); });
  ["#scr-status", "#scr-num", "#scr-text"].forEach((s) => $(s) && mo.observe($(s), { childList: true, characterData: true, subtree: true }));
  api.dispose = () => { mo.disconnect(); tex.dispose(); };
  return api;
}

/* ---------- key labels and stage lights (from data.js, same as the 2D keys) ---------- */
const keyAct = (k) => { const id = k === "0" ? "10" : /^[1-9]$/.test(k) ? "0" + k : null; return id ? window.SITE?.activities.find((a) => a.id === id) : null; };
function drawLed(ctx, act, x, y, on) {
  const stage = ["finished", "ongoing", "demo", "planned"].includes(act.stage) ? act.stage : "unknown";
  const col = on ? C.lcdInk : { finished: "#A3C985", ongoing: "#8BC34A", demo: "#E0A030", planned: "#9AA0A6", unknown: "#9AA0A6" }[stage];
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 3;
  const dot = (rr) => { ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); };
  if (stage === "finished") { dot(7); ctx.fill(); }
  else if (stage === "ongoing") { dot(5); ctx.fill(); dot(9.5); ctx.stroke(); }
  else if (stage === "demo") { dot(7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 7, Math.PI / 2, Math.PI * 1.5); ctx.fill(); }
  else if (stage === "planned") { dot(7); ctx.stroke(); }
  else { ctx.font = "800 26px Archivo, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x, y + 1); }
  ctx.restore();
}

/* ---------- key cap textures: worn print, thumb polish, scuffs ---------- */
function drawKey(ctx, k, { on = false, focus = false } = {}) {
  const W = ctx.canvas.width, H = ctx.canvas.height, r = rng(k.charCodeAt(0) * 97), wear = WEAR[k];
  const dim = k === "*" || k === "#", base = on ? C.lcd : dim ? C.keyDim : C.key;
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(255,255,255,.07)"); g.addColorStop(1, "rgba(0,0,0,.14)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W * (0.48 + r() * 0.06), H * 0.56, 4, W / 2, H * 0.56, H * 0.75);
  g.addColorStop(0, `rgba(255,255,255,${0.09 * wear})`); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4 + wear * 14; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.03 + r() * 0.06})`;
    const x = r() * W, y = r() * H, a = r() * Math.PI, l = 8 + r() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
  }
  for (let i = 0; i < 500; i++) { ctx.fillStyle = r() > 0.5 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.06)"; ctx.fillRect(r() * W, r() * H, 1.5, 1.5); }
  const ink = on ? C.lcdInk : dim ? C.inkDim : C.ink, act = keyAct(k);
  ctx.fillStyle = ink; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  if (act) {
    // number, then the activity's short label with its stage light underneath (same as the 2D keys)
    ctx.font = "700 74px Archivo, system-ui, sans-serif";
    ctx.fillText(k, W / 2, H * 0.4);
    ctx.font = "700 27px Archivo, system-ui, sans-serif";
    const label = String(act.label || ""), tw = ctx.measureText(label).width, lw = 16, gap = 10;
    const x0 = (W - (lw + gap + tw)) / 2, y = H * 0.8;
    drawLed(ctx, act, x0 + lw / 2, y, on);
    ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.globalAlpha = 0.85;
    ctx.fillText(label, x0 + lw + gap, y + 1);
    ctx.globalAlpha = 1;
  } else {
    ctx.font = `700 ${k === "*" ? 120 : 86}px Archivo, system-ui, sans-serif`;
    ctx.fillText(k, W / 2, H * (k === "*" ? 0.62 : 0.53));
  }
  ctx.fillStyle = base; // rubbed-off print (on the number only, so the label stays readable)
  for (let i = 0; i < 200 * wear; i++) { ctx.globalAlpha = 0.25 + r() * 0.5; ctx.fillRect(W * 0.3 + r() * W * 0.4, H * 0.16 + r() * H * 0.46, 1 + r() * 2.5, 1 + r() * 2.5); }
  ctx.globalAlpha = 1;
  if (focus) { ctx.lineWidth = 12; ctx.strokeStyle = C.focus; ctx.strokeRect(6, 6, W - 12, H - 12); }
}

function keyRoughness(THREE, k) {
  const cv = canvas(64, 46), ctx = cv.getContext("2d"), w = WEAR[k];
  ctx.fillStyle = "rgb(222,222,222)"; ctx.fillRect(0, 0, 64, 46);
  const g = ctx.createRadialGradient(32, 26, 2, 32, 26, 26);
  const v = Math.round(222 - 70 * w);
  g.addColorStop(0, `rgb(${v},${v},${v})`); g.addColorStop(1, "rgb(222,222,222)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 46);
  return new THREE.CanvasTexture(cv);
}

function noiseTexture(THREE, seed, size = 256) {
  const cv = canvas(size, size), ctx = cv.getContext("2d"), img = ctx.createImageData(size, size), r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) { const n = 118 + r() * 20; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; img.data[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/* ---------- built-in model (same contract as a .glb) ---------- */
function buildPhone(THREE, screen) {
  const root = new THREE.Group(), keys = {}, keyMeshes = [], states = {};
  const W = 2.3, H = 4.8, D = 0.4, T = 0.13, B = 0.11;
  const grain = noiseTexture(THREE, 7);
  grain.repeat.set(1.5, 1.5);

  const bodyGeo = new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(), W, H, 0.8, 0.4), { depth: D, bevelEnabled: true, bevelThickness: T, bevelSize: B, bevelSegments: 8, curveSegments: 32 });
  bodyGeo.translate(0, 0, -D / 2);
  const zF = D / 2 + T; // front face
  const plastic = new THREE.MeshStandardMaterial({ color: "#1C1F23", roughness: 0.88, metalness: 0, roughnessMap: grain, bumpMap: grain, bumpScale: 0.6, envMapIntensity: 0.3 });
  root.add(new THREE.Mesh(bodyGeo, plastic));

  // seam between front shell and back cover
  const seamGeo = new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(), W + 2 * B + 0.012, H + 2 * B + 0.012, 0.8 + B, 0.4 + B), { depth: 0.018, bevelEnabled: false, curveSegments: 32 });
  seamGeo.translate(0, 0, -D / 2 - 0.02);
  root.add(new THREE.Mesh(seamGeo, new THREE.MeshStandardMaterial({ color: "#121417", roughness: 0.9 })));

  const flat = (w, h, r, color, y, z, rough = 0.9) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(new THREE.Shape(), w, h, r), 12), new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }));
    m.position.set(0, y, zF + z); root.add(m); return m;
  };
  flat(0.46, 0.07, 0.035, "#0C0E10", 2.05, 0.002);            // earpiece slot
  flat(2.02, 1.56, 0.12, "#15181C", 1.12, 0.002, 0.7);        // screen window
  flat(2.04, 2.02, 0.16, "#1C1F24", -0.69, 0.001);            // keypad well
  const mic = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: "#0C0E10" }));
  mic.position.set(0, -2.02, zF + 0.002); root.add(mic);

  // back: battery door groove and a speaker grille (seen when the phone turns on scroll)
  const groove = roundRect(new THREE.Shape(), 1.98, 2.8, 0.24);
  groove.holes.push(roundRect(new THREE.Path(), 1.94, 2.76, 0.22));
  const dark = new THREE.MeshStandardMaterial({ color: "#0C0E10", roughness: 0.9 });
  const door = new THREE.Mesh(new THREE.ShapeGeometry(groove, 12), dark);
  door.rotation.y = Math.PI; door.position.set(0, -0.6, -zF - 0.002); root.add(door);
  const latch = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(new THREE.Shape(), 0.5, 0.06, 0.03), 6), dark);
  latch.rotation.y = Math.PI; latch.position.set(0, 0.62, -zF - 0.002); root.add(latch);
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.028, 12), dark, 21), o = new THREE.Object3D();
  for (let i = 0; i < 21; i++) { o.position.set(((i % 7) - 3) * 0.11, 1.72 - Math.floor(i / 7) * 0.11, -zF - 0.002); o.rotation.y = Math.PI; o.updateMatrix(); holes.setMatrixAt(i, o.matrix); }
  root.add(holes);

  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.34), new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false }));
  scr.name = "screen"; scr.position.set(0, 1.12, zF + 0.004); root.add(scr);

  // keys
  const kw = 0.56, kh = 0.4, kd = 0.05, kt = 0.025;
  const uv = { generateTopUV: (g, v, a, b, c) => [a, b, c].map((i) => new THREE.Vector2((v[i * 3] + kw / 2) / kw, (v[i * 3 + 1] + kh / 2) / kh)), generateSideWallUV: () => [0, 0, 0, 0].map(() => new THREE.Vector2()) };
  const keyGeo = new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(), kw, kh, 0.11), { depth: kd, bevelEnabled: true, bevelThickness: kt, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10, UVGenerator: uv });
  const side = new THREE.MeshStandardMaterial({ color: "#25292E", roughness: 0.85, envMapIntensity: 0.4 });
  KEYS.forEach((k, i) => {
    const cv = canvas(256, 183);
    drawKey(cv.getContext("2d"), k);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const top = new THREE.MeshStandardMaterial({ map, roughnessMap: keyRoughness(THREE, k), roughness: 1, metalness: 0, emissive: "#000000", emissiveMap: map, envMapIntensity: 0.4 });
    const mesh = new THREE.Mesh(keyGeo, [top, side]);
    mesh.userData.k = k;
    const node = new THREE.Group();
    node.name = nodeName(k);
    node.position.set(((i % 3) - 1) * 0.65, 0.06 - Math.floor(i / 3) * 0.5, zF + kt);
    node.add(mesh); root.add(node);
    keys[k] = node; keyMeshes.push(mesh); states[k] = { cv, map, top };
  });

  return {
    root, keys, keyMeshes, pressDepth: 0.04,
    setKeyState(k, s) {
      const st = states[k]; if (!st) return;
      drawKey(st.cv.getContext("2d"), k, s);
      st.map.needsUpdate = true;
      st.top.emissive.set(s.on ? "#6E8A55" : "#000000");
    },
  };
}

/* ---------- Blender .glb (same contract) ---------- */
async function loadGlb(THREE, url, screen) {
  const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = gltf.scene, keys = {}, keyMeshes = [], mats = {};
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
  root.scale.setScalar(4.8 / size.y);
  root.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(4.8 / size.y));
  const wrap = new THREE.Group(); wrap.add(root);
  for (const k of KEYS) {
    const node = root.getObjectByName(nodeName(k));
    if (!node) throw new Error("missing " + nodeName(k));
    keys[k] = node; mats[k] = [];
    node.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.userData.k = k; keyMeshes.push(o); mats[k].push(o.material); } });
  }
  const scr = root.getObjectByName("screen");
  if (!scr?.isMesh) throw new Error("missing screen");
  scr.material = new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false });
  return {
    root: wrap, keys, keyMeshes, pressDepth: 0.04 / root.scale.z,
    setKeyState(k, s) { mats[k]?.forEach((m) => m.emissive?.set(s.on ? "#6E8A55" : s.focus ? "#3D6B2F" : "#000000")); },
  };
}

/* ---------- the 3D phone ---------- */
let live = null;

async function start() {
  const why = blocker();
  window.Phone3D.why = why;
  if (why) { console.info("[phone3d] staying 2D:", why); return; }
  const stage = $("#phone-stage"), flat = stage?.querySelector(".phone");
  if (!stage || !flat || live) return;

  const [THREE, { RoomEnvironment }] = await Promise.all([import("three"), import("three/addons/environments/RoomEnvironment.js")]);
  try { await Promise.all([document.fonts.load("64px VT323"), document.fonts.load("700 40px Archivo")]); } catch {}

  const cv = document.createElement("canvas");
  cv.className = "phone3d"; cv.setAttribute("aria-hidden", "true");
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight("#F4F1EA", "#2A2C30", 0.6));
  const key = new THREE.DirectionalLight("#FFF6EA", 1.7); key.position.set(-3, 4, 5); scene.add(key);
  const fill = new THREE.DirectionalLight("#DDE6F2", 0.5); fill.position.set(4, 0.5, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight("#FFFFFF", 1.4); rim.position.set(2, 3, -4); scene.add(rim);

  // soft shadow behind, like the 2D box-shadow
  const sh = canvas(128, 128), sx = sh.getContext("2d"), sg = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
  sg.addColorStop(0, "rgba(0,0,0,.36)"); sg.addColorStop(1, "rgba(0,0,0,0)");
  sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.position.set(0, -0.4, -1.8); scene.add(shadow);

  const screen = makeScreen(THREE);
  let model = null;
  if (CONFIG.model) try { model = await loadGlb(THREE, CONFIG.model, screen); } catch (e) { console.warn("[phone3d] .glb not used:", e.message); }
  model ||= buildPhone(THREE, screen);
  scene.add(model.root);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const rest = Object.fromEntries(KEYS.map((k) => [k, model.keys[k].position.z]));
  const press = Object.fromEntries(KEYS.map((k) => [k, { cur: 0, target: 0, timer: 0 }]));
  const state = Object.fromEntries(KEYS.map((k) => [k, { on: false, focus: false }]));
  const setState = (k, patch) => { Object.assign(state[k], patch); model.setKeyState(k, state[k]); };

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, Math.max((4.8 * 1.12) / 2 / t, (2.6 * 1.3) / 2 / (t * camera.aspect)) + 0.4);
    camera.updateProjectionMatrix();
  }

  /* pointer: tilt + key hits */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let tx = 0, ty = 0, down = null, ownClick = false;
  const hit = (e) => {
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(model.keyMeshes, false)[0]?.object.userData.k || null;
  };
  const onMove = (e) => {
    wake();
    const r = stage.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
  };
  const onLeave = () => { tx = ty = 0; };
  const onLift = (e) => { if (e.pointerType !== "mouse") tx = ty = 0; wake(); };
  const onCanvasMove = (e) => { cv.style.cursor = hit(e) ? "pointer" : ""; };
  const onDown = (e) => {
    wake();
    const k = hit(e); if (!k) return;
    e.preventDefault(); down = k; press[k].target = 1;
    cv.setPointerCapture(e.pointerId);
  };
  const onUp = (e) => {
    if (!down) return;
    const k = down; down = null; press[k].target = 0;
    if (hit(e) !== k) return;
    noteKey(k);
    const btn = document.querySelector(`#keypad .key[data-k="${CSS.escape(k)}"]`);
    ownClick = true;
    if (btn) btn.click(); else { const id = k === "0" ? "10" : /^[1-9]$/.test(k) ? "0" + k : null; if (id) window.Site.select(id); }
    ownClick = false;
  };
  const tap = (k) => { if (!press[k]) return; wake(); press[k].target = 1; clearTimeout(press[k].timer); press[k].timer = setTimeout(() => (press[k].target = 0), 110); };
  const onKey = (e) => { if (/^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !$("#home").hidden) tap(e.key); };
  const onPadClick = (e) => { const b = e.target.closest(".key"); if (b && !ownClick) tap(b.dataset.k); };
  const onFocus = (e) => { const b = e.target.closest?.(".key"); if (b) wake(), setState(b.dataset.k, { focus: b.matches(":focus-visible") }); };
  const onBlur = (e) => { const b = e.target.closest?.(".key"); if (b) setState(b.dataset.k, { focus: false }); };
  let ringing = false;
  const onRing = (e) => { ringing = e.detail.on; wake(); };
  const onScroll = () => wake();
  const onSelect = (e) => { wake(); const want = e.detail.id === "10" ? "0" : String(Number(e.detail.id)); KEYS.forEach((k) => { const on = k === want; if (state[k].on !== on) setState(k, { on }); }); };

  /* loop: runs only while visible */
  const timer = new THREE.Timer();
  let running = false, raf = 0, frames = [], checked = force === "3d", lastInput = performance.now(), visible = false;
  const wake = () => { lastInput = performance.now(); if (visible) play(); };
  screen.onDraw = wake; // new screen text wakes a sleeping phone
  const rx = { x: THREE.MathUtils.degToRad(CONFIG.restDeg[0]), y: THREE.MathUtils.degToRad(CONFIG.restDeg[1]) }, deg = THREE.MathUtils.degToRad;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.1), t = timer.getElapsed();
    if (!checked && t > 0.6) {
      frames.push(dt * 1000);
      if (frames.length >= 90) {
        checked = true;
        const med = frames.sort((a, b) => a - b)[45];
        if (med > CONFIG.slowFrameMs) { try { sessionStorage.setItem("phone3d-slow", "1"); } catch {} stop("slow frames (" + med.toFixed(0) + " ms)"); return; }
      }
    }
    // scroll: the phone swings in to face you as it rises into view, stays facing you around the
    // middle of the screen (where the keys get pressed), then turns round to its back as it leaves
    const sr = stage.getBoundingClientRect();
    const c = Math.max(-1, Math.min(1, (innerHeight / 2 - (sr.top + sr.height / 2)) / (innerHeight * 0.5)));
    const a = Math.max(0, Math.abs(c) - 0.15) / 0.85, ease = a * a * (3 - 2 * a); // flat zone ±15% around the middle
    const turn = Demo.on ? 0 : c < 0 ? -ease / 3 : ease;                          // in from -60°, out to 180°
    const goalY = deg(CONFIG.restDeg[1]) + tx * deg(CONFIG.tiltDeg) + turn * Math.PI;
    const goalX = deg(CONFIG.restDeg[0]) + ty * deg(CONFIG.tiltDeg * 0.7) + turn * deg(8);
    const k6 = 1 - Math.exp(-dt * 6);
    rx.y += (goalY - rx.y) * k6;
    rx.x += (goalX - rx.x) * k6;
    // ringing: buzz 0.4 s on, 0.3 s off, like a phone on vibrate
    const buzz = ringing && t % 0.7 < 0.4 ? 1 : 0;
    if (ringing || Demo.on) lastInput = now;
    model.root.rotation.set(rx.x + Math.sin(t * 0.31) * deg(0.6), rx.y + Math.sin(t * 0.23) * deg(0.9), Math.sin(t * 0.19) * deg(0.4) + buzz * Math.sin(t * 95) * deg(1.6));
    model.root.position.set(buzz * Math.sin(t * 120) * 0.025, Math.sin(t * 0.5) * 0.03, 0);
    const pe = 1 - Math.exp(-dt * 35);
    for (const k of KEYS) { const p = press[k]; p.cur += (p.target - p.cur) * pe; model.keys[k].position.z = rest[k] - p.cur * model.pressDepth; }
    renderer.render(scene, camera);
    const settled = Math.abs(goalY - rx.y) < 1e-3 && Math.abs(goalX - rx.x) < 1e-3 && KEYS.every((k) => Math.abs(press[k].cur - press[k].target) < 1e-3);
    if (checked && settled && now - lastInput > CONFIG.idleMs) pause(); // asleep until the next input
  }
  const play = () => { if (!running && !document.hidden) { running = true; timer.reset?.(); raf = requestAnimationFrame(frame); } };
  const pause = () => { running = false; cancelAnimationFrame(raf); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); });
  const onVis = () => (document.hidden || !visible ? pause() : play());
  const ro = new ResizeObserver(() => { resize(); if (!running) renderer.render(scene, camera); });

  /* swap in: keep the stage height, render one frame, then hide the 2D phone */
  stage.style.setProperty("--phone-h", flat.offsetHeight + "px");
  stage.classList.add("is-3d");
  stage.prepend(cv);
  resize();
  KEYS.forEach((k) => document.querySelector(`#keypad .key.on[data-k="${CSS.escape(k)}"]`) && setState(k, { on: true }));
  renderer.render(scene, camera);
  requestAnimationFrame(() => stage.classList.add("is-3d-ready"));

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerup", onLift, { passive: true });
  addEventListener("pointerdown", wake, { passive: true });
  document.documentElement.addEventListener("mouseleave", onLeave);
  cv.addEventListener("pointermove", onCanvasMove);
  cv.addEventListener("pointerdown", onDown);
  cv.addEventListener("pointerup", onUp);
  cv.addEventListener("pointercancel", () => { if (down) press[down].target = 0; down = null; });
  cv.addEventListener("webglcontextlost", () => stop("context lost"));
  document.addEventListener("keydown", onKey);
  $("#keypad").addEventListener("click", onPadClick);
  $("#keypad").addEventListener("focusin", onFocus);
  $("#keypad").addEventListener("focusout", onBlur);
  document.addEventListener("activity:select", onSelect);
  document.addEventListener("poochho:ring", onRing);
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVis);
  reduced.addEventListener("change", onReduced);
  io.observe(stage); ro.observe(stage);

  function onReduced() { if (reduced.matches) stop("reduced motion turned on"); }
  function stop(reason) {
    console.info("[phone3d] back to 2D:", reason);
    window.Phone3D.why = reason;
    pause(); io.disconnect(); ro.disconnect();
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onLift);
    removeEventListener("pointerdown", wake);
    document.documentElement.removeEventListener("mouseleave", onLeave);
    document.removeEventListener("keydown", onKey);
    $("#keypad").removeEventListener("click", onPadClick);
    $("#keypad").removeEventListener("focusin", onFocus);
    $("#keypad").removeEventListener("focusout", onBlur);
    document.removeEventListener("activity:select", onSelect);
    document.removeEventListener("poochho:ring", onRing);
    removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVis);
    reduced.removeEventListener("change", onReduced);
    screen.dispose();
    scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); }); });
    scene.environment?.dispose();
    renderer.dispose();
    cv.remove();
    stage.classList.remove("is-3d", "is-3d-ready");
    stage.style.removeProperty("--phone-h");
    live = null;
  }
  live = { stop, renderer, scene, camera, model };
}

window.Phone3D = {
  CONFIG, why: null,
  get mode() { return live ? "3d" : "2d"; },
  get live() { return live; },                // renderer, scene, camera, model (for debugging)
  setDemo(src) { Demo.src = src || null; },   // hook for the Poochho demo recording
  start, stop: (reason = "stopped") => live?.stop(reason),
};

/* Start after the page is idle, so the 2D phone and text come first. */
const later = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
const kick = () => later(() => start().catch((e) => console.warn("[phone3d] staying 2D:", e)), { timeout: 2000 });
document.readyState === "complete" ? kick() : addEventListener("load", kick, { once: true });
