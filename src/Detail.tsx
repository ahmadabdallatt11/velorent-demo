import { copybook } from "./copy";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronRight,
  ChevronLeft,
  X,
  Expand,
  Luggage,
  Copy,
  Check,
} from "lucide-react";
import { useSite } from "./state";
import {
  brand,
  places,
  extras,
  labels,
  categories,
  type Vehicle,
  deals,
} from "./config";
import { quote, add, today, promo } from "./domain";
import { Note, Grid, Fields, Specs, Status, Image, Arrow } from "./ui";
function Gallery({ v }: { v: Vehicle }) {
  const { pick, name, t } = useSite();
  const [i, set] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null),
    start = useRef(0);
  const len = v.photos.length;
  const step = (n: number) => set((i + n + len) % len);
  const title = (k: string) =>
    k.startsWith("data:")
      ? name(v)
      : pick(
          labels[
            k.endsWith("-1")
              ? 1
              : k.endsWith("-2")
                ? 2
                : k.endsWith("-back") || k === "rear"
                  ? 3
                  : 0
          ],
        );
  function view(full: boolean) {
    return (
      <div
        className="gallery"
        onKeyDown={(e) => {
          if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
            e.preventDefault();
            step(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div
          className={
            "stage " +
            (v.photos[i].endsWith("-main") &&
            [
              "rio",
              "sunny",
              "attrage",
              "corolla",
              "cerato",
              "camry",
              "sonata",
              "tucson",
            ].includes(v.id)
              ? "pano"
              : "")
          }
          dir="ltr"
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const d = e.changedTouches[0].clientX - start.current;
            if (Math.abs(d) > 50) step(d < 0 ? 1 : -1);
          }}
        >
          <Image
            key={i}
            id={v.photos[i]}
            big
            alt={name(v) + " · " + title(v.photos[i])}
          />
          {len > 1 && (
            <>
              <button
                aria-label={t(...copybook.previous)}
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <button aria-label={t(...copybook.next)} onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </>
          )}
          <button
            className="expand"
            aria-label={full ? t(...copybook.close) : t(...copybook.fullscreen)}
            onClick={() =>
              full ? dlg.current?.close() : dlg.current?.showModal()
            }
          >
            {full ? <X /> : <Expand />}
          </button>
          <span aria-live="polite">
            {i + 1} / {len}
          </span>
        </div>
        <div className="thumbs" dir="ltr">
          {v.photos.map((p, j) => (
            <button
              key={p + j}
              aria-pressed={i === j}
              aria-label={title(p) + " " + (j + 1)}
              onClick={() => set(j)}
            >
              <Image id={p} alt={title(p)} />
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (
    <>
      {view(false)}
      <dialog className="full" ref={dlg} aria-label={name(v)}>
        {view(true)}
      </dialog>
    </>
  );
}
function Booking({ v }: { v: Vehicle }) {
  const { trip, t, pick, name, money, period, terms } = useSite();
  const { start, end } = trip;
  const [opt, set] = useState<number[]>([]);
  const [copied, copy] = useState(0);
  const review = useRef<HTMLDialogElement>(null),
    area = useRef<HTMLTextAreaElement>(null);
  const estimate = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!estimate.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    observer.observe(estimate.current);
    return () => observer.disconnect();
  }, []);
  const q = quote(v, start, end, opt);
  const valid = q.days > 0 && end <= "2099-12-31";
  const selected =
    extras
      .filter((_, i) => opt.includes(i))
      .map((e) => pick(e.name))
      .join(" + ") || t(...copybook.none);
  const msg = [
    t(...copybook.helloIdLikeToInquireAbout) +
      " " +
      name(v) +
      " " +
      v.year +
      t("؟", "?"),
    t(...copybook.pickupAndReturn) + " — " + pick(places[trip.place]),
    t("من ", "From ") +
      start +
      t(" إلى ", " to ") +
      end +
      " · " +
      period(q.days),
    money(q.rate) +
      " × " +
      q.days +
      " = " +
      money(q.rental) +
      (q.saving ? " (" + t(...copybook.save) + q.saving + "%)" : ""),
    t(...copybook.extras) + " — " + selected + " · " + money(q.fees),
    t(...copybook.estimatedTotal) + " — " + money(q.total),
    t(...copybook.demoInquiryOnlyNoReservationMade),
  ].join("\n");
  return (
    <aside id="booking" ref={estimate}>
      <h2>{t(...copybook.yourEstimate)}</h2>
      <Fields />
      {!valid && (
        <p role="alert">{t(...copybook.choosePickupTodayOrLaterFollowed)}</p>
      )}
      <h3>{t(...copybook.optionalExtras)}</h3>
      {extras.map((e, i) => (
        <label className="check" key={i}>
          <input
            type="checkbox"
            checked={opt.includes(i)}
            onChange={() =>
              set(opt.includes(i) ? opt.filter((a) => a !== i) : [...opt, i])
            }
          />
          {pick(e.name)}{" "}
          <span>
            +{money(e.rate)} / {t(...copybook.day)}
          </span>
        </label>
      ))}
      {valid && (
        <>
          <div className="sum">
            {period(q.days)} × {money(q.rate)}
            <b>{money(q.rental)}</b>
          </div>
          {v.offer > 0 && (
            <p className="condition">
              {q.saving
                ? t(...copybook.appliedDiscount) + q.saving + "%"
                : t(...copybook.offerConditionsUnmet) + terms(v)}
            </p>
          )}
          <div className="sum">
            {t(...copybook.extras)}
            <b>{money(q.fees)}</b>
          </div>
          <div className="sum total" aria-live="polite">
            {t(...copybook.total)}
            <b key={q.total} className="enter">
              {money(q.total)}
            </b>
          </div>
        </>
      )}
      <button
        className="btn"
        disabled={!valid || !v.available}
        onClick={() => {
          copy(0);
          review.current?.showModal();
        }}
      >
        {v.available
          ? t(...copybook.reviewInquiry)
          : t(...copybook.unavailable)}
        <Arrow />
      </button>
      <p className="note">{t(...copybook.demoOnlyNoBookingOrPayment)}</p>
      <dialog ref={review} className="review">
        <button
          className="close"
          aria-label={t(...copybook.close)}
          onClick={() => review.current?.close()}
        >
          <X />
        </button>
        <h2>{t(...copybook.whatsappPreview)}</h2>
        <textarea
          aria-label={t(...copybook.inquiryText)}
          ref={area}
          readOnly
          rows={10}
          value={msg}
        />
        <button
          className="btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(msg);
              copy(1);
            } catch {
              area.current?.select();
              copy(2);
            }
          }}
        >
          {copied === 1 ? <Check /> : <Copy />}
          {copied === 1 ? t(...copybook.copied) : t(...copybook.copyInquiry)}
        </button>
        <p role="status">
          {copied === 2
            ? t(...copybook.copyTheSelectedTextManually)
            : t(...copybook.nothingHasBeenSent)}
        </p>
        {/^[1-9]\d{7,14}$/.test(brand.whatsapp) && (
          <a
            className="underline"
            rel="noopener noreferrer"
            target="_blank"
            href={
              "https://wa.me/" +
              brand.whatsapp +
              "?text=" +
              encodeURIComponent(msg)
            }
          >
            {t(...copybook.openWhatsApp)}
          </a>
        )}
      </dialog>
      {valid && !inView && (
        <a
          className="mobileSum"
          href={"#/vehicle/" + v.id + "#booking"}
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("booking")?.scrollIntoView();
          }}
        >
          {period(q.days)} · {money(q.total)}{" "}
          <span>{t(...copybook.estimate)} ↑</span>
        </a>
      )}
    </aside>
  );
}
export default function Detail() {
  const { id } = useParams(),
    { cars, name, t, pick, money, terms, trip } = useSite();
  const v = cars.find((c) => c.id === id && !c.hidden);
  if (!v)
    return (
      <div className="wrap block">
        <h2>{t(...copybook.vehicleNotListed)}</h2>
        <Link className="btn" to="/fleet">
          {t(...copybook.fleet)}
        </Link>
      </div>
    );
  const start =
    trip.start && trip.start >= today() && trip.start <= "2099-12-31"
      ? trip.start
      : today();
  const similar = cars
    .filter((c) => c.id !== id && !c.hidden)
    .sort(
      (a, b) =>
        Number(b.cat === v.cat) - Number(a.cat === v.cat) ||
        Math.abs(a.price - v.price) - Math.abs(b.price - v.price),
    )
    .slice(0, 3);
  return (
    <div className="wrap page detail">
      <Link className="back" to="/fleet">
        <Arrow />
        {t(...copybook.allVehicles)}
      </Link>
      <div className="columns">
        <article>
          <div className="meta">
            {pick(categories[v.cat])} · {v.year}
            <Status v={v} />
          </div>
          <h1>{name(v)}</h1>
          <Gallery v={v} />
          <Specs v={v} />
          <p className="luggage">
            {Array.from({ length: v.bags }, (_, i) => (
              <Luggage size={18} key={i} />
            ))}{" "}
            {t(...copybook.estimatedBags)} · {v.bags}
          </p>
          <div className="rates">
            <div>
              {t(...copybook.oneDay)} <b>{money(v.price)}</b>
            </div>
            <div>
              {t(...copybook.weekFromPickup)}{" "}
              <b>{money(quote(v, start, add(start, 7)).total)}</b>
            </div>
          </div>
          {!!v.offer && (
            <p>
              <b>
                {pick(deals[v.offer])} · {money(promo(v))} /{" "}
                {t(...copybook.day)} (−{v.discount}%)
              </b>
              <br />
              {terms(v)}
            </p>
          )}
          <h3>{t(...copybook.exampleRentalTerms)}</h3>
          <p>{t(...copybook.age21WithValidLicenceAnd)}</p>
          <Note />
        </article>
        <Booking v={v} />
      </div>
      {similar.length > 0 && (
        <section className="block">
          <h2>{t(...copybook.youMightAlsoLike)}</h2>
          <Grid list={similar} />
        </section>
      )}
    </div>
  );
}
