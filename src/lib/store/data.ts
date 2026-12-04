/**
 * DEMO catalog for the shop prototype. Names, prices and texts are samples
 * to show the user experience; real products will come from the database
 * and the admin panel. Nothing here is a claim about real products.
 */
import type { L3 } from "./i18n";

export type CategoryId = "oils" | "body" | "aroma" | "textile" | "gifts";
export type Visual = "drop" | "jar" | "flame" | "diffuser" | "robe" | "towel" | "slippers" | "gift" | "leaf";

export type Variant = { id: string; label: L3; price: number; oldPrice?: number; stock: number };

export type Product = {
  slug: string;
  category: CategoryId;
  name: L3;
  short: L3;
  description: L3;
  howTo: L3;
  composition: L3;
  visual: Visual;
  tone: string; // background tone of the product picture
  variantKind?: L3;
  variants: Variant[];
  badge?: "bestseller" | "new";
  popularity: number;
  added: number; // ordering for "newest"
};

const t = (ru: string, uz: string, en: string): L3 => ({ ru, uz, en });
const v = (id: string, label: L3, price: number, stock: number, oldPrice?: number): Variant => ({ id, label, price, stock, oldPrice });

const VOL = t("Объём", "Hajmi", "Size");
const SIZE = t("Размер", "O'lcham", "Size");
const SCENT = t("Аромат", "Aromat", "Scent");

export const CATEGORIES: { id: CategoryId; name: L3 }[] = [
  { id: "oils", name: t("Масла", "Moylar", "Oils") },
  { id: "body", name: t("Уход за телом", "Tana parvarishi", "Body care") },
  { id: "aroma", name: t("Ароматы для дома", "Uy uchun aromatlar", "Home scents") },
  { id: "textile", name: t("Халаты и текстиль", "Xalatlar va tekstil", "Robes and textiles") },
  { id: "gifts", name: t("Подарочные наборы", "Sovg'a to'plamlari", "Gift sets") },
];

export const PRODUCTS: Product[] = [
  {
    slug: "balinese-massage-oil", category: "oils", visual: "drop", tone: "#E9E1D6", badge: "bestseller", popularity: 100, added: 3,
    name: t("Балийское массажное масло", "Bali massaj moyi", "Balinese massage oil"),
    short: t("Кокос, франжипани, сладкий миндаль", "Kokos, franjipani, shirin bodom", "Coconut, frangipani, sweet almond"),
    description: t(
      "Лёгкое масло с ароматом франжипани — то же ощущение, что после балийского массажа. Быстро впитывается и не оставляет липкости.",
      "Franjipani aromatli yengil moy — Bali massajidan keyingi o'sha his. Tez singadi va yopishqoqlik qoldirmaydi.",
      "A light oil scented with frangipani — the feeling after a Balinese massage. Absorbs quickly with no sticky finish.",
    ),
    howTo: t("Нанесите на тёплую кожу после душа, массируя круговыми движениями.", "Dushdan keyin iliq teriga aylanma harakatlar bilan surting.", "Apply to warm skin after a shower with circular movements."),
    composition: t("Масло кокоса, масло сладкого миндаля, масло жожоба, экстракт франжипани, витамин E.", "Kokos moyi, shirin bodom moyi, jojoba moyi, franjipani ekstrakti, E vitamini.", "Coconut oil, sweet almond oil, jojoba oil, frangipani extract, vitamin E."),
    variantKind: VOL,
    variants: [v("100", t("100 мл", "100 ml", "100 ml"), 180_000, 14), v("250", t("250 мл", "250 ml", "250 ml"), 360_000, 6)],
  },
  {
    slug: "relax-lavender-oil", category: "oils", visual: "drop", tone: "#E3E1EA", popularity: 70, added: 5,
    name: t("Масло «Релакс» с лавандой", "Lavandali «Relaks» moyi", "Relax lavender oil"),
    short: t("Лаванда, ромашка, кунжут", "Lavanda, moychechak, kunjut", "Lavender, chamomile, sesame"),
    description: t("Спокойный вечерний аромат для массажа перед сном.", "Uyqudan oldingi massaj uchun tinchlantiruvchi kechki aromat.", "A calm evening scent for a massage before sleep."),
    howTo: t("Несколько капель на ладони, разогреть и нанести на тело.", "Kaftga bir necha tomchi, isitib, tanaga surting.", "A few drops in your palms, warm up and apply."),
    composition: t("Масло кунжута, эфирное масло лаванды, экстракт ромашки.", "Kunjut moyi, lavanda efir moyi, moychechak ekstrakti.", "Sesame oil, lavender essential oil, chamomile extract."),
    variantKind: VOL,
    variants: [v("100", t("100 мл", "100 ml", "100 ml"), 165_000, 9)],
  },
  {
    slug: "hot-stone-warming-oil", category: "oils", visual: "drop", tone: "#EADBCF", badge: "new", popularity: 55, added: 9,
    name: t("Согревающее масло «Горячие камни»", "«Issiq toshlar» isituvchi moyi", "Hot stone warming oil"),
    short: t("Имбирь, чёрный перец, апельсин", "Zanjabil, qora murch, apelsin", "Ginger, black pepper, orange"),
    description: t("Мягко согревает мышцы после тренировки или долгого дня.", "Mashg'ulot yoki uzoq kundan keyin mushaklarni yumshoq isitadi.", "Gently warms muscles after a workout or a long day."),
    howTo: t("Нанести на плечи и спину, избегать области глаз.", "Yelka va belga surting, ko'z atrofidan saqlang.", "Apply to shoulders and back, avoid the eye area."),
    composition: t("Масло виноградной косточки, эфирные масла имбиря, чёрного перца и апельсина.", "Uzum danagi moyi, zanjabil, qora murch va apelsin efir moylari.", "Grapeseed oil, ginger, black pepper and orange essential oils."),
    variantKind: VOL,
    variants: [v("100", t("100 мл", "100 ml", "100 ml"), 195_000, 2)],
  },
  {
    slug: "coffee-body-scrub", category: "body", visual: "jar", tone: "#DDD2C7", badge: "bestseller", popularity: 90, added: 2,
    name: t("Кофейный скраб для тела", "Qahvali tana skrabi", "Coffee body scrub"),
    short: t("Молотый кофе, тростниковый сахар, кокос", "Maydalangan qahva, qamish shakari, kokos", "Ground coffee, cane sugar, coconut"),
    description: t("Тот же скраб, что в процедуре кофейного пилинга: кожа гладкая и ровная.", "Qahvali piling muolajasidagi o'sha skrab: teri silliq va tekis bo'ladi.", "The same scrub as in our coffee peeling: smooth, even skin."),
    howTo: t("На влажную кожу массирующими движениями 2–3 минуты, затем смыть.", "Nam teriga 2–3 daqiqa massaj qilib surting, so'ng yuving.", "Massage into damp skin for 2–3 minutes, then rinse."),
    composition: t("Молотый кофе, тростниковый сахар, масло кокоса, масло ши.", "Maydalangan qahva, qamish shakari, kokos moyi, shi moyi.", "Ground coffee, cane sugar, coconut oil, shea butter."),
    variantKind: VOL,
    variants: [v("250", t("250 г", "250 g", "250 g"), 150_000, 20), v("500", t("500 г", "500 g", "500 g"), 270_000, 8)],
  },
  {
    slug: "honey-body-cream", category: "body", visual: "jar", tone: "#EFE4CF", popularity: 60, added: 4,
    name: t("Медовый крем для тела", "Asalli tana kremi", "Honey body cream"),
    short: t("Мёд, масло ши, овёс", "Asal, shi moyi, suli", "Honey, shea butter, oat"),
    description: t("Плотный питательный крем для сухой кожи.", "Quruq teri uchun quyuq oziqlantiruvchi krem.", "A rich nourishing cream for dry skin."),
    howTo: t("Ежедневно после душа.", "Har kuni dushdan keyin.", "Daily after a shower."),
    composition: t("Мёд, масло ши, экстракт овса, глицерин.", "Asal, shi moyi, suli ekstrakti, glitserin.", "Honey, shea butter, oat extract, glycerin."),
    variantKind: VOL,
    variants: [v("200", t("200 мл", "200 ml", "200 ml"), 140_000, 0)],
  },
  {
    slug: "citrus-salt-scrub", category: "body", visual: "jar", tone: "#EEE7D2", badge: "new", popularity: 40, added: 10,
    name: t("Цитрусовый солевой скраб", "Sitrusli tuzli skrab", "Citrus salt scrub"),
    short: t("Морская соль, лимон, грейпфрут", "Dengiz tuzi, limon, greypfrut", "Sea salt, lemon, grapefruit"),
    description: t("Бодрящий скраб для утреннего душа.", "Ertalabki dush uchun tetiklantiruvchi skrab.", "An energising scrub for the morning shower."),
    howTo: t("1–2 раза в неделю на влажную кожу.", "Haftada 1–2 marta nam teriga.", "1–2 times a week on damp skin."),
    composition: t("Морская соль, масло подсолнечника, эфирные масла лимона и грейпфрута.", "Dengiz tuzi, kungaboqar moyi, limon va greypfrut efir moylari.", "Sea salt, sunflower oil, lemon and grapefruit essential oils."),
    variantKind: VOL,
    variants: [v("300", t("300 г", "300 g", "300 g"), 155_000, 11)],
  },
  {
    slug: "silver-rain-scented-candle", category: "aroma", visual: "flame", tone: "#E4E0DA", badge: "bestseller", popularity: 85, added: 1,
    name: t("Свеча Silver Rain", "Silver Rain shami", "Silver Rain candle"),
    short: t("Соевый воск, ~40 часов горения", "Soya mumi, ~40 soat yonadi", "Soy wax, ~40 hours of burn"),
    description: t("Аромат нашего лобби — теперь у вас дома.", "Lobbimiz aromati — endi uyingizda.", "The scent of our lobby — now at home."),
    howTo: t("Первый раз жгите 2 часа, чтобы воск расплавился ровно.", "Birinchi marta 2 soat yoqing, mum tekis erishi uchun.", "Burn for 2 hours the first time so the wax melts evenly."),
    composition: t("Соевый воск, хлопковый фитиль, парфюмерная композиция.", "Soya mumi, paxta pilik, parfyumeriya kompozitsiyasi.", "Soy wax, cotton wick, fragrance blend."),
    variantKind: SCENT,
    variants: [
      v("rain", t("Silver Rain", "Silver Rain", "Silver Rain"), 220_000, 15),
      v("frangipani", t("Франжипани", "Franjipani", "Frangipani"), 220_000, 7),
      v("teak", t("Тик и амбра", "Tik va ambra", "Teak and amber"), 220_000, 3),
    ],
  },
  {
    slug: "reed-diffuser", category: "aroma", visual: "diffuser", tone: "#DFE2DD", popularity: 65, added: 6,
    name: t("Аромадиффузор с палочками", "Tayoqchali aromadiffuzor", "Reed diffuser"),
    short: t("До 3 месяцев аромата", "3 oygacha aromat", "Up to 3 months of scent"),
    description: t("Спокойный фоновый аромат для спальни или гостиной.", "Yotoqxona yoki mehmonxona uchun tinch fon aromati.", "A calm background scent for a bedroom or living room."),
    howTo: t("Переворачивайте палочки раз в неделю.", "Tayoqchalarni haftada bir marta aylantiring.", "Flip the reeds once a week."),
    composition: t("Парфюмерная композиция на растительной основе, ротанговые палочки.", "O'simlik asosidagi parfyumeriya kompozitsiyasi, rotang tayoqchalar.", "Plant-based fragrance blend, rattan reeds."),
    variantKind: VOL,
    variants: [v("100", t("100 мл", "100 ml", "100 ml"), 260_000, 10, 300_000), v("200", t("200 мл", "200 ml", "200 ml"), 420_000, 4)],
  },
  {
    slug: "spa-bathrobe", category: "textile", visual: "robe", tone: "#E8E8E6", badge: "bestseller", popularity: 80, added: 7,
    name: t("Махровый халат Silver Rain", "Silver Rain maxra xalati", "Silver Rain terry robe"),
    short: t("Хлопок 100%, как в наших спа-зонах", "100% paxta, spa zonalarimizdagi kabi", "100% cotton, like in our spa zones"),
    description: t("Мягкий тяжёлый халат с шалевым воротником и вышитым логотипом.", "Shal yoqali va kashta qilingan logotipli yumshoq og'ir xalat.", "A soft, heavy robe with a shawl collar and embroidered logo."),
    howTo: t("Стирка при 40°, не отбеливать.", "40° da yuvish, oqartirmang.", "Wash at 40°, do not bleach."),
    composition: t("Хлопок 100%, плотность 400 г/м².", "100% paxta, zichligi 400 g/m².", "100% cotton, 400 g/m²."),
    variantKind: SIZE,
    variants: [
      v("s", t("S", "S", "S"), 520_000, 5), v("m", t("M", "M", "M"), 520_000, 8),
      v("l", t("L", "L", "L"), 520_000, 6), v("xl", t("XL", "XL", "XL"), 540_000, 0),
    ],
  },
  {
    slug: "spa-towel-set", category: "textile", visual: "towel", tone: "#E6E4DF", popularity: 45, added: 8,
    name: t("Набор полотенец", "Sochiqlar to'plami", "Towel set"),
    short: t("Банное + для лица", "Hammom uchun + yuz uchun", "Bath + face"),
    description: t("Два полотенца из плотного хлопка.", "Zich paxtadan ikkita sochiq.", "Two towels in dense cotton."),
    howTo: t("Стирка при 40°.", "40° da yuvish.", "Wash at 40°."),
    composition: t("Хлопок 100%.", "100% paxta.", "100% cotton."),
    variants: [v("set", t("Набор", "To'plam", "Set"), 240_000, 12)],
  },
  {
    slug: "spa-slippers", category: "textile", visual: "slippers", tone: "#ECEAE6", popularity: 35, added: 11,
    name: t("Спа-тапочки", "Spa shippaklari", "Spa slippers"),
    short: t("Вафельный хлопок", "Vafli paxta", "Waffle cotton"),
    description: t("Лёгкие тапочки для дома и бассейна.", "Uy va basseyn uchun yengil shippaklar.", "Light slippers for home and the pool."),
    howTo: t("Ручная стирка.", "Qo'lda yuvish.", "Hand wash."),
    composition: t("Хлопок, нескользящая подошва.", "Paxta, sirpanmaydigan taglik.", "Cotton, non-slip sole."),
    variantKind: SIZE,
    variants: [v("38", t("36–38", "36–38", "36–38"), 90_000, 15), v("42", t("39–42", "39–42", "39–42"), 90_000, 15), v("45", t("43–45", "43–45", "43–45"), 90_000, 4)],
  },
  {
    slug: "home-spa-gift-set", category: "gifts", visual: "gift", tone: "#E2DCD4", badge: "bestseller", popularity: 95, added: 12,
    name: t("Набор «Домашний спа»", "«Uy spa'si» to'plami", "Home spa set"),
    short: t("Масло, скраб, свеча в коробке", "Moy, skrab, sham qutida", "Oil, scrub and candle in a box"),
    description: t("Готовый подарок: балийское масло 100 мл, кофейный скраб 250 г и свеча Silver Rain.", "Tayyor sovg'a: Bali moyi 100 ml, qahvali skrab 250 g va Silver Rain shami.", "A ready gift: Balinese oil 100 ml, coffee scrub 250 g and a Silver Rain candle."),
    howTo: t("Можно добавить открытку — напишите текст в комментарии к заказу.", "Otkritka qo'shish mumkin — matnni buyurtma izohiga yozing.", "Add a card — write the text in the order note."),
    composition: t("3 товара в подарочной коробке.", "Sovg'a qutisida 3 ta mahsulot.", "3 items in a gift box."),
    variants: [v("set", t("Набор", "To'plam", "Set"), 490_000, 9, 550_000)],
  },
  {
    slug: "couple-ritual-gift-set", category: "gifts", visual: "leaf", tone: "#DCE0DA", badge: "new", popularity: 50, added: 13,
    name: t("Набор для двоих", "Ikki kishilik to'plam", "Set for two"),
    short: t("Два халата и масло для массажа", "Ikki xalat va massaj moyi", "Two robes and a massage oil"),
    description: t("Для вечера вдвоём: два халата M и L и согревающее масло.", "Ikki kishilik kecha uchun: M va L xalatlar va isituvchi moy.", "For an evening together: robes in M and L and a warming oil."),
    howTo: t("Размеры халатов можно поменять — укажите в комментарии.", "Xalat o'lchamlarini almashtirish mumkin — izohda yozing.", "Robe sizes can be swapped — say so in the order note."),
    composition: t("2 халата, масло 100 мл, коробка.", "2 xalat, 100 ml moy, quti.", "2 robes, 100 ml oil, box."),
    variants: [v("set", t("Набор", "To'plam", "Set"), 1_150_000, 3)],
  },
];

export const findProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const minPrice = (p: Product) => Math.min(...p.variants.map((x) => x.price));
export const inStock = (p: Product) => p.variants.some((x) => x.stock > 0);

/** Demo delivery rules. */
export const DELIVERY_FEE = 30_000;
export const FREE_FROM = 500_000;

export const PICKUP_BRANCHES = [
  { id: "sr", name: "Silver Rain", address: t("ул. Амира Темура, 107Б", "Amir Temur ko'chasi, 107B", "Amir Temur St., 107B") },
  { id: "bali", name: "Silver Rain Bali", address: t("пр. Амира Темура, 95А", "Amir Temur shoh ko'chasi, 95A", "Amir Temur Ave., 95A") },
  { id: "ayol", name: "Silver Rain Ayol", address: t("ул. Буюк Ипак Йули, 294", "Buyuk Ipak Yo'li ko'chasi, 294", "Buyuk Ipak Yuli St., 294") },
];
