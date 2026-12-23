import { copybook } from "./copy";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ChevronLeft,
  Plus,
  MapPin,
  CalendarRange,
  ReceiptText,
} from "lucide-react";
import { categories, brand } from "./config";
import { useSite, photo } from "./state";
import { Quick, Note, Image, Arrow, Grid } from "./ui";
import { filter, empty } from "./domain";
const scenes = [
  ["cover", "g-class", "وادي رم", "Wadi Rum"],
  ["sport", "911", "البحر الميت", "Dead Sea"],
  ["city", "range-rover", "عمّان", "Amman"],
];
function Hero() {
  const { t, ar, cars } = useSite();
  const active = scenes.filter((s) =>
    cars.some((v) => !v.hidden && v.id === s[1]),
  );
  const [index, set] = useState(0);
  const [img, id, arabic, english] = active[index] || scenes[0];
  const v = cars.find((c) => c.id === id && !c.hidden);
  const hero = useRef<HTMLElement>(null);
  const [intro, show] = useState(() => {
    try {
      return (
        !sessionStorage.getItem("vr.seen") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !location.hash.includes("/#")
      );
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!intro) return;
    try {
      sessionStorage.setItem("vr.seen", "1");
    } catch {
      /* ephemeral */
    }
    const asset = hero.current?.querySelector<HTMLImageElement>(".scene > img");
    const timer = setTimeout(() => show(false), 1950);
    let cancelled = false;
    // End the reveal once the hero is decoded, capped even on slow connections.
    const ready = Promise.all([
      asset?.decode().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 1780)),
    ]);
    ready.then(() => {
      if (!cancelled) show(false);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [intro]);
  useEffect(() => {
    const el = hero.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    function update() {
      frame = 0;
      const p = motion.matches
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / el.offsetHeight));
      if (previous !== p) {
        previous = p;
        el.style.setProperty("--scroll", String(p));
      }
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function move(e: PointerEvent) {
      if (motion.matches || e.pointerType !== "mouse") return;
      el.style.setProperty("--x", (e.clientX / innerWidth - 0.5) * 14 + "px");
      el.style.setProperty("--y", (e.clientY / innerHeight - 0.5) * 10 + "px");
    }
    if (window.scrollY) scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    el.addEventListener("pointermove", move);
    motion.addEventListener("change", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      el.removeEventListener("pointermove", move);
      motion.removeEventListener("change", scroll);
    };
  }, []);
  return (
    <section ref={hero} className={"hero " + (intro ? "intro" : "")}>
      <div className="shot" key={img}>
        <div className="scene">
          <Image id={img} hero alt={v?.name || "Mercedes-Benz G-Class"} />
          {img === "cover" && (
            <>
              <div className="rear">
                <img
                  width="1829"
                  height="860"
                  src={photo("rear", innerWidth < 750)}
                  loading="lazy"
                  fetchPriority="low"
                  alt=""
                />
              </div>
              <i className="lamp" />
              <i className="lamp two" />
            </>
          )}
        </div>
      </div>
      {intro && (
        <div className="curtain">
          <strong dir="ltr">{brand.name}</strong>
          <button onClick={() => show(false)}>
            {t(...copybook.skip)} <Arrow />
          </button>
        </div>
      )}
      <div className="heroBody wrap">
        <div className="copy">
          <div className="kicker">{t(...copybook.carRentalInJordan)}</div>
          <h1>
            {t(...copybook.yourRoad)}
            <em>.</em>
            <br />
            <i>{t(...copybook.yourFreedom)}</i>
          </h1>
          <p>{t(...copybook.fromAmmanToWadiRumFind)}</p>
          <Link className="underline" to="/fleet">
            {t(...copybook.exploreTheFleet)} <Arrow />
          </Link>
        </div>
        <div className="control" dir="ltr">
          {active.length > 1 && (
            <>
              <button
                aria-label={t(...copybook.previousCar)}
                onClick={() => set((index + active.length - 1) % active.length)}
              >
                <ChevronLeft />
              </button>
              <button
                aria-label={t(...copybook.nextCar)}
                onClick={() => set((index + 1) % active.length)}
              >
                <ChevronRight />
              </button>
              <span className="count">
                0{index + 1}
                <i>
                  <b
                    style={{ width: ((index + 1) * 100) / active.length + "%" }}
                  />
                </i>
                0{active.length}
              </span>
            </>
          )}
          {v && (
            <Link aria-live="polite" to={"/vehicle/" + id}>
              {v.name}
            </Link>
          )}
        </div>
        <div className="locale" dir={ar ? "rtl" : "ltr"}>
          <MapPin size={15} />
          {t(arabic, english)}
          <span>/</span>
          {t(...copybook.jordan)}
        </div>
      </div>
    </section>
  );
}
const faqs = [
  [
    ["ما الوثائق المطلوبة للاستئجار؟", "What documents would I need?"],
    [
      "في هذا المثال، تحتاج إلى رخصة قيادة سارية وهوية أو جواز سفر عند الاستلام. لا ترفع أي وثائق هنا.",
      "The example terms call for a valid driving licence and an ID or passport at pickup. Never upload documents here.",
    ],
  ],
  [
    ["هل يمكنني الاستلام من المطار؟", "Can I pick up at the airport?"],
    [
      "اختر مطار الملكة علياء الدولي من قائمة أماكن الاستلام. يُفترض إرجاع السيارة إلى الموقع نفسه.",
      "Select Queen Alia Airport as your pickup location. The estimate assumes return to the same location.",
    ],
  ],
  [
    ["كيف يُحتسب السعر؟", "How is the price calculated?"],
    [
      "نضرب السعر اليومي في عدد الأيام، ونطبق الخصم المؤهل ونضيف تكلفة الإضافات المختارة. لا نحتسب يوم الإرجاع.",
      "We apply eligible discounts to the daily rate, multiply by the number of days and add selected extras. The return date is excluded.",
    ],
  ],
  [
    ["هل يُعدّ الطلب حجزًا مؤكدًا؟", "Does an inquiry reserve a car?"],
    [
      "هذه تجربة توضيحية فقط. يمكنك مراجعة نص الاستفسار ونسخه. لا نرسل طلبات ولا نستقبل دفعات.",
      "This demo lets you preview and copy an inquiry. It sends no requests and accepts no payments.",
    ],
  ],
];
export default function Home() {
  const { cars, t, pick } = useSite(),
    nav = useNavigate();
  const [cat, choose] = useState("");
  const list = filter(cars, { ...empty, cat });
  const promos = cars
    .filter((c) => !c.hidden && c.offer && c.available)
    .slice(0, 3);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            observer.unobserve(e.target);
          }
        }),
      { rootMargin: "70px" },
    );
    document.querySelectorAll(".rise").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Hero />
      <Quick submit={() => nav("/fleet?available=1")} />
      <section className="wrap block rise">
        <div className="sectiontop">
          <div>
            <div className="kicker">{t(...copybook.theCollection)}</div>
            <h2>{t(...copybook.findYourDrive)}</h2>
          </div>
          <Link className="underline" to={"/fleet?cat=" + cat}>
            {t(...copybook.seeAll)} <Arrow />
          </Link>
        </div>
        <div className="tabs">
          {[[t(...copybook.featured)], ...categories].map((a, i) => {
            const val = i ? String(i - 1) : "";
            return (
              <button
                key={i}
                aria-pressed={cat === val}
                onClick={() => choose(val)}
              >
                {i ? pick(a) : a[0]}
              </button>
            );
          })}
        </div>
        {list.length ? (
          <Grid key={cat} list={list.slice(0, 3)} />
        ) : (
          <p>{t(...copybook.noCarsInThisCategory)}</p>
        )}
        <Note />
      </section>
      {!!promos.length && (
        <section className="dark">
          <div className="wrap block rise">
            <div className="sectiontop">
              <h2>{t(...copybook.selectedOffers)}</h2>
              <Link className="underline" to="/offers">
                {t(...copybook.allOffers)} <Arrow />
              </Link>
            </div>
            <Grid list={promos} deal />
          </div>
        </section>
      )}
      <section className="wrap block rise why">
        <div>
          <div className="kicker">{t(...copybook.whyVelorent)}</div>
          <h2>{t(...copybook.planWithConfidence)}</h2>
        </div>
        <div>
          <MapPin />
          <h3>{t(...copybook.alongYourRoute)}</h3>
          {t(...copybook.pickAStartingPointFromIrbid)}
        </div>
        <div>
          <CalendarRange />
          <h3>{t(...copybook.onYourSchedule)}</h3>
          {t(...copybook.compareADayAWeekOr)}
        </div>
        <div>
          <ReceiptText />
          <h3>{t(...copybook.aClearEstimate)}</h3>
          {t(...copybook.seeEveryExtraAndDiscountBefore)}
        </div>
      </section>
      <section id="steps" className="steps">
        <div className="wrap block rise">
          <h2>{t(...copybook.howItWorks)}</h2>
          {[
            ["حدّد المكان والتواريخ", "Choose your location and dates"],
            ["اختر السيارة والإضافات", "Pick a car and extras"],
            [
              "راجع التكلفة وانسخ استفسارك",
              "Review the price and copy your inquiry",
            ],
          ].map((s, i) => (
            <p key={i}>
              <span>0{i + 1}</span>
              {pick(s)}
            </p>
          ))}
        </div>
      </section>
      <section className="wrap block faq rise" id="faq">
        <h2>{t(...copybook.commonQuestions)}</h2>
        <div>
          {faqs.map(([q, a], i) => (
            <details key={i}>
              <summary>
                {pick(q)}
                <Plus />
              </summary>
              <p>{pick(a)}</p>
            </details>
          ))}
        </div>
      </section>
      <div className="cta">
        <Link to="/fleet">
          {t(...copybook.startYourJourney)} <Arrow />
        </Link>
      </div>
    </>
  );
}
