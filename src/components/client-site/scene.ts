/**
 * The illustrated street scene at the top of a client's site. Plain SVG text (no React), because
 * the same picture is also drawn onto a canvas for the shatter and water effects.
 * The business's own name is on the van or the shop sign: it should feel like *their* place.
 */

export const VIEW = { w: 1600, h: 900 };

export type SceneKind = "house" | "shop";
export type SceneOptions = { kind: SceneKind; name: string; phone?: string | null; accent: string; words?: string; worn?: boolean };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Splits a name into at most two lines of similar length and picks a size that fits `width`. */
function fit(name: string, width: number, max: number, min = 13, two = max * 0.82): { lines: string[]; size: number } {
  const words = name.trim().split(/\s+/);
  const size = (line: string) => Math.min(max, width / (Math.max(1, line.length) * 0.56));
  const one = { lines: [name.trim()], size: size(name.trim()) };
  if (words.length < 2 || one.size >= max * 0.8) return { ...one, size: Math.max(min, one.size) };
  let best = one;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const s = Math.min(...lines.map(size), two);
    if (s > best.size) best = { lines, size: s };
  }
  return { ...best, size: Math.max(min, best.size) };
}

function label(text: { lines: string[]; size: number }, x: number, y: number, attrs: string): string {
  const step = text.size * 1.08;
  const top = y - ((text.lines.length - 1) * step) / 2 + text.size * 0.34;
  return text.lines.map((l, i) => `<text x="${x}" y="${(top + i * step).toFixed(1)}" font-size="${text.size.toFixed(1)}" text-anchor="middle" ${attrs}>${esc(l)}</text>`).join("");
}

const FONT = `font-family="'Bricolage Grotesque','Trebuchet MS',Arial,sans-serif" font-weight="800"`;

function tree(x: number, y: number, s: number, leaf: string, dark: string): string {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0 L-6 -92 L6 -92 L9 0Z" fill="#6f5440"/><path d="M0 -70 L26 -104" stroke="#6f5440" stroke-width="7" stroke-linecap="round"/><circle cx="-34" cy="-118" r="46" fill="${dark}"/><circle cx="36" cy="-124" r="44" fill="${dark}"/><circle cx="0" cy="-158" r="58" fill="${leaf}"/><circle cx="-22" cy="-120" r="42" fill="${leaf}"/><circle cx="26" cy="-128" r="36" fill="${leaf}"/></g>`;
}

const bush = (x: number, y: number, w: number, fill: string) =>
  `<path d="M${x - w} ${y} q${w * 0.05} ${-w * 0.62} ${w * 0.55} ${-w * 0.56} q${w * 0.25} ${-w * 0.42} ${w * 0.7} ${-w * 0.18} q${w * 0.62} ${-w * 0.02} ${w * 0.75} ${w * 0.74}z" fill="${fill}"/>`;

// ── the van ────────────────────────────────────────────────────────────

function van(o: SceneOptions): string {
  const name = fit(o.name, 166, 25, 10);
  const wheel = (x: number) =>
    `<g transform="translate(${x} 112)"><circle r="23" fill="#23272e"/><g class="cs-wheel"><circle r="12" fill="#c9ced6"/><path d="M-12 0H12M0 -12V12" stroke="#8a919c" stroke-width="3"/></g><circle r="4" fill="#5b626d"/></g>`;
  return `<g class="cs-van" transform="translate(748 738)"><g class="cs-van-drive">
    <ellipse cx="140" cy="136" rx="150" ry="9" fill="#000" opacity=".16"/>
    <path d="M6 112 V24 Q6 8 22 8 H196 Q206 8 212 16 L246 62 L266 68 Q276 71 276 82 V112 Z" fill="#fff"/>
    <path d="M6 88 H276 V112 H6Z" fill="${o.accent}"/>
    <path d="M204 22 L236 62 H196 V22Z" fill="#b9d6e6"/><path d="M204 22 L214 35 L200 62 H196 V22Z" fill="#dcecf4"/>
    <path d="M190 10 V88" stroke="#dfe3e8" stroke-width="2.5"/><rect x="198" y="72" width="16" height="5" rx="2.5" fill="#c3c8cf"/>
    <rect x="266" y="78" width="10" height="13" rx="3" fill="#ffe9a8"/><rect x="2" y="66" width="7" height="18" rx="2" fill="#d9483b"/>
    ${label(name, 98, o.phone ? 42 : 48, `fill="${o.words ?? o.accent}" ${FONT}`)}
    ${o.phone ? `<text x="98" y="78" font-size="12.5" text-anchor="middle" fill="#4a515c" font-family="Arial,sans-serif" font-weight="700">${esc(o.phone)}</text>` : ""}
    ${wheel(62)}${wheel(222)}
  </g></g>`;
}

// ── the house ──────────────────────────────────────────────────────────

type Skin = { wall: string; side: string; trim: string; roof: string; roofDark: string; door: string; lawn: string; lawn2: string; hill: string; hill2: string; leaf: string; leafDark: string; glass: string; path: string };

const FRESH = (accent: string): Skin => ({ wall: "#fbf6ec", side: "#f0e7d6", trim: "#ffffff", roof: "#46505f", roofDark: "#373f4c", door: accent, lawn: "#86b866", lawn2: "#92c272", hill: "#c3dbb8", hill2: "#a9cb9b", leaf: "#6fa758", leafDark: "#578d45", glass: "#a9cfe2", path: "#ece4d5" });
const WORN: Skin = { wall: "#b7b09e", side: "#a39c8b", trim: "#c4bead", roof: "#7c7066", roofDark: "#685d54", door: "#7a6a58", lawn: "#a8a372", lawn2: "#a09b6b", hill: "#c2c5b4", hill2: "#adb29d", leaf: "#8f9468", leafDark: "#7c8159", glass: "#75848a", path: "#beb8aa" };

function window4(x: number, y: number, w: number, h: number, s: Skin, shutter?: string): string {
  return `${shutter ? `<rect x="${x - 26}" y="${y - 4}" width="20" height="${h + 8}" rx="2" fill="${shutter}"/><rect x="${x + w + 6}" y="${y - 4}" width="20" height="${h + 8}" rx="2" fill="${shutter}"/>` : ""}
    <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="3" fill="${s.trim}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${s.glass}"/>
    <path d="M${x} ${y + h * 0.62} L${x + w * 0.62} ${y} H${x + w * 0.9} L${x} ${y + h * 0.9}Z" fill="#fff" opacity=".28"/>
    <path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="${s.trim}" stroke-width="4"/><rect x="${x - 10}" y="${y + h + 6}" width="${w + 20}" height="7" rx="2" fill="${s.trim}"/>`;
}

function house(o: SceneOptions): string {
  const worn = Boolean(o.worn);
  const s = worn ? WORN : FRESH(o.accent);
  const shutter = worn ? "#857a6a" : o.accent;
  const siding = Array.from({ length: 13 }, (_, i) => `M900 ${490 + i * 19}H1292`).join("");
  const stripes = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 200 - 60} 900 L${420 + i * 110} 724 H${470 + i * 110} L${i * 200 + 40} 900Z" fill="${s.lawn2}"/>`).join("");
  const shingles = Array.from({ length: 8 }, (_, i) => {
    const y = 330 + i * 19;
    const half = (y - 300) * 1.267;
    return `M${(1095 - half).toFixed(0)} ${y}H${(1095 + half).toFixed(0)}`;
  }).join("");
  return `
    <path d="M0 640 Q220 520 520 610 T1060 590 T1600 600 V900 H0Z" fill="${s.hill}"/>
    <path d="M0 690 Q300 600 640 668 T1240 640 T1600 660 V900 H0Z" fill="${s.hill2}"/>
    ${tree(770, 702, 0.62, s.leafDark, s.hill2)}${tree(846, 712, 0.82, s.leaf, s.leafDark)}${tree(1552, 735, 1.18, s.leaf, s.leafDark)}
    <path d="M0 716 Q800 700 1600 716 V900 H0Z" fill="${s.lawn}"/>${worn ? "" : stripes}
    <path d="M1316 728 H1476 L1574 900 H1256Z" fill="${worn ? "#9c9a95" : "#d7d5d1"}"/>
    <path d="M994 728 H1054 L1110 872 H956Z" fill="${s.path}"/>
    <rect x="1196" y="318" width="46" height="110" fill="${worn ? "#8a6f62" : "#b4674f"}"/><rect x="1188" y="308" width="62" height="16" rx="2" fill="${worn ? "#796156" : "#9a543f"}"/>
    <path d="M1276 552 L1308 478 H1488 L1526 552Z" fill="${s.roofDark}"/><rect x="1288" y="548" width="212" height="182" fill="${s.side}"/>
    <rect x="1310" y="588" width="170" height="142" rx="3" fill="${worn ? "#a8a08f" : "#ffffff"}"/><path d="M1310 623H1480M1310 658H1480M1310 693H1480M1352 588V730M1395 588V730M1438 588V730" stroke="${worn ? "#8f8778" : "#e2ddd2"}" stroke-width="3"/>
    <path d="M900 478 H1292 V730 H900Z" fill="${s.wall}"/><path d="M912 480 L1095 338 L1280 480Z" fill="${s.wall}"/>
    <path d="${siding}" stroke="${s.side}" stroke-width="2"/>
    <path d="M862 486 L1095 300 L1330 486 L1306 500 L1095 334 L886 500Z" fill="${s.roof}"/><path d="${shingles}" stroke="${s.roofDark}" stroke-width="2" opacity="0"/>
    <path d="M862 486 L1095 300 L1095 334 L886 500Z" fill="${s.roofDark}" opacity=".55"/>
    <circle cx="1095" cy="418" r="31" fill="${s.trim}"/><circle cx="1095" cy="418" r="24" fill="${s.glass}"/><path d="M1095 394V442M1071 418H1119" stroke="${s.trim}" stroke-width="4"/>
    ${window4(1160, 578, 84, 92, s, shutter)}
    <path d="M884 566 L908 528 H1124 L1146 566Z" fill="${s.roof}"/><rect x="884" y="564" width="262" height="10" rx="2" fill="${s.trim}"/>
    <rect x="918" y="604" width="54" height="78" rx="2" fill="${s.trim}"/><rect x="924" y="610" width="42" height="66" fill="${s.glass}"/><path d="M945 610V676" stroke="${s.trim}" stroke-width="3"/>
    <rect x="988" y="596" width="72" height="132" rx="3" fill="${s.trim}"/><rect x="995" y="603" width="58" height="125" rx="2" fill="${s.door}"/><rect x="1004" y="614" width="40" height="34" rx="2" fill="${s.glass}"/><path d="M1006 662h36v50h-36z" fill="#000" opacity=".1"/><circle cx="1045" cy="672" r="3.6" fill="#f2d27c"/>
    <rect x="892" y="574" width="13" height="154" fill="${s.trim}"/><rect x="1122" y="574" width="13" height="154" fill="${s.trim}"/>
    <path d="M884 728 H1146 V740 H884Z" fill="${worn ? "#958d7d" : "#e6dfd0"}"/><path d="M984 740 H1066 V752 H984Z" fill="${worn ? "#8a8272" : "#dcd4c3"}"/>
    ${
      worn
        ? `<path d="M1290 492 L1342 560" stroke="#8d8676" stroke-width="9" stroke-linecap="round"/><path d="M920 452 l34 -27 7 10 -34 27z M1002 388 l30 -24 7 10 -30 24z M1158 366 l34 27 -8 10 -34 -27z M1262 448 l26 21 -8 10 -26 -21z" fill="#5b5149"/>
           <path d="M1196 500 l10 34 -14 26 12 40" stroke="#857c6b" stroke-width="3" fill="none"/><path d="M1148 566 l112 -14 8 18 -110 14z" fill="#8a7a63"/><path d="M1156 648 l100 -12 6 18 -104 12z" fill="#8a7a63"/>
           <path d="M1326 730 q10 -46 6 -92 M1420 730 q-8 -30 2 -70" stroke="#8b6b4d" stroke-width="5" opacity=".5" fill="none"/>
           ${[860, 884, 930, 1080, 1140, 1176, 1230, 1268].map((x, i) => `<path d="M${x} 742 q-6 -${24 + (i % 3) * 10} -14 -${30 + (i % 3) * 9} M${x} 742 q2 -30 6 -${36 + (i % 2) * 12} M${x} 742 q8 -20 16 -${24 + (i % 3) * 8}" stroke="#7e8254" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join("")}`
        : `${bush(920, 744, 40, "#5f9a4c")}${bush(1170, 744, 46, "#5f9a4c")}${bush(1258, 746, 40, "#6fa758")}
           ${[1140, 1164, 1190, 1216, 1244, 1270].map((x, i) => `<circle cx="${x}" cy="${736 - (i % 2) * 9}" r="5.5" fill="${["#f2a7b5", "#ffd27a", "#ffffff"][i % 3]}"/>`).join("")}
           <path d="M1218 772 v36" stroke="#6b5a49" stroke-width="7"/><path d="M1196 752 h38 q10 0 10 10 v12 h-48z" fill="${o.accent}"/><rect x="1240" y="748" width="4" height="14" fill="#d9483b"/>`
    }`;
}

function houseLights(): string {
  const w = (x: number, y: number, ww: number, h: number) => `<rect x="${x}" y="${y}" width="${ww}" height="${h}" fill="url(#cs-warm)"/>`;
  const bulbs = Array.from({ length: 14 }, (_, i) => `<circle cx="${894 + i * 19}" cy="${(566 + Math.sin((i / 13) * Math.PI) * 13).toFixed(1)}" r="3.4" fill="#ffe3a0"/>`).join("");
  return `${w(1160, 578, 84, 92)}${w(924, 610, 42, 66)}${w(1004, 614, 40, 34)}<circle cx="1095" cy="418" r="24" fill="url(#cs-warm)"/>
    <path d="M1202 578V670M1160 624H1244M945 610V676M1095 394V442M1071 418H1119" stroke="#fff3d6" stroke-width="4"/>
    <ellipse cx="1202" cy="640" rx="190" ry="150" fill="url(#cs-glow)"/><ellipse cx="1015" cy="640" rx="200" ry="150" fill="url(#cs-glow)"/>${bulbs}
    <path d="M1160 742 h86 l70 90 h-190z M924 742 h130 l30 120 h-190z" fill="#ffdf9a" opacity=".16"/>
    <path d="M992 824 L1330 786 V884 L992 846Z" fill="url(#cs-beam)" class="cs-beam"/>`;
}

// ── the shop ───────────────────────────────────────────────────────────

function shop(o: SceneOptions): string {
  const name = fit(o.name, 500, 50, 16, 31);
  const stripes = Array.from({ length: 15 }, (_, i) => `<path d="M${836 + i * 38} 560 h38 v44 q-19 20 -38 0z" fill="${i % 2 ? "#ffffff" : o.accent}"/>`).join("");
  const upper = [902, 1080, 1258].map((x) => `<path d="M${x - 8} 458 v-72 q0 -52 52 -52 q52 0 52 52 v72z" fill="#fff"/><path d="M${x} 452 v-64 q0 -46 44 -46 q44 0 44 46 v64z" fill="#9fc3d6"/><path d="M${x + 44} 342V452M${x} 396H${x + 88}" stroke="#fff" stroke-width="5"/><rect x="${x - 14}" y="456" width="116" height="9" rx="2" fill="#fff"/>`).join("");
  return `
    <path d="M0 620 Q300 540 700 606 T1600 590 V900 H0Z" fill="#c9d8dd"/>
    <g fill="#dfd8cf"><rect x="470" y="452" width="180" height="320"/><rect x="650" y="402" width="186" height="370" fill="#d3cbc0"/><rect x="1410" y="420" width="190" height="352" fill="#d3cbc0"/></g>
    <g fill="#b9ccd5">${[496, 566].map((x) => [486, 566].map((y) => `<rect x="${x}" y="${y}" width="44" height="54"/>`).join("")).join("")}${[682, 758].map((x) => [440, 530].map((y) => `<rect x="${x}" y="${y}" width="46" height="60"/>`).join("")).join("")}${[1446, 1524].map((x) => [460, 550].map((y) => `<rect x="${x}" y="${y}" width="46" height="60"/>`).join("")).join("")}</g>
    <rect x="820" y="300" width="600" height="474" fill="#f6ede0"/><path d="${Array.from({ length: 8 }, (_, i) => `M820 ${334 + i * 19}H1420`).join("")}" stroke="#eadfce" stroke-width="2"/>
    <rect x="806" y="284" width="628" height="26" rx="3" fill="#fff"/><rect x="820" y="308" width="600" height="10" fill="#e3d6c2"/>${upper}
    <rect x="836" y="478" width="568" height="84" rx="4" fill="#1f2730"/><rect x="843" y="485" width="554" height="70" rx="2" fill="none" stroke="${o.accent}" stroke-width="2"/>
    ${label(name, 1120, 520, `fill="#ffffff" ${FONT}`)}
    <rect x="820" y="600" width="600" height="174" fill="#2a343f"/>
    <rect x="850" y="612" width="206" height="132" fill="#9ec2d3"/><rect x="1186" y="612" width="206" height="132" fill="#9ec2d3"/>
    <path d="M850 706 L990 612 H1040 L850 742Z M1186 706 L1326 612 H1376 L1186 742Z" fill="#fff" opacity=".24"/>
    <path d="M953 612V744M1289 612V744" stroke="#2a343f" stroke-width="5"/>
    <rect x="1082" y="610" width="80" height="164" fill="${o.accent}"/><rect x="1092" y="622" width="60" height="104" fill="#b4d2df"/><circle cx="1148" cy="694" r="4" fill="#f2d27c"/>
    <rect x="1102" y="650" width="40" height="22" rx="3" fill="#fff"/><text x="1122" y="666" font-size="13" text-anchor="middle" fill="#1f2730" ${FONT}>OPEN</text>
    ${stripes}<path d="M836 556h568v8H836z" fill="#1f2730" opacity=".35"/>
    <path d="M0 772 H1600 V828 H0Z" fill="#dcd9d3"/><path d="M0 826 H1600 V900 H0Z" fill="#5d6570"/><path d="M0 824H1600" stroke="#c3bfb7" stroke-width="5"/>
    <g fill="#8b5e42"><rect x="846" y="746" width="92" height="30" rx="3"/><rect x="1306" y="746" width="92" height="30" rx="3"/></g>${bush(892, 748, 44, "#6fa758")}${bush(1352, 748, 44, "#6fa758")}
    ${tree(1494, 776, 0.92, "#79ab63", "#5f9350")}
    <path d="M764 790 V486 q0 -26 26 -26 h10" stroke="#2f3843" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M792 452 h30 l10 26 h-50z" fill="#2f3843"/>`;
}

function shopLights(o: SceneOptions): string {
  const name = fit(o.name, 500, 50, 16, 31);
  const w = (x: number, y: number, ww: number, h: number) => `<rect x="${x}" y="${y}" width="${ww}" height="${h}" fill="url(#cs-warm)"/>`;
  const upper = [902, 1258].map((x) => `<path d="M${x} 452 v-64 q0 -46 44 -46 q44 0 44 46 v64z" fill="url(#cs-warm)"/><path d="M${x + 44} 342V452M${x} 396H${x + 88}" stroke="#fff3d6" stroke-width="5"/>`).join("");
  const bulbs = Array.from({ length: 22 }, (_, i) => `<circle cx="${790 + i * 31}" cy="${(598 + Math.sin(((i % 11) / 10) * Math.PI) * 20).toFixed(1)}" r="3.6" fill="#ffe3a0"/>`).join("");
  return `<ellipse cx="1120" cy="520" rx="420" ry="130" fill="url(#cs-neon)"/><g filter="url(#cs-blur)" opacity=".9">${label(name, 1120, 520, `fill="${o.accent}" stroke="${o.accent}" stroke-width="7" ${FONT}`)}</g>${label(name, 1120, 520, `fill="#fff8ea" ${FONT}`)}
    <rect x="843" y="485" width="554" height="70" rx="2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    ${upper}${w(850, 612, 206, 132)}${w(1186, 612, 206, 132)}${w(1092, 622, 60, 104)}<path d="M953 612V744M1289 612V744" stroke="#2a343f" stroke-width="5"/>
    <ellipse cx="953" cy="700" rx="230" ry="140" fill="url(#cs-glow)"/><ellipse cx="1289" cy="700" rx="230" ry="140" fill="url(#cs-glow)"/>
    <path d="M850 776 h206 l60 120 h-330z M1186 776 h206 l66 120 h-330z" fill="#ffdf9a" opacity=".2"/>${bulbs}
    <ellipse cx="808" cy="500" rx="150" ry="150" fill="url(#cs-glow)"/><path d="M786 478 h42 l70 300 h-190z" fill="#ffdf9a" opacity=".12"/>`;
}

const defs = (accent: string) => `<defs>
  <linearGradient id="cs-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6ac"/><stop offset="1" stop-color="#ffbf62"/></linearGradient>
  <radialGradient id="cs-glow"><stop offset="0" stop-color="#ffc868" stop-opacity=".5"/><stop offset="1" stop-color="#ffc868" stop-opacity="0"/></radialGradient>
  <radialGradient id="cs-neon"><stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  <linearGradient id="cs-beam" x1="0" x2="1"><stop offset="0" stop-color="#fff1c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></linearGradient>
  <filter id="cs-blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>`;

const wrap = (body: string, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}" width="${VIEW.w}" height="${VIEW.h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" ${extra}>${body}</svg>`;

/** Everything standing on the ground, in daylight. The sky is drawn by CSS behind it. */
export function worldSvg(o: SceneOptions, withVan = true): string {
  return wrap(o.kind === "house" ? house(o) + (withVan && !o.worn ? van(o) : "") : shop(o));
}

/** The van on its own, driving along between two sections. */
export function vanSvg(o: SceneOptions): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="746 730 290 150" width="290" height="150" aria-hidden="true">${van(o)}</svg>`;
}

/** Only what glows after dark, drawn on top of the darkened world. */
export function lightsSvg(o: SceneOptions): string {
  return wrap(defs(o.accent) + (o.kind === "house" ? houseLights() : shopLights(o)));
}

/** A complete picture, sky included, for drawing onto a canvas. */
export function pictureSvg(o: SceneOptions): string {
  const sky = o.worn ? ["#aeb6ba", "#d2d3cc"] : ["#a8d4f2", "#f3ecdc"];
  const back = `<defs><linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".78" stop-color="${sky[1]}"/></linearGradient></defs><rect width="${VIEW.w}" height="${VIEW.h}" fill="url(#cs-sky)"/>`;
  return wrap(back + (o.kind === "house" ? house(o) : shop(o)));
}
