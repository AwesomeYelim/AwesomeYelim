// 프로필 맨 위의 컨테이너선 그림(assets/ship.svg)을 만든다. 고친 뒤 node tools/ship.mjs
// 납작한 판마다 기울기를 조금씩 바꿔 적어 두고 CSS 로 이어서 배가 도는 것처럼 보이게 한다
import { readFile, writeFile } from "node:fs/promises";

const LOGOS = JSON.parse(await readFile(new URL("./logos.json", import.meta.url), "utf8"));
const OUT = new URL("../assets/ship.svg", import.meta.url);

// GAP 은 그림 아래의 투명한 여백. 폰에서 바로 밑에 오는 제목이 그림에 붙지 않게 한다
const WIDTH = 846, HEIGHT = 460, GAP = 28;
const YAW = 32, SWING = 10, PITCH = 23, SECONDS = 13, STEPS = 24;

// 앞면, 오른쪽 면, 윗면에 붙는 로고. 위 칸부터 적는다
const CLOUD = [["Kubernetes", "Docker", "Azure"], ["AKS", "EKS", "OpenShift"], ["Nginx", "GitHub Actions", "Cloudflare"]];
const DATA = [["MySQL"], ["PostgreSQL", "MongoDB"], ["Oracle", "Redis"]];
const CODE = [["Go", "gRPC", "Python"], ["Node.js", "TypeScript", "React"]];

const COLOR = {
  bg: "#0d1117", blue: "#3f79f0", blueHi: "#5b90fb", blueLo: "#2f62cf",
  white: "#ffffff", pale: "#dfe7ff", dim: "#c3cef0", metal: "#8ea3e2",
  front: "#2b3a6b", side: "#1f2a50", top: "#35457f", edge: "#4a5fa8", seam: "#1a2446",
  door: "#1c2646", rod: "#2d3b6e", roof: "#29365f", roofRib: "#212c52", windowOff: "#40528f", gap: "#0a0f1e",
};

const num = (value, digits = 1) => String(Math.round(value * 10 ** digits) / 10 ** digits).replace(/^(-?)0\./, "$1.");
const range = (count) => Array.from({ length: count }, (_, i) => i);
const each = (count, draw) => range(count).map(draw).join("");
const rect = (x, y, w, h, fill, radius = 0, more = "") => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${radius ? ` rx="${radius}"` : ""} fill="${fill}"${more}/>`;
const line = (d, stroke, width, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"${more}/>`;
const FIXED = ' vector-effect="non-scaling-stroke"';

function logo(name, cx, cy, size, fill) {
  const { d, box: [x, y, w, h], text } = LOGOS[name];
  const k = text ? size * 0.0165 : Math.min(size / h, (size * 1.15) / w);
  return `<path transform="translate(${num(cx - (x + w / 2) * k)} ${num(cy - (y + h / 2) * k)})scale(${num(k, 3)})" d="${d}" fill="${fill}"/>`;
}

// x 는 뱃머리 쪽, y 는 위쪽, z 는 보는 사람 쪽이다
class Scene {
  constructor(scale = 1) {
    this.scale = scale;
    this.pitch = (PITCH * Math.PI) / 180;
    this.angles = range(STEPS + 1).map((i) => ((YAW + SWING * Math.sin((i / STEPS) * Math.PI * 2)) * Math.PI) / 180);
    this.motion = [];
    this.bounds = [Infinity, Infinity, -Infinity, -Infinity];
  }

  project(angle, [px, y, pz]) {
    const x = px - 2.1, z = pz - 1.2;
    return [
      (x * Math.cos(angle) - z * Math.sin(angle)) * this.scale,
      (-(y - 1.7) * Math.cos(this.pitch) + (x * Math.sin(angle) + z * Math.cos(angle)) * Math.sin(this.pitch)) * this.scale,
    ];
  }

  measure(points) {
    for (const [x, y] of points) {
      const [left, top, right, bottom] = this.bounds;
      this.bounds = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
    }
  }

  add(matrices, inner) {
    const id = `p${this.motion.length}`;
    const steps = matrices.map((m, i) => `${num((i / STEPS) * 100, 2)}%{transform:${m}}`).join("");
    this.motion.push(`.${id}{animation:${id} ${SECONDS}s linear infinite}@keyframes ${id}{${steps}}`);
    return `<g class="${id}" transform="${matrices[0]}">${inner}</g>`;
  }

  // 기울어진 판. o 왼쪽 위, u 오른쪽 위, v 왼쪽 아래이고 안쪽은 w x h 칸으로 그린다
  plane(o, u, v, w, h, inner, measured = true) {
    return this.add(this.angles.map((angle) => {
      const [ox, oy] = this.project(angle, o), [ux, uy] = this.project(angle, u), [vx, vy] = this.project(angle, v);
      if (measured) this.measure([[ox, oy], [ux, uy], [vx, vy], [ux + vx - ox, uy + vy - oy]]);
      return `matrix(${[num((ux - ox) / w, 4), num((uy - oy) / w, 4), num((vx - ox) / h, 4), num((vy - oy) / h, 4), num(ox, 2), num(oy, 2)]})`;
    }), inner);
  }

  // 돛대처럼 늘 정면을 보는 것
  stand(o, height, inner) {
    const k = num(this.scale / 100, 4);
    return this.add(this.angles.map((angle) => {
      const [x, y] = this.project(angle, o);
      this.measure([[x, y - height * this.scale * Math.cos(this.pitch)]]);
      return `matrix(${k},0,0,${k},${num(x, 2)},${num(y, 2)})`;
    }), inner);
  }

  box([x0, y0, z0], [x1, y1, z1], { top, side, front }) {
    const w = (x1 - x0) * 100, h = (y1 - y0) * 100, d = (z1 - z0) * 100;
    return (top ? this.plane([x0, y1, z0], [x1, y1, z0], [x0, y1, z1], w, d, top) : "")
      + this.plane([x1, y1, z1], [x1, y1, z0], [x1, y0, z1], d, h, side)
      + this.plane([x0, y1, z1], [x1, y1, z1], [x0, y0, z1], w, h, front);
  }

  block(from, to, top = COLOR.top, side = COLOR.side, front = COLOR.front) {
    const [w, h, d] = to.map((v, i) => (v - from[i]) * 100);
    return this.box(from, to, { top: rect(0, 0, w, d, top), side: rect(0, 0, d, h, side), front: rect(0, 0, w, h, front) });
  }

  triangle(a, b, c, fill, inner = "") {
    return this.plane(a, b, c, 100, 100, `<path d="M0 0H100L0 100z" fill="${fill}" stroke="${fill}" stroke-width="1"${FIXED} stroke-linejoin="round"/>${inner}`);
  }
}

const DECK = 1, RIM = 1.2, STERN = -2.1, SHOULDER = 4.25, BEAM = 2.4, STRIPE = 0.12;
const HULL = (SHOULDER - STERN) * 100;
const BOW_RIM = [[4.25, 2.4], [4.98, 2.3], [5.62, 1.98], [6.1, 1.6], [6.36, 1.2]];
const BOW_WATER = [[4.25, 2.4], [4.84, 2.22], [5.32, 1.88], [5.64, 1.54], [5.82, 1.2]];
const BOW_DECK = BOW_RIM.map(([x, z], i) => [BOW_WATER[i][0] + ((x - BOW_WATER[i][0]) * DECK) / RIM, BOW_WATER[i][1] + ((z - BOW_WATER[i][1]) * DECK) / RIM]);
const mirror = (outline) => outline.map(([x, z]) => [x, BEAM - z]);
const at = (y) => ([x, z]) => [x, y, z];
const GROUND = [[0, 0, 0], [1, 0, 0], [0, 0, 1], 100, 100];

function sea(scene) {
  const waves = [
    [-330, -60, 150], [20, -150, 230], [330, -190, 170], [560, -120, 120], [-420, 90, 120], [-390, 300, 170],
    [-190, 352, 250], [120, 400, 330], [470, 360, 190], [680, 230, 160], [760, 60, 110], [640, -10, 90],
    [-300, 430, 140], [300, 470, 210], [-20, 480, 160], [600, 440, 120], [-460, 210, 90], [720, 330, 90],
  ];
  const lines = waves.map(([x, z, length], i) => `<path class="w${i % 3}" d="M${x} ${z}h${length}" opacity="${[0.9, 0.5, 0.7][i % 3]}"/>`).join("");
  return scene.plane(...GROUND, `<ellipse cx="210" cy="150" rx="560" ry="260" fill="url(#gw)"/>`
    + `<g fill="none" stroke="#33477f" stroke-width="4" stroke-linecap="round">${lines}</g>`
    + `<g fill="none" stroke="${COLOR.pale}" stroke-linecap="round" class="fo">`
    + `<path d="M592 116C612 66 590 6 520 -34" stroke-width="4" opacity=".5"/>`
    + `<path d="M622 112C650 50 622 -26 530 -78" stroke-width="3" opacity=".22"/>`
    + `<path d="M-216 60H-330M-216 112H-420M-216 172H-360" stroke-width="4" opacity=".35"/></g>`, false);
}

function foam(scene) {
  return scene.plane(...GROUND, `<g fill="none" stroke="${COLOR.pale}" stroke-linecap="round" class="fo">`
    + `<path d="M590 124C606 168 566 218 486 236 440 246 380 247 300 247H-206" stroke-width="5" opacity=".62"/>`
    + `<path d="M620 132C636 196 580 252 470 270 400 280 300 281 180 281" stroke-width="3.4" opacity=".28"/>`
    + `<path d="M646 148C660 220 590 290 440 310 380 317 320 318 260 318" stroke-width="2.6" opacity=".16"/></g>`, false);
}

// 뱃머리 옆면 한 조각. 위아래 길이가 달라서 삼각형 둘로 나눈다
function bowPanel(scene, [rimA, rimB], [waterA, waterB], fill, lit) {
  const k = (STRIPE / RIM) * 100, stripe = (d) => `<path d="${d}" fill="${COLOR.blue}" stroke="${COLOR.blue}" stroke-width="1"${FIXED}/>`;
  const seams = (toLine) => line([0.42, 0.72, 1].map((y) => toLine(y / RIM)).map((t) => `M0 ${num(t)}H${num(100 - t)}`).join(""), COLOR.seam, 1, FIXED);
  const rim = lit ? line("M0 0H100", COLOR.edge, 2.4, `${FIXED} stroke-linecap="round"`) : "";
  return scene.triangle(at(RIM)(rimA), at(RIM)(rimB), at(0)(waterA), fill, seams((t) => (1 - t) * 100) + stripe(`M0 ${num(100 - k)}H${num(k)}L0 100z`) + rim)
    + scene.triangle(at(0)(waterB), at(0)(waterA), at(RIM)(rimB), fill, seams((t) => t * 100) + stripe(`M0 0H100L${num(100 - k)} ${num(k)}H0z`));
}

function deck(scene) {
  const rim = mirror(BOW_RIM), water = mirror(BOW_WATER), inner = mirror(BOW_DECK), wall = ["#2a3768", "#27335f", "#232e57", "#1a2344"];
  const path = (outline) => outline.map(([x, z]) => `L${num(x * 100)} ${num(z * 100)}`).join("");
  let out = bowPanel(scene, [rim[4], rim[3]], [water[4], water[3]], "#141c36", false);
  out += scene.plane([0, DECK, 0], [1, DECK, 0], [0, DECK, 1], 100, 100, `<path fill="url(#dk)" d="M${STERN * 100} 0H${SHOULDER * 100}${path(inner)}${path([...BOW_DECK].reverse())}V240H${STERN * 100}z"/>`
    + `<path d="M398 16L470 4 476 236 398 230z" fill="#070b16" opacity=".38"/>`
    + line("M430 30L500 44 566 78 600 120 566 162 500 196 430 210", COLOR.edge, 2, ' opacity=".6"')
    + line("M-205 8V232", COLOR.edge, 2, ' opacity=".5"'));
  out += scene.plane([3.9, RIM, 0], [SHOULDER, RIM, 0], [3.9, DECK, 0], 35, 20, `<path d="M0 20L35 0V20z" fill="${wall[0]}"/>${line("M0 20L35 0", COLOR.edge, 2, FIXED)}`);
  for (const i of range(4)) {
    out += scene.triangle(at(DECK)(inner[i + 1]), at(DECK)(inner[i]), at(RIM)(rim[i + 1]), wall[i])
      + scene.triangle(at(RIM)(rim[i]), at(RIM)(rim[i + 1]), at(DECK)(inner[i]), wall[i], line("M0 0H100", COLOR.edge, 2, `${FIXED} stroke-linecap="round"`));
  }
  return out;
}

const LIT = [1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1];
function windows(count, width, y, height, margin, gap, seed, allOn = false) {
  const w = (width - margin * 2 - gap * (count - 1)) / count;
  return each(count, (i) => rect(margin + i * (w + gap), y, w, height, allOn || LIT[(seed + i) % 30] ? COLOR.pale : COLOR.windowOff, 2));
}

const lamp = (y, name) => `<circle cy="${y}" r="22" fill="url(#lp)" class="${name}"/><circle cy="${y}" r="3.6" fill="#fff"/>`;

function rail(scene, from, to, length, height, posts, opacity) {
  const up = ([x, y, z]) => [x, y + height / 100, z];
  return scene.plane(up(from), up(to), from, length, height, line(`M0 1H${length}M0 8H${length}${each(posts + 1, (i) => `M${num((i * length) / posts)} 0V${height}`)}`, COLOR.metal, 1.3, ` opacity="${opacity}"`));
}

function tower(scene) {
  const FLOORS = 235, bridge = DECK + FLOORS / 100, roof = bridge + 0.5;
  const band = (w, blue, white) => rect(0, 30, w, 40, blue) + rect(0, 24, w, 3, white) + rect(0, 73, w, 3, white);
  const floors = (w, count, seed) => each(5, (i) => rect(0, i * 47, w, 2.6, COLOR.edge) + rect(0, i * 47 + 2.6, w, 4, "#000", 0, ' opacity=".16"') + (i < 4 ? windows(count, w, i * 47 + 17, 14, 13, 9, seed + i * 5) : ""));

  let out = scene.block([-2.02, DECK, 1.95], [-1.78, 1.14, 2.2]);
  // 굴뚝
  out += scene.box([-2.02, DECK, 0.7], [-1.56, 4.1, 1.6], {
    top: rect(0, 0, 46, 90, "#1a2344") + rect(5, 5, 36, 80, "#0b1020", 6) + [22, 45, 68].map((y) => `<ellipse cx="23" cy="${y}" rx="9" ry="8" fill="#26315c"/>`).join(""),
    side: rect(0, 0, 90, 310, COLOR.side) + rect(0, 0, 90, 14, "#111831") + band(90, COLOR.blueLo, COLOR.dim),
    front: rect(0, 0, 46, 310, COLOR.front) + rect(0, 0, 46, 14, "#151d38") + band(46, COLOR.blue, COLOR.pale) + each(7, (i) => rect(9, 150 + i * 8, 28, 2.8, COLOR.seam)),
  });
  // 선실
  out += scene.box([-1.42, DECK, 0.3], [-0.28, bridge, 2.1], {
    side: rect(0, 0, 180, FLOORS, "url(#ts)") + floors(180, 7, 2),
    front: rect(0, 0, 114, FLOORS, "url(#tf)") + floors(114, 4, 0) + rect(16, 203, 17, 32, COLOR.seam, 2) + rect(29, 218, 2.4, 5, COLOR.pale) + windows(2, 114, 205, 13, 48, 9, 0),
  });
  // 조타실
  out += scene.box([-1.56, bridge, 0.02], [-0.14, roof, 2.38], {
    top: rect(0, 0, 142, 236, COLOR.top) + `<rect x="7" y="7" width="128" height="222" fill="none" stroke="${COLOR.edge}" stroke-width="2.4"/>` + line("M14 118H128", COLOR.edge, 1.6, ' opacity=".5"'),
    side: rect(0, 0, 236, 50, COLOR.side) + rect(6, 9, 224, 25, "#0c1226", 3) + windows(9, 236, 11, 21, 9, 4, 0, true) + rect(0, 0, 236, 3.4, COLOR.edge) + rect(0, 42, 236, 2, COLOR.edge, 0, ' opacity=".5"'),
    front: rect(0, 0, 142, 50, COLOR.front) + rect(6, 9, 130, 25, "#0c1226", 3) + windows(5, 142, 11, 21, 9, 4, 0, true) + rect(0, 0, 142, 3.4, "#6479c4") + rect(0, 42, 142, 2, COLOR.edge, 0, ' opacity=".7"'),
  });
  out += scene.block([-1.36, roof, 0.3], [-0.98, roof + 0.15, 0.78], "#4a5ea6", COLOR.side, "#3a4b8a") + scene.block([-0.6, roof, 0.4], [-0.36, roof + 0.1, 0.7], "#4a5ea6", COLOR.side, "#3a4b8a");
  // 돛대와 레이더
  out += scene.stand([-0.85, roof, 1.15], 0.72, `${line("M0 0V-62M-20 -26H20M-13 -44H13M-20 -26V-38M20 -26V-38", COLOR.metal, 3)}<g class="rd">${rect(-17, -57, 34, 6, COLOR.pale, 2)}</g>${lamp(-66, "l1")}`);
  out += scene.stand([-1.3, roof, 1.9], 0.34, `${line("M0 0V-30", COLOR.metal, 2)}<circle cy="-8" r="8" fill="${COLOR.pale}"/><path d="M-8 -8a8 8 0 0 0 16 0z" fill="#9fb0e4"/>`);
  out += rail(scene, [-1.54, roof, 2.36], [-0.16, roof, 2.36], 138, 15, 10, ".7");
  // 구명정
  out += scene.plane([-1.3, 2.02, 2.34], [-0.46, 2.02, 2.34], [-1.3, 1.66, 2.34], 84, 36, `${line("M14 -10V34M70 -10V34", COLOR.metal, 2.4)}<path d="M4 14Q4 2 20 2H62Q80 2 80 14V18H4z" fill="${COLOR.pale}"/><path d="M2 17H82Q80 32 62 32H20Q6 32 2 17z" fill="${COLOR.blue}"/>${each(4, (i) => rect(20 + i * 12, 6, 7, 6, COLOR.windowOff, 1.5))}`);
  return out;
}

const BOX = { w: 1.3, h: 0.94, d: 1.05, gap: 0.04, base: 1.07 };
const column = (i) => i * (BOX.w + BOX.gap), tier = (i) => i * (BOX.h + BOX.gap);

// 컨테이너 한 줄. row 0 이 뒷줄이고 뒷줄은 맨 위 칸의 앞면만 보인다
function stack(scene, row, tiers) {
  const end = column(2) + BOX.w, back = 0.15 + row * (BOX.d + BOX.gap), front = back + BOX.d, top = BOX.base + tier(tiers - 1) + BOX.h;
  const w = end * 100, h = (top - BOX.base) * 100, d = BOX.d * 100;
  const roofs = CODE[row].map((name, i) => `<use href="#ct" x="${num(column(i) * 100)}"/>${logo(name, column(i) * 100 + BOX.w * 50, BOX.d * 50, 52, COLOR.dim)}`).join("");
  const doors = each(tiers, (i) => `<use href="#cs" y="${num(tier(i) * 100)}"/>${logo(DATA[i + 3 - tiers].at(row === 1 ? 0 : -1), BOX.d * 50, tier(i) * 100 + BOX.h * 50, 46, COLOR.dim)}`);
  const fronts = (row === 0 ? CLOUD.slice(0, 1) : CLOUD.slice(1)).map((names, i) => names.map((name, k) => `<use href="#cf" x="${num(column(k) * 100)}" y="${num(tier(i) * 100)}"/>${logo(name, column(k) * 100 + BOX.w * 50, tier(i) * 100 + BOX.h * 50, 56, COLOR.white)}`).join("")).join("");
  return scene.box([0, BOX.base, back], [end, top, front], {
    top: rect(0, 0, w, d, COLOR.gap) + roofs + (row === 1 ? rect(0, 0, w, 26, "url(#sh)") : ""),
    side: rect(0, 0, d, h, COLOR.gap) + doors,
    front: rect(0, 0, w, h, COLOR.gap) + fronts,
  });
}

function bowDeck(scene) {
  return scene.block([4.55, DECK, 0.9], [5.0, 1.09, 1.5], "#3f5194")
    + scene.block([5.2, DECK, 0.62], [5.42, 1.17, 0.92], COLOR.edge)
    + scene.block([5.2, DECK, 1.42], [5.42, 1.17, 1.74], COLOR.edge)
    + scene.stand([5.62, DECK, 1.2], 1.05, `${line("M0 0V-92M-12 -66H12M-7 -80H7", COLOR.metal, 3)}<path d="M-9 0L0 -40 9 0" fill="none" stroke="#5a6fb8" stroke-width="2.4"/>${lamp(-95, "l2")}`);
}

function hull(scene) {
  let out = scene.plane([SHOULDER - 0.35, RIM, BEAM], [SHOULDER, RIM, BEAM], [SHOULDER - 0.35, DECK, BEAM], 35, 20, `<path d="M0 20L35 0V21H0z" fill="#2d3c70"/>${line("M0 20L35 0", COLOR.edge, 2.4, FIXED)}`);
  out += scene.plane([STERN, DECK, BEAM], [SHOULDER, DECK, BEAM], [STERN, 0, BEAM], HULL, 100, rect(0, 0, HULL + 0.6, 100, "url(#hl)") + rect(0, 0, HULL, 100, "url(#hv)")
    + line(`M0 28H${HULL}M0 58H${HULL}`, COLOR.seam, 1.4)
    + line(each(9, (i) => `M${40 + i * 70} 0V28M${75 + i * 66} 28V58M${30 + i * 72} 58V88`), COLOR.seam, 1.2, ' opacity=".8"')
    + rect(0, 0, HULL - 35, 4, COLOR.edge)
    + each(5, (i) => `<circle cx="${36 + i * 32}" cy="43" r="6.5" fill="#141c36"/><circle cx="${36 + i * 32}" cy="43" r="4.4" fill="${i === 3 ? COLOR.windowOff : COLOR.pale}"/>`)
    + each(12, (i) => rect(212 + i * 34, 9, 14, 4.5, "#141c36", 2))
    + `<g stroke="${COLOR.dim}" stroke-width="2" fill="none" opacity=".75"><circle cx="330" cy="72" r="8"/><path d="M317 72h26"/></g>`
    + each(6, (i) => rect(606, 33 + i * 9, i % 2 ? 6 : 10, 2.4, COLOR.dim, 0, ' opacity=".8"'))
    + rect(0, 88, HULL + 0.6, 12, COLOR.blue) + rect(0, 86, HULL, 2, COLOR.pale, 0, ' opacity=".55"'));
  for (const i of [3, 2, 1, 0]) out += bowPanel(scene, [BOW_RIM[i], BOW_RIM[i + 1]], [BOW_WATER[i], BOW_WATER[i + 1]], ["#2a3768", "#243059", "#1d274a", "#172040"][i], true);
  // 닻
  const from = [5.17, 0.98, 2.205], move = (dir) => from.map((v, i) => v + dir[i] * 0.4);
  out += scene.plane(from, move([0.894, 0, -0.447]), move([-0.155, -0.96, -0.06]), 40, 40, `<ellipse cx="12" cy="5" rx="7" ry="5" fill="#0c1226"/><g fill="none" stroke="${COLOR.dim}" stroke-width="3.2" stroke-linecap="round"><path d="M12 6V31M5 13H19M1 22Q3 32 12 32T23 22"/></g>`);
  return out + rail(scene, [STERN, DECK, 2.38], [-0.1, DECK, 2.38], 200, 17, 14, ".75");
}

function defs() {
  const ribs = (start, from, to) => each(13, (i) => `M${num(start + i * 9)} ${from}V${to}`);
  const corners = (w, h, fill) => [[2, 2], [w - 10, 2], [2, h - 10], [w - 10, h - 10]].map(([x, y]) => rect(x, y, 8, 8, fill, 1.5) + rect(x + 2.4, y + 2.4, 3.2, 3.2, COLOR.gap, 1)).join("");
  const stops = (list) => list.map(([offset, color, opacity]) => `<stop${offset ? ` offset="${offset}"` : ""} stop-color="${color}"${opacity === undefined ? "" : ` stop-opacity="${opacity}"`}/>`).join("");
  const down = (id, ...list) => `<linearGradient id="${id}" x2="0" y2="1">${stops(list)}</linearGradient>`;
  const across = (id, ...list) => `<linearGradient id="${id}">${stops(list)}</linearGradient>`;
  const glow = (id, ...list) => `<radialGradient id="${id}">${stops(list)}</radialGradient>`;
  return `<g id="cf">${rect(1, 1, 128, 92, "url(#cb)", 3)}${line(ribs(11, 12, 82), COLOR.blueLo, 2.6, ' opacity=".5"')}${line(ribs(13.6, 12, 82), COLOR.blueHi, 1.2, ' opacity=".55"')}${rect(1, 1, 128, 9, COLOR.blueHi, 3)}${rect(1, 84, 128, 9, COLOR.blueLo, 3)}${corners(130, 94, "#2a55b8")}</g>`
    + `<g id="cs">${rect(1, 1, 103, 92, COLOR.door, 3)}${line("M52.5 5V89", COLOR.gap, 2)}${line("M16 5V89M38 5V89M67 5V89M89 5V89", COLOR.rod, 2.4)}${line("M12 60h12M34 60h12M63 60h12M85 60h12", COLOR.rod, 3.4)}${rect(1, 1, 103, 5, COLOR.rod, 2)}${rect(1, 88, 103, 5, "#141b34", 2)}${corners(105, 94, COLOR.rod)}</g>`
    + `<g id="ct">${rect(1, 1, 128, 103, COLOR.roof, 3)}${line(ribs(11, 8, 97), COLOR.roofRib, 3)}<rect x="2.5" y="2.5" width="125" height="100" rx="3" fill="none" stroke="#3c4d8c" stroke-width="2.6"/>${corners(130, 105, "#3c4d8c")}</g>`
    + down("cb", [0, "#4b85f8"], [1, "#386fe4"])
    + across("hl", [0, "#1f2a50"], [1, "#2d3c70"])
    + down("hv", [0, COLOR.metal, ".13"], [".6", COLOR.metal, 0], [1, "#060a14", ".3"])
    + across("dk", [0, "#2c3a6c"], [1, "#3b4c8b"])
    + down("tf", [0, "#33437c"], [1, "#263360"])
    + down("ts", [0, "#243059"], [1, "#192244"])
    + down("sh", [0, "#050813", ".7"], [1, "#050813", 0])
    + glow("gw", [".3", COLOR.blue, ".34"], [1, COLOR.blue, 0])
    + glow("gl", [0, "#2b4fb0", ".4"], [1, "#2b4fb0", 0])
    + glow("lp", [0, COLOR.pale, ".75"], [1, COLOR.pale, 0]);
}

const MOTION = ".fo path{stroke-dasharray:46 14 90 22 24 16;animation:fo 7s linear infinite}@keyframes fo{to{stroke-dashoffset:-424}}"
  + ".w0{animation:w 9s linear -3s infinite}.w1{animation:w 13s linear -8s infinite}.w2{animation:w 11s linear -6s infinite}"
  + "@keyframes w{0%{transform:translateX(90px);opacity:0}25%,70%{opacity:.8}100%{transform:translateX(-150px);opacity:0}}"
  + ".fl{animation:fl 4.4s ease-in-out infinite alternate}@keyframes fl{from{transform:translateY(3px)}to{transform:translateY(-4px)}}"
  + ".rd{animation:rd 3.2s ease-in-out infinite alternate}@keyframes rd{from{transform:scaleX(1)}to{transform:scaleX(-1)}}"
  + ".l1,.l2{animation:l 3s ease-in-out infinite}.l2{animation-delay:-1.5s}@keyframes l{0%,100%{opacity:1}50%{opacity:.25}}";

// 뒤에 있는 것부터 그린다
function draw(scene) {
  return sea(scene) + deck(scene) + tower(scene)
    + scene.block([-0.03, DECK, 0.1], [column(2) + BOX.w + 0.03, BOX.base, 2.32], COLOR.edge, "#151d38", "#18213f")
    + stack(scene, 0, 3) + stack(scene, 1, 2)
    + bowDeck(scene) + hull(scene) + foam(scene);
}

// 한 바퀴 도는 동안 잘리지 않게 크기와 자리를 맞춘다
const probe = new Scene();
draw(probe);
const [left, top, right, bottom] = probe.bounds;
const scale = Math.min((WIDTH - 72) / (right - left), (HEIGHT - 44) / (bottom - top));
const scene = new Scene(scale), body = draw(scene);
const center = `translate(${num(WIDTH / 2 - ((left + right) / 2) * scale)} ${num(HEIGHT / 2 - ((top + bottom) / 2) * scale)})`;

await writeFile(OUT, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT + GAP}" width="${WIDTH}" height="${HEIGHT + GAP}">`
  + `<style>${MOTION}${scene.motion.join("")}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs>${defs()}</defs>`
  + `<svg width="${WIDTH}" height="${HEIGHT}"><rect width="${WIDTH}" height="${HEIGHT}" rx="14" fill="${COLOR.bg}"/>`
  + `<ellipse cx="${WIDTH / 2}" cy="${HEIGHT * 0.52}" rx="${WIDTH * 0.47}" ry="${HEIGHT * 0.5}" fill="url(#gl)"/>`
  + `<g transform="${center}"><g class="fl">${body}</g></g></svg></svg>`);
console.log("assets/ship.svg 를 다시 만듦");
