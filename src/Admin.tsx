import { copybook } from "./copy";
import { useRef, useState } from "react";
import { Eye, EyeOff, Trash2, Pencil, Plus, RotateCcw, X } from "lucide-react";
import {
  categories,
  original,
  fuels,
  gears,
  deals,
  type Vehicle,
} from "./config";
import { useSite, photo } from "./state";
import { Status } from "./ui";
async function optimize(file: File) {
  if (
    file.size > 8e6 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error();
  const image = await createImageBitmap(file);
  if (image.width * image.height > 24000000) {
    image.close();
    throw Error();
  }
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/webp", 0.83);
}
export default function Admin() {
  const { t, pick, name, money, cars, save, terms } = useSite();
  const [draft, edit] = useState<Vehicle | null>(null),
    [error, warn] = useState(""),
    [busy, loading] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const commit = (list: Vehicle[]) => {
    if (!save(list)) {
      warn(t(...copybook.checkDetailsImageAndBrowserStorage));
      return;
    }
    warn("");
    dialog.current?.close();
    edit(null);
  };
  function open(v: Vehicle) {
    edit(v);
    warn("");
    dialog.current?.showModal();
  }
  function change(v: Vehicle) {
    commit(cars.map((c) => (c.id === v.id ? v : c)));
  }
  const v = draft;
  function number(
    k: "seats" | "bags" | "price" | "year" | "discount",
    label: string,
    min: number,
    max: number,
  ) {
    return (
      v && (
        <label>
          {label}
          <input
            type="number"
            required
            min={min}
            max={max}
            value={Number.isNaN(v[k]) ? "" : v[k]}
            onChange={(e) => edit({ ...v, [k]: e.target.valueAsNumber })}
          />
        </label>
      )
    );
  }
  function select(
    k: "cat" | "gear" | "fuel" | "offer",
    label: string,
    items: string[][],
  ) {
    return (
      v && (
        <label>
          {label}
          <select
            value={v[k]}
            onChange={(e) =>
              edit({
                ...v,
                [k]: +e.target.value,
                ...(k === "offer"
                  ? { discount: +e.target.value ? v.discount || 10 : 0 }
                  : {}),
              })
            }
          >
            {items.map((a, i) => (
              <option value={i} key={i}>
                {pick(a)}
              </option>
            ))}
          </select>
        </label>
      )
    );
  }
  return (
    <div className="wrap page admin">
      <div className="kicker">{t(...copybook.prototypeOnly)}</div>
      <h1>{t(...copybook.demoDashboard)}</h1>
      <p>{t(...copybook.changesStayInThisBrowserThis)}</p>
      <div className="actions">
        <button
          className="btn black"
          onClick={() =>
            open({
              ...original[1],
              id: crypto.randomUUID(),
              name: "",
              ar: "",
              photos: [],
              offer: 0,
              discount: 0,
            })
          }
        >
          <Plus />
          {t(...copybook.addVehicle)}
        </button>
        <button
          onClick={() =>
            confirm(t(...copybook.replaceAllLocalEditsWithThe)) &&
            commit(original)
          }
        >
          <RotateCcw />
          {t(...copybook.restoreDefaults)}
        </button>
      </div>
      {!v && error && <p role="alert">{error}</p>}
      {cars.map((c) => (
        <div key={c.id} className="row">
          <img src={photo(c.photos[0], true)} alt="" loading="lazy" />
          <div>
            <b>{name(c)}</b>
            <br />
            {c.year} · {money(c.price)}{" "}
            {c.offer ? "(−" + c.discount + "%)" : ""}
          </div>
          <button onClick={() => change({ ...c, available: !c.available })}>
            <Status v={c} />
          </button>
          <button onClick={() => change({ ...c, hidden: !c.hidden })}>
            {c.hidden ? <Eye /> : <EyeOff />}
            {c.hidden ? t(...copybook.show) : t(...copybook.hide)}
          </button>
          <button onClick={() => open(c)}>
            <Pencil />
            {t(...copybook.edit)}
          </button>
          <button
            aria-label={t(...copybook.delete) + name(c)}
            onClick={() =>
              confirm(t(...copybook.delete) + name(c) + "?") &&
              commit(cars.filter((x) => x.id !== c.id))
            }
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <dialog
        ref={dialog}
        onCancel={(e) => {
          if (busy) e.preventDefault();
          else edit(null);
        }}
      >
        {v && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (v.photos.length && v.name.trim() && v.ar.trim()) {
                if (cars.some((c) => c.id === v.id)) change(v);
                else commit([v, ...cars]);
              } else warn(t(...copybook.provideBothNamesAndAnImage));
            }}
          >
            <button
              type="button"
              className="close"
              aria-label={t(...copybook.close)}
              disabled={busy}
              onClick={() => {
                dialog.current?.close();
                edit(null);
                warn("");
              }}
            >
              <X />
            </button>
            <h2>{t(...copybook.vehicleDetails)}</h2>
            <div className="filters">
              {(["ar", "name"] as const).map((k) => (
                <label key={k}>
                  {k === "ar" ? "الاسم بالعربية" : "English name"}
                  <input
                    required
                    value={v[k]}
                    maxLength={60}
                    onChange={(e) => edit({ ...v, [k]: e.target.value })}
                  />
                </label>
              ))}
              {number("year", t(...copybook.year), 1990, 2035)}
              {number("price", t(...copybook.dailyJOD), 1, 5000)}
              {select("cat", t(...copybook.category), categories)}
              {select("fuel", t(...copybook.fuel), fuels)}
              {select("gear", t(...copybook.transmission), gears)}
              {number("seats", t(...copybook.seats), 1, 15)}
              {number("bags", t(...copybook.bags), 0, 12)}
              {select("offer", t(...copybook.offer), deals)}
              {v.offer > 0 && (
                <>
                  {number("discount", t(...copybook.discount), 1, 90)}
                  <p>{terms(v)}</p>
                </>
              )}
              {(["available", "hidden"] as const).map((k) => (
                <label className="check" key={k}>
                  <input
                    type="checkbox"
                    checked={v[k]}
                    onChange={() => edit({ ...v, [k]: !v[k] })}
                  />
                  {k === "available"
                    ? t(...copybook.available)
                    : t(...copybook.hidden)}
                </label>
              ))}
            </div>
            <p>{t(...copybook.clickAnImageToUseAs)}</p>
            <div className="photos">
              {v.photos.map((p, i) => (
                <div key={i}>
                  <button
                    disabled={busy}
                    type="button"
                    onClick={() =>
                      edit({
                        ...v,
                        photos: [p, ...v.photos.filter((_, j) => j !== i)],
                      })
                    }
                  >
                    <img src={photo(p, true)} alt={String(i + 1)} />
                  </button>
                  <button
                    type="button"
                    aria-label={t(...copybook.remove)}
                    disabled={busy}
                    onClick={() =>
                      edit({ ...v, photos: v.photos.filter((_, j) => j !== i) })
                    }
                  >
                    <X />
                  </button>
                </div>
              ))}
            </div>
            <input
              aria-label={t(...copybook.uploadPhoto)}
              type="file"
              disabled={busy || v.photos.length >= 8}
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                loading(true);
                try {
                  const data = await optimize(file);
                  edit({ ...v, photos: [...v.photos, data] });
                  warn("");
                } catch {
                  warn(t(...copybook.checkFileTypeAndSize));
                } finally {
                  loading(false);
                }
              }}
            />
            <p role="alert">{error}</p>
            <button className="btn black" disabled={busy}>
              {t(...copybook.saveChanges)}
            </button>
          </form>
        )}
      </dialog>
    </div>
  );
}
