import { copybook } from "./copy";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search, RotateCcw } from "lucide-react";
import { useSite } from "./state";
import { categories, gears, fuels } from "./config";
import { duration, qualifies, promo, filter, empty } from "./domain";
import { Grid, Heading, Fields } from "./ui";
export default function Fleet({ offers = false }: { offers?: boolean }) {
  const { cars, t, ar, pick, trip } = useSite();
  const [params] = useSearchParams();
  const [f, set] = useState({
    ...empty,
    cat: /^[0-6]$/.test(params.get("cat") || "") ? params.get("cat")! : "",
    available: /^[01]$/.test(params.get("available") || "")
      ? params.get("available")!
      : "",
  });
  const [open, toggle] = useState(false);
  const n = duration(trip.start, trip.end);
  const list = filter(cars, { ...f, offers: offers || f.offers }, ar, (v) =>
    offers || qualifies(v, trip.start, n) ? promo(v) : v.price,
  );
  const reset = () => set(empty);
  function select(
    k: "cat" | "gear" | "fuel" | "available" | "seats",
    label: string,
    items: string[][],
  ) {
    return (
      <label>
        {label}
        <select
          value={f[k]}
          onChange={(e) => set({ ...f, [k]: e.target.value })}
        >
          <option value="">{t(...copybook.any)}</option>
          {items.map((a, i) => (
            <option key={i} value={k === "seats" ? i + 2 : i}>
              {pick(a)}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div className="wrap page">
      <Heading
        tag={offers ? t(...copybook.rentalPackages) : t(...copybook.carRental)}
        title={offers ? t(...copybook.offersPackages) : t(...copybook.ourFleet)}
      />
      {!offers && (
        <>
          <div className="quick trip">
            <Fields />
          </div>
          <div className="tools">
            <label className="find">
              <Search />
              <input
                type="search"
                aria-label={t(...copybook.search)}
                placeholder={t(...copybook.searchByVehicleName)}
                value={f.q}
                onChange={(e) => set({ ...f, q: e.target.value })}
              />
            </label>
            <button
              className="btn black"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              <SlidersHorizontal size={18} />
              {t(...copybook.filters)}
            </button>
            <select
              aria-label={t(...copybook.sort)}
              value={f.sort}
              onChange={(e) => set({ ...f, sort: e.target.value })}
            >
              <option value="">{t(...copybook.recommended)}</option>
              <option value="asc">{t(...copybook.lowestPrice)}</option>
              <option value="desc">{t(...copybook.highestPrice)}</option>
              <option value="name">{t(...copybook.vehicleName)}</option>
            </select>
          </div>
          {open && (
            <div className="filters enter">
              {select("cat", t(...copybook.category), categories)}
              {(["min", "max"] as const).map((k, i) => (
                <label key={k}>
                  {i ? t(...copybook.maxDailyJOD) : t(...copybook.minDailyJOD)}
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    value={f[k]}
                    onChange={(e) => set({ ...f, [k]: e.target.value })}
                  />
                </label>
              ))}
              {select(
                "seats",
                t(...copybook.minimumSeats),
                Array.from({ length: 14 }, (_, i) => [
                  String(i + 2),
                  String(i + 2),
                ]),
              )}
              {select("gear", t(...copybook.transmission), gears)}
              {select("fuel", t(...copybook.fuel), fuels)}
              {select("available", t(...copybook.availability), [
                ["غير متاحة", "Unavailable"],
                ["متاحة", "Available"],
              ])}
              <label className="check">
                <input
                  type="checkbox"
                  checked={f.offers}
                  onChange={() => set({ ...f, offers: !f.offers })}
                />
                {t(...copybook.offersOnly)}
              </label>
            </div>
          )}
          <div className="results">
            <span aria-live="polite">
              {t(...copybook.results)} ({list.length}) ·{" "}
              {n ? (
                t(...copybook.pricesIncludeConditionalOffersWhereShown)
              ) : (
                <strong role="alert">
                  {t(...copybook.choosePickupTodayOrLaterFollowed)}
                </strong>
              )}
            </span>
            <button onClick={reset}>
              <RotateCcw size={15} />
              {t(...copybook.resetFilters)}
            </button>
          </div>
        </>
      )}
      {list.length ? (
        <Grid
          key={JSON.stringify(f)}
          list={list}
          deal={offers}
          dated={!offers}
        />
      ) : (
        <div className="empty">
          <Search size={36} />
          <h2>{t(...copybook.noMatchingVehicles)}</h2>
          {!offers && (
            <button className="btn" onClick={reset}>
              {t(...copybook.showAllVehicles)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
