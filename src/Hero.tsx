import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { base, useSite } from "./state";
import { Arrow } from "./ui";
import { copybook } from "./copy";
import "./hero.css";

type Device = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};
export default function Hero() {
  const { t } = useSite();
  const root = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const section = root.current!,
      surface = canvas.current!;
    const device = navigator as Device;
    const lite = matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 740px)",
    );
    let stop = () => {};
    function start() {
      stop();
      if (
        lite.matches ||
        device.connection?.saveData ||
        /2g/.test(device.connection?.effectiveType ?? "") ||
        (device.deviceMemory ?? 8) < 4 ||
        (device.hardwareConcurrency ?? 8) < 4 ||
        !window.WebGL2RenderingContext
      )
        return;
      const life = new AbortController();
      const { signal } = life;
      let frame = 0,
        active = false,
        look = 0,
        pos = -1;
      let draw: ((p: number, x: number) => void) | undefined;
      function update() {
        frame = 0;
        if (!active || signal.aborted) return;
        const height = section.clientHeight;
        const target = Math.min(1, window.scrollY / (height * 0.58));
        const current = pos < 0 ? target : pos + (target - pos) * 0.19;
        pos = Math.abs(target - current) < 0.003 ? target : current;
        section.style.setProperty("--advance", pos.toFixed(4));
        if (draw) {
          draw(pos, look);
          surface.dataset.ready = "true";
        }
        if (pos !== target) queue();
      }
      function queue() {
        if (active && !frame) frame = requestAnimationFrame(update);
      }
      function lost() {
        life.abort();
      }
      const watch = new IntersectionObserver(([entry]) => {
        active = entry.isIntersecting;
        queue();
      });
      watch.observe(section);
      surface.addEventListener("webglcontextlost", lost, { signal });
      window.addEventListener("resize", queue, { signal });
      window.addEventListener("scroll", queue, { passive: true, signal });
      section.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "mouse") {
            look = e.clientX / innerWidth - 0.5;
            queue();
          }
        },
        { signal },
      );
      const timer = window.setTimeout(async () => {
        try {
          if (
            !surface.getContext("webgl2", {
              alpha: true,
              antialias: true,
              powerPreference: "low-power",
              failIfMajorPerformanceCaveat: true,
            })
          )
            return;
          const { mountCar } = await import("./showroom");
          if (signal.aborted) return;
          draw = await mountCar(surface, signal);
          queue();
        } catch {
          life.abort();
        }
      }, 400);
      signal.addEventListener(
        "abort",
        () => {
          watch.disconnect();
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          delete surface.dataset.ready;
          section.style.removeProperty("--advance");
        },
        { once: true },
      );
      stop = () => life.abort();
    }
    start();
    lite.addEventListener("change", start);
    return () => {
      stop();
      lite.removeEventListener("change", start);
    };
  }, []);
  return (
    <section className="hero" ref={root}>
      <div className="studio" aria-hidden="true" />
      <div
        className="motor"
        role="img"
        aria-label={t("بورشه 911 كاريرا 4 إس", "Porsche 911 Carrera 4S")}
      >
        <img
          alt=""
          src={base + "studio/still.webp"}
          srcSet={
            base +
            "studio/still-sm.webp 880w, " +
            base +
            "studio/still.webp 1728w"
          }
          sizes="(max-width:740px) 110vw, 68vw"
          width="1728"
          height="864"
          fetchPriority="high"
        />
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      <div className="wrap heroLayout">
        <div className="copy">
          <div className="kicker">{t(...copybook.carRentalInJordan)}</div>
          <h1>
            {t("سيارتك المناسبة،", "The right car,")}
            <br />
            <strong>{t("بانتظارك.", "ready for you.")}</strong>
          </h1>
          <p>
            {t(
              "قارن الأسعار بالدينار الأردني، واحسب تكلفة الإيجار قبل طلب السيارة.",
              "Compare prices in JOD and see your rental estimate before you inquire.",
            )}
          </p>
          <div className="heroActions">
            <Link className="btn" to="/fleet">
              {t("استعرض السيارات", "Browse cars")}
              <Arrow />
            </Link>
            <button
              onClick={() => {
                const el = document.getElementById("dates");
                el?.scrollIntoView({
                  behavior: matchMedia("(prefers-reduced-motion:reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                  block: "center",
                });
                el?.querySelector("select")?.focus({ preventScroll: true });
              }}
            >
              <CalendarDays size={18} />
              {t("تحقق من التوفر", "Check availability")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
