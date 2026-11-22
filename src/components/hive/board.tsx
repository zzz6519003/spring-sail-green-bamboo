import {
  DRAW,
  dotCenters,
  hexPoints,
  layoutBoard,
  pointsAttr,
  type Level,
  type Tone,
  type Values,
  evaluate,
} from "@/game/model";

type Props = {
  level: Level;
  values: Values;
  selected: string | null;
  interactive?: boolean;
  onCycle?: (key: string, dir: 1 | -1) => void;
  onSelect?: (key: string) => void;
};

const TONE_FILL: Record<Tone, string> = {
  idle: "var(--color-parchment)",
  met: "var(--color-jade)",
  over: "var(--color-cinnabar)",
};

const TONE_INK: Record<Tone, string> = {
  idle: "var(--color-ink)",
  met: "var(--color-parchment)",
  over: "var(--color-parchment)",
};

const LINK_STROKE: Record<number, string> = {
  1: "var(--color-amber)",
  2: "var(--color-cinnabar)",
};

function dotWord(n: number) {
  if (n === 1) return "一点";
  if (n === 2) return "两点";
  if (n === 3) return "三点";
  return "空";
}

export function HiveBoard({ level, values, selected, interactive = true, onCycle, onSelect }: Props) {
  const layout = layoutBoard(level);
  const status = evaluate(level, values);
  const clueTone = new Map(status.clues.map((clue) => [clue.id, clue.tone]));
  const relTone = new Map(status.rels.map((rel) => [`${rel.a}|${rel.b}|${rel.op}`, rel.tone]));

  return (
    <svg
      viewBox={layout.view}
      className="hive-board"
      role="group"
      aria-label={`${level.title} 棋盘`}
    >
      <defs>
        <radialGradient id="hive-lamp" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="var(--color-amber)" stopOpacity="0.18" />
          <stop offset="70%" stopColor="var(--color-amber)" stopOpacity="0" />
        </radialGradient>
        <pattern id="hive-hatch" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M-1 8 L8 -1" stroke="var(--color-ink)" strokeWidth="1.1" opacity="0.28" />
        </pattern>
        <filter id="hive-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.4" floodColor="var(--color-ink)" floodOpacity="0.28" />
        </filter>
      </defs>

      <ellipse
        cx={layout.lamp.cx}
        cy={layout.lamp.cy}
        rx={layout.lamp.rx}
        ry={layout.lamp.ry}
        fill="url(#hive-lamp)"
      />

      {layout.lines.map((line) => {
        const tone = clueTone.get(line.id) ?? "idle";
        if (tone === "idle") return null;
        return (
          <path
            key={line.id}
            d={line.d}
            fill="none"
            stroke={tone === "met" ? "var(--color-jade)" : "var(--color-cinnabar)"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        );
      })}

      {layout.cells.map(({ key, x, y, cell }) => {
        const value = values[key] ?? 0;
        const pts = hexPoints(x, y, DRAW);
        const ring = hexPoints(x, y, DRAW * 0.78);
        const locked = cell.lock > 0;
        const label = `${locked ? "石格" : "格子"}，${dotWord(value)}${cell.link === 1 ? "，琥珀丝线" : cell.link === 2 ? "，朱红丝线" : ""}`;
        return (
          <g
            key={key}
            className={interactive && !locked ? "hive-cell" : undefined}
            role={interactive ? "button" : undefined}
            tabIndex={interactive && !locked ? 0 : undefined}
            aria-label={interactive ? label : undefined}
            aria-pressed={interactive ? selected === key : undefined}
            onClick={
              interactive
                ? () => {
                    onSelect?.(key);
                    onCycle?.(key, 1);
                  }
                : undefined
            }
            onContextMenu={
              interactive
                ? (event) => {
                    event.preventDefault();
                    onSelect?.(key);
                    onCycle?.(key, -1);
                  }
                : undefined
            }
            onFocus={() => onSelect?.(key)}
            onKeyDown={
              interactive
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onCycle?.(key, 1);
                    }
                  }
                : undefined
            }
          >
            <polygon
              points={pointsAttr(pts)}
              fill={locked ? "var(--color-parchment-deep)" : "var(--color-parchment)"}
              stroke={selected === key ? "var(--color-amber)" : "var(--color-ink)"}
              strokeWidth={selected === key ? 3.5 : 1.6}
              strokeOpacity={selected === key ? 1 : 0.22}
              filter="url(#hive-shadow)"
            />
            {locked ? <polygon points={pointsAttr(pts)} fill="url(#hive-hatch)" /> : null}
            {cell.link ? (
              <polygon
                points={pointsAttr(ring)}
                fill="none"
                stroke={LINK_STROKE[cell.link]}
                strokeWidth="3"
              />
            ) : null}
            <g key={value} className="hive-pop" style={{ transformOrigin: `${x}px ${y}px` }}>
              {dotCenters(value, x, y).map((dot, index) => (
                <circle key={index} cx={dot.x} cy={dot.y} r="6.8" fill="var(--color-ink)" />
              ))}
            </g>
          </g>
        );
      })}

      {layout.rels.map(({ rel, x, y }) => {
        const tone = relTone.get(`${rel.a}|${rel.b}|${rel.op}`) ?? "idle";
        return (
          <g key={`${rel.a}-${rel.b}-${rel.op}`}>
            <rect
              x={x - 13}
              y={y - 11}
              width="26"
              height="22"
              rx="7"
              fill="var(--color-parchment)"
              stroke={tone === "idle" ? "var(--color-ink)" : TONE_FILL[tone]}
              strokeOpacity={tone === "idle" ? 0.35 : 1}
              strokeWidth="1.6"
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="15"
              fontFamily="var(--font-serif)"
              fontWeight="700"
              fill={tone === "idle" ? "var(--color-ink)" : TONE_FILL[tone]}
            >
              {rel.op}
            </text>
          </g>
        );
      })}

      {layout.clues.map(({ clue, x, y }) => {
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
        const tipX = x + ux * (r + 11);
        const tipY = y + uy * (r + 11);
        const baseX = x + ux * (r - 2);
        const baseY = y + uy * (r - 2);
        const arrow = `${tipX.toFixed(1)},${tipY.toFixed(1)} ${(baseX + px * 7).toFixed(1)},${(baseY + py * 7).toFixed(1)} ${(baseX - px * 7).toFixed(1)},${(baseY - py * 7).toFixed(1)}`;
        return (
          <g key={`${clue.id}-${tone}`}>
            <polygon points={arrow} fill={TONE_FILL[tone]} />
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={TONE_FILL[tone]}
              stroke="var(--color-ink)"
              strokeOpacity={tone === "idle" ? 0.18 : 0}
              strokeWidth="1.4"
              filter="url(#hive-shadow)"
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={clue.sum >= 10 ? 14 : 16}
              fontFamily="var(--font-serif)"
              fontWeight="700"
              fill={TONE_INK[tone]}
            >
              {clue.sum}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
