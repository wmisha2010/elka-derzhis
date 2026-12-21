import { useState, useEffect, useRef } from "react";
import { set, entries, del } from "idb-keyval";
import { Download, Share2, Trash2, Mail, Images } from "lucide-react";
import { Tree, heroes, wishes, range, telegram } from "./data";
import { paint, room, img, fit, star, halo } from "./art";
function download(blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "С Новым годом.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function share(b: Blob) {
  const files = [new File([b], "Ёлка.png", { type: "image/png" })];
  try {
    if (navigator.canShare?.({ files }))
      return await navigator.share({ files });
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
  }
  download(b);
}
export function Gallery({ play }: { play: () => void }) {
  const [list, update] = useState<[number, Blob][]>([]),
    [err, error] = useState(false);
  useEffect(() => {
    entries<number, Blob>()
      .then((l) => update(l.reverse()))
      .catch(() => error(true));
  }, []);
  return (
    <>
      <h2>Мои открытки</h2>
      {!list.length ? (
        <div className="empty">
          <Mail size={64} />
          <p>
            {err
              ? "Браузер ограничил доступ к галерее."
              : "Здесь будут храниться твои открытки."}
          </p>
          <button className="red" onClick={play}>
            Нарядить ёлку
          </button>
        </div>
      ) : (
        <div className="gallery">
          {list.map(([id, b]) => (
            <div key={id}>
              <Photo blob={b} />
              <div className="row">
                <button aria-label="Скачать" onClick={() => download(b)}>
                  <Download />
                </button>
                <button aria-label="Поделиться" onClick={() => share(b)}>
                  <Share2 />
                </button>
                <button
                  aria-label="Удалить"
                  onClick={async () => {
                    if (confirm("Удалить открытку?")) {
                      await del(id);
                      update(list.filter(([k]) => k !== id));
                    }
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
function Photo({ blob }: { blob: Blob }) {
  let ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    ref.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <img alt="Новогодняя открытка" ref={ref} />;
}
export function Cards({
  tree,
  h,
  group,
  wish,
}: {
  tree: Tree;
  h: number;
  group: boolean;
  wish: string;
}) {
  const [name, N] = useState(""),
    [text, T] = useState(wish),
    [frame, F] = useState(0),
    [format, O] = useState(0),
    [show, S] = useState(true),
    [blob, B] = useState<Blob>(),
    [saved, A] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!,
      w = (canvas.width = format ? 1080 : 1920),
      H = (canvas.height = format === 2 ? 1920 : 1080);
    let valid = true;
    B(undefined);
    A("");
    const gold = ["#ffda79", "#def6ff", "#ff8484"][frame];
    const k = H / room.height;
    c.drawImage(room, (w - room.width * k) / 2, 0, room.width * k, H);
    c.fillStyle = "#19091e50";
    c.fillRect(0, 0, w, H);
    let height = H * (group && show ? 0.68 : 0.8);
    c.save();
    c.translate((w - height * 0.7) / 2, H * 0.025);
    c.scale(height / 1000, height / 1000);
    paint(c, tree, 3200, { final: 6000 });
    c.restore();
    if (show) {
      const n = heroes.length,
        size = group
          ? Math.min(w * 0.076, H * 0.16)
          : Math.min(w * 0.32, H * 0.38),
        gap = group ? size * 0.09 : 0,
        total = group ? n * size + (n - 1) * gap : size;
      (group ? range(n) : [h]).forEach((j, i) => {
        const x = group
            ? (w - total) / 2 + size / 2 + i * (size + gap)
            : w * 0.21,
          y = H * 0.785 - size / 2;
        c.save();
        c.beginPath();
        c.arc(x, y, size * 0.48, 0, Math.PI * 2);
        c.fillStyle = "#512014";
        c.fill();
        c.lineWidth = 7;
        c.strokeStyle = gold;
        c.stroke();
        c.clip();
        fit(c, img(heroes[j].src), x, y + size * 0.03, size);
        c.restore();
      });
    }
    const g = c.createLinearGradient(0, H * 0.72, 0, H);
    g.addColorStop(0, "transparent");
    g.addColorStop(0.38, "#280d0ff5");
    g.addColorStop(1, "#170609");
    c.fillStyle = g;
    c.fillRect(0, H * 0.72, w, H * 0.28);
    c.strokeStyle = gold;
    for (const a of [18, 32]) {
      c.lineWidth = a === 18 ? 9 : 2;
      c.strokeRect(a, a, w - a * 2, H - a * 2);
    }
    for (let j = 0; j < 34; j++) {
      let x = 34 + ((w - 68) * (j % 17)) / 16,
        y = j < 17 ? 34 : H - 34;
      halo(c, x, y, 36, gold);
      star(c, x, y, j % 4 === 0 ? 19 : 9, gold);
    }
    c.textAlign = "center";
    c.fillStyle = gold;
    c.font = `900 ${format === 2 ? 80 : 60}px Nunito`;
    c.fillText(
      (name ? name + ", с" : "С") + " Новым годом!",
      w / 2,
      H * 0.855,
      w * 0.88,
    );
    c.fillStyle = "#fff3d8";
    c.font = `800 ${format === 2 ? 46 : 34}px Nunito`;
    const words = text.trim().split(/\s+/),
      lines = [""];
    for (const word of words) {
      let a = lines.length - 1;
      if (
        lines[a] &&
        c.measureText(lines[a] + " " + word).width > w * 0.87 &&
        a < 2
      )
        lines.push(word);
      else lines[a] += (lines[a] ? " " : "") + word;
    }
    lines.forEach((l, i) =>
      c.fillText(
        l,
        w / 2,
        H * (0.918 + (i - (lines.length - 1) / 2) * 0.034),
        w * 0.87,
      ),
    );
    canvas.toBlob((b) => {
      if (valid && b) B(b);
    });
    return () => {
      valid = false;
    };
  }, [name, text, frame, format, show, tree, h, group]);
  return (
    <>
      <h2>{group ? "Вся банда в сборе!" : "Новогодняя открытка"}</h2>
      <div className="editor">
        <canvas ref={ref} />
        <div className="form">
          <input
            placeholder="Имя получателя"
            value={name}
            maxLength={32}
            onChange={(e) => N(e.target.value)}
          />
          <textarea
            placeholder="Твоё поздравление"
            value={text}
            maxLength={135}
            onChange={(e) => T(e.target.value)}
          />
          <select value="" onChange={(e) => T(e.target.value)}>
            <option value="" disabled>
              Выбрать пожелание
            </option>
            {wishes.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select value={format} onChange={(e) => O(+e.target.value)}>
            {[
              "Горизонтальная • 1920×1080",
              "Квадратная • 1080×1080",
              "Вертикальная • 1080×1920",
            ].map((x, i) => (
              <option value={i} key={x}>
                {x}
              </option>
            ))}
          </select>
          <select value={frame} onChange={(e) => F(+e.target.value)}>
            {["Золотая рамка", "Ледяная рамка", "Рубиновая рамка"].map(
              (x, i) => (
                <option value={i} key={x}>
                  {x}
                </option>
              ),
            )}
          </select>
          <label>
            Показать {group ? "всех" : "героя"}
            <input type="checkbox" checked={show} onChange={() => S(!show)} />
          </label>
          <button
            className="red"
            disabled={!blob}
            onClick={() => download(blob!)}
          >
            <Download /> Скачать PNG
          </button>
          <button disabled={!blob} onClick={() => share(blob!)}>
            <Share2 /> Поделиться
          </button>
          <button
            disabled={!blob || saved === "В галерее!"}
            onClick={() =>
              set(Date.now(), blob)
                .then(() => A("В галерее!"))
                .catch(() => A("Нет места. Скачай PNG"))
            }
          >
            <Images />
            {saved || "Сохранить в галерею"}
          </button>
          <div className="tg">При поддержке группы «{telegram.name}»</div>
        </div>
      </div>
    </>
  );
}
