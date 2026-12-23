import { copybook } from "./copy";
import { createContext, useContext } from "react";
import { type Vehicle, minimum } from "./config";
export type Trip = { start: string; end: string; place: number };
export type State = {
  ar: boolean;
  flip: () => void;
  cars: Vehicle[];
  save: (x: Vehicle[]) => boolean;
  trip: Trip;
  setTrip: (x: Trip) => void;
};
export const Context = createContext<State>(null!);
export function useSite() {
  const state = useContext(Context),
    { ar } = state;
  const t = (a: string, e: string) => (ar ? a : e);
  const pick = (a: string[]) => a[ar ? 0 : 1];
  const name = (v: Vehicle) => t(v.ar, v.name);
  const money = (n: number) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n) +
    " " +
    t(...copybook.jod);
  const period = (n: number) =>
    ar
      ? n === 1
        ? "يوم واحد"
        : n === 2
          ? "يومان"
          : n <= 10
            ? n + " أيام"
            : n + " يومًا"
      : n + (n === 1 ? " day" : " days");
  const terms = (v: Vehicle) =>
    v.offer === 1
      ? t(...copybook.fridayToSundayOnly2Days)
      : period(minimum[v.offer]) +
        t(...copybook.minimum) +
        (v.offer === 4 ? t(...copybook.marchOrAprilPickup) : "");
  return { ...state, t, pick, name, money, period, terms };
}
export const base = import.meta.env.BASE_URL;
export const photo = (key: string, sm = false) =>
  key.startsWith("data:")
    ? key
    : base + "images/" + key + (sm ? "-sm" : "") + ".webp";
