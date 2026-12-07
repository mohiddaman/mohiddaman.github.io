/* Sketch map under the phone: where each activity happened. Not to scale, not a real map.
   Places come from `place` on each activity in data.js. place.confirm shows "to confirm".
   Pressing a key (or tapping a pin) lights that place, fades the rest and draws the route
   from the edge nearest the phone. The map sits in the hero (index.html) so it's on the first
   screen; it shows a window of the sketch and pans to the selected place.
   Added Dec 4 (round 7 on the design canvas):
   - Stories: the selected place acts out its work (STORY below). Only things the activity
     files say: routes timed to a doctor, missed call then ring-back, four checks per school,
     the school rebuilt, villages traced then checked on foot, pottery painted and fired at 850°C.
   - Landmarks: Shah Rukn-e-Alam, Ghanta Ghar, mango orchards, brick kilns, the Chenab (LAND).
     Drawings only, no labels (removed Dec 4: too crowded). The data dots on the route were
     removed the same day; signal() is still here but not called.
   - Dark mode: some windows in the villages glow (.lit in site.css).
   Reduced motion: no moving dots; every drawing shows its finished state. */
{
  const D = window.SITE, $ = (s) => document.querySelector(s);
  const host = $("#map");
  if (host && D) {
    const W = 1280, H = 400, CITY = { x: 640, y: 330 };
    const acts = D.activities.filter((a) => a.place);
    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const R = (a, b) => a + rnd() * (b - a);
    const wob = (pts) => { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${((x0 + x1) / 2 + R(-5, 5)).toFixed(1)} ${((y0 + y1) / 2 + R(-5, 5)).toFixed(1)} ${x1} ${y1}`; } return d; };
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));

    /* base: fields, canal, roads, old city, villages */
    let base = '<g class="m-faint">';
    for (let i = 0; i < 46; i++) {
      const x = R(0, W), y = R(0, H), w = R(30, 80), h = R(20, 48), a = R(-25, 25);
      if (x > 470 && x < 810 && y > 270) continue;
      base += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
    base += "</g>";
    const canal = wob([[-20, 95], [120, 112], [260, 95], [420, 80], [560, 96], [700, 82], [860, 96], [1000, 80], [1300, 96]]);
    base += `<path d="${canal}" class="m-canal"/><path d="${canal}" class="m-canal-in"/><text x="40" y="86" class="m-tag">CANAL</text>`;
    [[150, 150], [250, 300], [390, 140], [930, 170], [1100, 255], [1300, 130], [-20, 260], [60, 400], [1260, 400]].forEach(([x, y]) => {
      const mid = [(CITY.x + x) / 2 + R(-30, 30), (CITY.y + y) / 2 + R(-30, 30)];
      base += `<path d="${wob([[CITY.x, CITY.y], mid.map((v) => +v.toFixed(0)), [x, y]])}" class="m-road"/>`;
    });
    base += `<ellipse cx="${CITY.x}" cy="${CITY.y}" rx="120" ry="40" class="m-wall"/>`;
    [20, 110, 200, 290].forEach((a) => { const x = CITY.x + 120 * Math.cos(a * Math.PI / 180), y = CITY.y + 40 * Math.sin(a * Math.PI / 180); base += `<rect x="${(x - 6).toFixed(0)}" y="${(y - 6).toFixed(0)}" width="12" height="12" class="m-gate"/>`; });
    base += `<text x="${CITY.x - 34}" y="${CITY.y + 64}" class="m-tag">MULTAN</text>`;
    // lit: every third house glows in dark mode. pop: houses that appear one by one (Naqsha).
    const village = (x, y, n, cls, lit, pop) => { let s = ""; for (let i = 0; i < n; i++) { const hx = x + R(-28, 28), hy = y + R(-14, 14), w = R(6, 11), h = R(5, 9);
      s += `<rect x="${hx.toFixed(0)}" y="${hy.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" class="${cls}${lit && i % 3 === 0 ? " lit" : ""}${pop ? " m-pop" : ""}"${pop ? ` style="animation-delay:${(pop + (hx - x + 28) / 56 * 0.9).toFixed(2)}s"` : ""}/>`; } return s; };
    [[1000, 330], [1160, 330], [990, 230], [110, 220], [330, 380], [60, 320]].forEach(([x, y]) => (base += village(x, y, 6, "m-house", true)));

    /* Wide screens put the map behind the first screen (css: .map-band absolute). There the
       phone covers the middle and text covers the top left and top right, so places sit in the open
       parts of the sketch. Same places, same labels; only where they're drawn. */
    // Rebuilt Dec 4 (5 pm): spots must hold for EVERY key, so they avoid the detail column down to its
    // longest panel (Poochho with the demo note), not just the panel on screen. That leaves the left column
    // under the headline, a strip under the phone, and the far right edge for 09's arrow.
    const WIDE = { "01": [30, 190], "07": [110, 112], "08": [330, 100], "02": [115, 228], "05": [262, 212], "03": [420, 272],
      "04": [262, 322], "10": [660, 390], "06": [740, 386], "09": [1250, 386] };
    const isWide = () => getComputedStyle(host).position === "absolute";
    let wide = isWide();
    // FIT: on wide screens, nudges worked out by fit() so no drawing sits under the phone or the text.
    let FIT = {};
    const home = (a) => { const w = wide && WIDE[a.id]; return w ? { ...a.place, x: w[0], y: w[1] } : a.place; };
    const pos = (a) => { const h = home(a), f = FIT[a.id]; return f ? { ...h, x: h.x + f[0], y: h.y + f[1] } : h; };

    /* Multan landmarks. Not to scale either: the tomb and clock tower sit in the old city, the
       Chenab runs down the west edge. Orchards and kilns move on wide screens to stay clear of pins. */
    const LAND = {
      narrow: { orchards: [[690, 118, 7, 3], [566, 140, 5, 3], [204, 50, 6, 2]], orchardTag: [690, 166], kilns: [[872, 334, 1], [512, 262, 0]], river: [46, 168] },
      wide: { orchards: [], orchardTag: [0, 0], kilns: [], river: [46, 250] },
    };
    const landHTML = () => {
      const L = wide ? LAND.wide : LAND.narrow;
      let s = '<g class="m-land" aria-hidden="true">';
      s += `<path d="M14 -10 C24 80 4 160 18 240 C30 320 8 360 16 410" class="m-river"/><path d="M14 -10 C24 80 4 160 18 240 C30 320 8 360 16 410" class="m-river-in"/>`;
      let x = 612, y = 338; // Shah Rukn-e-Alam on its mound
      s += `<path d="M${x - 34} ${y + 4} q34 -12 68 0" class="m-soft"/><path d="M${x - 22} ${y} L${x - 18} ${y - 24} H${x + 18} L${x + 22} ${y} Z" class="m-lf"/>` +
        `<path d="M${x - 6} ${y} v-8 a6 6 0 0 1 12 0 v8 M${x - 22} ${y} v-28 M${x + 22} ${y} v-28"/><path d="M${x - 13} ${y - 24} L${x - 11} ${y - 36} H${x + 11} L${x + 13} ${y - 24}" class="m-lf"/>` +
        `<path d="M${x - 11} ${y - 36} a11 11 0 0 1 22 0" class="m-lf"/><path d="M${x} ${y - 47} v-7"/><circle cx="${x}" cy="${y - 56}" r="1.6" class="m-ldot"/>`;
      x = 548; y = 354; // Ghanta Ghar
      s += `<rect x="${x - 6}" y="${y - 34}" width="12" height="34" class="m-lf"/><circle cx="${x}" cy="${y - 26}" r="3.6"/><path d="M${x} ${y - 26} v-2.4 M${x} ${y - 26} h2"/>` +
        `<path d="M${x - 9} ${y - 34} h18 M${x - 5} ${y - 34} v-5 a5 5 0 0 1 10 0 v5 M${x} ${y - 44} v-4"/>`;
      L.orchards.forEach(([ox, oy, cols, rows]) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${ox + c * 14 + (r % 2) * 7}" cy="${oy + r * 12}" r="4.6" class="m-tree"/>`; });
      L.kilns.forEach(([kx, ky, tag]) => {
        s += `<ellipse cx="${kx}" cy="${ky}" rx="22" ry="7" class="m-lf"/><path d="M${kx - 4} ${ky - 3} L${kx - 2} ${ky - 50} h4 L${kx + 4} ${ky - 3}" class="m-lf"/>` +
          `<path d="M${kx} ${ky - 54} c-7 -6 7 -10 0 -16 c-7 -6 7 -10 0 -16" class="m-smoke"/>`;
      });
      return s + "</g>";
    };

    /* one small drawing per place */
    const icon = (a) => {
      const { x, y, edge } = home(a);
      if (a.id === "01") return ""; // no arrow for 01 (removed Dec 4 at his request)
      if (edge) { const s = edge === "left" ? -1 : 1; return `<path d="M${x - s * 60} ${y} h${s * 56} m${-s * 10} -8 l${s * 10} 8 ${-s * 10} 8"/>`; }
      switch (a.id) {
        case "02": return `<rect x="${x - 12}" y="${y - 20}" width="24" height="18" class="m-fill"/><path d="M${x} ${y - 16} v10 M${x - 5} ${y - 11} h10"/><path class="m-dash" d="M${x - 14} ${y - 4} C${x - 30} ${y + 5} ${x - 40} ${y + 20} ${x - 50} ${y + 35} M${x + 6} ${y - 2} C${x + 10} ${y + 15} ${x + 25} ${y + 25} ${x + 30} ${y + 35} M${x - 14} ${y - 14} C${x - 30} ${y - 17} ${x - 45} ${y - 18} ${x - 55} ${y - 17}"/>`;
        case "03": return `<path d="M${x} ${y} l-9 26 M${x} ${y} l9 26 M${x - 6} ${y + 16} h12 M${x} ${y} v-6"/><circle cx="${x}" cy="${y - 8}" r="2.5" class="m-dot"/><path d="M${x - 12} ${y - 16} a16 16 0 0 1 24 0 M${x - 20} ${y - 24} a28 28 0 0 1 40 0 M${x - 28} ${y - 32} a40 40 0 0 1 56 0"/><circle cx="${x}" cy="${y - 8}" r="50" class="m-dash"/>`;
        case "04": { const k = wide ? 0.5 : 1; // tighter cluster on wide screens, where room is short
          return [[0, 0], [-120, 30], [-170, -40], [70, 40], [110, -30], [-60, -60], [150, 70]].map(([dx, dy]) => { const sx = x + Math.round(dx * k), sy = y + Math.round(dy * k); return `<path d="M${sx - 10} ${sy} v-10 l10-7 10 7 v10Z" class="m-fill"/><path d="M${sx - 2} ${sy} v-5 h4 v5"/>`; }).join(""); }
        case "05": return `<rect x="${x - 26}" y="${y - 14}" width="62" height="22" class="m-fill"/><path d="M${x - 30} ${y - 14} h70 M${x - 18} ${y - 6} h6 M${x - 4} ${y - 6} h6 M${x + 10} ${y - 6} h6 M${x + 24} ${y - 6} h6 M${x + 5} ${y - 14} v-12 l10 4 -10 4"/>`;
        case "06": return `<rect x="${x - 10}" y="${y - 12}" width="20" height="13" class="m-fill"/><path d="M${x - 14} ${y + 4} h28 M${x - 6} ${y - 7} l4 3 -4 3 M${x + 1} ${y - 1} h5"/>`;
        case "07": return `<rect x="${x - 22}" y="${y - 14}" width="44" height="20" class="m-fill"/><path d="M${x - 26} ${y - 14} h52 M${x - 6} ${y + 6} v-10 h12 v10 M${x - 34} ${y + 6} h68 M${x - 30} ${y + 6} v-24 h60 v24 M${x - 14} ${y - 9} h6 M${x + 8} ${y - 9} h6"/>`;
        case "08": return `<g class="m-naqsha-off"><ellipse cx="${x - 30}" cy="${y}" rx="40" ry="22" class="m-dash"/><ellipse cx="${x + 50}" cy="${y + 30}" rx="36" ry="20" class="m-dash"/><text x="${x - 30}" y="${y + 6}" class="m-q">?</text><text x="${x + 50}" y="${y + 36}" class="m-q">?</text></g>` +
          `<g class="m-naqsha-on">${village(x - 30, y, 10, "m-house m-solid")}${village(x + 50, y + 30, 9, "m-house m-solid")}<path d="${wob([[x - 90, y + 10], [x - 30, y + 6], [x + 20, y + 20], [x + 110, y + 40]])}" class="m-thick"/></g>`;
        case "10": return `<path d="M${x - 12} ${y} c-6-10 -6-22 4-28 h16 c10 6 10 18 4 28Z" class="m-fill"/><path d="M${x - 10} ${y - 12} c6 4 14 4 20 0"/><circle cx="${x}" cy="${y - 14}" r="2" class="m-dot"/>`;
        default: return `<circle cx="${x}" cy="${y}" r="6" class="m-fill"/>`;
      }
    };

    /* STORY: what the selected place acts out. Returns markup for the story layer and
       "movers" (dots that run along a path; see tick()). Every animated part is written so that
       with no animation it shows its finished state. */
    const P = (x, y) => `${x.toFixed(0)} ${y.toFixed(0)}`;
    const STORY = {
      "02"(x, y) { // routes from settlements, timed to the doctor on duty
        const pts = [[-150, 88], [-92, 118], [38, 110], [122, 78], [150, -42], [-172, -12], [-62, -92], [96, -100]];
        let s = "", movers = [];
        pts.forEach(([dx, dy], i) => {
          const sx = cl(x + dx, 10, W - 10), sy = cl(y + dy, 10, H - 10), cx = (sx + x) / 2 + dy * 0.25, cy = (sy + y) / 2 - dx * 0.2, d = 0.25 + i * 0.22;
          s += `<path id="m-r${i}" d="M${P(sx, sy)} Q${P(cx, cy)} ${P(x, y - 8)}" class="m-trace thin" pathLength="1" style="animation-delay:${d.toFixed(2)}s"/>`;
          [[-6, -3], [3, -6], [2, 2]].forEach(([hx, hy]) => (s += `<rect x="${(sx + hx - 3).toFixed(0)}" y="${(sy + hy - 3).toFixed(0)}" width="6" height="5" class="m-house m-solid m-pop" style="animation-delay:${(d - 0.15).toFixed(2)}s"/>`));
          movers.push({ path: `#m-r${i}`, delay: d * 1000 + 500, dur: 1500 });
        });
        // the stopwatch: he timed every route
        s += `<g transform="translate(${x + 22} ${y - 30})"><circle r="7.5" class="m-fillbg"/><path d="M-2.5 -10 h5 M0 -10 v2.5"/><path d="M0 -5.5 V5.5" class="m-hand"/></g>`;
        return { s, movers };
      },
      "03"(x, y) { // missed call in, ring-back out (one loop = 4.8 s, matched in site.css)
        const tx = x, ty = y - 8, caller = [cl(tx - 124, 20, W - 20), ty + 66];
        let s = `<circle cx="${tx}" cy="${ty}" r="150" class="m-ripple"/><circle cx="${tx}" cy="${ty}" r="150" class="m-ripple" style="animation-delay:.35s"/><circle cx="${tx}" cy="${ty}" r="150" class="m-ripple" style="animation-delay:.7s"/>` +
          `<path d="M${x - 12} ${y - 16} a16 16 0 0 1 24 0 M${x - 20} ${y - 24} a28 28 0 0 1 40 0 M${x - 28} ${y - 32} a40 40 0 0 1 56 0" class="m-flash"/>`;
        [[92, 92], [150, -18], [-70, -100], [-150, -30], [60, -118], [-30, 120]].forEach(([dx, dy]) => {
          const vx = tx + dx, vy = ty + dy, reach = 1000 + Math.hypot(dx, dy) / 150 * 2160;
          if (vx < 8 || vx > W - 8 || vy < 8 || vy > H - 8) return;
          [[-7, -2], [3, -5], [0, 4], [8, 2]].forEach(([hx, hy]) => (s += `<rect x="${(vx + hx - 3).toFixed(0)}" y="${(vy + hy - 3).toFixed(0)}" width="7" height="6" class="m-house m-solid m-reach" style="animation-delay:${((reach - 4800) / 1000).toFixed(2)}s"/>`));
        });
        const [cx, cy] = caller;
        s += `<path id="m-in" d="M${P(cx, cy - 6)} Q${P((cx + tx) / 2 - 10, ty + 10)} ${P(tx, ty + 4)}" class="m-wire"/><path id="m-back" d="M${P(tx, ty + 4)} Q${P((cx + tx) / 2 + 14, ty + 40)} ${P(cx, cy - 6)}" class="m-wire none"/>` +
          `<g class="m-caller"><path d="M${cx - 9} ${cy + 6} v-9 l9 -7 9 7 v9Z" class="m-fillbg"/><rect x="${cx - 2}" y="${cy - 2}" width="4" height="7" class="m-dotc"/></g>` +
          `<text x="${cx}" y="${cy + 24}" class="m-say s1">MISSED CALL</text><text x="${cx}" y="${cy + 24}" class="m-say s2">CALLING BACK</text>`;
        return { s, movers: [{ path: "#m-in", delay: 0, dur: 800, period: 4800 }, { path: "#m-back", delay: 2700, dur: 800, period: 4800 }] };
      },
      "04"(x, y) { // a survey trip: roof, walls, toilet, water at every school
        const sch = [[0, 0], [-120, 30], [-170, -40], [70, 40], [110, -30], [-60, -60], [150, 70]].map(([dx, dy]) => [x + dx, y + dy]).sort((a, b) => a[0] - b[0]);
        const lens = [0]; for (let i = 1; i < sch.length; i++) lens.push(lens[i - 1] + Math.hypot(sch[i][0] - sch[i - 1][0], sch[i][1] - sch[i - 1][1]));
        const dur = 4200, total = lens[lens.length - 1];
        let s = `<path id="m-trip" d="M${sch.map(([a, b]) => P(a, b - 6)).join(" L")}" class="m-wire"/>`;
        sch.forEach(([sx, sy], i) => { const at = 0.4 + (lens[i] / total) * dur / 1000; for (let k = 0; k < 4; k++) s += `<rect x="${sx - 11 + k * 6}" y="${sy + 4}" width="4.5" height="4.5" class="m-box" style="animation-delay:${(at + k * 0.09).toFixed(2)}s"/>`; });
        return { s, movers: [{ path: "#m-trip", delay: 400, dur, linear: true, stay: true }] };
      },
      "07"(x, y) { // rebuilt: broken school, then walls, roof, door. Drawn 1.45x so it reads.
        const z = `translate(${x} ${y - 6}) scale(1.45) translate(${-x} ${-(y - 6)})`;
        const s = `<rect x="${x - 52}" y="${y - 40}" width="104" height="82" class="m-keep"/><g class="m-zoom" transform="${z}">` +
          `<g class="m-before"><path d="M${x - 30} ${y + 6} v-24 h60 v24" class="m-dashl"/><path d="M${x - 34} ${y - 18} h22 m10 7 l8 -7 h26"/><path d="M${x - 6} ${y + 6} v-10 h12 v10 M${x - 6} ${y - 4} l12 10 M${x + 6} ${y - 4} l-12 10"/>` +
          `<circle cx="${x - 20}" cy="${y + 10}" r="1.4" class="m-dotc"/><circle cx="${x + 16}" cy="${y + 11}" r="1.2" class="m-dotc"/><circle cx="${x + 24}" cy="${y + 9}" r="1.6" class="m-dotc"/></g>` +
          `<g class="m-after"><rect x="${x - 30}" y="${y - 18}" width="60" height="24" class="m-fillbg m-a1"/><path d="M${x - 30} ${y + 6} v-24 h60 v24" class="m-trace" pathLength="1" style="animation-delay:1.1s"/>` +
          `<path d="M${x - 36} ${y - 18} h72" class="m-a2"/><rect x="${x - 6}" y="${y - 4}" width="12" height="10" class="m-dotc m-a3"/><path d="M${x - 20} ${y - 11} h8 M${x + 12} ${y - 11} h8" class="m-a3"/></g>` +
          `<path d="M${x - 42} ${y + 6} h84"/></g><text x="${x}" y="${y + 36}" class="m-say s3">REBUILT</text>`;
        return { s, movers: [] };
      },
      "08"(x, y) { // traced on a screen, then checked on foot
        const sweep = `M${P(x - 64, y - 14)} L${P(x + 4, y - 10)} L${P(x - 60, y + 10)} L${P(x + 2, y + 14)} L${P(x + 18, y + 18)} L${P(x + 84, y + 22)} L${P(x + 20, y + 42)} L${P(x + 86, y + 46)}`;
        return { s: `<path id="m-sweep" d="${sweep}" class="m-wire none"/><text x="${x + 20}" y="${y + 74}" class="m-say s4">CHECKED ON FOOT</text>`, movers: [{ path: "#m-sweep", delay: 200, dur: 1800, linear: true, cross: true }], steps: true };
      },
      "10"(x, y) { // a loupe beside the pot: painted, then fired at 850°C
        const k = 2.3, R0 = 44, bx = cl(x + 84, R0 + 6, W - R0 - 70), by = cl(y - 84, R0 + 34, H - R0 - 6);
        const z = `translate(${bx} ${by}) scale(${k}) translate(${-x} ${-(y - 14)})`;
        const ang = Math.atan2(by - (y - 14), bx - x), ex = bx - Math.cos(ang) * R0, ey = by - Math.sin(ang) * R0;
        const strokes = [`M${x - 7} ${y - 8} c3 -4 11 -4 14 0`, `M${x - 8} ${y - 4} c4 3 12 3 16 0`, `M${x} ${y - 19} v12`, `M${x - 5} ${y - 14} l10 6`, `M${x + 5} ${y - 14} l-10 6`, `M${x - 9} ${y - 22} h18`];
        let s = `<rect x="${bx - R0 - 4}" y="${by - R0 - 34}" width="${2 * R0 + 70}" height="${2 * R0 + 38}" class="m-keep"/>` +
          `<path d="M${P(x + 9, y - 22)} L${P(ex, ey)}" class="m-lead"/><circle cx="${bx}" cy="${by}" r="${R0}" class="m-fillbg m-loupe-o"/>` +
          `<g class="m-zoom m-loupe" transform="${z}"><path d="M${x - 12} ${y} c-6-10 -6-22 4-28 h16 c10 6 10 18 4 28Z" class="m-fillbg"/><path d="M${x - 12} ${y} c-6-10 -6-22 4-28 h16 c10 6 10 18 4 28Z" class="m-glaze"/>`;
        strokes.forEach((d, i) => (s += `<path d="${d}" class="m-trace" pathLength="1" style="animation-delay:${(0.3 + i * 0.22).toFixed(2)}s"/>`));
        s += "</g>";
        [-12, 0, 12].forEach((dx, i) => (s += `<path d="M${bx + dx} ${by - R0 - 4} c-4 -5 4 -8 0 -13 c-4 -5 4 -8 0 -13" class="m-heat" style="animation-delay:${(1.8 + i * 0.15).toFixed(2)}s"/>`));
        s += `<text x="${bx + R0 + 8}" y="${by - R0 + 10}" class="m-say s5">850°C</text>`;
        return { s, movers: [] };
      },
      "05"(x, y) { return { s: `<path d="M${x + 5} ${y - 26} l10 4 -10 4Z" class="m-flag"/>`, movers: [] }; },
      "06"(x, y) { return { s: `<rect x="${x + 8}" y="${y - 3}" width="5" height="2.4" class="m-cursor"/>`, movers: [] }; },
    };

    const key = (id) => String(Number(id) % 10);
    const placesHTML = () => acts.map((a) => {
      const { x, y, edge } = home(a), mx = edge === "left" ? x + 10 : edge === "right" ? x - 86 : x + 26, my = edge ? y - 22 : y - 22;
      // no number pins (removed Dec 4): the drawing itself is what you tap
      return `<g class="m-place" data-id="${a.id}" data-sel="${a.id}"><g class="m-icon">${icon(a)}</g></g>`;
    }).join("");

    host.innerHTML = `<svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sketch map, not to scale, of where each activity happened, around Multan">
      ${base}<g class="m-lands">${landHTML()}</g><g class="m-places">${placesHTML()}</g><g class="m-story" aria-hidden="true"></g><path class="m-route" d=""/>
      <g class="m-signal" aria-hidden="true"></g><g class="m-label" style="display:none"><rect rx="5" height="28"/><text x="10" y="19"></text></g></svg>
      <p class="map-note">Not to scale. A sketch of where the work happened, not a real map.</p>${window.Site?.legend ? window.Site.legend() : ""}`;
    const svg = host.querySelector("svg"), route = svg.querySelector(".m-route"), label = svg.querySelector(".m-label");
    const storyG = svg.querySelector(".m-story"), sigG = svg.querySelector(".m-signal");

    /* movers: dots that run along paths. One loop while something is selected and on screen. */
    let movers = [], t0 = 0, loop = 0, onScreen = true;
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    function tick(now) {
      loop = 0;
      if (!movers.length || !onScreen) return;
      for (const m of movers) {
        const t = now - t0 - m.delay;
        let lt = m.period ? ((t % m.period) + m.period) % m.period : t;
        let f = lt / m.dur, op = 1;
        if (t < 0 || f > 1) { if (m.stay && t >= 0) { f = 1; op = 0; } else op = 0; }
        f = cl(f, 0, 1);
        const L = m.len || (m.len = m.el.getTotalLength());
        const p = m.el.getPointAtLength(L * (m.linear ? f : ease(f)));
        m.dot.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        m.dot.style.opacity = op;
      }
      loop = requestAnimationFrame(tick);
    }
    const run = () => { if (!loop && movers.length && onScreen && !still()) loop = requestAnimationFrame(tick); };
    new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; if (onScreen) run(); }).observe(svg);
    function addMover(scope, m) {
      const el = scope.querySelector(m.path);
      if (!el) return;
      const into = m.into || scope;
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "g");
      dot.setAttribute("class", "m-mover");
      dot.innerHTML = m.cross ? '<circle r="7" class="m-cross"/><path d="M-11 0 h6 M5 0 h6 M0 -11 v6 M0 5 v6" class="m-cross"/>' : `<circle r="${m.r || 4}"/>`;
      dot.style.opacity = 0;
      into.appendChild(dot);
      movers.push({ ...m, el, dot });
    }

    /* signal: three dots of data run from the phone down the route; rings where they land */
    function signal(a) {
      if (still()) { sigG.innerHTML = ""; return; }
      const { x, y } = pos(a);
      sigG.innerHTML = `<circle cx="${x}" cy="${y}" r="40" class="m-ring"/><circle cx="${x}" cy="${y}" r="40" class="m-ring" style="animation-delay:.25s"/>`;
      [[0, 4.5], [90, 3.4], [180, 2.6]].forEach(([d, r]) => addMover(svg, { path: ".m-route", delay: d, dur: 1300, period: 2600, r, sig: true, into: sigG }));
    }
    // the Naqsha footsteps follow the road drawn in its icon
    function footsteps(a) {
      const road = svg.querySelector(`.m-place[data-id="${a.id}"] .m-naqsha-on .m-thick`);
      if (!road) return "";
      const L = road.getTotalLength(); let s = "";
      for (let i = 0; i < 9; i++) {
        const p = road.getPointAtLength(L * (0.08 + i * 0.105)), q = road.getPointAtLength(Math.min(L, L * (0.08 + i * 0.105) + 2));
        const nx = -(q.y - p.y) / 2, ny = (q.x - p.x) / 2, side = i % 2 ? 1 : -1;
        s += `<circle cx="${(p.x + nx * side * 2.2).toFixed(1)}" cy="${(p.y + ny * side * 2.2 - 6).toFixed(1)}" r="1.7" class="m-step" style="animation-delay:${(2.9 + i * 0.16).toFixed(2)}s"/>`;
      }
      return s;
    }
    let storyKey = "";
    function story(a) {
      const k = a ? a.id + (wide ? "w" : "n") : "";
      if (k === storyKey) return;
      storyKey = k;
      movers.forEach((m) => m.dot.remove()); movers = []; sigG.innerHTML = ""; storyG.innerHTML = "";
      cancelAnimationFrame(loop); loop = 0;
      if (!a) return;
      t0 = performance.now();
      // Stories are switched off (Dec 4): only what's already on the map lights up. Set true to bring them back.
      const STORIES = false;
      const f = STORIES && STORY[a.id], { x, y } = pos(a);
      if (f) {
        const st = f(x, y);
        storyG.innerHTML = st.s + (st.steps ? footsteps(a) : "");
        if (!still()) st.movers.forEach((m) => addMover(storyG, m));
      }
      run();
    }

    /* camera: full map on wide screens; on narrow ones, a window that pans to the place */
    let camX = 0, goalX = 0, raf = 0;
    const view = () => { const r = svg.getBoundingClientRect(); return Math.min(W, (H * r.width) / Math.max(1, r.height)); };
    const setBox = () => { const w = view(); svg.setAttribute("viewBox", `${camX.toFixed(1)} 0 ${w.toFixed(1)} ${H}`); };
    function aim(x, jump) {
      const w = view();
      goalX = Math.max(0, Math.min(W - w, x - w / 2));
      if (jump || still()) { camX = goalX; setBox(); return; }
      cancelAnimationFrame(raf);
      const step = () => { camX += (goalX - camX) * 0.18; if (Math.abs(goalX - camX) < 0.5) camX = goalX; setBox(); if (camX !== goalX) raf = requestAnimationFrame(step); };
      step();
    }
    let sel = null;
    // screen rect -> map units (what's visible is camX..camX+w across, 0..H down)
    // Uses the svg's own screen matrix, so it stays right when "slice" crops the top and bottom (wide screens).
    const toMap = (r) => { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0, w: 0, h: 0 }; const i = m.inverse(), p = svg.createSVGPoint();
      p.x = r.left; p.y = r.top; const a = p.matrixTransform(i); p.x = r.right; p.y = r.bottom; const b = p.matrixTransform(i);
      return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; };
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    function show(id) {
      sel = id;
      const a = acts.find((x) => x.id === id);
      svg.classList.toggle("has-sel", !!a);
      svg.querySelectorAll(".m-place").forEach((g) => g.classList.toggle("on", g.dataset.id === id));
      if (!a) { route.setAttribute("d", ""); label.style.display = "none"; story(null); aim(wide ? W / 2 : CITY.x, wide); return; }
      const { x, y, text, edge, confirm } = pos(a);
      const w = view();
      if (!wide) aim(edge === "left" ? 0 : edge === "right" ? W : x);
      const cam = wide ? camX : Math.max(0, Math.min(W - w, x - w / 2));
      const mr = svg.getBoundingClientRect();
      const phoneEl = $("#phone-stage .phone3d") || $("#phone-stage .phone") || $("#phone-stage");
      const pr = phoneEl.getBoundingClientRect();
      // wide: start inside the map under the phone. Narrow: the phone is above the map, so the
      // route runs up out of the map (svg overflow is visible) to the bottom of the phone.
      const pcx = pr.left + pr.width / 2, pcy = wide ? pr.top + pr.height * 0.82 : pr.bottom - pr.height * 0.08;
      const ex = Math.max(mr.left, Math.min(mr.right, pcx)), ey = wide ? Math.max(mr.top, Math.min(mr.bottom, pcy)) : Math.min(pcy, mr.top);
      // wide: the svg's own matrix (right even when "slice" crops). Narrow: the camera is still panning, so use where it will land.
      const st = wide ? toMap({ left: ex, top: ey, right: ex, bottom: ey }) : { x: cam + ((ex - mr.left) / Math.max(1, mr.width)) * w, y: ((ey - mr.top) / Math.max(1, mr.height)) * H }, sx = st.x, sy = st.y;
      route.setAttribute("d", `M${sx.toFixed(0)} ${sy.toFixed(0)} Q${((sx + x) / 2).toFixed(0)} ${(Math.max(sy, y) + 30).toFixed(0)} ${x} ${y}`);
      movers.forEach((m) => { if (m.sig) m.len = 0; }); // the route moved: measure it again
      story(a);
      const t = label.querySelector("text");
      t.innerHTML = esc(text.toUpperCase()) + (confirm ? ' <tspan class="m-tbc">TO CONFIRM</tspan>' : "");
      label.style.display = "";
      // keep the label off the phone and the text on top of the map (wide), and off the story
      const blocks = wide ? [phoneEl, $(".hero-text"), $("#detail"), host.querySelector(".map-note")].filter(Boolean).map((el) => { const b = toMap(el.getBoundingClientRect()); return { x: b.x - 12, y: b.y - 12, w: b.w + 24, h: b.h + 24 }; }) : [];
      const marks = [];
      const keep = (b) => { if (b && b.width * b.height > 0 && b.width < 340 && b.height < 200) marks.push({ x: b.x, y: b.y, w: b.width, h: b.height }); };
      const box = (el) => { try { return el.getBBox(); } catch { return null; } };
      storyG.querySelectorAll("rect,path,circle,text,ellipse").forEach((el) => { if (!el.closest(".m-zoom,.m-mover") && !el.matches(".m-ripple,.none")) keep(box(el)); });
      svg.querySelectorAll(`.m-place.on .m-icon > *, .m-place.on .m-naqsha-on *`).forEach((el) => { if (!(el.matches("circle") && el.r.baseVal.value > 60)) keep(box(el)); });
      const left = cam + 8, right = cam + w - 8;
      const over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      // long labels (02, 08) don't fit the free left column at full size on iPads: try a smaller size before giving up
      let best = null;
      for (const fs of [19, 15]) {
        t.style.fontSize = fs + "px";
        const lw = t.getComputedTextLength() + 20, lh = fs + 9;
        label.querySelector("rect").setAttribute("width", lw.toFixed(0));
        label.querySelector("rect").setAttribute("height", lh);
        t.setAttribute("y", fs);
        const xs = [x - lw / 2, x + 24, x - lw - 24, left], ys = wide ? [y - 66, y - 14, y - 90, y - 116, y - 142, y + 30, y + 52] : [y + 30, y - 66, y + 52, y + 78, y - 90, y + 104, y - 116, y + 130, y - 142, y - 14];
        let bestScore = Infinity;
        ys.forEach((ty, j) => xs.forEach((tx, i) => {
          const b = { x: Math.max(left, Math.min(right - lw, tx)), y: Math.max(4, Math.min(H - lh - 4, ty)), w: lw, h: lh };
          if (blocks.some((m) => over(b, m) > 0)) return; // never on the phone or the text
          const sc = marks.reduce((t, m) => t + over(b, m), 0) + (i + j) * 30;
          if (sc < bestScore) { bestScore = sc; best = b; }
        }));
        if (best) break;
      }
      // if every spot would sit on the phone, the text or the caption, leave the label off. The detail panel names the place.
      if (!best) { label.style.display = "none"; return; }
      label.setAttribute("transform", `translate(${best.x.toFixed(0)} ${best.y.toFixed(0)})`);
    }
    /* fit(): wide screens only, and only when the layout changes (load, resize, 3D phone arriving), never on a
       key press, so every place stays in the same spot for all ten keys. The phone, the headline column and the
       whole detail column (top of the panel to the bottom of the map) are no-go areas. A place whose drawing
       touches one moves to the nearest free spot. With the WIDE spots above it normally moves nothing. */
    function fit() {
      FIT = {};
      const places = svg.querySelector(".m-places");
      places.querySelectorAll(".m-place").forEach((g) => g.removeAttribute("transform"));
      if (!wide) return;
      const mr = svg.getBoundingClientRect(), w = view();
      const phoneEl = $("#phone-stage .phone3d") || $("#phone-stage .phone") || $("#phone-stage");
      const det = $("#detail"), note = host.querySelector(".map-note");
      const blocks = [phoneEl, $(".hero-text"), note].filter(Boolean).map((el) => toMap(el.getBoundingClientRect(), mr, w));
      // the detail column from its top to the bottom of the map, so the spots hold for the longest panel.
      // Changed Dec 4: fit() used to follow the current panel's height, so places jumped on every key.
      // The panel's own width changes with its text, so the column starts where the phone ends.
      if (det) { const d = toMap(det.getBoundingClientRect()), p = toMap(phoneEl.getBoundingClientRect()); const x0 = Math.min(d.x - 12, p.x + p.w + 8);
        blocks.push({ x: x0, y: d.y, w: W - x0 + 40, h: H - d.y + 20 }); }
      // what's actually visible ("slice" can crop top and bottom); the top fifth fades out (mask in site.css)
      const vis = toMap(mr), pad = 10, lo = Math.max(camX, vis.x) + 6, hi = Math.min(camX + w, vis.x + vis.w) - 6, top = vis.y + vis.h * 0.16, bot = vis.y + vis.h;
      const grow = (b) => ({ x: b.x - pad, y: b.y - pad, w: b.width + 2 * pad, h: b.height + 2 * pad });
      const hitAny = (b, list) => list.some((m) => b.x < m.x + m.w && m.x < b.x + b.w && b.y < m.y + m.h && m.y < b.y + b.h);
      const items = acts.map((a) => { const g = places.querySelector(`.m-place[data-id="${a.id}"]`); const b = g.getBBox(); return { a, g, b }; })
        .filter((it) => it.b.width * it.b.height > 0 && !it.a.place.edge) // edge arrows stay on their edge.sort((p, q) => q.b.width * q.b.height - p.b.width * p.b.height);
      const placed = [];
      for (const it of items) {
        const b0 = grow(it.b);
        const ok = (dx, dy) => { const b = { ...b0, x: b0.x + dx, y: b0.y + dy }; return b.x >= lo && b.x + b.w <= hi && b.y >= top && b.y + b.h <= bot + 6 && !hitAny(b, blocks) && !hitAny(b, placed); };
        let best = ok(0, 0) ? [0, 0] : null;
        if (!best) {
          let bd = Infinity;
          for (let dy = -H; dy <= H; dy += 10) for (let dx = -W; dx <= W; dx += 10) { const d = dx * dx + dy * dy * 1.5; if (d < bd && ok(dx, dy)) { bd = d; best = [dx, dy]; } }
        }
        if (!best) best = [0, 0]; // nowhere free: leave it where it was
        placed.push({ ...b0, x: b0.x + best[0], y: b0.y + best[1] });
        if (best[0] || best[1]) FIT[it.a.id] = best;
        it.g.setAttribute("transform", best[0] || best[1] ? `translate(${best[0]} ${best[1]})` : "");
      }
    }
    function relayout() {
      const now = isWide();
      if (now !== wide) { wide = now; svg.querySelector(".m-lands").innerHTML = landHTML(); svg.querySelector(".m-places").innerHTML = placesHTML(); }
      if (wide) aim(W / 2, true);
      fit();
      storyKey = "";
      const a = acts.find((x) => x.id === sel);
      if (!wide) aim(a ? (a.place.edge === "left" ? 0 : a.place.edge === "right" ? W : a.place.x) : CITY.x, true);
      show(sel);
    }
    document.addEventListener("activity:select", (e) => show(e.detail.id)); // places stay put: fit() runs only on layout changes
    svg.addEventListener("click", (e) => { const p = e.target.closest("[data-sel]"); if (p) window.Site?.select(p.dataset.sel); });
    new ResizeObserver(relayout).observe(svg);
    // the detail panel grows after a selection (e.g. the Poochho demo note): place the label again
    const det = $("#detail"); if (det) new ResizeObserver(() => { if (wide) show(sel); }).observe(det);
    // the 3D phone arrives after the page is idle: fit the places again when it does
    const stage = $("#phone-stage"); if (stage) { new MutationObserver(() => relayout()).observe(stage, { childList: true, subtree: false }); new ResizeObserver(() => relayout()).observe(stage); }
    relayout();
  }
}
