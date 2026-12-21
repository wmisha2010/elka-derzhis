import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Users,
  Undo2,
  Redo2,
  Trash2,
  Music,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  X,
  Mail,
  TreePine,
  Sparkles,
  Flame,
  Camera,
  WandSparkles,
  Award,
  Star,
  Music4,
} from "lucide-react";
import {
  heroes,
  hints,
  split,
  pick,
  wishes,
  scripts,
  range,
  awards,
  empty,
  defaults,
  telegram,
  Pref,
  Tree,
  Toy,
} from "./data";
import { automatic } from "./art";
import Decor from "./Decor";
import { Gallery, Cards } from "./Cards";
import { start, chime, configure, purr, hoot, might, flourish } from "./audio";
import "./style.css";
function load<T>(k: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null") ?? initial;
  } catch {
    return initial;
  }
}
function save(k: string, value: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(value));
  } catch {}
}
const random = () => Math.random() * 100;
const particles = range(90).map(() => ({
  x: random(),
  y: random(),
  s: random() / 30 + 2,
  d: 3 + random() / 13,
}));
function Snow({
  amount = 45,
  glow = false,
}: {
  amount?: number;
  glow?: boolean;
}) {
  return (
    <div className={glow ? "dust" : "snow"}>
      {particles.slice(0, Math.ceil(amount * 0.9)).map(({ x, y, s, d }, i) => (
        <i
          key={i}
          style={{
            left: x + "%",
            top: glow ? y + "%" : "-5%",
            width: s,
            height: s,
            animationDuration: d + "s",
            animationDelay: -y + "s",
          }}
        />
      ))}
    </div>
  );
}
function Fireworks() {
  return (
    <div className="fireworks">
      {range(4).map((i) => (
        <div
          key={i}
          style={{
            left: [30, 68, 40, 70][i] + "%",
            top: [32, 49, 65, 21][i] + "%",
            color: ["#ffcf59", "#ff9b87", "#b0faff", "#f7e362"][i],
          }}
        >
          {range(18).map((j) => (
            <i
              key={j}
              style={{ rotate: j * 20 + "deg", animationDelay: i * 1.12 + "s" }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
function Speech({ text }: { text: string }) {
  const [n, N] = useState(1);
  useEffect(() => {
    const id = setInterval(
      () =>
        N((v) => {
          if (v >= text.length) clearInterval(id);
          return v + 1;
        }),
      28,
    );
    return () => clearInterval(id);
  }, [text]);
  return <div className="speech">{text.slice(0, n)}</div>;
}
function Prefs({
  p,
  set,
  win,
}: {
  p: Pref;
  set: (v: Pref) => void;
  win: number[];
}) {
  const [show, S] = useState(false);
  const toggle = (key: keyof Pref, label: string) => (
    <label>
      {label}
      <input
        type="checkbox"
        checked={!!p[key]}
        onChange={() => set({ ...p, [key]: !p[key] })}
      />
    </label>
  );
  const slider = (key: keyof Pref, label: string) => (
    <label>
      {label}
      <input
        aria-label={label}
        type="range"
        value={+p[key]}
        onChange={(e) => set({ ...p, [key]: +e.target.value })}
      />
    </label>
  );
  return (
    <>
      <h2>{show ? "Достижения" : "Настройки уюта"}</h2>
      {show ? (
        <div className="trophies">
          {awards.map((x, i) => (
            <p key={x} style={{ opacity: win.includes(i) ? 1 : 0.45 }}>
              <Award />
              {x}
            </p>
          ))}
        </div>
      ) : (
        <div className="prefs">
          <div>
            {toggle("music", "Музыка")}
            <select
              value={p.track}
              onChange={(e) => set({ ...p, track: +e.target.value })}
            >
              {split(
                "Новогодний Lo-Fi|Праздничное фортепиано|Акустическая гитара|Только камин|Полная тишина",
              ).map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
            {slider("volume", "Громкость музыки")}
            {toggle("sound", "Звуки")}
            {slider("fx", "Игрушки")}
            {slider("nature", "Природа")}
          </div>
          <div>
            {toggle("fire", "Камин")}
            {toggle("wall", "Огоньки на стенах")}
            {slider("snow", "Снегопад")}
            <select
              value={p.shade}
              onChange={(e) => set({ ...p, shade: +e.target.value })}
            >
              {split("Тёплый свет|Приглушённый свет|Вечер|Ночь").map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
            {toggle("voice", "Реплики героев")}
            {toggle("low", "Меньше эффектов")}
          </div>
        </div>
      )}
      <button className="mx-auto" onClick={() => S(!show)}>
        <Award />
        {show ? "Настройки" : `Достижения • ${win.length} из 12`}
      </button>
    </>
  );
}
const stats = load("stats", {
  win: [] as number[],
  cats: 0,
  lights: [] as number[],
  played: [] as number[],
});
export default function App() {
  const [p, settings] = useState<Pref>(() => ({
      ...defaults,
      ...load("prefs", {}),
    })),
    [screen, go] = useState("menu"),
    [modal, open] = useState(""),
    [h, H] = useState(load("hero", -1)),
    [tree, setTree] = useState<Tree>(() => load("tree", empty)),
    [hint, Hint] = useState(0),
    [speech, say] = useState(""),
    [power, F] = useState(-1),
    [notice, notify] = useState(""),
    [full, Full] = useState(false),
    [final, Final] = useState(0),
    [wish, W] = useState(wishes[0]),
    [custom, CW] = useState(() => load("customWish", "") as string),
    [group, G] = useState(false),
    [script, L] = useState(scripts[0]),
    [step, Step] = useState(0),
    [anim, Anim] = useState({ from: Infinity, at: 0 }),
    [secret, Secret] = useState(""),
    [stage, Stage] = useState(0);
  const back = useRef<Tree[]>([]),
    forward = useRef<Tree[]>([]),
    last = useRef(""),
    counts = useRef([0, 0, 0]),
    timer = useRef(0),
    timer2 = useRef(0),
    timer3 = useRef(0),
    idle = useRef(Date.now());
  const hero = heroes[h],
    menu = screen === "menu",
    select = screen === "select",
    game = screen === "game",
    party = screen === "party",
    admire = screen === "admire",
    low = p.low,
    cinema = screen === "cinema";
  function toast(t: string) {
    notify(t);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 2850);
  }
  function win(i: number) {
    if (stats.win.includes(i)) return;
    stats.win.push(i);
    save("stats", stats);
    chime(4);
    toast(awards[i]);
  }
  function speak(s?: string) {
    const text = s || pick(hero.lines.filter((l) => l !== last.current));
    last.current = text;
    say(text);
    clearTimeout(timer2.current);
    timer2.current = window.setTimeout(() => say(""), 4800);
  }
  function secretFx(f: string) {
    Secret(f);
    clearTimeout(timer3.current);
    timer3.current = window.setTimeout(() => Secret(""), 3900);
  }
  useEffect(() => {
    save("prefs", p);
    configure(p, power, cinema && stage === 0);
  }, [p, power, cinema, stage]);
  useEffect(() => {
    save("tree", tree);
    const a = tree.items;
    if (a.length) win(0);
    if (a.length >= 100) win(9);
    if (tree.light >= 0 && !stats.lights.includes(tree.light)) {
      stats.lights.push(tree.light);
      save("stats", stats);
      if (stats.lights.length === 9) win(3);
    }
    if (range(8).every((i) => a.some((o) => o.id === "u" + (32 + i)))) win(6);
    if (
      new Set(
        a
          .filter((o) => o.id[0] === "u")
          .map((o) => Math.floor(+o.id.slice(1) / 8)),
      ).size === heroes.length
    )
      toast("Ёлка коллективного безумия!");
  }, [tree]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (modal) open("");
        else if (admire) open("final");
        else if (!menu && !cinema) leave("menu");
      }
    }
    function resize() {
      Full(!!document.fullscreenElement);
    }
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", resize);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", resize);
    };
  });
  useEffect(() => {
    if (menu) {
      const t = setInterval(() => Hint((i) => (i + 1) % hints.length), 5400);
      return () => clearInterval(t);
    }
    if (admire && !modal) {
      const t = setTimeout(() => win(11), 30000);
      return () => clearTimeout(t);
    }
    if (game && !modal) {
      const t = setInterval(() => {
        if (Date.now() - idle.current > 30000) {
          speak();
          idle.current = Date.now();
        }
      }, 5000);
      return () => clearInterval(t);
    }
  }, [screen, h, modal]);
  useEffect(() => {
    if (power === -1 || power === 6) return;
    const t = setTimeout(
      () => {
        F(-1);
        speak(hero.result);
      },
      power === 5 ? 6100 : power === 4 ? 9500 : 4000,
    );
    return () => clearTimeout(t);
  }, [power]);
  useEffect(() => {
    if (!cinema) return;
    const ids = [
      setTimeout(() => Stage(1), 1220),
      setTimeout(() => chime(6), 1430),
      setTimeout(() => {
        Stage(2);
        chime(5);
        flourish();
        speak(hero.result);
      }, 3750),
      setTimeout(() => {
        go("admire");
        open("final");
      }, 6300),
    ];
    return () => ids.forEach(clearTimeout);
  }, [cinema]);
  useEffect(() => {
    if (!party) return;
    const t = setTimeout(
      () => {
        if (step === heroes.length) {
          go("admire");
          open("card");
        } else {
          Step(step + 1);
          chime(step === heroes.length - 1 ? 4 : 1);
        }
      },
      step === heroes.length ? 550 : p.voice ? 2250 : 420,
    );
    return () => clearTimeout(t);
  }, [party, step, p.voice]);
  function leave(s: string) {
    open("");
    go(s);
    F(-1);
    Final(0);
    G(false);
    say("");
    Secret("");
    Stage(0);
  }
  function play() {
    leave("game");
    save("hero", h);
    speak(hero.lines[0]);
    if (!stats.played.includes(h)) {
      stats.played.push(h);
      save("stats", stats);
      if (stats.played.length === heroes.length) win(10);
    }
  }
  function gift() {
    const o = {
      x: 260 + Math.random() * 180,
      y: 500 + Math.random() * 285,
      s: 62,
      r: 0,
      id: "t" + Math.floor(Math.random() * 14),
    };
    change({ ...tree, items: [...tree.items, o] }, o);
    speak("А вот и сюрприз!");
  }
  function change(t: Tree, o?: Toy) {
    back.current = [...back.current.slice(-99), tree];
    forward.current = [];
    setTree(t);
    chime(o ? 2 : 1);
    Anim({
      from: t.items.length > tree.items.length ? tree.items.length : Infinity,
      at: performance.now(),
    });
    if (o) {
      const same = t.items.filter((a) => a.id === o.id).length,
        near = t.items.filter(
          (a) => Math.hypot(a.x - o.x, a.y - o.y) < 35,
        ).length;
      if (near >= 10) win(1);
      if (same === 10 && o.id[0] === "b")
        speak("Кажется, у тебя есть любимый цвет.");
      else if (
        ["t12", "u22"].includes(o.id) &&
        t.items.filter((a) => ["t12", "u22"].includes(a.id)).length === 15
      ) {
        win(2);
        secretFx("orange");
      } else if (o.id === "u24" && same === 10) {
        win(5);
        secretFx("heavy");
      } else if (near === 2 && !speech) speak("Им там вдвоём не тесно?");
      else if (
        t.items.length === 1 ||
        (!speech && (o.id[0] === "u" || Math.random() < 0.27))
      )
        speak();
    } else if (t.top === "t21" && tree.top !== t.top)
      speak("Мишленовская ёлка!");
    else if (t.light !== tree.light || t.top !== tree.top) speak();
  }
  function undo(redo = false) {
    const a = redo ? forward : back,
      b = redo ? back : forward;
    if (!a.current.length) return;
    b.current.push(tree);
    setTree(a.current.pop()!);
    Anim({ from: Infinity, at: 0 });
    chime();
  }
  function activate() {
    if (power >= 0) return;
    F(h);
    chime(h === 1 ? 6 : 4);
    if (h === 1) {
      purr();
      stats.cats++;
      save("stats", stats);
      if (stats.cats >= 5) win(4);
    }
    if (h === 5) win(7);
    if (h === 6) speak("Ну-ка, найди меня!");
    if (h === 8) purr();
    if (h === 9) hoot();
    if (h === 10) might();
  }
  function celebrate(all = false) {
    F(-1);
    say("");
    G(all);
    Final(performance.now() - (all ? 7000 : 0));
    go(all ? "party" : "cinema");
    Step(0);
    L(pick(scripts));
    open("");
    W(pick(wishes));
    if (tree.items.length === 1 && !all) win(8);
  }
  function close() {
    if (modal === "card") {
      G(false);
      open("final");
    } else open("");
  }
  const soundBtn = (
    <button
      className="round"
      title={p.sound || p.music ? "Выключить звук" : "Включить звук"}
      onClick={() =>
        settings({
          ...p,
          sound: !p.sound && !p.music,
          music: !p.sound && !p.music,
        })
      }
    >
      {p.sound || p.music ? <Volume2 /> : <VolumeX />}
    </button>
  );
  const fullscreen = (
    <button
      className="round"
      title="Полноэкранный режим"
      onClick={async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          toast("Полный экран недоступен в этом браузере");
        }
      }}
    >
      {full ? <Minimize /> : <Maximize />}
    </button>
  );
  return (
    <main
      className={`${screen} ${low ? "low" : ""} ${secret} ${final ? "lit" : ""} power${power}`}
      onPointerDown={() => {
        start();
        idle.current = Date.now();
      }}
      onPointerOver={(e) => {
        if ((e.target as HTMLElement).tagName === "BUTTON" && menu) chime();
      }}
    >
      {menu ? (
        <>
          <div className="cover" />
          <div className="shade" />
          {!low && (
            <>
              <Snow glow amount={29} />
              <div className="twinkles">
                {[
                  [65, 7],
                  [75, 28],
                  [57, 33],
                  [51, 60],
                  [70, 70],
                  [79, 81],
                  [93, 77],
                  [31, 76],
                  [13, 4],
                  [3, 6],
                  [62, 46],
                ].map(([x, y], i) => (
                  <i
                    key={x}
                    style={{
                      left: x + "%",
                      top: y + "%",
                      animationDelay: -i * 0.77 + "s",
                    }}
                  >
                    ✦
                  </i>
                ))}
              </div>
            </>
          )}
          <div className="home">
            <img className="logo" src="./logo.webp" alt="Ёлка, ты держись!" />
            <p>
              {heroes.length} персонажей. Одна ёлка.
              <br />
              Никакой ответственности за последствия.
            </p>
            <div className="actions">
              <button className="red primary" onClick={() => go("select")}>
                <TreePine fill="#fff2c1" />
                Нарядить ёлку
              </button>
              <button onClick={() => open("gallery")}>
                <Mail />
                Мои открытки
              </button>
              <button onClick={() => open("settings")}>
                <Settings />
                Настройки
              </button>
            </div>
            <div className="tg">
              <Users />
              {telegram.label}
            </div>
          </div>
          <div className="hint" key={hint}>
            <Sparkles />
            {hints[hint]}
          </div>
        </>
      ) : (
        <>
          <div className="room" />
          <div className={`lighting light${p.shade}`} />
          {!select && (
            <>
              <div
                className={"fire " + (!p.fire ? "off" : "")}
                onClick={() => {
                  if (++counts.current[0] % 4 === 0) secretFx("hat");
                }}
              />
              <div className={p.wall ? "wall" : "wall dark"} />
              <div
                className="window"
                onClick={() => {
                  if (++counts.current[1] % 4 === 0) secretFx("sleigh");
                }}
              >
                <Snow amount={low ? 0 : final || power === 7 ? 100 : p.snow} />
                {!low && (stage === 2 || party || admire) && <Fireworks />}
                {secret === "sleigh" && (
                  <div className="flying">
                    <img src="./items/t1.webp" />
                    <img src="./items/t25.webp" />
                  </div>
                )}
              </div>
              {secret === "hat" && (
                <img className="hat" src="./items/t18.webp" />
              )}
            </>
          )}
          {select ? (
            <section className="choose">
              <h1>С кем будем чудить?</h1>
              <p>У каждого свои представления о прекрасном</p>
              <div className="gridHeroes">
                {heroes.map((v, i) => (
                  <button
                    key={i}
                    className={h === i ? "picked" : ""}
                    onClick={() => {
                      H(i);
                      chime(2);
                    }}
                  >
                    <img src={v.src} />
                    <strong>{v.name}</strong>
                    <span>{v.lines[0]}</span>
                  </button>
                ))}
              </div>
              {h >= 0 && (
                <button className="red next" onClick={play}>
                  Погнали наряжать!
                </button>
              )}
            </section>
          ) : (
            <>
              <Decor
                {...{
                  tree,
                  h,
                  change,
                  gift,
                  hide: !game,
                  power,
                  low,
                  final,
                  animation: anim,
                  found: () => {
                    F(-1);
                    speak(hero.result);
                    chime(3);
                  },
                }}
              />
              {!low &&
                (stage === 2 ||
                  power === 7 ||
                  power >= 8 ||
                  power === 4 ||
                  admire ||
                  party) && <Snow glow amount={94} />}
              {power === 8 && !low && (
                <div className="hearts">
                  {particles.slice(0, 18).map(({ x, d }, i) => (
                    <img
                      key={i}
                      src={`./items/${i % 2 ? "u65" : "u71"}.webp`}
                      style={{
                        left: x + "%",
                        animationDelay: d * 0.21 + "s",
                      }}
                    />
                  ))}
                </div>
              )}
              {(power === 2 || secret === "orange") && (
                <div className="rain">
                  {particles.slice(0, 25).map(({ x, d }, i) => (
                    <img
                      key={i}
                      src={`./items/${secret === "orange" ? "t12" : i % 2 ? "t10" : "u21"}.webp`}
                      style={{ left: x + "%", animationDelay: d * 0.19 + "s" }}
                    />
                  ))}
                </div>
              )}
              {!party && !group && (
                <div
                  className={stage === 2 ? `player cheer hero${h}` : "player"}
                >
                  {speech && p.voice && !admire && (
                    <Speech text={speech} key={speech} />
                  )}
                  <button
                    className="portrait"
                    aria-label={hero.name}
                    onClick={(e) => {
                      e.currentTarget.animate(
                        [
                          { transform: "translateY(0)" },
                          { transform: "translateY(-14px) rotate(5deg)" },
                          { transform: "translateY(0)" },
                        ],
                        400,
                      );
                      speak(
                        h === 1 && ++counts.current[2] % 10 === 0
                          ? "Человек. У тебя всё хорошо?"
                          : undefined,
                      );
                      if (h === 1) purr();
                      else chime();
                    }}
                  >
                    <img src={hero.src} />
                    {power === 2 && (
                      <img className="cookie" src="./items/u18.webp" />
                    )}
                  </button>
                  {game && (
                    <>
                      <button
                        className="ability"
                        disabled={power >= 0}
                        onClick={activate}
                      >
                        <Sparkles />
                        {hero.power}
                      </button>
                      <button onClick={() => change(automatic(h, tree))}>
                        <WandSparkles />
                        Мне лень, наряди сам
                      </button>
                    </>
                  )}
                </div>
              )}
              {power === 5 && (
                <div className="loading">
                  {split(
                    "Установка новогоднего настроения...|Обновление драйверов гирлянды...|Добавление праздничных эффектов...|Производительность праздника +200%",
                  ).map((v, i) => (
                    <span key={i} style={{ animationDelay: i * 1.5 + "s" }}>
                      {v}
                    </span>
                  ))}
                </div>
              )}
              {game && (
                <div className="right">
                  <button onClick={() => open("settings")}>
                    <Flame />
                    Уют
                  </button>
                  <button className="red lightUp" onClick={() => celebrate()}>
                    <Star fill="currentColor" />
                    ЗАЖЕЧЬ ЁЛКУ!
                  </button>
                  <button onClick={() => celebrate(true)}>
                    <Users /> Позвать всех!
                  </button>
                </div>
              )}
              {party && (
                <>
                  <div className="gang">
                    {heroes.map(({ src }, i) => (
                      <img
                        key={i}
                        className={step === i ? "talking" : ""}
                        src={src}
                      />
                    ))}
                  </div>
                  {step < heroes.length && p.voice && (
                    <div className="dialog">
                      <b>{heroes[step].name}:</b> {script[step]}
                    </div>
                  )}
                  <button
                    className="snap"
                    onClick={() => Step(heroes.length)}
                  >
                    <Camera />
                    Сфотографировать
                  </button>
                  {step === heroes.length && <div className="flash" />}
                </>
              )}
              {admire && !modal && (
                <div
                  className="admireBack"
                  title="Вернуться"
                  onClick={() => open("final")}
                />
              )}
            </>
          )}
          {(game || select) && (
            <div className="corner left">
              <button title="Меню" onClick={() => leave("menu")}>
                <ArrowLeft />
                <span>Меню</span>
              </button>
              {game && (
                <>
                  <button title="Сменить героя" onClick={() => leave("select")}>
                    <Users />
                  </button>
                  <button
                    title="Отменить"
                    disabled={!back.current.length}
                    onClick={() => undo()}
                  >
                    <Undo2 />
                  </button>
                  <button
                    title="Повторить"
                    disabled={!forward.current.length}
                    onClick={() => undo(true)}
                  >
                    <Redo2 />
                  </button>
                  <button title="Очистить ёлку" onClick={() => open("clear")}>
                    <Trash2 />
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
      {(game || menu || select) && (
        <div className="corner topRight">
          {game ? (
            <>
              <button
                title="Музыка"
                onClick={() => settings({ ...p, music: !p.music })}
              >
                {p.music ? <Music /> : <Music4 style={{ opacity: 0.4 }} />}
              </button>
              <button
                title="Звуки"
                onClick={() => settings({ ...p, sound: !p.sound })}
              >
                {p.sound ? <Volume2 /> : <VolumeX />}
              </button>
              <button title="Настройки" onClick={() => open("settings")}>
                <Settings />
              </button>
            </>
          ) : (
            soundBtn
          )}
          {fullscreen}
        </div>
      )}
      {modal && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <section
            role="dialog"
            className={"panel " + (modal === "gallery" ? "album" : modal)}
          >
            <button className="close" title="Закрыть" onClick={close}>
              <X />
            </button>
            {modal === "gallery" ? (
              <Gallery play={() => leave("select")} />
            ) : modal === "settings" ? (
              <Prefs p={p} set={settings} win={stats.win} />
            ) : modal === "clear" ? (
              <>
                <h2>Снять все украшения?</h2>
                <div className="row">
                  <button onClick={close}>Оставить</button>
                  <button
                    className="red"
                    onClick={() => {
                      change(empty);
                      close();
                    }}
                  >
                    Очистить
                  </button>
                </div>
              </>
            ) : modal === "card" ? (
              <Cards
                tree={tree}
                h={h}
                group={group}
                wish={custom.trim() || wish}
              />
            ) : (
              <>
                <h2>С наступающим Новым годом!</h2>
                <p>{wish}</p>
                <textarea
                  className="customWish"
                  placeholder="Добавь своё поздравление..."
                  value={custom}
                  maxLength={135}
                  rows={2}
                  onChange={(e) => {
                    CW(e.target.value);
                    save("customWish", e.target.value);
                  }}
                />
                <button className="red" onClick={() => open("card")}>
                  <Camera />
                  Сделать открытку
                </button>
                <button onClick={() => celebrate(true)}>
                  <Users />
                  Позвать всех!
                </button>
                <button onClick={() => leave("game")}>
                  Продолжить украшать
                </button>
                <button onClick={() => leave("select")}>
                  Позвать другого персонажа
                </button>
                <button onClick={close}>Просто любоваться</button>
                <div className="tg">
                  <Users />
                  {telegram.label}
                </div>
              </>
            )}
          </section>
        </div>
      )}
      {notice && (
        <div className="toast">
          <Award />
          {notice}
        </div>
      )}
    </main>
  );
}
