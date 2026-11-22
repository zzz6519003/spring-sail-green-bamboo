export type Cell = {
  q: number;
  r: number;
  /** 0 = open, otherwise a fixed dot count */
  lock: number;
  /** 0 = none, 1 = amber thread, 2 = cinnabar thread */
  link: number;
};

export type Clue = {
  id: string;
  q: number;
  r: number;
  dq: number;
  dr: number;
  sum: number;
  cells: string[];
};

export type Rel = {
  a: string;
  b: string;
  op: "<" | ">" | "=";
};

export type Level = {
  id: string;
  world: number;
  title: string;
  cells: Cell[];
  clues: Clue[];
  rels: Rel[];
  solution: Record<string, number>;
};

export type Tone = "idle" | "met" | "over";
export type Values = Record<string, number>;

export const GRID = 46;
export const DRAW = 40;

const NEIGHBORS: [number, number][] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

export function keyOf(q: number, r: number) {
  return `${q},${r}`;
}

export function emptyValues(level: Level): Values {
  const values: Values = {};
  for (const cell of level.cells) values[keyOf(cell.q, cell.r)] = cell.lock || 0;
  return values;
}

export function sanitizeDraft(level: Level, draft: unknown): Values {
  const values = emptyValues(level);
  if (!draft || typeof draft !== "object") return values;
  const bag = draft as Record<string, unknown>;
  for (const cell of level.cells) {
    if (cell.lock) continue;
    const raw = bag[keyOf(cell.q, cell.r)];
    if (raw === 0 || raw === 1 || raw === 2 || raw === 3) values[keyOf(cell.q, cell.r)] = raw;
  }
  const seen = new Set<number>();
  for (const cell of level.cells) {
    if (!cell.link || seen.has(cell.link)) continue;
    seen.add(cell.link);
    const val = values[keyOf(cell.q, cell.r)];
    for (const other of level.cells) {
      if (other.link === cell.link && !other.lock) values[keyOf(other.q, other.r)] = val;
    }
  }
  return values;
}

function findCell(level: Level, k: string) {
  return level.cells.find((cell) => keyOf(cell.q, cell.r) === k);
}

export function writeCell(level: Level, values: Values, k: string, nextValue: number): Values {
  const cell = findCell(level, k);
  if (!cell || cell.lock) return values;
  const next = { ...values };
  const members = cell.link ? level.cells.filter((item) => item.link === cell.link) : [cell];
  for (const member of members) {
    if (!member.lock) next[keyOf(member.q, member.r)] = nextValue;
  }
  return next;
}

export function cycleCell(level: Level, values: Values, k: string, dir: 1 | -1): Values {
  const cell = findCell(level, k);
  if (!cell || cell.lock) return values;
  const cur = values[k] ?? 0;
  const nextValue = dir === 1 ? (cur + 1) % 4 : (cur + 3) % 4;
  return writeCell(level, values, k, nextValue);
}

export function applyHint(level: Level, values: Values, k: string): Values {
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

export function hintTarget(level: Level, values: Values): string | null {
  const open = level.cells.filter((cell) => {
    if (cell.lock) return false;
    const k = keyOf(cell.q, cell.r);
    return (values[k] ?? 0) !== level.solution[k];
  });
  open.sort((a, b) => {
    const ae = (values[keyOf(a.q, a.r)] ?? 0) === 0 ? 0 : 1;
    const be = (values[keyOf(b.q, b.r)] ?? 0) === 0 ? 0 : 1;
    return ae - be || a.r - b.r || a.q - b.q;
  });
  return open.length ? keyOf(open[0].q, open[0].r) : null;
}

export type ClueStatus = { id: string; sum: number; tone: Tone };
export type RelStatus = Rel & { tone: Tone };

export function evaluate(level: Level, values: Values) {
  const clues: ClueStatus[] = level.clues.map((clue) => {
    const sum = clue.cells.reduce((total, k) => total + (values[k] ?? 0), 0);
    let tone: Tone = "idle";
    if (sum > clue.sum) tone = "over";
    else if (sum === clue.sum) tone = "met";
    return { id: clue.id, sum, tone };
  });
  const rels: RelStatus[] = level.rels.map((rel) => {
    const a = values[rel.a] ?? 0;
    const b = values[rel.b] ?? 0;
    let tone: Tone = "idle";
    if (a > 0 && b > 0) {
      const ok = rel.op === "<" ? a < b : rel.op === ">" ? a > b : a === b;
      tone = ok ? "met" : "over";
    }
    return { ...rel, tone };
  });
  const filled = level.cells.every((cell) => (values[keyOf(cell.q, cell.r)] ?? 0) >= 1);
  const met = clues.filter((clue) => clue.tone === "met").length;
  const won =
    filled && clues.every((clue) => clue.tone === "met") && rels.every((rel) => rel.tone === "met");
  return { clues, rels, filled, met, total: clues.length, won };
}

export function hexToPixel(q: number, r: number, size = GRID) {
  return {
    x: size * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r),
    y: size * 1.5 * r,
  };
}

export function hexPoints(cx: number, cy: number, size: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 30);
    pts.push([cx + size * Math.cos(angle), cy + size * Math.sin(angle)]);
  }
  return pts;
}

export function pointsAttr(pts: [number, number][]) {
  return pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
}

const DOTS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [
    [-0.26, 0],
    [0.26, 0],
  ],
  3: [
    [0, -0.28],
    [-0.25, 0.16],
    [0.25, 0.16],
  ],
};

export function dotCenters(value: number, cx: number, cy: number) {
  return (DOTS[value] ?? []).map(([x, y]) => ({ x: cx + x * DRAW, y: cy + y * DRAW }));
}

const SCREEN_DIR: Record<string, { x: number; y: number }> = {
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

export function stepSelection(level: Level, k: string, dir: string): string | null {
  const want = SCREEN_DIR[dir];
  if (!want) return null;
  const [q, r] = k.split(",").map(Number);
  const origin = hexToPixel(q, r, 1);
  const present = new Set(level.cells.map((cell) => keyOf(cell.q, cell.r)));
  let best: string | null = null;
  let bestDot = 0.45;
  for (const [dq, dr] of NEIGHBORS) {
    const nk = keyOf(q + dq, r + dr);
    if (!present.has(nk)) continue;
    const p = hexToPixel(q + dq, r + dr, 1);
    const vx = p.x - origin.x;
    const vy = p.y - origin.y;
    const len = Math.hypot(vx, vy) || 1;
    const dot = (vx / len) * want.x + (vy / len) * want.y;
    if (dot > bestDot) {
      bestDot = dot;
      best = nk;
    }
  }
  return best;
}

export type LaidCell = { key: string; x: number; y: number; cell: Cell };
export type LaidClue = { clue: Clue; x: number; y: number };
export type LaidRel = { rel: Rel; x: number; y: number };
export type LaidLine = { id: string; d: string };

export type BoardLayout = {
  view: string;
  cells: LaidCell[];
  clues: LaidClue[];
  rels: LaidRel[];
  lines: LaidLine[];
  lamp: { cx: number; cy: number; rx: number; ry: number };
};

export function layoutBoard(level: Level): BoardLayout {
  const cells: LaidCell[] = level.cells.map((cell) => {
    const p = hexToPixel(cell.q, cell.r);
    return { key: keyOf(cell.q, cell.r), x: p.x, y: p.y, cell };
  });
  const at = new Map(cells.map((cell) => [cell.key, cell]));

  const clues: LaidClue[] = level.clues.map((clue) => {
    const end = at.get(keyOf(clue.q, clue.r)) ?? cells[0];
    const inward = hexToPixel(clue.q + clue.dq, clue.r + clue.dr);
    const ix = inward.x - end.x;
    const iy = inward.y - end.y;
    const len = Math.hypot(ix, iy) || 1;
    return {
      clue,
      x: end.x - (ix / len) * (DRAW + 26),
      y: end.y - (iy / len) * (DRAW + 26),
    };
  });

  const cluePad = 20;
  for (let n = 0; n < 10; n++) {
    for (let i = 0; i < clues.length; i++) {
      for (const cell of cells) {
        let dx = clues[i].x - cell.x;
        let dy = clues[i].y - cell.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const min = DRAW + cluePad;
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
        const dist = Math.hypot(dx, dy) || 0.01;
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
  }

  const rels: LaidRel[] = level.rels.map((rel) => {
    const a = at.get(rel.a);
    const b = at.get(rel.b);
    return {
      rel,
      x: ((a?.x ?? 0) + (b?.x ?? 0)) / 2,
      y: ((a?.y ?? 0) + (b?.y ?? 0)) / 2,
    };
  });

  const lines: LaidLine[] = level.clues.map((clue) => {
    const pts = clue.cells.map((k) => at.get(k)).filter((p): p is LaidCell => !!p);
    const d = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
      .join(" ");
    return { id: clue.id, d };
  });

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const grow = (x: number, y: number, pad: number) => {
    minX = Math.min(minX, x - pad);
    minY = Math.min(minY, y - pad);
    maxX = Math.max(maxX, x + pad);
    maxY = Math.max(maxY, y + pad);
  };
  for (const cell of cells) grow(cell.x, cell.y, DRAW + 8);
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
    lamp: { cx, cy, rx: (maxX - minX) * 0.42, ry: (maxY - minY) * 0.42 },
  };
}
