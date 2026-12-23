import { copybook } from "./copy";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, MapPin, CalendarRange, ReceiptText } from "lucide-react";
import { categories } from "./config";
import { useSite } from "./state";
import { Quick, Note, Arrow, Grid } from "./ui";
import { filter, empty } from "./domain";
import Hero from "./Hero";
const faqs = [
  [
    ["ما الوثائق المطلوبة للاستئجار؟", "What documents would I need?"],
    [
      "تتطلب شروط التأجير في هذا المثال رخصة قيادة سارية وهوية أو جواز سفر عند الاستلام. احتفظ بوثائقك معك ولا ترسلها عبر الموقع.",
      "The example terms call for a valid driving licence and an ID or passport at pickup. Never upload documents here.",
    ],
  ],
  [
    ["هل يمكنني الاستلام من المطار؟", "Can I pick up at the airport?"],
    [
      "اختر مطار الملكة علياء الدولي من قائمة أماكن الاستلام. يشمل تقدير السعر إرجاع السيارة إلى المطار نفسه.",
      "Select Queen Alia Airport as your pickup location. The estimate assumes return to the same location.",
    ],
  ],
  [
    ["كيف يُحتسب السعر؟", "How is the price calculated?"],
    [
      "نحسب عدد الأيام من تاريخ الاستلام حتى اليوم السابق للإرجاع. يظهر أي خصم ينطبق على المدة، وتُضاف تكلفة الخدمات التي تختارها.",
      "We apply eligible discounts to the daily rate, multiply by the number of days and add selected extras. The return date is excluded.",
    ],
  ],
  [
    ["هل يُعدّ الطلب حجزًا مؤكدًا؟", "Does an inquiry reserve a car?"],
    [
      "يمكنك هنا معاينة الطلب ونسخه فقط. عند التعامل مع مكتب التأجير، انتظر تأكيده للتوفر والسعر النهائي قبل الاستلام.",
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
          <div className="sequence">
            {[
              [
                "حدّد مكان الاستلام ومدة الإيجار",
                "Choose your location and dates",
              ],
              ["اختر السيارة وراجع شروط التأجير", "Pick a car and extras"],
              [
                "راجع التكلفة وانسخ طلب التوفر",
                "Review the price and copy your inquiry",
              ],
            ].map((s, i) => (
              <p key={i}>
                <span>0{i + 1}</span>
                {pick(s)}
              </p>
            ))}
          </div>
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
