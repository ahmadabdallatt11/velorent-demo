export const brand = { name: "VELORENT", logo: "mark.svg", whatsapp: "" };
export const places = [
  ["عمّان، الدوار السابع", "Amman, 7th Circle"],
  ["مطار الملكة علياء الدولي", "Queen Alia Airport"],
  ["العقبة، وسط المدينة", "Aqaba, Downtown"],
  ["البحر الميت، منطقة الفنادق", "Dead Sea, Hotel District"],
  ["إربد، شارع الجامعة", "Irbid, University St."],
];
export const extras = [
  { name: ["مقعد طفل", "Child seat"], rate: 4 },
  { name: ["سائق إضافي", "Additional driver"], rate: 6 },
  { name: ["جهاز ملاحة", "GPS navigation"], rate: 3 },
];
export const categories = [
  ["اقتصادية", "Economy"],
  ["سيدان", "Sedan"],
  ["دفع رباعي وكروس أوفر", "SUV & crossover"],
  ["كهربائية وهجينة", "Electric & hybrid"],
  ["فاخرة", "Luxury"],
  ["رياضية", "Sports"],
  ["عائلية", "Family & van"],
];
export const fuels = [
  ["بنزين", "Petrol"],
  ["هجين", "Hybrid"],
  ["كهرباء", "Electric"],
  ["ديزل", "Diesel"],
];
export const gears = [
  ["أوتوماتيك", "Automatic"],
  ["يدوي", "Manual"],
];
export const deals = [
  ["بدون عرض", "No offer"],
  ["عرض نهاية الأسبوع", "Weekend rate"],
  ["خصم الإيجار الأسبوعي", "Weekly discount"],
  ["باقة شهرية", "Monthly package"],
  ["عرض آذار ونيسان", "Seasonal rate"],
  ["عرض السيارات الاقتصادية", "Economy special"],
  ["عرض الدفع الرباعي الفاخر", "Premium SUV"],
];
export const minimum = [1, 2, 7, 30, 3, 3, 4];
export const labels = [
  ["الشكل الخارجي", "Exterior"],
  ["المقصورة", "Cabin"],
  ["المقاعد الخلفية", "Rear seats"],
  ["الواجهة الخلفية", "Rear view"],
];
export type Vehicle = {
  id: string;
  name: string;
  ar: string;
  year: number;
  cat: number;
  seats: number;
  fuel: number;
  gear: number;
  bags: number;
  price: number;
  offer: number;
  discount: number;
  available: boolean;
  hidden: boolean;
  photos: string[];
};
type Row = [
  string,
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number?,
  number?,
  number?,
  boolean?,
];
const rows: Row[] = [
  [
    "g-class",
    "Mercedes-Benz G-Class",
    "مرسيدس بنز جي كلاس",
    2025,
    4,
    5,
    0,
    4,
    350,
    6,
    15,
  ],
  ["yaris", "Toyota Yaris", "تويوتا يارس", 2024, 0, 5, 0, 2, 25, 5, 20],
  ["sportage", "Kia Sportage", "كيا سبورتاج", 2024, 2, 5, 0, 3, 55, 2, 10],
  ["911", "Porsche 911", "بورشه 911", 2024, 5, 4, 0, 1, 280, 1, 15],
  ["elantra", "Hyundai Elantra", "هيونداي إلنترا", 2024, 1, 5, 0, 3, 35, 3, 20],
  ["staria", "Hyundai Staria", "هيونداي ستاريا", 2024, 6, 9, 3, 5, 90, 2, 10],
  ["accent", "Hyundai Accent", "هيونداي أكسنت", 2024, 0, 5, 0, 2, 27],
  ["picanto", "Kia Picanto", "كيا بيكانتو", 2023, 0, 5, 0, 1, 20, 0, 0, 1],
  ["rio", "Kia Rio", "كيا ريو", 2022, 0, 5, 0, 2, 23, 0, 0, 0, false],
  ["sunny", "Nissan Sunny", "نيسان صني", 2024, 0, 5, 0, 2, 24],
  ["attrage", "Mitsubishi Attrage", "ميتسوبيشي أتراج", 2023, 0, 5, 0, 2, 22],
  ["corolla", "Toyota Corolla", "تويوتا كورولا", 2024, 1, 5, 1, 3, 38],
  ["cerato", "Kia Cerato", "كيا سيراتو", 2023, 1, 5, 0, 3, 32],
  ["camry", "Toyota Camry", "تويوتا كامري", 2025, 1, 5, 1, 3, 52],
  ["sonata", "Hyundai Sonata", "هيونداي سوناتا", 2024, 1, 5, 0, 3, 48],
  ["tucson", "Hyundai Tucson", "هيونداي توسان", 2024, 2, 5, 0, 3, 54],
  ["x-trail", "Nissan X-Trail", "نيسان إكس تريل", 2024, 2, 7, 0, 2, 65],
  ["rav4", "Toyota RAV4", "تويوتا راف فور", 2024, 2, 5, 1, 4, 62],
  ["prado", "Toyota Prado", "تويوتا برادو", 2024, 2, 7, 3, 3, 105],
  [
    "land-cruiser",
    "Toyota Land Cruiser",
    "تويوتا لاند كروزر",
    2024,
    2,
    7,
    0,
    3,
    155,
    0,
    0,
    0,
    false,
  ],
  ["dolphin", "BYD Dolphin", "بي واي دي دولفين", 2024, 3, 5, 2, 2, 34],
  ["model-3", "Tesla Model 3", "تسلا موديل 3", 2024, 3, 5, 2, 3, 75, 4, 12],
  ["ioniq-5", "Hyundai Ioniq 5", "هيونداي أيونيك 5", 2024, 3, 5, 2, 3, 68],
  ["prius", "Toyota Prius", "تويوتا بريوس", 2024, 3, 5, 1, 2, 42],
  [
    "e-class",
    "Mercedes-Benz E-Class",
    "مرسيدس بنز إي كلاس",
    2024,
    4,
    5,
    0,
    3,
    135,
  ],
  [
    "5-series",
    "BMW 5 Series",
    "بي إم دبليو الفئة الخامسة",
    2024,
    4,
    5,
    0,
    3,
    140,
  ],
  [
    "range-rover",
    "Range Rover Sport",
    "رينج روفر سبورت",
    2024,
    4,
    5,
    0,
    4,
    230,
    6,
    10,
  ],
  ["mustang", "Ford Mustang", "فورد موستانج", 2024, 5, 4, 0, 2, 145],
  ["carnival", "Kia Carnival", "كيا كرنفال", 2024, 6, 8, 0, 4, 85],
];
export const original: Vehicle[] = rows.map(
  ([
    id,
    name,
    ar,
    year,
    cat,
    seats,
    fuel,
    bags,
    price,
    offer = 0,
    discount = 0,
    gear = 0,
    available = true,
  ]) => ({
    id,
    name,
    ar,
    year,
    cat,
    seats,
    fuel,
    bags,
    price,
    offer,
    discount,
    gear,
    available,
    hidden: false,
    photos: [
      ...([
        "rio",
        "sunny",
        "attrage",
        "corolla",
        "cerato",
        "camry",
        "sonata",
        "tucson",
      ].includes(id)
        ? [id + "-0", id + "-main"]
        : [id + "-main", id + "-0"]),
      id + "-1",
      id + "-2",
      ...(id === "g-class"
        ? ["rear"]
        : ["911", "range-rover"].includes(id)
          ? [id + "-back"]
          : []),
    ],
  }),
);
