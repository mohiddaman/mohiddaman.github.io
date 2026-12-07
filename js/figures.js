/* Figures in the one figure style: cobalt line drawings on off-white, thin lines, callout labels.
   A figure takes its proof ID as its number where it has one (FIG P03-02); this one has none.
   Rules for the Poochho figure: no phone numbers, no menu wording, no advice wording.
   Two layouts of the same drawing: wide (left to right) and narrow (top to bottom). */
window.FIGURES = {
  poochho() {
    const phone = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 22 C0 6 8 0 20 0 h20 C52 0 60 6 60 22 V126 C60 136 54 140 46 140 H14 C6 140 0 136 0 126Z" class="f-fill"/>
      <rect x="10" y="18" width="40" height="30" rx="3"/><path d="M14 66h6M27 66h6M40 66h6M14 80h6M27 80h6M40 80h6M14 94h6M27 94h6M40 94h6M14 108h6M27 108h6M40 108h6" stroke-width="3.2" stroke-linecap="round"/></g>`;
    const gateway = (x, y) => `<g transform="translate(${x} ${y})"><rect x="0" y="16" width="120" height="58" rx="6" class="f-fill"/><path d="M22 16 V-12 M22 -12 l-6 -8 M22 -12 l6 -8"/><rect x="72" y="32" width="30" height="20" rx="2"/><path d="M80 32v-5 h14 v5"/><circle cx="20" cy="56" r="3" class="f-dot"/><circle cx="34" cy="56" r="3" class="f-dot"/></g>`;
    const server = (x, y) => `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="140" height="110" rx="6" class="f-fill"/><path d="M0 36h140M0 72h140"/><circle cx="120" cy="18" r="3" class="f-dot"/><circle cx="120" cy="54" r="3" class="f-dot"/><circle cx="120" cy="90" r="3" class="f-dot"/><path d="M16 18h60M16 54h60M16 90h60"/></g>`;
    const t = (x, y, s, cls = "") => `<text x="${x}" y="${y}" class="f-t ${cls}">${s}</text>`;
    const wide = `<svg class="fig-wide" viewBox="0 80 900 280" role="img" aria-labelledby="fig-call-t fig-call-d">
      <title id="fig-call-t">How a Poochho call works</title><desc id="fig-call-d">A caller gives a missed call from a basic phone. A GSM gateway with a local SIM passes it to an Asterisk server running FreePBX. The server rings the caller back. The caller hears the 1122 emergency message first, then recorded advice in Saraiki first, then Urdu. The server plays only scripts a clinician has signed.</desc>
      <g class="f-line">${phone(70, 120)}${gateway(370, 150)}${server(690, 130)}
        <path d="M140 160 H360" class="f-dash"/><path d="M352 154 l8 6 -8 6"/>
        <path d="M490 175 H680"/><path d="M672 169 l8 6 -8 6"/>
        <path d="M690 215 H500"/><path d="M508 209 l-8 6 8 6"/>
        <path d="M370 215 C300 215 230 236 150 236"/><path d="M158 230 l-8 6 8 6"/>
        <path d="M100 270 V300 H128"/><path d="M100 300 V336 H128"/>
        <path d="M760 130 V96 H730"/></g>
      ${t(250, 144, "Missed call: rings, then hangs up", "f-c")}
      ${t(585, 165, "Call detected", "f-c")}
      ${t(595, 236, "Ring-back", "f-c")}
      ${t(262, 262, "The line calls back", "f-c")}
      ${t(430, 248, "GSM gateway,", "f-c")}${t(430, 266, "local SIM", "f-c")}
      ${t(760, 262, "Asterisk server", "f-c")}${t(760, 280, "FreePBX 17, Debian 12", "f-c")}
      ${t(134, 304, "1122 emergency message first, before any menu")}
      ${t(134, 340, "Recorded advice: Saraiki first, then Urdu")}
      ${t(724, 100, "Plays only scripts a clinician has signed", "f-e")}
      ${t(100, 108, "Any basic phone", "f-c")}
    </svg>`;
    const narrow = `<svg class="fig-narrow" viewBox="0 10 360 700" role="img" aria-labelledby="fig-call-t2 fig-call-d2">
      <title id="fig-call-t2">How a Poochho call works</title><desc id="fig-call-d2">A caller gives a missed call from a basic phone. A GSM gateway with a local SIM passes it to an Asterisk server running FreePBX. The server rings the caller back. The caller hears the 1122 emergency message first, then recorded advice in Saraiki first, then Urdu. The server plays only scripts a clinician has signed.</desc>
      <g class="f-line">${phone(70, 40)}${gateway(60, 300)}${server(50, 480)}
        <path d="M100 180 V306" class="f-dash"/><path d="M94 298 l6 8 6 -8"/>
        <path d="M110 374 V476"/><path d="M104 468 l6 8 6 -8"/>
        <path d="M190 520 H334 V110 H140"/><path d="M148 104 l-8 6 8 6"/></g>
      ${t(100, 28, "Any basic phone", "f-c")}
      ${t(110, 232, "Missed call:")}${t(110, 250, "rings, then hangs up")}
      ${t(124, 430, "Call detected")}
      ${t(326, 330, "Ring-back", "f-e")}
      ${t(120, 404, "GSM gateway, local SIM", "f-c")}
      ${t(120, 612, "Asterisk server", "f-c")}
      ${t(120, 630, "FreePBX 17, Debian 12", "f-c")}
      ${t(16, 660, "On the ring-back: 1122 emergency")}${t(16, 678, "message first, then advice,")}${t(16, 696, "Saraiki first, then Urdu")}
      ${t(200, 556, "Plays only", "f-s")}${t(200, 572, "clinician-signed", "f-s")}${t(200, 588, "scripts", "f-s")}
    </svg>`;
    return `<figure class="fig"><figcaption class="fig-cap"><span class="fig-no">FIG.</span> How a call works. No phone numbers, menus or advice are shown.</figcaption>${wide}${narrow}</figure>`;
  },
};
