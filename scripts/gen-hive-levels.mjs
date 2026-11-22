/**
 * Builds original hex-sum levels (unique solution each) into src/game/levels.ts.
 * Run: node scripts/gen-hive-levels.mjs
 */
import { writeFileSync } from "node:fs";

const TITLES = [
  ["初芽", "并蒂", "折枝", "小环", "花心", "弯钩", "双叶", "晨篱"],
  ["刻痕", "石芽", "锚点", "残碑", "嵌星", "石环", "沉钉", "厚土"],
  ["同色", "双生", "一线", "三连", "交错", "结", "对纹", "织"],
  ["轻重", "等号", "偏斜", "权衡", "取中", "两边", "细较", "定盘"],
];

const WORLDS = [
  { id: 0, name: "晨露", rule: "直线上的点数之和要等于箭头" },
  { id: 1, name: "石刻", rule: "斜纹石格已经刻好，不能更改" },
  { id: 2, name: "丝线", rule: "同色描边的格子，数字永远相同" },
  { id: 3, name: "天平", rule: "格与格之间的 < > = 也要成立" },
];

const SHAPES = {
  tri: [[0, 0], [1, 0], [0, 1]],
  kite: [[0, 0], [1, 0], [0, 1], [1, -1]],
  chev: [[0, 0], [1, 0], [2, 0], [1, 1]],
  cross: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]],
  wave: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  ring: [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]],
  flower: [[0, 0], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]],
  hook: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2]],
  arc: [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]],
  snake: [[-1, 0], [0, 0], [1, 0], [1, 1], [1, 2], [0, 2], [-1, 2]],
  boat: [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 0], [2, 2]],
  peak: [[0, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, -1]],
  diamond: [[0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [-1, 1]],
  heavy: [[0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]],
  claw: [[0, 0], [1, 0], [2, 0], [0, 1], [-1, 1], [1, -1], [2, -1], [3, 0]],
  wide: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 1], [-1, 1], [0, -1], [1, -1]],
  ladder: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [-1, 1], [2, 1]],
  fork: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [0, 2], [2, 2], [1, -1]],
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const key = (q, r) => `${q},${r}`;
const parse = (k) => {
  const [q, r] = k.split(",").map(Number);
  return { q, r };
};

function dist(a, b) {
  return (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;
}

function connected(cells) {
  if (!cells.length) return false;
  const set = new Set(cells.map(([q, r]) => key(q, r)));
  const seen = new Set([key(cells[0][0], cells[0][1])]);
  const stack = [cells[0]];
  const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  while (stack.length) {
    const [q, r] = stack.pop();
    for (const [dq, dr] of dirs) {
      const k = key(q + dq, r + dr);
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push([q + dq, r + dr]);
      }
    }
  }
  return seen.size === cells.length;
}

function runsOf(cells) {
  const list = cells.map(([q, r]) => ({ q, r }));
  const axes = [
    { name: "r", keyOf: (c) => c.r, sort: (c) => c.q },
    { name: "q", keyOf: (c) => c.q, sort: (c) => c.r },
    { name: "s", keyOf: (c) => -c.q - c.r, sort: (c) => c.q },
  ];
  const result = [];
  for (const axis of axes) {
    const groups = new Map();
    for (const c of list) {
      const k = axis.keyOf(c);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c);
    }
    for (const [k, arr] of groups) {
      arr.sort((a, b) => axis.sort(a) - axis.sort(b));
      let chunk = [arr[0]];
      const flush = () => {
        if (chunk.length >= 2) result.push({ axis: axis.name, key: k, cells: chunk });
      };
      for (let i = 1; i < arr.length; i++) {
        if (axis.sort(arr[i]) === axis.sort(arr[i - 1]) + 1) chunk.push(arr[i]);
        else {
          flush();
          chunk = [arr[i]];
        }
      }
      flush();
    }
  }
  return result;
}

function orient(chunk, solution) {
  const score = (c) => c.r * 100 + c.q;
  const ordered = score(chunk[0]) <= score(chunk[chunk.length - 1]) ? chunk : [...chunk].reverse();
  const end = ordered[0];
  const next = ordered[1];
  const cells = ordered.map((c) => key(c.q, c.r));
  return {
    q: end.q,
    r: end.r,
    dq: next.q - end.q,
    dr: next.r - end.r,
    cells,
    sum: cells.reduce((s, k) => s + solution[k], 0),
    axis: "",
  };
}

function countSolutions(cellKeys, clues, rels, preset, groups, limit = 2) {
  const order = groups
    .map((g, i) => ({ g, i, w: clues.filter((c) => c.cells.some((k) => g.includes(k))).length }))
    .sort((a, b) => b.w - a.w)
    .map((x) => x.g);

  let count = 0;
  let nodes = 0;
  const CAP = 220000;
  const values = { ...preset };

  const clueOk = () => {
    for (const clue of clues) {
      let known = 0;
      let unknown = 0;
      for (const k of clue.cells) {
        if (values[k] == null) unknown++;
        else known += values[k];
      }
      const min = known + unknown;
      const max = known + 3 * unknown;
      if (clue.sum < min || clue.sum > max) return false;
    }
    return true;
  };

  const relOk = () => {
    for (const rel of rels) {
      const av = values[rel.a];
      const bv = values[rel.b];
      if (av == null && bv == null) continue;
      const domainOk = (known, otherIsA) => {
        return [1, 2, 3].some((v) => {
          const a = otherIsA ? v : known;
          const b = otherIsA ? known : v;
          if (rel.op === "<") return a < b;
          if (rel.op === ">") return a > b;
          return a === b;
        });
      };
      if (av == null) {
        if (!domainOk(bv, true)) return false;
        continue;
      }
      if (bv == null) {
        if (!domainOk(av, false)) return false;
        continue;
      }
      if (rel.op === "<" && !(av < bv)) return false;
      if (rel.op === ">" && !(av > bv)) return false;
      if (rel.op === "=" && av !== bv) return false;
    }
    return true;
  };

  const bt = (i) => {
    if (count >= limit || nodes > CAP) return;
    nodes++;
    if (i === order.length) {
      count++;
      return;
    }
    const g = order[i];
    for (let v = 1; v <= 3; v++) {
      for (const k of g) values[k] = v;
      if (clueOk() && relOk()) bt(i + 1);
      for (const k of g) delete values[k];
      if (count >= limit || nodes > CAP) return;
    }
  };

  bt(0);
  if (nodes > CAP && count < 2) return -1;
  return count;
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickGroups(cells, spec, rng) {
  const objs = cells.map(([q, r]) => ({ q, r }));
  const groups = [];
  const used = new Set();
  const sizes = spec.groupSizes ?? [];
  for (const size of sizes) {
    let chosen = null;
    for (let attempt = 0; attempt < 40 && !chosen; attempt++) {
      const pool = shuffle(objs.filter((c) => !used.has(key(c.q, c.r))), rng);
      const take = [];
      for (const c of pool) {
        if (take.length === 0) {
          take.push(c);
          continue;
        }
        const ok = take.every((t) => dist(t, c) >= 2);
        if (ok) take.push(c);
        if (take.length === size) break;
      }
      if (take.length === size) chosen = take;
    }
    if (!chosen) return null;
    const keys = chosen.map((c) => key(c.q, c.r));
    keys.forEach((k) => used.add(k));
    groups.push(keys);
  }
  return { groups, used };
}

function randomSolution(cells, groups, rng) {
  const sol = {};
  const seen = new Set();
  for (const g of groups) {
    const v = 1 + Math.floor(rng() * 3);
    for (const k of g) sol[k] = v;
    g.forEach((k) => seen.add(k));
  }
  for (const [q, r] of cells) {
    const k = key(q, r);
    if (!seen.has(k)) sol[k] = 1 + Math.floor(rng() * 3);
  }
  return sol;
}

function adjacentPairs(cells) {
  const objs = cells.map(([q, r]) => ({ q, r, k: key(q, r) }));
  const pairs = [];
  for (let i = 0; i < objs.length; i++) {
    for (let j = i + 1; j < objs.length; j++) {
      if (dist(objs[i], objs[j]) === 1) pairs.push([objs[i].k, objs[j].k]);
    }
  }
  return pairs;
}

function tryMake(cells, world, rng, spec) {
  if (!connected(cells)) return null;
  const picked = pickGroups(cells, spec, rng);
  if (!picked) return null;
  const { groups } = picked;
  const sol = spec.solution ?? randomSolution(cells, groups, rng);
  if (new Set(Object.values(sol)).size < 2) return null;

  const linkOf = new Map();
  groups.forEach((g, i) => g.forEach((k) => linkOf.set(k, i + 1)));

  const lockKeys = [];
  if (spec.lockCount) {
    const pool = shuffle(
      cells.map(([q, r]) => key(q, r)).filter((k) => !linkOf.has(k)),
      rng,
    );
    if (pool.length < spec.lockCount) return null;
    lockKeys.push(...pool.slice(0, spec.lockCount));
  }

  const preset = {};
  for (const k of lockKeys) preset[k] = sol[k];

  const freeGroups = [
    ...groups.map((g) => g),
    ...cells
      .map(([q, r]) => key(q, r))
      .filter((k) => !linkOf.has(k) && preset[k] == null)
      .map((k) => [k]),
  ];

  const allRuns = runsOf(cells);
  let clues = allRuns.map((run) => {
    const o = orient(run.cells, sol);
    o.axis = run.axis;
    o.id = `${run.axis}:${run.key}:${o.q},${o.r}`;
    return o;
  });

  const rels = [];
  if (spec.relCount) {
    const pairs = shuffle(adjacentPairs(cells), rng);
    for (const [a, b] of pairs) {
      if (rels.length >= spec.relCount) break;
      if (linkOf.get(a) && linkOf.get(a) === linkOf.get(b)) continue;
      const av = sol[a];
      const bv = sol[b];
      let op = "=";
      if (av < bv) op = "<";
      else if (av > bv) op = ">";
      else if (rng() > 0.45) continue;
      rels.push({ a, b, op });
    }
    if (rels.length < spec.relCount) return null;
  }

  const cellKeys = cells.map(([q, r]) => key(q, r));
  const total = countSolutions(cellKeys, clues, rels, preset, freeGroups, 2);
  if (total !== 1) return null;

  const target = spec.keepAll ? clues.length : Math.max(2, spec.clueTarget(clues.length, cells.length));
  if (!spec.keepAll) {
    const order = shuffle(clues, rng);
    let kept = [...clues];
    for (const drop of order) {
      if (kept.length <= target) break;
      const trial = kept.filter((c) => c !== drop);
      const n = countSolutions(cellKeys, trial, rels, preset, freeGroups, 2);
      if (n === 1) kept = trial;
    }
    clues = kept;
  }

  if (countSolutions(cellKeys, clues, rels, preset, freeGroups, 2) !== 1) return null;

  const openCount = cells.length - lockKeys.length;
  const score =
    openCount * 5 +
    cells.length +
    groups.reduce((s, g) => s + g.length, 0) * 2 +
    rels.length * 3 -
    clues.length * 2;

  return {
    world,
    score,
    cells: cells.map(([q, r]) => {
      const k = key(q, r);
      return { q, r, lock: preset[k] ?? 0, link: linkOf.get(k) ?? 0 };
    }),
    clues: clues.map(({ id, q, r, dq, dr, sum, cells: cs }) => ({
      id,
      q,
      r,
      dq,
      dr,
      sum,
      cells: cs,
    })),
    rels,
    solution: sol,
  };
}

function specFor(world, cells, rng, slot) {
  const n = cells.length;
  if (world === 0) {
    const drop = n >= 6 ? 1 : 0;
    return {
      lockCount: 0,
      groupSizes: [],
      relCount: 0,
      keepAll: drop === 0,
      clueTarget: (c) => Math.max(3, c - drop),
    };
  }
  if (world === 1) {
    return {
      lockCount: n >= 8 ? 2 : 1,
      groupSizes: [],
      relCount: 0,
      keepAll: false,
      clueTarget: (c) => Math.max(3, Math.ceil(c * (slot < 4 ? 0.85 : 0.7))),
    };
  }
  if (world === 2) {
    const groupSizes = n >= 8 && slot >= 4 ? [2, 2] : n >= 7 && slot >= 3 ? [3] : [2];
    return {
      lockCount: 0,
      groupSizes,
      relCount: 0,
      keepAll: false,
      clueTarget: (c) => Math.max(3, Math.ceil(c * (slot < 4 ? 0.8 : 0.62))),
    };
  }
  const groupSizes = slot >= 5 && n >= 8 ? [2] : [];
  return {
    lockCount: slot >= 6 ? 1 : 0,
    groupSizes,
    relCount: slot < 3 ? 2 : 3,
    keepAll: false,
    clueTarget: (c) => Math.max(2, Math.ceil(c * (slot < 4 ? 0.62 : 0.48))),
  };
}

const PLAN = {
  0: ["kite", "chev", "cross", "wave", "ring", "flower", "arc"],
  1: ["cross", "wave", "ring", "flower", "hook", "boat", "diamond", "heavy"],
  2: ["wave", "ring", "flower", "snake", "diamond", "heavy", "ladder", "fork"],
  3: ["flower", "hook", "boat", "peak", "heavy", "claw", "wide", "fork"],
};

function makeOne(world, shapeName, rng, slot) {
  const fallbacks = [shapeName, ...PLAN[world], ...Object.keys(SHAPES)];
  const tried = new Set();
  for (const name of fallbacks) {
    if (tried.has(name)) continue;
    tried.add(name);
    const cells = SHAPES[name];
    for (let attempt = 0; attempt < 36; attempt++) {
      const spec = specFor(world, cells, rng, slot);
      const level = tryMake(cells, world, rng, spec);
      if (level) {
        level.shape = name;
        return level;
      }
    }
  }
  throw new Error(`failed world ${world} slot ${slot} shape ${shapeName}`);
}

function forcedTutorial() {
  const cells = [[0, 0], [1, 0], [0, 1]];
  const solution = { "0,0": 1, "1,0": 2, "0,1": 3 };
  const rng = mulberry32(1);
  const level = tryMake(cells, 0, rng, {
    lockCount: 0,
    groupSizes: [],
    relCount: 0,
    keepAll: true,
    clueTarget: (c) => c,
    solution,
  });
  if (!level) throw new Error("tutorial failed");
  level.shape = "tri";
  level.score = -100;
  return level;
}

const rng = mulberry32(0x6e6574);
const levels = [];
const tutorial = forcedTutorial();
for (let world = 0; world < 4; world++) {
  const batch = world === 0 ? [tutorial] : [];
  const plan = PLAN[world];
  for (let slot = 0; slot < plan.length; slot++) {
    batch.push(makeOne(world, plan[slot], rng, slot + (world === 0 ? 1 : 0)));
  }
  batch.forEach((level, i) => {
    levels.push({
      id: `w${world}-${String(i + 1).padStart(2, "0")}`,
      world,
      title: TITLES[world][i],
      shape: level.shape,
      cells: level.cells,
      clues: level.clues,
      rels: level.rels,
      solution: level.solution,
    });
  });
}

// Final audit
for (const level of levels) {
  const cellKeys = level.cells.map((c) => key(c.q, c.r));
  const preset = {};
  const linkGroups = new Map();
  for (const c of level.cells) {
    const k = key(c.q, c.r);
    if (c.lock) preset[k] = c.lock;
    if (c.link) {
      if (!linkGroups.has(c.link)) linkGroups.set(c.link, []);
      linkGroups.get(c.link).push(k);
    }
  }
  const grouped = new Set([...linkGroups.values()].flat());
  const free = [
    ...linkGroups.values(),
    ...cellKeys.filter((k) => !grouped.has(k) && preset[k] == null).map((k) => [k]),
  ];
  for (const clue of level.clues) {
    const sum = clue.cells.reduce((s, k) => s + level.solution[k], 0);
    if (sum !== clue.sum) throw new Error(`sum mismatch ${level.id} ${clue.id}`);
  }
  for (const rel of level.rels) {
    const a = level.solution[rel.a];
    const b = level.solution[rel.b];
    const ok = rel.op === "<" ? a < b : rel.op === ">" ? a > b : a === b;
    if (!ok) throw new Error(`rel mismatch ${level.id}`);
  }
  const n = countSolutions(cellKeys, level.clues, level.rels, preset, free, 2);
  if (n !== 1) throw new Error(`${level.id} solutions=${n}`);
}

const body = `/* Generated by scripts/gen-hive-levels.mjs — do not hand-edit. */
import type { Level } from "./model";

export const WORLDS = ${JSON.stringify(WORLDS, null, 2)} as const;

export const LEVELS: Level[] = ${JSON.stringify(
  levels.map(({ shape: _shape, ...rest }) => rest),
  null,
  2,
)};
`;

writeFileSync(new URL("../src/game/levels.ts", import.meta.url), body);
console.log(
  levels
    .map(
      (l) =>
        `${l.id} ${l.title} ${l.shape} cells=${l.cells.length} clues=${l.clues.length} locks=${l.cells.filter((c) => c.lock).length} links=${new Set(l.cells.map((c) => c.link).filter(Boolean)).size} rels=${l.rels.length}`,
    )
    .join("\n"),
);
console.log("wrote", levels.length, "levels");
