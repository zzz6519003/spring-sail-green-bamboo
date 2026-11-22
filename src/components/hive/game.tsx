import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Lightbulb, RotateCcw, Undo2, Volume2, VolumeX } from "lucide-react";
import { HiveBoard } from "@/components/hive/board";
import { playCue, unlockAudio } from "@/game/audio";
import { LEVELS, WORLDS } from "@/game/levels";
import {
  applyHint,
  cycleCell,
  emptyValues,
  evaluate,
  hintTarget,
  keyOf,
  sanitizeDraft,
  stepSelection,
  writeCell,
  type Level,
  type Values,
} from "@/game/model";
import { defaultSave, loadSave, writeSave, type Save } from "@/game/save";

type Screen = "title" | "map" | "play";

const HINTS = 3;

const LOGO: Level = {
  id: "logo",
  world: 0,
  title: "标",
  cells: [
    { q: 0, r: 0, lock: 0, link: 0 },
    { q: 1, r: 0, lock: 0, link: 0 },
    { q: 0, r: 1, lock: 0, link: 0 },
  ],
  clues: [],
  rels: [],
  solution: {},
};
const LOGO_DOTS: Values = { "0,0": 1, "1,0": 2, "0,1": 3 };
const RULES = [
  "点按格子，在一点、两点、三点之间轮换，再点一次清空。右键或长按方向可往回减。",
  "箭头里的数字，是那条直线上所有点数之和。刚好时箭头变玉色，超出则变朱色。",
  "斜纹石格已经刻好。同色描边的格子绑在同一根丝线上，改一个，其余一起变。",
  "两格之间的 <、>、= 也要成立。每条线都成立，且没有空格，这一盘才算点齐。",
];

function levelById(id: string) {
  return LEVELS.find((level) => level.id === id) ?? LEVELS[0];
}

export function HiveGame() {
  const [screen, setScreen] = useState<Screen>("title");
  const [save, setSave] = useState<Save>(defaultSave);
  const [ready, setReady] = useState(false);
  const [levelId, setLevelId] = useState(LEVELS[0].id);
  const [values, setValues] = useState<Values>(() => emptyValues(LEVELS[0]));
  const [history, setHistory] = useState<Values[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const [showWin, setShowWin] = useState(false);

  const level = levelById(levelId);
  const world = WORLDS[level.world] ?? WORLDS[0];
  const report = evaluate(level, values);
  const index = LEVELS.findIndex((item) => item.id === level.id);
  const nextLevel = LEVELS[index + 1];
  const hintsUsed = save.hints[level.id] ?? 0;
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useEffect(() => {
    setSave(loadSave());
    setReady(true);
  }, []);

  useEffect(() => {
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

  useEffect(() => {
    if (!report.won) {
      setShowWin(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setShowWin(true), reduced ? 0 : 360);
    return () => window.clearTimeout(timer);
  }, [report.won, level.id]);

  useEffect(() => {
    if (screen !== "play" || !ready) return;
    setSave((prev) => {
      if (report.won) {
        const drafts = { ...prev.drafts };
        delete drafts[level.id];
        const cleared = prev.cleared.includes(level.id) ? prev.cleared : [...prev.cleared, level.id];
        return { ...prev, drafts, cleared };
      }
      return { ...prev, drafts: { ...prev.drafts, [level.id]: values } };
    });
  }, [values, report.won, level.id, screen, ready]);

  useEffect(() => {
    if (screen !== "play") return;
    const onKey = (event: KeyboardEvent) => {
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
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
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
      if (event.key in { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 }) {
        event.preventDefault();
        const next = stepSelection(level, selected, event.key);
        if (next) setSelected(next);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, help, showWin, selected, values, level, history, save.muted]);

  const clearedCount = save.cleared.length;
  const resume = useMemo(() => LEVELS.find((item) => !save.cleared.includes(item.id)) ?? null, [save.cleared]);

  function commit(recipe: (current: Values) => Values) {
    const current = valuesRef.current;
    const next = recipe(current);
    if (next === current) return;
    valuesRef.current = next;
    setHistory((stack) => [...stack, current].slice(-80));
    setValues(next);
    const before = evaluate(level, current);
    const after = evaluate(level, next);
    if (!before.won && after.won) playCue("win", save.muted);
    else if (after.clues.some((clue, i) => clue.tone === "over" && before.clues[i]?.tone !== "over"))
      playCue("over", save.muted);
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

  function openLevel(id: string) {
    const next = levelById(id);
    const seeded = sanitizeDraft(next, save.cleared.includes(id) ? undefined : save.drafts[id]);
    valuesRef.current = seeded;
    setLevelId(id);
    setValues(seeded);
    setHistory([]);
    setSelected(null);
    setShowWin(false);
    setScreen("play");
    unlockAudio();
  }

  function cycle(k: string, dir: 1 | -1) {
    commit((current) => cycleCell(level, current, k, dir));
  }

  function resetLevel() {
    commit((current) => {
      const blank = emptyValues(level);
      const same = level.cells.every((cell) => (current[keyOf(cell.q, cell.r)] ?? 0) === blank[keyOf(cell.q, cell.r)]);
      return same ? current : blank;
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
      hints: { ...prev.hints, [level.id]: (prev.hints[level.id] ?? 0) + 1 },
    }));
  }

  function toggleMute() {
    unlockAudio();
    setSave((prev) => ({ ...prev, muted: !prev.muted }));
  }

  return (
    <main className="hive-shell">
      {screen === "title" ? (
        <Title
          ready={ready}
          cleared={clearedCount}
          total={LEVELS.length}
          resume={resume}
          onPlay={() => (resume ? openLevel(resume.id) : setScreen("map"))}
          onMap={() => {
            unlockAudio();
            setScreen("map");
          }}
          onHelp={() => setHelp(true)}
        />
      ) : null}

      {screen === "map" ? (
        <MapScreen
          save={save}
          onBack={() => setScreen("title")}
          onOpen={openLevel}
          onHelp={() => setHelp(true)}
        />
      ) : null}

      {screen === "play" ? (
        <section className="hive-play">
          <header className="hive-top safe-top">
            <button type="button" className="hive-icon" onClick={() => setScreen("map")} aria-label="返回地图">
              <ChevronLeft />
            </button>
            <div className="min-w-0 flex-1">
              <p className="hive-kicker">
                {world.name} · {index + 1}/{LEVELS.length}
              </p>
              <h1 className="hive-level-title">{level.title}</h1>
            </div>
            <button
              type="button"
              className="hive-icon"
              onClick={toggleMute}
              aria-label={save.muted ? "打开声音" : "静音"}
              aria-pressed={save.muted}
            >
              {save.muted ? <VolumeX /> : <Volume2 />}
            </button>
          </header>
          <p className="hive-rule">{world.rule}</p>
          <div className="hive-stage">
            <HiveBoard
              level={level}
              values={values}
              selected={selected}
              onSelect={setSelected}
              onCycle={cycle}
            />
            {showWin ? (
              <WinCard
                level={level}
                last={!nextLevel}
                onNext={() => nextLevel && openLevel(nextLevel.id)}
                onMap={() => setScreen("map")}
              />
            ) : null}
          </div>
          <p className="hive-status" aria-live="polite">
            {report.won ? `${level.title} 点齐了` : `${report.met} / ${report.total} 条线成立`}
          </p>
          <footer className="hive-actions safe-bottom">
            <button type="button" className="hive-btn-ghost" onClick={undo} disabled={!history.length}>
              <Undo2 />
              撤销
            </button>
            <button type="button" className="hive-btn-ghost" onClick={resetLevel}>
              <RotateCcw />
              重来
            </button>
            <button type="button" className="hive-btn-ghost" onClick={giveHint} disabled={hintsUsed >= HINTS || report.won}>
              <Lightbulb />
              提示 {HINTS - hintsUsed}
            </button>
          </footer>
        </section>
      ) : null}

      {help ? <Help onClose={() => setHelp(false)} /> : null}
    </main>
  );
}

function Title({
  ready,
  cleared,
  total,
  resume,
  onPlay,
  onMap,
  onHelp,
}: {
  ready: boolean;
  cleared: number;
  total: number;
  resume: Level | null;
  onPlay: () => void;
  onMap: () => void;
  onHelp: () => void;
}) {
  const done = ready && cleared >= total;
  return (
    <section className="hive-title-screen safe-top safe-bottom">
      <p className="hive-kicker">灯下纸上</p>
      <div className="hive-emblem" aria-hidden="true">
        <HiveBoard level={LOGO} values={LOGO_DOTS} selected={null} interactive={false} />
      </div>
      <h1 className="hive-wordmark">蜂巢点算</h1>
      <p className="hive-deck">把一点、两点或三点放进六角格，让每条箭头上的和数刚好成立。</p>
      <div className="hive-title-actions">
        <button type="button" className="hive-btn" onClick={onPlay}>
          {done ? "再走一遍" : cleared > 0 ? "继续点算" : "开始点算"}
        </button>
        <button type="button" className="hive-btn-ghost" onClick={onMap}>
          选择关卡
        </button>
        <button type="button" className="hive-text-btn" onClick={onHelp}>
          怎么玩
        </button>
      </div>
      <p className="hive-progress">{ready ? `已点齐 ${cleared} / ${total}` : "正在展开纸页"}</p>
    </section>
  );
}

function MapScreen({
  save,
  onBack,
  onOpen,
  onHelp,
}: {
  save: Save;
  onBack: () => void;
  onOpen: (id: string) => void;
  onHelp: () => void;
}) {
  return (
    <section className="hive-map safe-top safe-bottom">
      <header className="hive-top">
        <button type="button" className="hive-icon" onClick={onBack} aria-label="返回">
          <ChevronLeft />
        </button>
        <div className="min-w-0 flex-1">
          <p className="hive-kicker">四境</p>
          <h1 className="hive-level-title">选择关卡</h1>
        </div>
        <button type="button" className="hive-text-btn" onClick={onHelp}>
          怎么玩
        </button>
      </header>
      <div className="hive-map-scroll">
        {WORLDS.map((world) => {
          const levels = LEVELS.filter((level) => level.world === world.id);
          const done = levels.filter((level) => save.cleared.includes(level.id)).length;
          return (
            <section key={world.id} className="hive-world">
              <div className="hive-world-head">
                <h2>{world.name}</h2>
                <span>
                  {done}/{levels.length}
                </span>
              </div>
              <p className="hive-rule">{world.rule}</p>
              <ol className="hive-hex-grid">
                {levels.map((level) => {
                  const index = LEVELS.findIndex((item) => item.id === level.id);
                  const unlocked = index === 0 || save.cleared.includes(LEVELS[index - 1].id);
                  const cleared = save.cleared.includes(level.id);
                  const state = cleared ? "cleared" : unlocked ? "open" : "locked";
                  return (
                    <li key={level.id}>
                      <button
                        type="button"
                        className={`hive-node hive-node-${state}`}
                        disabled={!unlocked}
                        onClick={() => onOpen(level.id)}
                        aria-label={`${world.name} ${level.title}${cleared ? "，已点齐" : unlocked ? "" : "，未解锁"}`}
                      >
                        <span className="hive-node-index">{index + 1}</span>
                        <span className="hive-node-name">{level.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function WinCard({
  level,
  last,
  onNext,
  onMap,
}: {
  level: Level;
  last: boolean;
  onNext: () => void;
  onMap: () => void;
}) {
  return (
    <div className="hive-win" role="dialog" aria-modal="true" aria-labelledby="win-title">
      <div className="hive-win-card">
        <p className="hive-kicker hive-kicker-ink">{last ? "四境点齐" : "这一盘点齐了"}</p>
        <h2 id="win-title">{level.title}</h2>
        <p>{last ? "灯还亮着。可以从晨露再走一遍。" : "箭头都成立了。下一张纸已经铺好。"}</p>
        <div className="hive-win-actions">
          {last ? null : (
            <button type="button" className="hive-btn" onClick={onNext}>
              下一关
            </button>
          )}
          <button type="button" className={last ? "hive-btn" : "hive-btn-ghost hive-btn-on-paper"} onClick={onMap}>
            回到地图
          </button>
        </div>
      </div>
    </div>
  );
}

function Help({ onClose }: { onClose: () => void }) {
  return (
    <div className="hive-win" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="hive-win-card">
        <p className="hive-kicker hive-kicker-ink">规则</p>
        <h2 id="help-title">怎么点算</h2>
        <ol className="hive-rules">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
        <button type="button" className="hive-btn" onClick={onClose}>
          知道了
        </button>
      </div>
    </div>
  );
}
