// 포트폴리오의 기술 목록을 읽어 README 의 stack 구간을 다시 쓴다
import { readFile, writeFile } from "node:fs/promises";

const SOURCE = process.env.SOURCE || "https://raw.githubusercontent.com/AwesomeYelim/portfolio/master/data/profile.web.json";
const README = new URL("../README.md", import.meta.url);
const START = "<!-- stack:start -->", END = "<!-- stack:end -->";
const ROWS = [["Cloud", ["Security · Infra"]], ["Data", ["Data"]], ["Code", ["Backend", "Frontend"]]];
const FIRST = ["Kubernetes", "Docker", "Azure", "AKS", "EKS", "OpenShift", "Nginx"];
const WIDTH = ["33%", "33%", "400"];

const between = (text, open, close) => text.split(open).slice(1).map((part) => part.split(close)[0]);
const rank = (skill) => (FIRST.includes(skill) ? FIRST.indexOf(skill) : FIRST.length);

async function load() {
  if (!SOURCE.startsWith("http")) return JSON.parse(await readFile(SOURCE, "utf8"));
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`기술 목록을 못 받음: ${res.status}`);
  return res.json();
}

const web = await load();
const groups = new Map(web.apps.stack.body.ko.split('<div class="stack-grp">').slice(1).map((group) => [between(group, '<div class="lbl">', "</div>")[0], between(group, '<span class="chip">', "</span>")]));
const known = ROWS.flatMap(([, labels]) => labels), missing = known.filter((label) => !groups.get(label)?.length), extra = [...groups.keys()].filter((label) => !known.includes(label));
if (missing.length || extra.length) throw new Error(`포트폴리오의 기술 묶음이 바뀜. 없는 묶음: ${missing.join(", ") || "없음"}, 모르는 묶음: ${extra.join(", ") || "없음"}`);

const heads = ROWS.map(([title], i) => `<th width="${WIDTH[i]}" align="left">${title}</th>`).join("");
const cells = ROWS.map(([, labels]) => `<td valign="top">${labels.flatMap((label) => groups.get(label)).sort((a, b) => rank(a) - rank(b)).join(", ")}</td>`);
const lines = ["<table>", `<thead><tr>${heads}</tr></thead>`, "<tbody><tr>", ...cells, "</tr></tbody>", "</table>"];
const readme = await readFile(README, "utf8");
if (readme.split(START).length !== 2 || readme.split(END).length !== 2) throw new Error("README 에 stack 표시가 없음");
const next = `${readme.split(START)[0]}${START}\n${lines.join("\n")}\n${END}${readme.split(END)[1]}`;
if (next !== readme) await writeFile(README, next);
console.log(next === readme ? "바뀐 것 없음" : "README 를 고침");
