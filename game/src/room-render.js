// room-render.js — draws the whole study as one inline SVG scene.
// The scene is rebuilt from state after every action, so opened locks
// stay visibly open: drawer slid out, cabinet doors ajar, vent cover
// off, door keypad lit, and finally the door itself swung wide.
// Interactive objects are <g class="hotspot" data-target="..."> groups;
// main.js wires clicks and keyboard activation to them.

function hotspot(target, label, inner) {
  return `<g class="hotspot" data-target="${target}" tabindex="0" role="button" aria-label="${label}">${inner}</g>`;
}

function painting() {
  // The clue, drawn literally: three lighthouses, one moon, four gulls.
  const lighthouse = (x, h) => `
    <g transform="translate(${x} ${196 - h})">
      <polygon points="-7,${h} -4,10 4,10 7,${h}" fill="#e8e0cc"/>
      <polygon points="-5.6,${h * 0.62} -4.8,${h * 0.4} 4.8,${h * 0.4} 5.6,${h * 0.62}" fill="#b3402e"/>
      <rect x="-5" y="2" width="10" height="9" fill="#2c2c34"/>
      <circle cx="0" cy="6" r="3" fill="#ffd76a"/>
      <polygon points="0,6 34,-4 34,16" fill="#ffd76a" opacity="0.18"/>
    </g>`;
  const gull = (x, y, s) =>
    `<path d="M ${x - 9 * s} ${y} Q ${x - 3 * s} ${y - 6 * s} ${x} ${y} Q ${x + 3 * s} ${y - 6 * s} ${x + 9 * s} ${y}" fill="none" stroke="#dfe8f2" stroke-width="2" stroke-linecap="round"/>`;
  return hotspot(
    "painting",
    "Painting of a harbour at night",
    `
    <rect x="330" y="70" width="240" height="150" rx="4" fill="#6b4a26"/>
    <rect x="338" y="78" width="224" height="134" fill="#16283f"/>
    <circle cx="520" cy="112" r="17" fill="#f4ead0"/>
    <circle cx="513" cy="106" r="15" fill="#16283f" opacity="0.25"/>
    ${gull(392, 104, 1)}${gull(436, 92, 0.8)}${gull(472, 116, 0.9)}${gull(412, 128, 0.7)}
    <rect x="338" y="178" width="224" height="34" fill="#1d3a55"/>
    <path d="M338 188 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#3f6d94" stroke-width="2"/>
    ${lighthouse(378, 74)}${lighthouse(452, 92)}${lighthouse(524, 64)}
    <rect x="330" y="70" width="240" height="150" rx="4" fill="none" stroke="#8a6234" stroke-width="3"/>`,
  );
}

function clock() {
  // Stopped at 8:47: hour hand near 9, minute hand on 47 minutes.
  const hourAngle = ((8 + 47 / 60) / 12) * 360;
  const minuteAngle = (47 / 60) * 360;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 672 + Math.sin(a) * 34;
    const y1 = 128 - Math.cos(a) * 34;
    const x2 = 672 + Math.sin(a) * 39;
    const y2 = 128 - Math.cos(a) * 39;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#5a4632" stroke-width="2"/>`;
  }).join("");
  return hotspot(
    "clock",
    "Wall clock, stopped",
    `
    <circle cx="672" cy="128" r="46" fill="#4a3421"/>
    <circle cx="672" cy="128" r="41" fill="#f2e7cf"/>
    ${ticks}
    <line x1="672" y1="128" x2="672" y2="102" stroke="#333" stroke-width="5" stroke-linecap="round" transform="rotate(${hourAngle.toFixed(1)} 672 128)"/>
    <line x1="672" y1="128" x2="672" y2="94" stroke="#333" stroke-width="3" stroke-linecap="round" transform="rotate(${minuteAngle.toFixed(1)} 672 128)"/>
    <circle cx="672" cy="128" r="4" fill="#b3402e"/>`,
  );
}

function windowScene() {
  const rain = Array.from({ length: 26 }, (_, i) => {
    const x = 78 + ((i * 37) % 150);
    const y = 84 + ((i * 53) % 190);
    return `<line x1="${x}" y1="${y}" x2="${x - 4}" y2="${y + 16}" stroke="#9fc4e0" stroke-width="1.6" opacity="0.55"/>`;
  }).join("");
  return hotspot(
    "window",
    "Rainy window",
    `
    <rect x="64" y="64" width="176" height="232" rx="6" fill="#3d2c1c"/>
    <rect x="74" y="74" width="156" height="212" fill="#1b2f47"/>
    <circle cx="196" cy="116" r="21" fill="#e9e2c8"/>
    <circle cx="187" cy="109" r="18" fill="#1b2f47" opacity="0.35"/>
    <polygon points="74,286 120,206 158,286" fill="#122334"/>
    <polygon points="140,286 196,222 230,286" fill="#0e1d2c"/>
    ${rain}
    <line x1="152" y1="74" x2="152" y2="286" stroke="#3d2c1c" stroke-width="7"/>
    <line x1="74" y1="180" x2="230" y2="180" stroke="#3d2c1c" stroke-width="7"/>
    <polygon points="74,296 230,296 330,470 120,470" fill="#cfe4f5" opacity="0.07"/>`,
  );
}

function bookshelf() {
  const colors = ["#7a3b2e", "#2e5a6b", "#6b5a2e", "#3e6b3a", "#5a2e5e", "#8a5a2e", "#2e4a7a", "#7a2e3e"];
  const shelf = (y, offset) =>
    colors
      .map((color, i) => {
        const h = 44 + ((i * 13 + offset) % 14);
        return `<rect x="${262 + i * 17}" y="${y - h}" width="14" height="${h}" rx="2" fill="${color}"/><rect x="${262 + i * 17}" y="${y - h + 6}" width="14" height="3" fill="#e8d9ae" opacity="0.7"/>`;
      })
      .join("");
  return hotspot(
    "books",
    "Bookshelf of star charts",
    `
    <rect x="254" y="238" width="152" height="150" fill="#4a3421"/>
    <rect x="260" y="244" width="140" height="138" fill="#38271a"/>
    ${shelf(306, 3)}
    <rect x="260" y="306" width="140" height="6" fill="#4a3421"/>
    ${shelf(376, 8)}
    <rect x="260" y="376" width="140" height="6" fill="#4a3421"/>`,
  );
}

function desk(state) {
  const drawer = state.deskOpen
    ? `<g class="drawer-open">
         <rect x="452" y="392" width="118" height="16" fill="#7a5a34"/>
         <rect x="452" y="392" width="118" height="40" fill="#5d4426"/>
         <rect x="460" y="398" width="102" height="26" fill="#2e2114"/>
         <text x="511" y="417" text-anchor="middle" font-size="15" fill="#ffd76a">drawer open</text>
       </g>`
    : `<rect x="452" y="392" width="118" height="40" fill="#5d4426"/>
       <rect x="452" y="392" width="118" height="40" fill="none" stroke="#3d2c1c" stroke-width="2"/>
       <rect x="496" y="402" width="30" height="20" rx="3" fill="#22262e"/>
       <circle cx="503" cy="408" r="2" fill="#7ee2a0"/><circle cx="511" cy="408" r="2" fill="#7ee2a0"/><circle cx="519" cy="408" r="2" fill="#7ee2a0"/>
       <circle cx="503" cy="416" r="2" fill="#46505e"/><circle cx="511" cy="416" r="2" fill="#46505e"/><circle cx="519" cy="416" r="2" fill="#46505e"/>`;
  return `
    ${hotspot(
      "deskNote",
      "Note on the desk",
      `<g transform="rotate(-6 470 368)">
         <rect x="446" y="354" width="50" height="30" fill="#efe3c2"/>
         <line x1="452" y1="363" x2="490" y2="363" stroke="#8a7a55" stroke-width="2"/>
         <line x1="452" y1="370" x2="490" y2="370" stroke="#8a7a55" stroke-width="2"/>
         <line x1="452" y1="377" x2="478" y2="377" stroke="#8a7a55" stroke-width="2"/>
       </g>`,
    )}
    ${hotspot(
      "desk",
      state.deskOpen ? "Desk drawer, open" : "Desk drawer with keypad lock",
      `
      <ellipse cx="545" cy="352" rx="120" ry="46" fill="#ffca7a" opacity="0.13" pointer-events="none"/>
      <rect x="428" y="380" width="238" height="14" rx="3" fill="#6b4a26"/>
      <rect x="440" y="394" width="14" height="86" fill="#4a3421"/>
      <rect x="640" y="394" width="14" height="86" fill="#4a3421"/>
      <rect x="578" y="392" width="76" height="40" fill="#543e24"/>
      <rect x="578" y="392" width="76" height="40" fill="none" stroke="#3d2c1c" stroke-width="2"/>
      <circle cx="616" cy="412" r="4" fill="#c9a24d"/>
      ${drawer}
      <g>
        <line x1="626" y1="380" x2="612" y2="330" stroke="#2c2c34" stroke-width="5" stroke-linecap="round"/>
        <polygon points="592,332 632,332 622,306 602,306" fill="#2e6b5e"/>
        <circle cx="612" cy="336" r="7" fill="#ffd76a"/>
      </g>
      <rect x="520" y="362" width="44" height="18" rx="2" fill="#7a3b2e" transform="rotate(4 542 371)"/>`,
    )}`;
}

function cabinet(state) {
  const interior = state.cabinetOpen
    ? `<rect x="742" y="252" width="104" height="196" fill="#241a10"/>
       <rect x="742" y="330" width="104" height="6" fill="#4a3421"/>
       <rect x="758" y="282" width="34" height="46" fill="#efe3c2" transform="rotate(-3 775 305)"/>
       <line x1="764" y1="294" x2="786" y2="292" stroke="#8a7a55" stroke-width="2"/>
       <line x1="764" y1="302" x2="786" y2="300" stroke="#8a7a55" stroke-width="2"/>
       <line x1="764" y1="310" x2="780" y2="308" stroke="#8a7a55" stroke-width="2"/>
       <polygon points="742,252 706,272 706,468 742,448" fill="#5d4426"/>
       <polygon points="846,252 882,272 882,468 846,448" fill="#5d4426"/>`
    : `<rect x="742" y="252" width="50" height="196" fill="#5d4426"/>
       <rect x="796" y="252" width="50" height="196" fill="#543e24"/>
       <rect x="750" y="264" width="34" height="80" fill="none" stroke="#3d2c1c" stroke-width="2"/>
       <rect x="804" y="264" width="34" height="80" fill="none" stroke="#3d2c1c" stroke-width="2"/>
       <rect x="750" y="356" width="34" height="80" fill="none" stroke="#3d2c1c" stroke-width="2"/>
       <rect x="804" y="356" width="34" height="80" fill="none" stroke="#3d2c1c" stroke-width="2"/>
       <circle cx="794" cy="352" r="9" fill="#c9a24d"/>
       <circle cx="794" cy="350" r="3" fill="#3d2c1c"/>
       <rect x="792" y="352" width="4" height="7" fill="#3d2c1c"/>`;
  return hotspot(
    "cabinet",
    state.cabinetOpen ? "Cabinet, open" : "Locked oak cabinet",
    `
    <rect x="734" y="238" width="120" height="14" rx="3" fill="#6b4a26"/>
    <rect x="734" y="448" width="120" height="14" fill="#4a3421"/>
    ${interior}`,
  );
}

function vent(state) {
  const body = state.ventOpen
    ? `<rect x="96" y="416" width="104" height="58" fill="#14181e"/>
       <rect x="96" y="416" width="104" height="58" fill="none" stroke="#3a414c" stroke-width="3"/>
       <rect x="206" y="438" width="104" height="58" fill="#2c333e" transform="rotate(9 258 467)"/>
       <text x="148" y="450" text-anchor="middle" font-size="13" fill="#8fa3b8">empty</text>`
    : `<rect x="96" y="416" width="104" height="58" fill="#2c333e"/>
       ${[0, 1, 2, 3].map((i) => `<rect x="106" y="${426 + i * 12}" width="84" height="5" rx="2" fill="#14181e"/>`).join("")}
       ${[[104, 424], [192, 424], [104, 466], [192, 466]]
         .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#9aa7b5"/><line x1="${x - 3}" y1="${y}" x2="${x + 3}" y2="${y}" stroke="#3a414c" stroke-width="1.6"/>`)
         .join("")}`;
  return hotspot("vent", state.ventOpen ? "Vent, cover removed" : "Wall vent with screws", body);
}

function door(state) {
  const keypadLight = state.doorPowered ? "#7ee2a0" : "#3a414c";
  const slab = state.escaped
    ? `<polygon points="928,196 1012,232 1012,492 928,480" fill="#33506b"/>
       <rect x="884" y="196" width="96" height="284" fill="#ffe9b0"/>
       <rect x="884" y="196" width="96" height="284" fill="url(#doorGlow)"/>`
    : `<rect x="884" y="196" width="96" height="284" fill="#33506b"/>
       <rect x="896" y="212" width="72" height="104" fill="none" stroke="#22384c" stroke-width="3"/>
       <rect x="896" y="336" width="72" height="124" fill="none" stroke="#22384c" stroke-width="3"/>
       <circle cx="902" cy="338" r="6" fill="#c9a24d"/>`;
  return hotspot(
    "door",
    state.escaped ? "Open door" : "Steel door with keypad",
    `
    <rect x="876" y="188" width="112" height="292" fill="#22303e"/>
    ${slab}
    <g>
      <rect x="838" y="300" width="34" height="56" rx="4" fill="#22262e"/>
      <rect x="844" y="307" width="22" height="12" rx="2" fill="${keypadLight}" opacity="${state.doorPowered ? 0.95 : 0.5}"/>
      ${[0, 1, 2].map((r) =>
        [0, 1, 2]
          .map((c) => `<circle cx="${849 + c * 8}" cy="${328 + r * 9}" r="2.4" fill="${state.doorPowered ? "#9fd8ff" : "#46505e"}"/>`)
          .join(""),
      ).join("")}
      <rect x="846" y="362" width="18" height="7" rx="2" fill="${state.doorPowered ? "#c9a24d" : "#14181e"}"/>
    </g>`,
  );
}

export function renderRoom(state) {
  const floorBoards = Array.from({ length: 9 }, (_, i) => {
    const y = 486 + i * 17;
    return `<line x1="0" y1="${y}" x2="1024" y2="${y}" stroke="#2c1f12" stroke-width="2" opacity="0.6"/>`;
  }).join("");
  return `
  <svg viewBox="0 0 1024 640" class="room-svg" aria-label="The astronomer's study">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2e4055"/>
        <stop offset="0.7" stop-color="#243447"/>
        <stop offset="1" stop-color="#1c2a3a"/>
      </linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a3421"/>
        <stop offset="1" stop-color="#2c1f12"/>
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.6" cy="0.45" r="0.55">
        <stop offset="0" stop-color="#ffca7a" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#ffca7a" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.85">
        <stop offset="0.62" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.42"/>
      </radialGradient>
      <linearGradient id="doorGlow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff3cf"/>
        <stop offset="1" stop-color="#ffd76a"/>
      </linearGradient>
    </defs>

    <rect x="0" y="0" width="1024" height="484" fill="url(#wall)"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 152 + 18}" y="24" width="118" height="424" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="2"/>`).join("")}
    <rect x="0" y="470" width="1024" height="14" fill="#16222f"/>
    <polygon points="0,484 1024,484 1024,640 0,640" fill="url(#floor)"/>
    ${floorBoards}
    <ellipse cx="512" cy="566" rx="300" ry="52" fill="#5e2e35"/>
    <ellipse cx="512" cy="566" rx="268" ry="42" fill="none" stroke="#c9a24d" stroke-width="3" opacity="0.65"/>
    <ellipse cx="512" cy="566" rx="210" ry="30" fill="none" stroke="#c9a24d" stroke-width="2" opacity="0.4"/>

    ${windowScene()}
    ${bookshelf()}
    ${painting()}
    ${clock()}
    ${desk(state)}
    ${cabinet(state)}
    ${vent(state)}
    ${door(state)}

    <rect x="0" y="0" width="1024" height="640" fill="url(#lampGlow)" pointer-events="none"/>
    <rect x="0" y="0" width="1024" height="640" fill="url(#vignette)" pointer-events="none"/>
  </svg>`;
}
