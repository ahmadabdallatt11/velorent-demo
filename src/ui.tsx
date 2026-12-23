import { copybook } from "./copy";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  ChevronDown,
  Users,
  Settings2,
  Fuel,
  Search,
} from "lucide-react";
import {
  places,
  categories,
  fuels,
  gears,
  deals,
  type Vehicle,
} from "./config";
import { add, today, duration, promo, qualifies } from "./domain";
import { useSite, photo } from "./state";
export function Arrow() {
  return <ArrowRight className="direction" size={20} />;
}
export function Note() {
  const { t } = useSite();
  return (
    <p className="note">
      {t(...copybook.demoAIgeneratedImageryVehiclesSpecificationsRates)}
    </p>
  );
}
export function Image({
  id,
  alt,
  hero = false,
  big = false,
}: {
  id: string;
  alt: string;
  hero?: boolean;
  big?: boolean;
}) {
  const [bad, set] = useState("");
  return bad === id ? (
    <span role="img" aria-label={alt}>
      {alt}
    </span>
  ) : (
    <img
      width={hero ? 1828 : 760}
      height={hero ? 860 : 490}
      draggable={false}
      alt={alt}
      src={photo(id)}
      srcSet={
        id.startsWith("data:")
          ? undefined
          : photo(id, true) +
            (hero ? " 960w, " : " 380w, ") +
            photo(id) +
            (hero ? " 1800w" : " 720w")
      }
      sizes={
        hero || big
          ? "100vw"
          : "(max-width:680px) 95vw, (max-width:1024px) 46vw, 30vw"
      }
      loading={hero || big ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : big ? "auto" : "low"}
      onError={() => set(id)}
    />
  );
}
export function Fields() {
  const { trip, setTrip, t, pick } = useSite();
  const first = useRef<HTMLInputElement>(null),
    last = useRef<HTMLInputElement>(null);
  const floor = today();
  return (
    <>
      <label className="field">
        <MapPin />
        <span>
          {t(...copybook.pickupLocation)}
          <select
            value={trip.place}
            onChange={(e) => setTrip({ ...trip, place: +e.target.value })}
          >
            {places.map((p, i) => (
              <option key={i} value={i}>
                {pick(p)}
              </option>
            ))}
          </select>
        </span>
        <ChevronDown size={16} />
      </label>
      {(["start", "end"] as const).map((k, i) => {
        const ref = i ? last : first;
        return (
          <label
            className="field"
            key={k}
            onClick={() => {
              try {
                ref.current?.showPicker();
              } catch {
                ref.current?.focus();
              }
            }}
          >
            <CalendarDays />
            <span>
              {i ? t(...copybook.returnDate) : t(...copybook.pickupDate)}
              <input
                type="date"
                ref={ref}
                aria-label={
                  i ? t(...copybook.returnDate) : t(...copybook.pickupDate)
                }
                min={
                  i && trip.start && trip.start < "2099-12-31"
                    ? add(trip.start, 1)
                    : floor
                }
                required
                max="2099-12-31"
                value={trip[k]}
                onChange={(e) => {
                  const d = e.target.value;
                  setTrip({
                    ...trip,
                    [k]: d,
                    ...(!i && d && d < "2099-12-31" && d >= trip.end
                      ? { end: add(d, 1) }
                      : {}),
                  });
                }}
              />
            </span>
            <ChevronDown size={16} />
          </label>
        );
      })}
    </>
  );
}
export function Quick({ submit }: { submit: () => void }) {
  const { t, trip } = useSite();
  return (
    <form
      id="dates"
      className="quick wrap"
      onSubmit={(e) => {
        e.preventDefault();
        if (duration(trip.start, trip.end)) submit();
      }}
    >
      <Fields />
      <button className="btn">
        <Search size={20} />
        {t(...copybook.searchCars)}
      </button>
    </form>
  );
}
export function Specs({ v }: { v: Vehicle }) {
  const { pick, t } = useSite();
  return (
    <div className="specs">
      <span>
        <Users />
        {v.seats} {t(...copybook.seats2)}
      </span>
      <span>
        <Settings2 />
        {pick(gears[v.gear])}
      </span>
      <span>
        <Fuel />
        {pick(fuels[v.fuel])}
      </span>
    </div>
  );
}
export function Status({ v }: { v: Vehicle }) {
  const { t } = useSite();
  return (
    <small className={"status " + (v.available ? "" : "off")}>
      {v.available ? t(...copybook.available) : t(...copybook.unavailable)}
    </small>
  );
}
export function Card({
  v,
  deal = false,
  dated = false,
}: {
  v: Vehicle;
  deal?: boolean;
  dated?: boolean;
}) {
  const { name, t, pick, terms, money, trip, period } = useSite();
  const n = duration(trip.start, trip.end);
  const applies = !!v.offer && (!dated || qualifies(v, trip.start, n));
  const rate = applies ? promo(v) : v.price;
  return (
    <Link className="card" to={"/vehicle/" + v.id}>
      <div className="carpic">
        <Image id={v.photos[0]} alt={name(v)} />
        {applies && (
          <b className="badge">
            {t(...copybook.save)}
            {v.discount}%
          </b>
        )}
      </div>
      <div className="meta">
        <span>
          {pick(categories[v.cat])} · {v.year}
        </span>
        <Status v={v} />
      </div>
      <h3>{name(v)}</h3>
      {deal ? <strong>{pick(deals[v.offer])}</strong> : <Specs v={v} />}
      {v.offer > 0 && (
        <p className="condition">
          {!applies ? t("خصم ", "Save ") + v.discount + "% · " : ""}
          {terms(v)}
        </p>
      )}
      {dated && !!n && (
        <p className="subtotal">
          {period(n)} · {money(n * rate)}
        </p>
      )}
      <div className="cardfoot">
        <div>
          {applies && <del>{money(v.price)}</del>} <b>{money(rate)}</b> /{" "}
          {t(...copybook.day)}
        </div>
        <span>
          {t(...copybook.viewCar)} <Arrow />
        </span>
      </div>
    </Link>
  );
}
export function Grid({
  list,
  deal = false,
  dated = false,
}: {
  list: Vehicle[];
  deal?: boolean;
  dated?: boolean;
}) {
  return (
    <div className="grid">
      {list.map((v) => (
        <Card key={v.id} v={v} deal={deal} dated={dated} />
      ))}
    </div>
  );
}
export function Heading({ title, tag }: { title: string; tag: string }) {
  return (
    <div className="heading">
      <div className="kicker">{tag}</div>
      <h1>{title}</h1>
      <Note />
    </div>
  );
}
