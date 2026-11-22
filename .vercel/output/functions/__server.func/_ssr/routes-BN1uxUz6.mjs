import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as RotateCcw, n as Volume2, o as Lightbulb, r as Undo2, s as ChevronLeft, t as VolumeX } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BN1uxUz6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NEIGHBORS = [
	[1, 0],
	[1, -1],
	[0, -1],
	[-1, 0],
	[-1, 1],
	[0, 1]
];
function keyOf(q, r) {
	return `${q},${r}`;
}
function emptyValues(level) {
	const values = {};
	for (const cell of level.cells) values[keyOf(cell.q, cell.r)] = cell.lock || 0;
	return values;
}
function sanitizeDraft(level, draft) {
	const values = emptyValues(level);
	if (!draft || typeof draft !== "object") return values;
	const bag = draft;
	for (const cell of level.cells) {
		if (cell.lock) continue;
		const raw = bag[keyOf(cell.q, cell.r)];
		if (raw === 0 || raw === 1 || raw === 2 || raw === 3) values[keyOf(cell.q, cell.r)] = raw;
	}
	const seen = /* @__PURE__ */ new Set();
	for (const cell of level.cells) {
		if (!cell.link || seen.has(cell.link)) continue;
		seen.add(cell.link);
		const val = values[keyOf(cell.q, cell.r)];
		for (const other of level.cells) if (other.link === cell.link && !other.lock) values[keyOf(other.q, other.r)] = val;
	}
	return values;
}
function findCell(level, k) {
	return level.cells.find((cell) => keyOf(cell.q, cell.r) === k);
}
function writeCell(level, values, k, nextValue) {
	const cell = findCell(level, k);
	if (!cell || cell.lock) return values;
	const next = { ...values };
	const members = cell.link ? level.cells.filter((item) => item.link === cell.link) : [cell];
	for (const member of members) if (!member.lock) next[keyOf(member.q, member.r)] = nextValue;
	return next;
}
function cycleCell(level, values, k, dir) {
	const cell = findCell(level, k);
	if (!cell || cell.lock) return values;
	const cur = values[k] ?? 0;
	return writeCell(level, values, k, dir === 1 ? (cur + 1) % 4 : (cur + 3) % 4);
}
function applyHint(level, values, k) {
	const cell = findCell(level, k);
	if (!cell || cell.lock) return values;
	const next = { ...values };
	const members = cell.link ? level.cells.filter((item) => item.link === cell.link) : [cell];
	for (const member of members) {
		const mk = keyOf(member.q, member.r);
		if (!member.lock) next[mk] = level.solution[mk] ?? 0;
	}
	return next;
}
function hintTarget(level, values) {
	const open = level.cells.filter((cell) => {
		if (cell.lock) return false;
		const k = keyOf(cell.q, cell.r);
		return (values[k] ?? 0) !== level.solution[k];
	});
	open.sort((a, b) => {
		return ((values[keyOf(a.q, a.r)] ?? 0) === 0 ? 0 : 1) - ((values[keyOf(b.q, b.r)] ?? 0) === 0 ? 0 : 1) || a.r - b.r || a.q - b.q;
	});
	return open.length ? keyOf(open[0].q, open[0].r) : null;
}
function evaluate(level, values) {
	const clues = level.clues.map((clue) => {
		const sum = clue.cells.reduce((total, k) => total + (values[k] ?? 0), 0);
		let tone = "idle";
		if (sum > clue.sum) tone = "over";
		else if (sum === clue.sum) tone = "met";
		return {
			id: clue.id,
			sum,
			tone
		};
	});
	const rels = level.rels.map((rel) => {
		const a = values[rel.a] ?? 0;
		const b = values[rel.b] ?? 0;
		let tone = "idle";
		if (a > 0 && b > 0) tone = (rel.op === "<" ? a < b : rel.op === ">" ? a > b : a === b) ? "met" : "over";
		return {
			...rel,
			tone
		};
	});
	const filled = level.cells.every((cell) => (values[keyOf(cell.q, cell.r)] ?? 0) >= 1);
	const met = clues.filter((clue) => clue.tone === "met").length;
	const won = filled && clues.every((clue) => clue.tone === "met") && rels.every((rel) => rel.tone === "met");
	return {
		clues,
		rels,
		filled,
		met,
		total: clues.length,
		won
	};
}
function hexToPixel(q, r, size = 46) {
	return {
		x: size * (Math.sqrt(3) * q + Math.sqrt(3) / 2 * r),
		y: size * 1.5 * r
	};
}
function hexPoints(cx, cy, size) {
	const pts = [];
	for (let i = 0; i < 6; i++) {
		const angle = Math.PI / 180 * (60 * i - 30);
		pts.push([cx + size * Math.cos(angle), cy + size * Math.sin(angle)]);
	}
	return pts;
}
function pointsAttr(pts) {
	return pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
}
var DOTS = {
	1: [[0, 0]],
	2: [[-.26, 0], [.26, 0]],
	3: [
		[0, -.28],
		[-.25, .16],
		[.25, .16]
	]
};
function dotCenters(value, cx, cy) {
	return (DOTS[value] ?? []).map(([x, y]) => ({
		x: cx + x * 40,
		y: cy + y * 40
	}));
}
var SCREEN_DIR = {
	ArrowRight: {
		x: 1,
		y: 0
	},
	ArrowLeft: {
		x: -1,
		y: 0
	},
	ArrowUp: {
		x: 0,
		y: -1
	},
	ArrowDown: {
		x: 0,
		y: 1
	}
};
function stepSelection(level, k, dir) {
	const want = SCREEN_DIR[dir];
	if (!want) return null;
	const [q, r] = k.split(",").map(Number);
	const origin = hexToPixel(q, r, 1);
	const present = new Set(level.cells.map((cell) => keyOf(cell.q, cell.r)));
	let best = null;
	let bestDot = .45;
	for (const [dq, dr] of NEIGHBORS) {
		const nk = keyOf(q + dq, r + dr);
		if (!present.has(nk)) continue;
		const p = hexToPixel(q + dq, r + dr, 1);
		const vx = p.x - origin.x;
		const vy = p.y - origin.y;
		const len = Math.hypot(vx, vy) || 1;
		const dot = vx / len * want.x + vy / len * want.y;
		if (dot > bestDot) {
			bestDot = dot;
			best = nk;
		}
	}
	return best;
}
function layoutBoard(level) {
	const cells = level.cells.map((cell) => {
		const p = hexToPixel(cell.q, cell.r);
		return {
			key: keyOf(cell.q, cell.r),
			x: p.x,
			y: p.y,
			cell
		};
	});
	const at = new Map(cells.map((cell) => [cell.key, cell]));
	const clues = level.clues.map((clue) => {
		const end = at.get(keyOf(clue.q, clue.r)) ?? cells[0];
		const inward = hexToPixel(clue.q + clue.dq, clue.r + clue.dr);
		const ix = inward.x - end.x;
		const iy = inward.y - end.y;
		const len = Math.hypot(ix, iy) || 1;
		return {
			clue,
			x: end.x - ix / len * 66,
			y: end.y - iy / len * 66
		};
	});
	for (let n = 0; n < 10; n++) for (let i = 0; i < clues.length; i++) {
		for (const cell of cells) {
			let dx = clues[i].x - cell.x;
			let dy = clues[i].y - cell.y;
			const dist = Math.hypot(dx, dy) || .01;
			const min = 60;
			if (dist < min) {
				dx /= dist;
				dy /= dist;
				clues[i].x = cell.x + dx * min;
				clues[i].y = cell.y + dy * min;
			}
		}
		for (let j = i + 1; j < clues.length; j++) {
			let dx = clues[j].x - clues[i].x;
			let dy = clues[j].y - clues[i].y;
			const dist = Math.hypot(dx, dy) || .01;
			const min = 42;
			if (dist < min) {
				const push = (min - dist) / 2;
				dx /= dist;
				dy /= dist;
				clues[i].x -= dx * push;
				clues[i].y -= dy * push;
				clues[j].x += dx * push;
				clues[j].y += dy * push;
			}
		}
	}
	const rels = level.rels.map((rel) => {
		const a = at.get(rel.a);
		const b = at.get(rel.b);
		return {
			rel,
			x: ((a?.x ?? 0) + (b?.x ?? 0)) / 2,
			y: ((a?.y ?? 0) + (b?.y ?? 0)) / 2
		};
	});
	const lines = level.clues.map((clue) => {
		const d = clue.cells.map((k) => at.get(k)).filter((p) => !!p).map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
		return {
			id: clue.id,
			d
		};
	});
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	const grow = (x, y, pad) => {
		minX = Math.min(minX, x - pad);
		minY = Math.min(minY, y - pad);
		maxX = Math.max(maxX, x + pad);
		maxY = Math.max(maxY, y + pad);
	};
	for (const cell of cells) grow(cell.x, cell.y, 48);
	for (const clue of clues) grow(clue.x, clue.y, 24);
	for (const rel of rels) grow(rel.x, rel.y, 18);
	if (!Number.isFinite(minX)) {
		minX = -80;
		minY = -80;
		maxX = 80;
		maxY = 80;
	}
	const pad = 18;
	minX -= pad;
	minY -= pad;
	maxX += pad;
	maxY += pad;
	const cx = cells.reduce((s, c) => s + c.x, 0) / Math.max(1, cells.length);
	const cy = cells.reduce((s, c) => s + c.y, 0) / Math.max(1, cells.length);
	return {
		view: `${minX.toFixed(1)} ${minY.toFixed(1)} ${(maxX - minX).toFixed(1)} ${(maxY - minY).toFixed(1)}`,
		cells,
		clues,
		rels,
		lines,
		lamp: {
			cx,
			cy,
			rx: (maxX - minX) * .42,
			ry: (maxY - minY) * .42
		}
	};
}
var TONE_FILL = {
	idle: "var(--color-parchment)",
	met: "var(--color-jade)",
	over: "var(--color-cinnabar)"
};
var TONE_INK = {
	idle: "var(--color-ink)",
	met: "var(--color-parchment)",
	over: "var(--color-parchment)"
};
var LINK_STROKE = {
	1: "var(--color-amber)",
	2: "var(--color-cinnabar)"
};
function dotWord(n) {
	if (n === 1) return "一点";
	if (n === 2) return "两点";
	if (n === 3) return "三点";
	return "空";
}
function HiveBoard({ level, values, selected, interactive = true, onCycle, onSelect }) {
	const layout = layoutBoard(level);
	const status = evaluate(level, values);
	const clueTone = new Map(status.clues.map((clue) => [clue.id, clue.tone]));
	const relTone = new Map(status.rels.map((rel) => [`${rel.a}|${rel.b}|${rel.op}`, rel.tone]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: layout.view,
		className: "hive-board",
		role: "group",
		"aria-label": `${level.title} 棋盘`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
					id: "hive-lamp",
					cx: "50%",
					cy: "45%",
					r: "50%",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0%",
						stopColor: "var(--color-amber)",
						stopOpacity: "0.18"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "70%",
						stopColor: "var(--color-amber)",
						stopOpacity: "0"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pattern", {
					id: "hive-hatch",
					width: "7",
					height: "7",
					patternUnits: "userSpaceOnUse",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M-1 8 L8 -1",
						stroke: "var(--color-ink)",
						strokeWidth: "1.1",
						opacity: "0.28"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("filter", {
					id: "hive-shadow",
					x: "-30%",
					y: "-30%",
					width: "160%",
					height: "160%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("feDropShadow", {
						dx: "0",
						dy: "2",
						stdDeviation: "1.4",
						floodColor: "var(--color-ink)",
						floodOpacity: "0.28"
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: layout.lamp.cx,
				cy: layout.lamp.cy,
				rx: layout.lamp.rx,
				ry: layout.lamp.ry,
				fill: "url(#hive-lamp)"
			}),
			layout.lines.map((line) => {
				const tone = clueTone.get(line.id) ?? "idle";
				if (tone === "idle") return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: line.d,
					fill: "none",
					stroke: tone === "met" ? "var(--color-jade)" : "var(--color-cinnabar)",
					strokeWidth: "10",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					opacity: "0.85"
				}, line.id);
			}),
			layout.cells.map(({ key, x, y, cell }) => {
				const value = values[key] ?? 0;
				const pts = hexPoints(x, y, 40);
				const ring = hexPoints(x, y, 40 * .78);
				const locked = cell.lock > 0;
				const label = `${locked ? "石格" : "格子"}，${dotWord(value)}${cell.link === 1 ? "，琥珀丝线" : cell.link === 2 ? "，朱红丝线" : ""}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					className: interactive && !locked ? "hive-cell" : void 0,
					role: interactive ? "button" : void 0,
					tabIndex: interactive && !locked ? 0 : void 0,
					"aria-label": interactive ? label : void 0,
					"aria-pressed": interactive ? selected === key : void 0,
					onClick: interactive ? () => {
						onSelect?.(key);
						onCycle?.(key, 1);
					} : void 0,
					onContextMenu: interactive ? (event) => {
						event.preventDefault();
						onSelect?.(key);
						onCycle?.(key, -1);
					} : void 0,
					onFocus: () => onSelect?.(key),
					onKeyDown: interactive ? (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onCycle?.(key, 1);
						}
					} : void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: pointsAttr(pts),
							fill: locked ? "var(--color-parchment-deep)" : "var(--color-parchment)",
							stroke: selected === key ? "var(--color-amber)" : "var(--color-ink)",
							strokeWidth: selected === key ? 3.5 : 1.6,
							strokeOpacity: selected === key ? 1 : .22,
							filter: "url(#hive-shadow)"
						}),
						locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: pointsAttr(pts),
							fill: "url(#hive-hatch)"
						}) : null,
						cell.link ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
							points: pointsAttr(ring),
							fill: "none",
							stroke: LINK_STROKE[cell.link],
							strokeWidth: "3"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
							className: "hive-pop",
							style: { transformOrigin: `${x}px ${y}px` },
							children: dotCenters(value, x, y).map((dot, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: dot.x,
								cy: dot.y,
								r: "6.8",
								fill: "var(--color-ink)"
							}, index))
						}, value)
					]
				}, key);
			}),
			layout.rels.map(({ rel, x, y }) => {
				const tone = relTone.get(`${rel.a}|${rel.b}|${rel.op}`) ?? "idle";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x - 13,
					y: y - 11,
					width: "26",
					height: "22",
					rx: "7",
					fill: "var(--color-parchment)",
					stroke: tone === "idle" ? "var(--color-ink)" : TONE_FILL[tone],
					strokeOpacity: tone === "idle" ? .35 : 1,
					strokeWidth: "1.6"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x,
					y,
					textAnchor: "middle",
					dominantBaseline: "central",
					fontSize: "15",
					fontFamily: "var(--font-serif)",
					fontWeight: "700",
					fill: tone === "idle" ? "var(--color-ink)" : TONE_FILL[tone],
					children: rel.op
				})] }, `${rel.a}-${rel.b}-${rel.op}`);
			}),
			layout.clues.map(({ clue, x, y }) => {
				const tone = clueTone.get(clue.id) ?? "idle";
				const end = layout.cells.find((cell) => cell.key === `${clue.q},${clue.r}`);
				const tx = end?.x ?? x;
				const ty = end?.y ?? y;
				const dx = tx - x;
				const dy = ty - y;
				const len = Math.hypot(dx, dy) || 1;
				const ux = dx / len;
				const uy = dy / len;
				const px = -uy;
				const py = ux;
				const r = 16;
				const tipX = x + ux * 27;
				const tipY = y + uy * 27;
				const baseX = x + ux * 14;
				const baseY = y + uy * 14;
				const arrow = `${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX + px * 7).toFixed(1)},${(baseY + py * 7).toFixed(1)} ${(baseX - px * 7).toFixed(1)},${(baseY - py * 7).toFixed(1)}`;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						points: arrow,
						fill: TONE_FILL[tone]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: x,
						cy: y,
						r,
						fill: TONE_FILL[tone],
						stroke: "var(--color-ink)",
						strokeOpacity: tone === "idle" ? .18 : 0,
						strokeWidth: "1.4",
						filter: "url(#hive-shadow)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x,
						y,
						textAnchor: "middle",
						dominantBaseline: "central",
						fontSize: clue.sum >= 10 ? 14 : 16,
						fontFamily: "var(--font-serif)",
						fontWeight: "700",
						fill: TONE_INK[tone],
						children: clue.sum
					})
				] }, `${clue.id}-${tone}`);
			})
		]
	});
}
var ctx = null;
function audio() {
	if (typeof window === "undefined") return null;
	if (!ctx) ctx = new AudioContext();
	if (ctx.state === "suspended") ctx.resume();
	return ctx;
}
function unlockAudio() {
	audio();
}
function playCue(kind, muted) {
	if (muted) return;
	const ac = audio();
	if (!ac) return;
	const now = ac.currentTime;
	const osc = ac.createOscillator();
	const gain = ac.createGain();
	osc.type = kind === "win" ? "triangle" : "sine";
	const freq = kind === "tap" ? 494 : kind === "met" ? 698 : kind === "over" ? 180 : 523;
	osc.frequency.setValueAtTime(freq, now);
	if (kind === "win") {
		osc.frequency.exponentialRampToValueAtTime(784, now + .16);
		osc.frequency.exponentialRampToValueAtTime(1046, now + .36);
	}
	const peak = kind === "win" ? .07 : kind === "over" ? .03 : .04;
	gain.gain.setValueAtTime(1e-4, now);
	gain.gain.exponentialRampToValueAtTime(peak, now + .015);
	gain.gain.exponentialRampToValueAtTime(1e-4, now + (kind === "win" ? .5 : .11));
	osc.connect(gain);
	gain.connect(ac.destination);
	osc.start(now);
	osc.stop(now + .62);
}
var WORLDS = [
	{
		"id": 0,
		"name": "晨露",
		"rule": "直线上的点数之和要等于箭头"
	},
	{
		"id": 1,
		"name": "石刻",
		"rule": "斜纹石格已经刻好，不能更改"
	},
	{
		"id": 2,
		"name": "丝线",
		"rule": "同色描边的格子，数字永远相同"
	},
	{
		"id": 3,
		"name": "天平",
		"rule": "格与格之间的 < > = 也要成立"
	}
];
var LEVELS = [
	{
		"id": "w0-01",
		"world": 0,
		"title": "初芽",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["0,0", "0,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["1,0", "0,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 2,
			"0,1": 3
		}
	},
	{
		"id": "w0-02",
		"world": 0,
		"title": "并蒂",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 2,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 2,
				"cells": ["0,0", "0,1"]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "0,0"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 2,
				"cells": ["1,0", "0,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 1,
			"0,1": 1,
			"1,-1": 2
		}
	},
	{
		"id": "w0-03",
		"world": 0,
		"title": "折枝",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "1,1"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["2,0", "1,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 1,
			"2,0": 2,
			"1,1": 2
		}
	},
	{
		"id": "w0-04",
		"world": 0,
		"title": "小环",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 6,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 1,
			"-1,0": 3,
			"0,1": 2,
			"0,-1": 3
		}
	},
	{
		"id": "w0-05",
		"world": 0,
		"title": "花心",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 3,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "r:1:1,1",
				"q": 1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["1,1", "2,1"]
			},
			{
				"id": "r:2:2,2",
				"q": 2,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["2,2", "3,2"]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "1,1"]
			},
			{
				"id": "q:2:2,1",
				"q": 2,
				"r": 1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["2,1", "2,2"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 2,
			"1,0": 1,
			"1,1": 2,
			"2,1": 3,
			"2,2": 2,
			"3,2": 3
		}
	},
	{
		"id": "w0-06",
		"world": 0,
		"title": "弯钩",
		"cells": [
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 2,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 2,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"1,0": 1,
			"1,-1": 3,
			"0,-1": 1,
			"-1,0": 1,
			"-1,1": 1,
			"0,1": 2
		}
	},
	{
		"id": "w0-07",
		"world": 0,
		"title": "双叶",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 6,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 2,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 2,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 3,
			"1,0": 2,
			"1,-1": 1,
			"0,-1": 1,
			"-1,0": 1,
			"-1,1": 2,
			"0,1": 1
		}
	},
	{
		"id": "w0-08",
		"world": 0,
		"title": "晨篱",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:1:0,1",
				"q": 0,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"0,1",
					"1,1",
					"2,1"
				]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["0,0", "0,1"]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["2,0", "2,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["2,0", "1,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 2,
			"2,0": 2,
			"2,1": 2,
			"1,1": 3,
			"0,1": 2
		}
	},
	{
		"id": "w1-01",
		"world": 1,
		"title": "刻痕",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 3,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 8,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 2,
			"1,0": 3,
			"-1,0": 3,
			"0,1": 1,
			"0,-1": 2
		}
	},
	{
		"id": "w1-02",
		"world": 1,
		"title": "石芽",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 2,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 3,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "r:1:1,1",
				"q": 1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["1,1", "2,1"]
			},
			{
				"id": "r:2:2,2",
				"q": 2,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["2,2", "3,2"]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["1,0", "1,1"]
			},
			{
				"id": "q:2:2,1",
				"q": 2,
				"r": 1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["2,1", "2,2"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 2,
			"1,0": 2,
			"1,1": 2,
			"2,1": 3,
			"2,2": 2,
			"3,2": 3
		}
	},
	{
		"id": "w1-03",
		"world": 1,
		"title": "锚点",
		"cells": [
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 3,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"1,0": 3,
			"1,-1": 2,
			"0,-1": 3,
			"-1,0": 2,
			"-1,1": 3,
			"0,1": 2
		}
	},
	{
		"id": "w1-04",
		"world": 1,
		"title": "残碑",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 2,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 8,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 6,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 2,
			"1,0": 3,
			"1,-1": 2,
			"0,-1": 3,
			"-1,0": 3,
			"-1,1": 2,
			"0,1": 1
		}
	},
	{
		"id": "w1-05",
		"world": 1,
		"title": "嵌星",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 2,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:2:1,2",
				"q": 1,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["1,2", "2,2"]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 7,
				"cells": [
					"2,0",
					"2,1",
					"2,2"
				]
			},
			{
				"id": "s:-3:2,1",
				"q": 2,
				"r": 1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["2,1", "1,2"]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 3,
			"1,0": 2,
			"2,0": 2,
			"2,1": 2,
			"2,2": 3,
			"1,2": 1
		}
	},
	{
		"id": "w1-06",
		"world": 1,
		"title": "石环",
		"cells": [
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 3,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 1,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:1:0,1",
				"q": 0,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 9,
				"cells": [
					"0,1",
					"1,1",
					"2,1",
					"3,1"
				]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": [
					"2,0",
					"2,1",
					"2,2"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["2,0", "1,1"]
			},
			{
				"id": "s:-4:3,1",
				"q": 3,
				"r": 1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["3,1", "2,2"]
			}
		],
		"rels": [],
		"solution": {
			"0,1": 2,
			"1,1": 3,
			"2,1": 2,
			"3,1": 2,
			"1,0": 3,
			"2,0": 1,
			"2,2": 1
		}
	},
	{
		"id": "w1-07",
		"world": 1,
		"title": "沉钉",
		"cells": [
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 0,
				"lock": 2,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 6,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 7,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,-1": 2,
			"1,-1": 2,
			"-1,0": 1,
			"0,0": 2,
			"1,0": 1,
			"0,1": 2,
			"-1,1": 3
		}
	},
	{
		"id": "w1-08",
		"world": 1,
		"title": "厚土",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 1,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 1,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 8,
				"cells": [
					"-1,1",
					"0,1",
					"1,1",
					"2,1"
				]
			},
			{
				"id": "r:2:0,2",
				"q": 0,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["0,2", "1,2"]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 7,
				"cells": [
					"0,0",
					"0,1",
					"0,2"
				]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["2,0", "2,1"]
			},
			{
				"id": "s:0:0,0",
				"q": 0,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 2,
				"cells": ["0,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": [
					"2,0",
					"1,1",
					"0,2"
				]
			}
		],
		"rels": [],
		"solution": {
			"0,0": 1,
			"1,0": 3,
			"2,0": 1,
			"-1,1": 1,
			"0,1": 3,
			"1,1": 1,
			"2,1": 3,
			"0,2": 3,
			"1,2": 1
		}
	},
	{
		"id": "w2-01",
		"world": 2,
		"title": "同色",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 1
			},
			{
				"q": 3,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "r:1:1,1",
				"q": 1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 2,
				"cells": ["1,1", "2,1"]
			},
			{
				"id": "r:2:2,2",
				"q": 2,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["2,2", "3,2"]
			},
			{
				"id": "q:2:2,1",
				"q": 2,
				"r": 1,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["2,1", "2,2"]
			}
		],
		"rels": [],
		"solution": {
			"1,0": 2,
			"2,2": 2,
			"0,0": 1,
			"1,1": 1,
			"2,1": 1,
			"3,2": 2
		}
	},
	{
		"id": "w2-02",
		"world": 2,
		"title": "双生",
		"cells": [
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 6,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"-1,0": 2,
			"1,0": 2,
			"1,-1": 3,
			"0,-1": 3,
			"-1,1": 3,
			"0,1": 1
		}
	},
	{
		"id": "w2-03",
		"world": 2,
		"title": "一线",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 1
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 7,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 2,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [],
		"solution": {
			"-1,0": 1,
			"0,1": 1,
			"0,0": 2,
			"1,0": 2,
			"1,-1": 2,
			"0,-1": 1,
			"-1,1": 3
		}
	},
	{
		"id": "w2-04",
		"world": 2,
		"title": "三连",
		"cells": [
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 2,
				"lock": 0,
				"link": 1
			}
		],
		"clues": [
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:2:-1,2",
				"q": -1,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"-1,2",
					"0,2",
					"1,2"
				]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 9,
				"cells": [
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "s:-2:1,1",
				"q": 1,
				"r": 1,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["1,1", "0,2"]
			}
		],
		"rels": [],
		"solution": {
			"1,1": 3,
			"0,0": 3,
			"-1,2": 3,
			"-1,0": 1,
			"1,0": 3,
			"1,2": 3,
			"0,2": 1
		}
	},
	{
		"id": "w2-05",
		"world": 2,
		"title": "交错",
		"cells": [
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 1
			}
		],
		"clues": [
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 6,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			}
		],
		"rels": [],
		"solution": {
			"0,-1": 2,
			"1,0": 2,
			"-1,1": 2,
			"1,-1": 1,
			"-1,0": 3,
			"0,0": 1,
			"0,1": 1
		}
	},
	{
		"id": "w2-06",
		"world": 2,
		"title": "结",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 2
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 2
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 6,
				"cells": [
					"-1,1",
					"0,1",
					"1,1",
					"2,1"
				]
			},
			{
				"id": "r:2:0,2",
				"q": 0,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["0,2", "1,2"]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 7,
				"cells": [
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "s:0:0,0",
				"q": 0,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["0,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:-3:2,1",
				"q": 2,
				"r": 1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["2,1", "1,2"]
			}
		],
		"rels": [],
		"solution": {
			"0,1": 1,
			"2,1": 1,
			"0,0": 2,
			"0,2": 2,
			"1,0": 2,
			"2,0": 3,
			"-1,1": 1,
			"1,1": 3,
			"1,2": 2
		}
	},
	{
		"id": "w2-07",
		"world": 2,
		"title": "对纹",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 2
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 2
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 1
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,0", "1,0"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 10,
				"cells": [
					"-1,1",
					"0,1",
					"1,1",
					"2,1"
				]
			},
			{
				"id": "r:2:0,2",
				"q": 0,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["0,2", "1,2"]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 7,
				"cells": [
					"0,0",
					"0,1",
					"0,2"
				]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": [
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "s:0:0,0",
				"q": 0,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["0,0", "-1,1"]
			}
		],
		"rels": [],
		"solution": {
			"0,1": 3,
			"2,1": 3,
			"1,2": 2,
			"1,0": 2,
			"0,0": 1,
			"1,1": 1,
			"0,2": 3,
			"-1,1": 3
		}
	},
	{
		"id": "w2-08",
		"world": 2,
		"title": "织",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 2
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 2
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 1
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:2:0,2",
				"q": 0,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": [
					"0,2",
					"1,2",
					"2,2"
				]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 8,
				"cells": [
					"1,-1",
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,-1", "0,0"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 6,
				"cells": [
					"2,0",
					"1,1",
					"0,2"
				]
			}
		],
		"rels": [],
		"solution": {
			"1,0": 2,
			"1,2": 2,
			"2,0": 2,
			"0,0": 2,
			"1,1": 3,
			"0,2": 1,
			"2,2": 1,
			"1,-1": 1
		}
	},
	{
		"id": "w3-01",
		"world": 3,
		"title": "轻重",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["1,0", "0,1"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["0,-1", "-1,0"]
			}
		],
		"rels": [{
			"a": "1,0",
			"b": "1,-1",
			"op": ">"
		}, {
			"a": "0,0",
			"b": "1,-1",
			"op": ">"
		}],
		"solution": {
			"0,0": 2,
			"1,0": 3,
			"1,-1": 1,
			"0,-1": 2,
			"-1,0": 2,
			"-1,1": 1,
			"0,1": 2
		}
	},
	{
		"id": "w3-02",
		"world": 3,
		"title": "等号",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:2:1,2",
				"q": 1,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["1,2", "2,2"]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 8,
				"cells": [
					"2,0",
					"2,1",
					"2,2"
				]
			},
			{
				"id": "s:-3:2,1",
				"q": 2,
				"r": 1,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["2,1", "1,2"]
			}
		],
		"rels": [{
			"a": "0,0",
			"b": "1,0",
			"op": "<"
		}, {
			"a": "1,0",
			"b": "2,0",
			"op": "="
		}],
		"solution": {
			"0,0": 1,
			"1,0": 3,
			"2,0": 3,
			"2,1": 2,
			"2,2": 3,
			"1,2": 2
		}
	},
	{
		"id": "w3-03",
		"world": 3,
		"title": "偏斜",
		"cells": [
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 3,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:1:0,1",
				"q": 0,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 6,
				"cells": [
					"0,1",
					"1,1",
					"2,1",
					"3,1"
				]
			},
			{
				"id": "r:0:1,0",
				"q": 1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["1,0", "2,0"]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "1,1"]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 5,
				"cells": [
					"2,0",
					"2,1",
					"2,2"
				]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 4,
				"cells": ["1,0", "0,1"]
			}
		],
		"rels": [{
			"a": "1,1",
			"b": "1,0",
			"op": "<"
		}, {
			"a": "1,1",
			"b": "2,1",
			"op": "<"
		}],
		"solution": {
			"0,1": 2,
			"1,1": 1,
			"2,1": 2,
			"3,1": 1,
			"1,0": 2,
			"2,0": 1,
			"2,2": 2
		}
	},
	{
		"id": "w3-04",
		"world": 3,
		"title": "权衡",
		"cells": [
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:-1:0,-1",
				"q": 0,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["0,-1", "1,-1"]
			},
			{
				"id": "r:0:-1,0",
				"q": -1,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": [
					"-1,0",
					"0,0",
					"1,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 5,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:0:0,-1",
				"q": 0,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 6,
				"cells": [
					"0,-1",
					"0,0",
					"0,1"
				]
			},
			{
				"id": "q:-1:-1,0",
				"q": -1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["-1,0", "-1,1"]
			},
			{
				"id": "s:-1:1,0",
				"q": 1,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["1,0", "0,1"]
			}
		],
		"rels": [
			{
				"a": "1,0",
				"b": "1,-1",
				"op": "<"
			},
			{
				"a": "0,0",
				"b": "0,1",
				"op": ">"
			},
			{
				"a": "0,-1",
				"b": "1,-1",
				"op": "<"
			}
		],
		"solution": {
			"0,-1": 1,
			"-1,0": 1,
			"0,0": 3,
			"1,0": 1,
			"-1,1": 3,
			"0,1": 2,
			"1,-1": 2
		}
	},
	{
		"id": "w3-05",
		"world": 3,
		"title": "取中",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 8,
				"cells": [
					"-1,1",
					"0,1",
					"1,1",
					"2,1"
				]
			},
			{
				"id": "r:2:0,2",
				"q": 0,
				"r": 2,
				"dq": 1,
				"dr": 0,
				"sum": 4,
				"cells": ["0,2", "1,2"]
			},
			{
				"id": "q:1:1,0",
				"q": 1,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 8,
				"cells": [
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "q:2:2,0",
				"q": 2,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 3,
				"cells": ["2,0", "2,1"]
			},
			{
				"id": "s:0:0,0",
				"q": 0,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": ["0,0", "-1,1"]
			}
		],
		"rels": [
			{
				"a": "-1,1",
				"b": "0,1",
				"op": "<"
			},
			{
				"a": "2,0",
				"b": "2,1",
				"op": ">"
			},
			{
				"a": "1,1",
				"b": "0,2",
				"op": ">"
			}
		],
		"solution": {
			"0,0": 2,
			"1,0": 3,
			"2,0": 2,
			"-1,1": 1,
			"0,1": 3,
			"1,1": 3,
			"2,1": 1,
			"0,2": 2,
			"1,2": 2
		}
	},
	{
		"id": "w3-06",
		"world": 3,
		"title": "两边",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 3,
				"r": 0,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "r:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 8,
				"cells": [
					"0,0",
					"1,0",
					"2,0",
					"3,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "r:-1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 1,
				"dr": 0,
				"sum": 3,
				"cells": ["1,-1", "2,-1"]
			},
			{
				"id": "q:0:0,0",
				"q": 0,
				"r": 0,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["0,0", "0,1"]
			},
			{
				"id": "q:2:2,-1",
				"q": 2,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 4,
				"cells": ["2,-1", "2,0"]
			}
		],
		"rels": [
			{
				"a": "0,0",
				"b": "-1,1",
				"op": ">"
			},
			{
				"a": "0,0",
				"b": "1,0",
				"op": ">"
			},
			{
				"a": "2,0",
				"b": "3,0",
				"op": ">"
			}
		],
		"solution": {
			"0,0": 3,
			"2,0": 3,
			"1,0": 1,
			"0,1": 1,
			"-1,1": 2,
			"1,-1": 2,
			"2,-1": 1,
			"3,0": 1
		}
	},
	{
		"id": "w3-07",
		"world": 3,
		"title": "细较",
		"cells": [
			{
				"q": -2,
				"r": 0,
				"lock": 0,
				"link": 1
			},
			{
				"q": -1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 0,
				"lock": 1,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": -1,
				"r": 1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": -1,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 1
			}
		],
		"clues": [
			{
				"id": "r:0:-2,0",
				"q": -2,
				"r": 0,
				"dq": 1,
				"dr": 0,
				"sum": 7,
				"cells": [
					"-2,0",
					"-1,0",
					"0,0",
					"1,0",
					"2,0"
				]
			},
			{
				"id": "r:1:-1,1",
				"q": -1,
				"r": 1,
				"dq": 1,
				"dr": 0,
				"sum": 2,
				"cells": ["-1,1", "0,1"]
			},
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 2,
				"cells": ["1,-1", "1,0"]
			},
			{
				"id": "s:1:0,-1",
				"q": 0,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["0,-1", "-1,0"]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 3,
				"cells": [
					"1,-1",
					"0,0",
					"-1,1"
				]
			}
		],
		"rels": [
			{
				"a": "0,0",
				"b": "-1,1",
				"op": "="
			},
			{
				"a": "-1,0",
				"b": "0,-1",
				"op": ">"
			},
			{
				"a": "0,1",
				"b": "-1,1",
				"op": "="
			}
		],
		"solution": {
			"1,-1": 1,
			"-2,0": 1,
			"-1,0": 3,
			"0,0": 1,
			"1,0": 1,
			"2,0": 1,
			"0,1": 1,
			"-1,1": 1,
			"0,-1": 2
		}
	},
	{
		"id": "w3-08",
		"world": 3,
		"title": "定盘",
		"cells": [
			{
				"q": 0,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 1,
				"r": 0,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 0,
				"lock": 2,
				"link": 0
			},
			{
				"q": 1,
				"r": 1,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 0,
				"r": 2,
				"lock": 0,
				"link": 0
			},
			{
				"q": 2,
				"r": 2,
				"lock": 0,
				"link": 1
			},
			{
				"q": 1,
				"r": -1,
				"lock": 0,
				"link": 0
			}
		],
		"clues": [
			{
				"id": "q:1:1,-1",
				"q": 1,
				"r": -1,
				"dq": 0,
				"dr": 1,
				"sum": 11,
				"cells": [
					"1,-1",
					"1,0",
					"1,1",
					"1,2"
				]
			},
			{
				"id": "s:0:1,-1",
				"q": 1,
				"r": -1,
				"dq": -1,
				"dr": 1,
				"sum": 5,
				"cells": ["1,-1", "0,0"]
			},
			{
				"id": "s:-2:2,0",
				"q": 2,
				"r": 0,
				"dq": -1,
				"dr": 1,
				"sum": 8,
				"cells": [
					"2,0",
					"1,1",
					"0,2"
				]
			}
		],
		"rels": [
			{
				"a": "0,0",
				"b": "1,-1",
				"op": ">"
			},
			{
				"a": "1,0",
				"b": "1,1",
				"op": "="
			},
			{
				"a": "1,0",
				"b": "1,-1",
				"op": ">"
			}
		],
		"solution": {
			"2,2": 3,
			"1,1": 3,
			"0,0": 3,
			"1,0": 3,
			"2,0": 2,
			"1,2": 3,
			"0,2": 3,
			"1,-1": 2
		}
	}
];
var STORAGE_KEY = "hive-sum-save-v1";
function defaultSave() {
	return {
		version: 1,
		cleared: [],
		drafts: {},
		hints: {},
		muted: false
	};
}
function loadSave() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return defaultSave();
		const parsed = JSON.parse(raw);
		return {
			version: 1,
			cleared: Array.isArray(parsed.cleared) ? parsed.cleared.filter((id) => typeof id === "string") : [],
			drafts: parsed.drafts && typeof parsed.drafts === "object" ? parsed.drafts : {},
			hints: parsed.hints && typeof parsed.hints === "object" ? parsed.hints : {},
			muted: Boolean(parsed.muted)
		};
	} catch {
		return defaultSave();
	}
}
function writeSave(save) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
	} catch {}
}
var HINTS = 3;
var LOGO = {
	id: "logo",
	world: 0,
	title: "标",
	cells: [
		{
			q: 0,
			r: 0,
			lock: 0,
			link: 0
		},
		{
			q: 1,
			r: 0,
			lock: 0,
			link: 0
		},
		{
			q: 0,
			r: 1,
			lock: 0,
			link: 0
		}
	],
	clues: [],
	rels: [],
	solution: {}
};
var LOGO_DOTS = {
	"0,0": 1,
	"1,0": 2,
	"0,1": 3
};
var RULES = [
	"点按格子，在一点、两点、三点之间轮换，再点一次清空。右键或长按方向可往回减。",
	"箭头里的数字，是那条直线上所有点数之和。刚好时箭头变玉色，超出则变朱色。",
	"斜纹石格已经刻好。同色描边的格子绑在同一根丝线上，改一个，其余一起变。",
	"两格之间的 <、>、= 也要成立。每条线都成立，且没有空格，这一盘才算点齐。"
];
function levelById(id) {
	return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}
function HiveGame() {
	const [screen, setScreen] = (0, import_react.useState)("title");
	const [save, setSave] = (0, import_react.useState)(defaultSave);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [levelId, setLevelId] = (0, import_react.useState)(LEVELS[0].id);
	const [values, setValues] = (0, import_react.useState)(() => emptyValues(LEVELS[0]));
	const [history, setHistory] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [showWin, setShowWin] = (0, import_react.useState)(false);
	const level = levelById(levelId);
	const world = WORLDS[level.world] ?? WORLDS[0];
	const report = evaluate(level, values);
	const index = LEVELS.findIndex((item) => item.id === level.id);
	const nextLevel = LEVELS[index + 1];
	const hintsUsed = save.hints[level.id] ?? 0;
	const valuesRef = (0, import_react.useRef)(values);
	valuesRef.current = values;
	(0, import_react.useEffect)(() => {
		setSave(loadSave());
		setReady(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		const timer = window.setTimeout(() => writeSave(save), 180);
		const flush = () => writeSave(save);
		document.addEventListener("visibilitychange", flush);
		window.addEventListener("pagehide", flush);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", flush);
			window.removeEventListener("pagehide", flush);
		};
	}, [save, ready]);
	(0, import_react.useEffect)(() => {
		if (!report.won) {
			setShowWin(false);
			return;
		}
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const timer = window.setTimeout(() => setShowWin(true), reduced ? 0 : 360);
		return () => window.clearTimeout(timer);
	}, [report.won, level.id]);
	(0, import_react.useEffect)(() => {
		if (screen !== "play" || !ready) return;
		setSave((prev) => {
			if (report.won) {
				const drafts = { ...prev.drafts };
				delete drafts[level.id];
				const cleared = prev.cleared.includes(level.id) ? prev.cleared : [...prev.cleared, level.id];
				return {
					...prev,
					drafts,
					cleared
				};
			}
			return {
				...prev,
				drafts: {
					...prev.drafts,
					[level.id]: values
				}
			};
		});
	}, [
		values,
		report.won,
		level.id,
		screen,
		ready
	]);
	(0, import_react.useEffect)(() => {
		if (screen !== "play") return;
		const onKey = (event) => {
			if (help || showWin) return;
			if (event.key === "Escape") {
				setScreen("map");
				return;
			}
			if (event.key === "z" || event.key === "Z" || event.key === "u" || event.key === "U") {
				event.preventDefault();
				undo();
				return;
			}
			if (!selected) {
				if ([
					"ArrowUp",
					"ArrowDown",
					"ArrowLeft",
					"ArrowRight"
				].includes(event.key)) {
					const first = level.cells.find((cell) => !cell.lock) ?? level.cells[0];
					setSelected(keyOf(first.q, first.r));
				}
				return;
			}
			if (event.key === "1" || event.key === "2" || event.key === "3" || event.key === "0" || event.key === "Backspace") {
				event.preventDefault();
				const nextValue = event.key === "Backspace" || event.key === "0" ? 0 : Number(event.key);
				commit((current) => writeCell(level, current, selected, nextValue));
				return;
			}
			if (event.key in {
				ArrowUp: 1,
				ArrowDown: 1,
				ArrowLeft: 1,
				ArrowRight: 1
			}) {
				event.preventDefault();
				const next = stepSelection(level, selected, event.key);
				if (next) setSelected(next);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		screen,
		help,
		showWin,
		selected,
		values,
		level,
		history,
		save.muted
	]);
	const clearedCount = save.cleared.length;
	const resume = (0, import_react.useMemo)(() => LEVELS.find((item) => !save.cleared.includes(item.id)) ?? null, [save.cleared]);
	function commit(recipe) {
		const current = valuesRef.current;
		const next = recipe(current);
		if (next === current) return;
		valuesRef.current = next;
		setHistory((stack) => [...stack, current].slice(-80));
		setValues(next);
		const before = evaluate(level, current);
		const after = evaluate(level, next);
		if (!before.won && after.won) playCue("win", save.muted);
		else if (after.clues.some((clue, i) => clue.tone === "over" && before.clues[i]?.tone !== "over")) playCue("over", save.muted);
		else if (after.met > before.met) playCue("met", save.muted);
		else playCue("tap", save.muted);
	}
	function undo() {
		setHistory((stack) => {
			if (!stack.length) return stack;
			valuesRef.current = stack[stack.length - 1];
			setValues(stack[stack.length - 1]);
			return stack.slice(0, -1);
		});
	}
	function openLevel(id) {
		const seeded = sanitizeDraft(levelById(id), save.cleared.includes(id) ? void 0 : save.drafts[id]);
		valuesRef.current = seeded;
		setLevelId(id);
		setValues(seeded);
		setHistory([]);
		setSelected(null);
		setShowWin(false);
		setScreen("play");
		unlockAudio();
	}
	function cycle(k, dir) {
		commit((current) => cycleCell(level, current, k, dir));
	}
	function resetLevel() {
		commit((current) => {
			const blank = emptyValues(level);
			return level.cells.every((cell) => (current[keyOf(cell.q, cell.r)] ?? 0) === blank[keyOf(cell.q, cell.r)]) ? current : blank;
		});
	}
	function giveHint() {
		if (hintsUsed >= HINTS || report.won) return;
		const target = hintTarget(level, values);
		if (!target) return;
		setSelected(target);
		commit((current) => applyHint(level, current, hintTarget(level, current) ?? target));
		setSave((prev) => ({
			...prev,
			hints: {
				...prev.hints,
				[level.id]: (prev.hints[level.id] ?? 0) + 1
			}
		}));
	}
	function toggleMute() {
		unlockAudio();
		setSave((prev) => ({
			...prev,
			muted: !prev.muted
		}));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "hive-shell",
		children: [
			screen === "title" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Title, {
				ready,
				cleared: clearedCount,
				total: LEVELS.length,
				resume,
				onPlay: () => resume ? openLevel(resume.id) : setScreen("map"),
				onMap: () => {
					unlockAudio();
					setScreen("map");
				},
				onHelp: () => setHelp(true)
			}) : null,
			screen === "map" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
				save,
				onBack: () => setScreen("title"),
				onOpen: openLevel,
				onHelp: () => setHelp(true)
			}) : null,
			screen === "play" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "hive-play",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "hive-top safe-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hive-icon",
								onClick: () => setScreen("map"),
								"aria-label": "返回地图",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "hive-kicker",
									children: [
										world.name,
										" · ",
										index + 1,
										"/",
										LEVELS.length
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "hive-level-title",
									children: level.title
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hive-icon",
								onClick: toggleMute,
								"aria-label": save.muted ? "打开声音" : "静音",
								"aria-pressed": save.muted,
								children: save.muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hive-rule",
						children: world.rule
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hive-stage",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiveBoard, {
							level,
							values,
							selected,
							onSelect: setSelected,
							onCycle: cycle
						}), showWin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinCard, {
							level,
							last: !nextLevel,
							onNext: () => nextLevel && openLevel(nextLevel.id),
							onMap: () => setScreen("map")
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hive-status",
						"aria-live": "polite",
						children: report.won ? `${level.title} 点齐了` : `${report.met} / ${report.total} 条线成立`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "hive-actions safe-bottom",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "hive-btn-ghost",
								onClick: undo,
								disabled: !history.length,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {}), "撤销"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "hive-btn-ghost",
								onClick: resetLevel,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {}), "重来"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "hive-btn-ghost",
								onClick: giveHint,
								disabled: hintsUsed >= HINTS || report.won,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, {}),
									"提示 ",
									HINTS - hintsUsed
								]
							})
						]
					})
				]
			}) : null,
			help ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Help, { onClose: () => setHelp(false) }) : null
		]
	});
}
function Title({ ready, cleared, total, resume, onPlay, onMap, onHelp }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "hive-title-screen safe-top safe-bottom",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hive-kicker",
				children: "灯下纸上"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hive-emblem",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiveBoard, {
					level: LOGO,
					values: LOGO_DOTS,
					selected: null,
					interactive: false
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "hive-wordmark",
				children: "蜂巢点算"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hive-deck",
				children: "把一点、两点或三点放进六角格，让每条箭头上的和数刚好成立。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hive-title-actions",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hive-btn",
						onClick: onPlay,
						children: ready && cleared >= total ? "再走一遍" : cleared > 0 ? "继续点算" : "开始点算"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hive-btn-ghost",
						onClick: onMap,
						children: "选择关卡"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hive-text-btn",
						onClick: onHelp,
						children: "怎么玩"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hive-progress",
				children: ready ? `已点齐 ${cleared} / ${total}` : "正在展开纸页"
			})
		]
	});
}
function MapScreen({ save, onBack, onOpen, onHelp }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "hive-map safe-top safe-bottom",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "hive-top",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "hive-icon",
					onClick: onBack,
					"aria-label": "返回",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hive-kicker",
						children: "四境"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "hive-level-title",
						children: "选择关卡"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "hive-text-btn",
					onClick: onHelp,
					children: "怎么玩"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hive-map-scroll",
			children: WORLDS.map((world) => {
				const levels = LEVELS.filter((level) => level.world === world.id);
				const done = levels.filter((level) => save.cleared.includes(level.id)).length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "hive-world",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hive-world-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: world.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								done,
								"/",
								levels.length
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hive-rule",
							children: world.rule
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "hive-hex-grid",
							children: levels.map((level) => {
								const index = LEVELS.findIndex((item) => item.id === level.id);
								const unlocked = index === 0 || save.cleared.includes(LEVELS[index - 1].id);
								const cleared = save.cleared.includes(level.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `hive-node hive-node-${cleared ? "cleared" : unlocked ? "open" : "locked"}`,
									disabled: !unlocked,
									onClick: () => onOpen(level.id),
									"aria-label": `${world.name} ${level.title}${cleared ? "，已点齐" : unlocked ? "" : "，未解锁"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hive-node-index",
										children: index + 1
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hive-node-name",
										children: level.title
									})]
								}) }, level.id);
							})
						})
					]
				}, world.id);
			})
		})]
	});
}
function WinCard({ level, last, onNext, onMap }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hive-win",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "win-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hive-win-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hive-kicker hive-kicker-ink",
					children: last ? "四境点齐" : "这一盘点齐了"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "win-title",
					children: level.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: last ? "灯还亮着。可以从晨露再走一遍。" : "箭头都成立了。下一张纸已经铺好。" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hive-win-actions",
					children: [last ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hive-btn",
						onClick: onNext,
						children: "下一关"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: last ? "hive-btn" : "hive-btn-ghost hive-btn-on-paper",
						onClick: onMap,
						children: "回到地图"
					})]
				})
			]
		})
	});
}
function Help({ onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hive-win",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "help-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hive-win-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hive-kicker hive-kicker-ink",
					children: "规则"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "help-title",
					children: "怎么点算"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "hive-rules",
					children: RULES.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: rule }, rule))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "hive-btn",
					onClick: onClose,
					children: "知道了"
				})
			]
		})
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiveGame, {});
}
//#endregion
export { Home as component };
