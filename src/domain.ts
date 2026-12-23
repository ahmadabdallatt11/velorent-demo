import { original, extras, minimum, type Vehicle } from "./config.ts";
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Amman" }).format(
    new Date(),
  );
export function add(date: string, n: number) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function duration(start: string, end: string, now = today()) {
  const valid = (d: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    add(d, 0) === d;
  return valid(start) && valid(end) && start >= now && start < end
    ? (Date.parse(end) - Date.parse(start)) / 86400000
    : 0;
}
export function qualifies(v: Vehicle, start: string, n: number) {
  if (!v.offer || n < minimum[v.offer]) return false;
  if (v.offer === 1) return n === 2 && new Date(start).getUTCDay() === 5;
  if (v.offer === 4) return ["03", "04"].includes(start.slice(5, 7));
  return true;
}
export function promo(v: Vehicle) {
  return (v.price * (100 - v.discount)) / 100;
}
export function quote(
  v: Vehicle,
  start: string,
  end: string,
  opts: number[] = [],
  now = today(),
) {
  const days = duration(start, end, now);
  const saving = qualifies(v, start, days) ? v.discount : 0;
  const rate = (v.price * (100 - saving)) / 100;
  const fees =
    extras.reduce((n, e, i) => n + (opts.includes(i) ? e.rate : 0), 0) * days;
  const rental = (Math.round(rate * 100) * days) / 100;
  return {
    days,
    saving,
    rate,
    fees,
    rental,
    total: Math.round((rental + fees) * 100) / 100,
  };
}
export const empty = {
  q: "",
  cat: "",
  min: "",
  max: "",
  seats: "",
  gear: "",
  fuel: "",
  available: "",
  offers: false,
  sort: "",
};
export function filter(
  list: Vehicle[],
  f: typeof empty,
  ar = false,
  rate: (v: Vehicle) => number = promo,
) {
  const cost = rate;
  const res = list.filter(
    (v) =>
      !v.hidden &&
      [v.ar, v.name].some((s) =>
        s.toLowerCase().includes(f.q.trim().toLowerCase()),
      ) &&
      (f.cat === "" || v.cat === +f.cat) &&
      cost(v) >= +f.min &&
      (!f.max || cost(v) <= +f.max) &&
      v.seats >= +f.seats &&
      (f.gear === "" || v.gear === +f.gear) &&
      (f.fuel === "" || v.fuel === +f.fuel) &&
      (f.available === "" || v.available === !!+f.available) &&
      (!f.offers || v.offer),
  );
  if (f.sort === "name")
    res.sort((a, b) =>
      ar ? a.ar.localeCompare(b.ar, "ar") : a.name.localeCompare(b.name),
    );
  if (f.sort === "asc" || f.sort === "desc")
    res.sort((a, b) => (cost(a) - cost(b)) * (f.sort === "asc" ? 1 : -1));
  return res;
}
export function validFleet(x: unknown): x is Vehicle[] {
  const int = (v: number, min: number, max: number) =>
    Number.isInteger(v) && v >= min && v <= max;
  return (
    Array.isArray(x) &&
    x.length <= 200 &&
    x.every(
      (v, i) =>
        v &&
        typeof v.id === "string" &&
        /^[a-z0-9-]+$/.test(v.id) &&
        v.id.length <= 80 &&
        x.findIndex((w) => w.id === v.id) === i &&
        [v.name, v.ar].every(
          (n) =>
            typeof n === "string" &&
            n.trim() &&
            n.length <= 60 &&
            !/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(n),
        ) &&
        int(v.year, 1990, 2035) &&
        int(v.cat, 0, 6) &&
        int(v.seats, 1, 15) &&
        int(v.gear, 0, 1) &&
        int(v.fuel, 0, 3) &&
        int(v.bags, 0, 12) &&
        int(v.price, 1, 5000) &&
        int(v.offer, 0, 6) &&
        int(v.discount, v.offer ? 1 : 0, v.offer ? 90 : 0) &&
        [v.hidden, v.available].every((b) => typeof b === "boolean") &&
        Array.isArray(v.photos) &&
        v.photos.length > 0 &&
        v.photos.length <= 8 &&
        v.photos.every(
          (p: unknown) =>
            typeof p === "string" &&
            p.length < 3000000 &&
            (original.some((c) => c.photos.includes(p)) ||
              /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(p)),
        ),
    )
  );
}
