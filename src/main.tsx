import { copybook } from "./copy";
import {
  lazy,
  Suspense,
  useState,
  useLayoutEffect,
  Component,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  useLocation,
  NavLink,
} from "react-router-dom";
import { Globe2, Menu, X } from "lucide-react";
import { original, brand, type Vehicle } from "./config";
import { today, add, validFleet } from "./domain";
import { base, Context, useSite } from "./state";
import { Note, Arrow } from "./ui";
import Home from "./Home";
import "./style.css";
const Fleet = lazy(() => import("./Fleet"));
const Detail = lazy(() => import("./Detail"));
const Admin = lazy(() => import("./Admin"));
export function Logo() {
  return (
    <Link to="/" className="logo" dir="ltr">
      <img width="43" height="29" src={base + brand.logo} alt="" />
      {brand.name}
    </Link>
  );
}
function Header({ home, admin }: { home: boolean; admin: boolean }) {
  const { t, flip } = useSite(),
    [open, set] = useState(false);
  return (
    <header className={home ? "overlay" : ""}>
      <div className="bar wrap">
        <Logo />
        {!admin && (
          <nav className={open ? "open" : ""} onClick={() => set(false)}>
            {[
              ["/", t(...copybook.home)],
              ["/fleet", t(...copybook.fleet)],
              ["/offers", t(...copybook.offers)],
              ["/#steps", t(...copybook.howItWorks)],
              ["/#faq", t(...copybook.faq)],
            ].map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive && !to.includes("#") ? "active" : ""
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
        <div className="actions">
          <button className="lang" onClick={flip}>
            <Globe2 size={18} />
            {t(...copybook.label)}
          </button>
          {!admin && (
            <>
              <Link className="reserve" to="/fleet?available=1">
                {t(...copybook.rentNow)}
                <Arrow />
              </Link>
              <button
                className="menu"
                aria-expanded={open}
                aria-label={t(...copybook.menu)}
                onClick={() => set(!open)}
              >
                {open ? <X /> : <Menu />}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
function Footer() {
  const { t } = useSite();
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <Logo />
          <Link to="/fleet">{t(...copybook.allCars)}</Link>
          <Link to="/offers">{t(...copybook.offers)}</Link>
          <Link to="/#faq">{t(...copybook.faq)}</Link>
          <span>{t(...copybook.ammanJordan)}</span>
        </div>
        <Note />
        <a className="credit" href={base + "licenses/showroom.txt"}>
          {t("حقوق النموذج ثلاثي الأبعاد", "3D model credits")}
        </a>
      </div>
    </footer>
  );
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <button className="btn" onClick={() => location.reload()}>
        تعذّر التحميل · Reload
      </button>
    ) : (
      this.props.children
    );
  }
}
function App() {
  const loc = useLocation();
  const [ar, setAr] = useState(() => {
    try {
      return localStorage.getItem("vr.lang") !== "en";
    } catch {
      return true;
    }
  });
  const [cars, set] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem("vr.cars") || "null");
      if (validFleet(data)) return data;
    } catch {
      /* use defaults */
    }
    return original;
  });
  const [trip, setTrip] = useState(() => ({
    place: 0,
    start: add(today(), 1),
    end: add(today(), 4),
  }));
  function save(x: Vehicle[]) {
    if (!validFleet(x)) return false;
    try {
      localStorage.setItem("vr.cars", JSON.stringify(x));
      set(x);
      return true;
    } catch {
      return false;
    }
  }
  function flip() {
    try {
      localStorage.setItem("vr.lang", ar ? "en" : "ar");
    } catch {
      /* session only */
    }
    setAr(!ar);
  }
  useLayoutEffect(() => {
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.lang = ar ? "ar" : "en";
    document.title =
      brand.name +
      " — " +
      (ar ? "تأجير السيارات في الأردن" : "Car rental in Jordan");
    const item = cars.find(
      (v) => loc.pathname === "/vehicle/" + v.id && !v.hidden,
    );
    const titles: Record<string, string[]> = {
      "/fleet": ["السيارات والأسعار", "Cars and rates"],
      "/offers": ["عروض الإيجار", "Rental offers"],
      "/admin": ["لوحة تجريبية", "Demo dashboard"],
    };
    const title = item
      ? ar
        ? item.ar
        : item.name
      : titles[loc.pathname]?.[ar ? 0 : 1];
    if (title) document.title = title + " | " + brand.name;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        ar
          ? "قارن أسعار تأجير السيارات في الأردن بالدينار، وراجع المواصفات واحتسب تكلفة الإيجار. نسخة تجريبية من ڤيلورنت."
          : "Compare rental rates in Jordan, review car specifications and calculate an estimate in JOD. VELORENT demo.",
      );
  }, [ar, loc.pathname, cars]);
  useLayoutEffect(() => {
    if (loc.hash) {
      requestAnimationFrame(() =>
        document.getElementById(loc.hash.slice(1))?.scrollIntoView(),
      );
    } else window.scrollTo(0, 0);
  }, [loc]);
  const admin = loc.pathname === "/admin";
  return (
    <Context.Provider value={{ ar, flip, cars, save, trip, setTrip }}>
      <Header key={loc.key} home={loc.pathname === "/"} admin={admin} />
      <main>
        <Suspense
          fallback={
            <p className="wrap block" role="status">
              {ar ? "جارٍ التحميل…" : "Loading…"}
            </p>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/fleet" element={<Fleet key={loc.key} />} />
            <Route path="/offers" element={<Fleet offers />} />
            <Route path="/vehicle/:id" element={<Detail key={loc.key} />} />
            <Route path="/admin" element={<Admin />} />
            <Route
              path="*"
              element={
                <Link className="btn block" to="/">
                  404 · {ar ? "الرئيسية" : "Home"}
                </Link>
              }
            />
          </Routes>
        </Suspense>
      </main>
      {!admin && <Footer />}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <HashRouter>
      <App />
    </HashRouter>
  </Boundary>,
);
import "./pages.css";
