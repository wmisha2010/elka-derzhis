import { useState, useEffect, useRef, PointerEvent as PE } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCw,
  Trash2,
  X,
} from "lucide-react";
import { catalog, label, tabs, Toy, Tree, split } from "./data";
import { paint, icon, bulb, pos, img } from "./art";
export type Scene = {
  gift: () => void;
  tree: Tree;
  h: number;
  change: (t: Tree, placed?: Toy) => void;
  hide: boolean;
  power: number;
  low: boolean;
  final: number;
  animation: { from: number; at: number };
  found: () => void;
};
function Thumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const c = ref.current.getContext("2d")!;
    c.clearRect(0, 0, 110, 110);
    if (id[0] === "l") {
      for (let j = 0; j < 5; j++)
        bulb(
          c,
          15 + j * 20,
          43 + 21 * Math.sin(j * 0.79),
          +id.slice(1),
          j,
          0,
          0,
        );
    } else icon(c, id, 55, 55, 100);
  }, [id]);
  return "ut".includes(id[0]) ? (
    <img src={img(id).src} draggable={false} />
  ) : (
    <canvas width="110" height="110" ref={ref} />
  );
}
export default function Decor({
  tree,
  h,
  gift,
  change,
  hide,
  power,
  low,
  final,
  animation,
  found,
}: Scene) {
  const ref = useRef<HTMLCanvasElement>(null),
    tray = useRef<HTMLDivElement>(null),
    [tab, T] = useState(0),
    [active, A] = useState(""),
    [idx, I] = useState(-1),
    [drag, D] = useState<{ o: Toy; x: number; y: number }>(),
    [page, P] = useState(0),
    [count, K] = useState(8),
    [eyes, E] = useState(0);
  const list = catalog(h)[tab],
    items = tree.items,
    selected = items[idx];
  useEffect(() => {
    I(-1);
    A("");
    D(undefined);
  }, [h, hide, tree]);
  useEffect(() => {
    if (power !== 6) return;
    const t = setInterval(() => E((n) => (n + 1) % 4), 1800);
    return () => clearInterval(t);
  }, [power]);
  useEffect(() => {
    if (!tray.current) return;
    const ro = new ResizeObserver(([a]) => {
      K(
        Math.max(
          3,
          Math.floor(a.contentRect.width / (innerWidth < 660 ? 62 : 85)),
        ),
      );
      P(0);
    });
    ro.observe(tray.current);
    return () => ro.disconnect();
  }, [hide]);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    let id = 0,
      last = -100;
    function draw(t: number) {
      if (t - last >= (low ? 65 : 30)) {
        last = t;
        c.clearRect(0, 0, 700, 1000);
        paint(c, tree, t, {
          idx,
          drag: drag?.o,
          power,
          low,
          final: final ? t - final : undefined,
          ...animation,
        });
      }
      id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [tree, idx, drag, power, low, final, animation]);
  function point(x: number, y: number) {
    const r = ref.current!.getBoundingClientRect();
    return {
      x: (700 * (x - r.left)) / r.width,
      y: (1000 * (y - r.top)) / r.height,
    };
  }
  function update(n: number, o?: Toy) {
    change({
      ...tree,
      items: o
        ? items.map((a, i) => (i === n ? o : a))
        : items.filter((_, i) => i !== n),
    });
    if (o) requestAnimationFrame(() => I(n));
  }
  function put(id: string, x: number, y: number, idx = -1) {
    const moving = idx >= 0 ? items[idx] : undefined;
    const itemId = id || moving?.id || "";
    const floor =
      itemId === "t13" || (idx < 0 && tab === 5) || !!moving?.floor;
    if (y < 0 || y > 1000 || x < 0 || x > 700) return;
    if (idx < 0 && tab === 2) return change({ ...tree, light: +id.slice(1) });
    if (idx < 0 && tab === 3) return change({ ...tree, top: id });
    let r = moving?.r ?? 0;
    if (floor) {
      x = Math.max(80, Math.min(620, x));
      y = Math.max(890, Math.min(950, y));
      if (itemId === "t24") {
        x = 350;
        y = 925;
      }
      if (itemId === "t13") {
        const n = items.filter((a, i) => a.id === "t13" && i !== idx).length;
        x = 350 + n * 70;
        y = 940;
        r = 0;
      }
      if (!moving) r = (Math.random() - 0.5) * 7;
    } else {
      y = Math.min(896, Math.max(108, y));
      const edge = y * 0.32 + 10;
      x = Math.max(350 - edge, Math.min(350 + edge, x));
      if (!moving) r = (Math.random() - 0.5) * 10;
    }
    if (idx >= 0) return update(idx, { ...items[idx], x, y, floor, r });
    const o = {
      id: itemId,
      x,
      y,
      floor,
      s: floor ? 134 : 72 + Math.random() * 10,
      r,
    };
    change({ ...tree, items: [...items, o] }, o);
  }
  function start(e: PE, id = "", n = -1) {
    if (hide || e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const x = e.clientX,
      y = e.clientY;
    let moved = false;
    const item =
      n >= 0 ? items[n] : { id, s: tab === 5 ? 134 : 76, r: 0, x: 0, y: 0 };
    I(n);
    function move(ev: PointerEvent) {
      if (Math.hypot(ev.clientX - x, ev.clientY - y) < 5 && !moved) return;
      moved = true;
      if (item.id)
        D({
          x: ev.clientX,
          y: ev.clientY,
          o: { ...item, ...point(ev.clientX, ev.clientY) },
        });
    }
    function end(ev: PointerEvent) {
      el.removeEventListener("pointermove", move as EventListener);
      el.removeEventListener("pointerup", end as EventListener);
      el.removeEventListener("pointercancel", end as EventListener);
      D(undefined);
      if (ev.type === "pointercancel") return;
      const p = point(ev.clientX, ev.clientY);
      if (moved && item.id) put(item.id, p.x, p.y, n);
      else if (id) {
        if (tab === 2 || tab === 3) put(id, 350, 400);
        else A(active === id ? "" : id);
      } else if (active) put(active, p.x, p.y);
      else if (n >= 0 && item.id === "t22" && Math.random() < 0.4) gift();
    }
    el.addEventListener("pointermove", move as EventListener);
    el.addEventListener("pointerup", end as EventListener);
    el.addEventListener("pointercancel", end as EventListener);
  }
  return (
    <>
      <div className={"fir fx" + power}>
        <canvas
          aria-label="Ёлка"
          width="700"
          height="1000"
          ref={ref}
          onPointerDown={(e) => {
            const p = point(e.clientX, e.clientY);
            let i = items.length - 1;
            for (; i >= 0; i--) {
              const a = pos(items[i], performance.now());
              if (
                Math.hypot(a.x - p.x, a.y - p.y) <
                Math.max(41, items[i].s * 0.52)
              )
                break;
            }
            start(e, "", active ? -1 : i);
          }}
        />
        {[1, 6].includes(power) && (
          <button
            className="eyes"
            style={{
              left: [42, 55, 28, 49][eyes] + "%",
              top: [38, 55, 69, 22][eyes] + "%",
            }}
            onClick={found}
            aria-label="Нашёл!"
          >
            <i />
            <i />
          </button>
        )}
      </div>
      {!hide && (
        <>
          <div className="tray">
            <div className="tabs">
              {tabs.map((x, i) => (
                <button
                  key={x}
                  className={tab === i ? "on" : ""}
                  onClick={() => {
                    T(i);
                    A("");
                    P(0);
                    I(-1);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="shelf">
              <button
                aria-label="Назад"
                onClick={() =>
                  P(page > 0 ? page - 1 : Math.ceil(list.length / count) - 1)
                }
                disabled={list.length <= count}
              >
                <ChevronLeft />
              </button>
              <div ref={tray} className="items">
                {list.slice(page * count, page * count + count).map((id) => (
                  <button
                    title={label(id)}
                    aria-label={label(id)}
                    className={
                      active === id ||
                      (tab === 2 && tree.light === +id.slice(1)) ||
                      (tab === 3 && tree.top === id)
                        ? "chosen"
                        : ""
                    }
                    key={id}
                    onPointerDown={(e) => start(e, id)}
                    onClick={(e) => {
                      if (!e.detail) {
                        if (tab === 2 || tab === 3) put(id, 350, 400);
                        else A(id);
                      }
                    }}
                  >
                    <Thumb id={id} />
                  </button>
                ))}
              </div>
              <button
                aria-label="Вперёд"
                onClick={() =>
                  P((page + 1) * count >= list.length ? 0 : page + 1)
                }
                disabled={list.length <= count}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          {selected && !drag ? (
            <div className="tools row">
              <button
                title="Уменьшить"
                onClick={() =>
                  update(idx, { ...selected, s: Math.max(35, selected.s - 16) })
                }
              >
                <Minus />
              </button>
              <button
                title="Увеличить"
                onClick={() =>
                  update(idx, {
                    ...selected,
                    s: Math.min(200, selected.s + 16),
                  })
                }
              >
                <Plus />
              </button>
              <button
                title="Повернуть"
                onClick={() => update(idx, { ...selected, r: selected.r + 30 })}
              >
                <RotateCw />
              </button>
              <button title="Снять" onClick={() => update(idx)}>
                <Trash2 />
              </button>
              <button title="Готово" onClick={() => I(-1)}>
                <X />
              </button>
            </div>
          ) : tab === 2 ? (
            <div className="tools row">
              <select
                aria-label="Режим свечения"
                value={tree.mode}
                onChange={(e) => change({ ...tree, mode: +e.target.value })}
              >
                {split("Постоянный свет|Мерцание|Волна|Смена цвета").map(
                  (v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ),
                )}
              </select>
              <button
                title="Снять гирлянду"
                onClick={() => change({ ...tree, light: -1 })}
              >
                <X />
              </button>
            </div>
          ) : tab === 3 && tree.top ? (
            <button
              className="tools"
              onClick={() => change({ ...tree, top: "" })}
            >
              Снять макушку
            </button>
          ) : active && !drag ? (
            <div className="tools row">
              <button onClick={() => A("")}>
                Нажми на ёлку <X />
              </button>
            </div>
          ) : null}
          {drag && (
            <div className="ghost" style={{ left: drag.x, top: drag.y }}>
              <Thumb id={drag.o.id} />
            </div>
          )}
        </>
      )}
    </>
  );
}
