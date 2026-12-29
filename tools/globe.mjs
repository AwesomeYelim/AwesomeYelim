// 개인 프로젝트 화면을 붙인 지구본 그림(assets/globe.svg, 폰은 globe-phone.svg)을 만든다. 고친 뒤 node tools/globe.mjs
// 화면마다 기울기를 조금씩 바꿔 적어 두고 CSS 로 이어서 구가 도는 것처럼 보이게 한다. 뒤로 넘어간 화면은 숨긴다
import { readFile, writeFile } from "node:fs/promises";

const SCREENS = new URL("./screens/", import.meta.url);
// SINK 는 판을 구 안으로 살짝 넣는 정도. 1 이면 판 모서리가 구 밖으로 뜬다
const SECONDS = 42, SAIL = 29, PITCH = 17, ROLL = 13, STEP = 5, GAP = 1.2, ROUND = 5, SINK = 0.94;

// 위에서부터 한 줄씩. lat 는 줄의 가운데 위도, half 는 위아래로 벌어진 각, turn 은 첫 화면의 경도
const ROWS = [
  { lat: 66, half: 12, turn: 45, shots: ["vocanism-4", "nativity-4", "search-3", "sauna-4"] },
  { lat: 36.75, half: 17.25, turn: 25, shots: ["melody-1", "raccoon-2", "easypreparation-1", "sauna-2", "faithscore-2", "llc-1"] },
  { lat: 0, half: 19.5, turn: 0, shots: ["faithscore-1", "sauna-1", "vocanism-1", "nativity-1", "questboard-1", "raccoon-1", "search-1"] },
  { lat: -36.75, half: 17.25, turn: 0, shots: ["easypreparation-2", "questboard-2", "llc-2", "search-2", "nativity-2", "vocanism-2"] },
  { lat: -66, half: 12, turn: 20, shots: ["faithscore-4", "sauna-5", "melody-2", "questboard-3"] },
];

const COLOR = {
  bg: "#0d1117", blue: "#3f79f0", blueHi: "#5b90fb", glow: "#2b4fb0", hull: "#3a4c8f", edge: "#4a5fa8",
  metal: "#8ea3e2", dim: "#c3cef0", pale: "#dfe7ff", shade: "#050813",
};

const num = (value, digits = 1) => String(Math.round(value * 10 ** digits) / 10 ** digits).replace(/^(-?)0\./, "$1.");
const range = (count) => Array.from({ length: count }, (_, i) => i);
const sin = (degree) => Math.sin((degree * Math.PI) / 180), cos = (degree) => Math.cos((degree * Math.PI) / 180);

// 북극을 보는 사람 쪽으로 PITCH, 오른쪽으로 ROLL 만큼 눕힌다. x 오른쪽, y 위쪽, z 보는 사람 쪽
function view([x, y, z]) {
  const up = y * cos(PITCH) - z * sin(PITCH);
  return [x * cos(ROLL) + up * sin(ROLL), up * cos(ROLL) - x * sin(ROLL), y * sin(PITCH) + z * cos(PITCH)];
}

// 구의 한 점에 닿아 있는 판. 판 안에서는 x 가 동쪽, y 가 남쪽이다
function plane(lat, lon, radius) {
  const [ex, ey] = view([cos(lon), 0, -sin(lon)]);
  const [ux, uy] = view([-sin(lat) * sin(lon), cos(lat), -sin(lat) * cos(lon)]);
  const [nx, ny] = view([cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon)]);
  return `matrix(${[ex, -ey, -ux, uy].map((v) => num(v, 4))},${num(nx * radius, 2)},${num(-ny * radius, 2)})`;
}

// 이 경도를 넘으면 뒤로 돌아가 안 보인다
const horizon = (lat) => (Math.acos(Math.max(-1, Math.min(1, -Math.tan((lat * Math.PI) / 180) * Math.tan((PITCH * Math.PI) / 180)))) * 180) / Math.PI;

function spin(id, lat, radius) {
  const edge = horizon(lat), at = (lon) => num((lon / 360) * 100, 2);
  const frame = (lon, more = "") => `${at(lon)}%{transform:${plane(lat, lon, radius)}${more}}`;
  const steps = range(Math.ceil(edge / STEP)).map((i) => i * STEP);
  return `@keyframes ${id}{${frame(0, ";opacity:1")}${steps.slice(1).map((lon) => frame(lon)).join("")}${frame(edge, ";opacity:1")}`
    + `${num((edge / 360) * 100 + 0.01, 2)}%,${num(((360 - edge) / 360) * 100 - 0.01, 2)}%{opacity:0}`
    + `${frame(360 - edge, ";opacity:1")}${steps.slice(1).reverse().map((lon) => frame(360 - lon)).join("")}${frame(360, ";opacity:1")}}`
    + `.${id}{animation:${id} ${SECONDS}s linear infinite}`;
}

// 위선과 경선으로 자른 칸 하나를 판 위에 편 모양
function cell({ lat, half, shots }, radius) {
  const flat = (a, b) => [cos(a) * sin(b) * radius, -(sin(a) * cos(lat) - cos(a) * cos(b) * sin(lat)) * radius];
  const wide = (a) => 180 / shots.length - GAP / cos(a), north = lat + half - GAP, south = lat - half + GAP;
  const sides = [
    (t) => flat(north, wide(north) * (2 * t - 1)),
    (t) => { const a = north + (south - north) * t; return flat(a, wide(a)); },
    (t) => flat(south, wide(south) * (1 - 2 * t)),
    (t) => { const a = south + (north - south) * t; return flat(a, -wide(a)); },
  ];
  const points = [], pair = ([x, y]) => `${num(x)} ${num(y)}`;
  const d = sides.map((side, i) => {
    const [a, b] = [side(0), side(1)], cut = ROUND / Math.hypot(b[0] - a[0], b[1] - a[1]);
    const line = range(7).map((k) => side(cut + ((1 - 2 * cut) * k) / 6));
    points.push(...line);
    return `${i ? `Q${pair(a)} ` : "M"}${line.map(pair).join("L")}`;
  }).join("") + `Q${pair(sides[0](0))} ${pair(points[0])}z`;
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  return { d, x: Math.min(...xs) - 1, y: Math.min(...ys) - 1, w: Math.max(...xs) - Math.min(...xs) + 2, h: Math.max(...ys) - Math.min(...ys) + 2 };
}

// 지구본을 도는 작은 컨테이너선. 물에 닿는 곳이 0, 뱃머리가 오른쪽이다
function ship() {
  const box = (x, y, fill) => `<rect x="${x}" y="${y}" width="13" height="8.6" rx="1" fill="${fill}"/>`;
  return `<g id="sp"><path d="M-54 1.5H-76M-57 5H-94" stroke="${COLOR.pale}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`
    + `<g stroke="${COLOR.bg}" stroke-width="3" stroke-linejoin="round"><path d="M-48 -11H38L53 -16 41 5H-43zM-44 -35H-29V-11H-44zM-47 -41H-26V-34H-47zM-26 -30H32V-11H-26z"/></g>`
    + `<path d="M-44 -35H-29V-11H-44z" fill="${COLOR.edge}"/><path d="M-47 -41H-26V-34H-47z" fill="${COLOR.pale}"/><path d="M-41 -29H-32M-41 -23H-32M-41 -17H-32" stroke="${COLOR.pale}" stroke-width="2.4"/>`
    + box(-26, -20.4, COLOR.blue) + box(-11, -20.4, COLOR.dim) + box(4, -20.4, COLOR.blueHi) + box(19, -20.4, COLOR.blue)
    + box(-26, -30, COLOR.blueHi) + box(-11, -30, COLOR.blue) + box(4, -30, COLOR.metal) + box(19, -30, COLOR.blueHi)
    + `<path d="M-48 -11H38L53 -16 41 5H-43z" fill="${COLOR.hull}"/><path d="M-44.4 .4H43.6L41 5H-43z" fill="${COLOR.blue}"/><path d="M-48 -11H38L53 -16" fill="none" stroke="${COLOR.metal}" stroke-width="1.6"/>`
    + `<path d="M-36.5 -41V-49" stroke="${COLOR.metal}" stroke-width="1.6"/><circle class="lp" cx="-36.5" cy="-50" r="2.6" fill="#fff"/></g>`;
}

function sail(radius, scale) {
  const frame = (turn) => {
    const [x, y] = view([radius * sin(turn), 0, radius * cos(turn)]), [tx, ty] = view([cos(turn), 0, -sin(turn)]), [ux, uy] = view([0, 1, 0]);
    const k = scale * (1 + 0.16 * cos(turn)), a = Math.sign(tx || 1) * Math.max(0.24, Math.abs(tx));
    return `matrix(${[a * k, -ty * k, -ux * k, uy * k].map((v) => num(v, 4))},${num(x, 2)},${num(-y, 2)})`;
  };
  return { first: frame(-52), css: `@keyframes sl{${range(37).map((i) => `${num((i / 36) * 100, 2)}%{transform:${frame(i * 10)}}`).join("")}}.sl{animation:sl ${SAIL}s linear -${num((SAIL * 308) / 360)}s infinite}`
    + `@keyframes nr{0%,25%{opacity:1}25.01%,74.99%{opacity:0}75%,to{opacity:1}}@keyframes fr{0%,25%{opacity:0}25.01%,74.99%{opacity:1}75%,to{opacity:0}}`
    + `.nr{animation:nr ${SAIL}s linear -${num((SAIL * 308) / 360)}s infinite}.fr{animation:fr ${SAIL}s linear -${num((SAIL * 308) / 360)}s infinite}` };
}

async function draw(file, { width, height, radius, orbit }) {
  const stops = (list) => list.map(([offset, color, opacity]) => `<stop offset="${offset}" stop-color="${color}"${opacity === undefined ? "" : ` stop-opacity="${opacity}"`}/>`).join("");
  const glow = (id, more, ...list) => `<radialGradient id="${id}"${more}>${stops(list)}</radialGradient>`;
  const cells = ROWS.map((row) => cell(row, radius)), route = orbit * radius, boat = sail(route, radius * 0.0036);
  const tiles = (await Promise.all(ROWS.flatMap(({ lat, turn, shots }, r) => shots.map(async (shot, i) => {
    const { x, y, w, h } = cells[r], lon = (turn + (i * 360) / shots.length) % 360, away = Math.min(lon, 360 - lon) > horizon(lat);
    const data = (await readFile(new URL(`${shot}.jpg`, SCREENS))).toString("base64");
    return `<g class="r${r}" style="animation-delay:-${num((SECONDS * lon) / 360, 2)}s" transform="${plane(lat, lon, radius * SINK)}"${away ? ' opacity="0"' : ""}>`
      + `<image x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${r})" href="data:image/jpeg;base64,${data}"/><use href="#o${r}"/></g>`;
  })))).join("");
  const lane = (from) => "M" + range(31).map((i) => view([route * sin(from + i * 6), 0, route * cos(from + i * 6)])).map(([x, y]) => `${num(x)} ${num(-y)}`).join("L");
  const ring = (from, opacity) => `<path d="${lane(from)}" fill="none" stroke="${COLOR.metal}" stroke-width="1.2" stroke-dasharray="5 5" stroke-linecap="round" opacity="${opacity}"/>`;
  let seed = 7;
  const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = range(Math.round(width / 16)).map((i) => [dice() * width - width / 2, dice() * height - height / 2, i]).filter(([x, y]) => Math.hypot(x, y) > radius * 1.12)
    .map(([x, y, i]) => `<circle class="s${i % 3}" cx="${num(x)}" cy="${num(y)}" r="${num(0.6 + dice() * 0.7)}" opacity="${num(0.25 + dice() * 0.5, 2)}"/>`).join("");
  const css = ROWS.map((row, r) => spin(`r${r}`, row.lat, radius * SINK)).join("") + boat.css
    + "@keyframes tw{0%,100%{opacity:.7}50%{opacity:.15}}.s0{animation:tw 5s ease-in-out infinite}.s1{animation:tw 7s ease-in-out -3s infinite}.lp{animation:tw 2.6s ease-in-out infinite}"
    + "@media(prefers-reduced-motion:reduce){*{animation:none!important}}";

  await writeFile(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-width / 2} ${-height / 2} ${width} ${height}" width="${width}" height="${height}"><style>${css}</style><defs>`
    + `<clipPath id="ds"><circle r="${radius}"/></clipPath>${cells.map(({ d }, r) => `<clipPath id="c${r}"><path d="${d}"/></clipPath><path id="o${r}" d="${d}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.2"/>`).join("")}${ship()}`
    + glow("gl", "", [0.8, COLOR.blue, 0.5], [0.91, COLOR.glow, 0.2], [1, COLOR.glow, 0])
    + glow("bd", ' cx=".36" cy=".32" r=".75"', [0, "#33437c"], [1, "#141c36"])
    + glow("sh", ' cx=".5" cy=".5" r=".5" fx=".34" fy=".3"', [0, "#fff", 0.1], [0.34, "#fff", 0], [0.62, COLOR.shade, 0.1], [0.86, COLOR.shade, 0.46], [1, COLOR.shade, 0.86])
    + `<linearGradient id="rm" x1=".1" y1=".05" x2=".8" y2=".9">${stops([[0, "#a9c2ff", 0.95], [0.45, COLOR.blue, 0.35], [1, COLOR.blue, 0.1]])}</linearGradient></defs>`
    + `<rect x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="14" fill="${COLOR.bg}"/><g fill="${COLOR.pale}">${stars}</g><circle r="${height / 2}" fill="url(#gl)"/>`
    + ring(90, 0.32) + `<g class="fr" opacity="0"><use href="#sp" class="sl" transform="${boat.first}"/></g>`
    + `<circle r="${radius}" fill="url(#bd)"/><g clip-path="url(#ds)">${tiles}</g><circle r="${radius + 0.4}" fill="url(#sh)"/><circle r="${radius}" fill="none" stroke="url(#rm)" stroke-width="1.6"/>`
    + ring(-90, 0.75) + `<g class="nr"><use href="#sp" class="sl" transform="${boat.first}"/></g></svg>`);
}

await draw(new URL("../assets/globe.svg", import.meta.url), { width: 560, height: 250, radius: 104, orbit: 1.95 });
await draw(new URL("../assets/globe-phone.svg", import.meta.url), { width: 360, height: 244, radius: 98, orbit: 1.42 });
console.log("assets/globe.svg, assets/globe-phone.svg 를 다시 만듦");
