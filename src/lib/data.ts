import type { LangCode } from "./i18n";
export type TR = Record<LangCode, string>;
function r(ru: string, en: string, uz: string, kz?: string, ky?: string, tr?: string, az?: string, uk?: string, zh?: string, es?: string, tg?: string): TR {
  return { ru, en, uz, kz: kz||ru, ky: ky||ru, tr: tr||en, az: az||en, uk: uk||ru, zh: zh||en, es: es||en, tg: tg||ru };
}

export const SERVICES = [
  // ── Массажи ─────────────────────────────────────────────
  {
    slug: "bali-massage",
    title: r("Балийский массаж","Balinese Massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili Masaj","Bali Masajı","Балійський масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    description: r(
      "Традиционный балийский массаж с использованием ароматических масел. Глубокое расслабление мышц и восстановление энергии.",
      "Traditional Balinese massage using aromatic oils. Deep muscle relaxation and energy restoration.",
      "Aromatik moylar yordamida an'anaviy Balineziya massaji. Mushaklarni chuqur bo'shashtirib, energiyani tiklaydi."
    ),
    longDescription: r("Балийский массаж — древняя техника, сочетающая элементы акупрессуры, рефлексологии и ароматерапии. Наши мастера используют натуральные ароматические масла для снятия мышечного напряжения, улучшения кровообращения и восстановления баланса тела и духа.","Balinese massage is an ancient technique combining acupressure, reflexology and aromatherapy. Our masters use natural aromatic oils to relieve muscle tension, improve circulation and restore the balance of body and spirit.","Balineziya massaji akupressura, refleksologiya va aromaterapiyani birlashtiruvchi qadimiy texnika. Ustalarimiz mushak tarangligini bartaraf etish uchun tabiiy aromatik moylardan foydalanadi.",undefined,undefined,undefined,undefined,undefined,"巴厘岛按摩是融合穴位按压、反射疗法和芳香疗法的古老技术。我们的技师使用天然芳香精油缓解肌肉紧张、促进血液循环并恢复身心平衡。","El masaje balinés combina acupresión, reflexología y aromaterapia. Nuestros maestros usan aceites aromáticos naturales para aliviar la tensión muscular y restaurar el equilibrio del cuerpo.","Массажи Балинезия техникаи қадимиест, ки акупрессура, рефлексология ва ароматерапияро мепайвандад. Устодони мо аз равғанҳои хушбӯй барои рафъи таранги мушакҳо истифода мебаранд."),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq","60 / 90 мин","60 / 90 мүн","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
    benefits: [
      r("Глубокое расслабление","Deep relaxation","Chuqur bo'shashish","Терең релаксация","Терең релаксация","Derin rahatlama","Dərin rahatlama","Глибоке розслаблення","深度放松","Relajación profunda","Оромии чуқур"),
      r("Снятие мышечного напряжения","Muscle tension relief","Mushak tarangligini bartaraf etish","Бұлшықет кернеуін жою","Булчуң таранын жоюу","Kas gerginliği giderme","Əzələ gərginliyinin aradan qaldırılması","Зняття м'язової напруги","缓解肌肉紧张","Alivio de la tensión muscular","Рафъи таранги мушакҳо"),
      r("Улучшение кровообращения","Improved circulation","Qon aylanishini yaxshilash","Қан айналымын жақсарту","Кан айланымын жакшыртуу","Kan dolaşımını iyileştirme","Qan dövranının yaxşılaşdırılması","Покращення кровообігу","改善血液循环","Mejora de la circulación","Беҳтар кардани гардиши хун"),
      r("Восстановление энергии","Energy restoration","Energiyani tiklash","Энергияны қалпына келтіру","Энергияны калыбына келтирүү","Enerji yenileme","Enerjinin bərpası","Відновлення енергії","恢复能量","Restauración de energía","Барқарор кардани энергия"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa","60 минут","60 мүнөт","60 dakika","60 dəqiqə","60 хвилин"), price: 750000 },
      { label: r("90 минут","90 min","90 daqiqa","90 минут","90 мүнөт","90 dakika","90 dəqiqə","90 хвилин"), price: 1000000 },
    ],
  },
  {
    slug: "deep-tissue-massage",
    title: r("Глубокотканный массаж","Deep Tissue Massage","Chuqur to'qima massaji","Терең тіндік массаж","Терең тканьдык массаж","Derin Doku Masajı","Dərin Toxuma Masajı","Масаж глибоких тканин"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    description: r(
      "Интенсивный массаж глубоких слоёв мышц. Эффективен при хронических болях, спортивных травмах и мышечных зажимах.",
      "Intensive deep muscle massage. Effective for chronic pain, sports injuries and muscle knots.",
      "Chuqur mushak qatlamlarini intensiv massaj qilish. Surunkali og'riq va sport shikastlanishlarida samarali."
    ),
    longDescription: r("Глубокотканный массаж воздействует на глубокие слои мышечной ткани и фасций. Эта техника особенно эффективна для снятия хронических болей в спине, шее и плечах, а также для реабилитации после травм.","Deep tissue massage works on the deep layers of muscle tissue and fascia. This technique is especially effective for relieving chronic pain in the back, neck and shoulders, and for rehabilitation after injuries.","Chuqur to'qima massaji muskul to'qimasi va fatsiyaning chuqur qatlamlariga ta'sir qiladi. Bu texnika orqa, bo'yin va yelkadagi surunkali og'riqlarni bartaraf etishda samarali.",undefined,undefined,undefined,undefined,undefined,"深层组织按摩作用于肌肉组织和筋膜的深层。这种技术对缓解背部、颈部和肩部的慢性疼痛以及伤后康复特别有效。","El masaje de tejido profundo actúa sobre las capas profundas del tejido muscular y la fascia. Es especialmente eficaz para el dolor crónico en espalda, cuello y hombros, y para la rehabilitación tras lesiones.","Массажи бофтаи чуқур ба қабатҳои амиқи бофтаи мушак таъсир мерасонад. Ин техника барои рафъи дардҳои музмин дар пушт, гардан ва китфҳо хеле самаранок аст."),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq","60 / 90 мин","60 / 90 мүн","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    benefits: [
      r("Снятие хронических болей","Chronic pain relief","Surunkali og'riqni bartaraf etish","Созылмалы ауруды жою","Созулмалуу ооруну жоюу","Kronik ağrı giderme","Xronik ağrının aradan qaldırılması","Зняття хронічних болей","缓解慢性疼痛","Alivio del dolor crónico","Рафъи дардҳои музмин"),
      r("Работа с мышечными зажимами","Muscle knot release","Mushak qotishmalarini davolash","Бұлшықет кілемшелерімен жұмыс","Булчуң кысылмаларын иштетүү","Kas spazmları ile çalışma","Əzələ spazmlarının işlənməsi","Робота з м'язовими затисками","消除肌肉痉挛","Tratamiento de nudos musculares","Кор бо кашишҳои мушакҳо"),
      r("Реабилитация","Rehabilitation","Reabilitatsiya","Реабилитация","Реабилитация","Rehabilitasyon","Reabilitasiya","Реабілітація","康复","Rehabilitación","Реабилитатсия"),
      r("Улучшение осанки","Posture improvement","Qad-qomatni yaxshilash","Дұрыс тұруды жақсарту","Денени тузатуу","Duruşu iyileştirme","Duruşun yaxşılaşdırılması","Покращення постави","改善姿势","Mejora de la postura","Беҳтар кардани қомат"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
      r("Спина","Back","Orqa","Арқа","Арка","Sırt","Arxa","Спина","背部","Espalda","Пушт"),
      r("Шея","Neck","Bo'yin","Мойын","Моюн","Boyun","Boyun","Шия","颈部","Cuello","Гардан"),
      r("Плечи","Shoulders","Yelkalar","Иықтар","Ийиктер","Omuzlar","Çiynlər","Плечі","肩部","Hombros","Китфҳо"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa","60 минут","60 мүнөт","60 dakika","60 dəqiqə","60 хвилин"), price: 750000 },
      { label: r("90 минут","90 min","90 daqiqa","90 минут","90 мүнөт","90 dakika","90 dəqiqə","90 хвилин"), price: 1000000 },
    ],
  },
  {
    slug: "hot-stone-massage",
    title: r("Массаж горячими камнями","Hot Stone Massage","Issiq tosh massaji","Ыстық тас массажы","Ысык таш массажы","Sıcak Taş Masajı","İsti Daş Masajı","Масаж гарячим камінням"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    description: r(
      "Расслабляющий массаж с вулканическими базальтовыми камнями. Тепло камней проникает глубоко в ткани, снимая напряжение.",
      "Relaxing massage with volcanic basalt stones. Stone heat penetrates deep into tissues, relieving tension.",
      "Vulqon bazalt toshlari bilan dam oldiradigan massaj. Tosh issiqligi to'qimalarga chuqur kirib, taranglikni bartaraf etadi."
    ),
    longDescription: r("Стоун-массаж с разогретыми базальтовыми камнями — одна из самых эффективных расслабляющих техник. Тепло камней глубоко проникает в мышцы, ускоряет обмен веществ и оказывает мощный антистрессовый эффект.","Hot stone massage with heated basalt stones is one of the most effective relaxation techniques. The heat penetrates deep into the muscles, boosts metabolism and provides a powerful anti-stress effect.","Issiq bazalt toshlari bilan stoun-massaj eng samarali dam oldiruvchi texnikalardan biridir. Tosh issiqligi mushaklarga chuqur kirib, moddalar almashinuvini tezlashtiradi.",undefined,undefined,undefined,undefined,undefined,"热石按摩是最有效的放松技术之一。石头的热量深入渗透到肌肉中，加速新陈代谢，提供强大的抗压力效果。","El masaje con piedras calientes es una de las técnicas de relajación más efectivas. El calor penetra en los músculos, acelera el metabolismo y proporciona un potente efecto anti-estrés.","Массажи санг бо сангҳои базальтии гарм яке аз самараноктарин усулҳои оромбахш аст. Гармии сангҳо ба мушакҳо чуқур нуфуз мекунад ва таъсири пурқуввати зидди стрессро медиҳад."),
    price: 850000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq","60 / 90 мин","60 / 90 мүн","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
    benefits: [
      r("Глубокое прогревание","Deep heating","Chuqur isitish","Терең жылыту","Терең ысытуу","Derin ısıtma","Dərin qızdırma","Глибоке прогрівання","深层加热","Calentamiento profundo","Гармии чуқур"),
      r("Снятие стресса","Stress relief","Stressni bartaraf etish","Стрессті жою","Стрессти жоюу","Stres azaltma","Stressin aradan qaldırılması","Зняття стресу","减轻压力","Alivio del estrés","Рафъи стресс"),
      r("Улучшение обмена веществ","Metabolism boost","Moddalar almashinuvini yaxshilash","Зат алмасуды жақсарту","Зат алмашуусун жакшыртуу","Metabolizma hızlandırma","Maddələr mübadiləsinin yaxşılaşdırılması","Покращення обміну речовин","促进新陈代谢","Mejora del metabolismo","Беҳтар кардани мубодилаи моддаҳо"),
      r("Полное расслабление","Complete relaxation","To'liq bo'shashish","Толық релаксация","Толук релаксация","Tam rahatlama","Tam rahatlama","Повне розслаблення","完全放松","Relajación completa","Оромии пурра"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa","60 минут","60 мүнөт","60 dakika","60 dəqiqə","60 хвилин"), price: 850000 },
      { label: r("90 минут","90 min","90 daqiqa","90 минут","90 мүнөт","90 dakika","90 dəqiqə","90 хвилин"), price: 1100000 },
    ],
  },
  {
    slug: "japanese-stretch-massage",
    title: r("Японский растяжечный массаж","Japanese Stretch Massage","Yapon cho'zish massaji","Жапондық созылу массажы","Японский созулуу массажы","Japon Germe Masajı","Yapon Gərginlik Masajı","Японський стретчинг-масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    description: r(
      "Уникальная японская техника, сочетающая массаж и растяжку. Улучшает гибкость, осанку и общее самочувствие.",
      "Unique Japanese technique combining massage and stretching. Improves flexibility, posture and overall wellbeing.",
      "Massaj va cho'zishni birlashtirgan noyob yapon texnikasi. Egiluvchanlik, qad-qomat va umumiy ahvolni yaxshilaydi."
    ),
    longDescription: r("Японский растяжечный массаж объединяет элементы шиацу, асистированной растяжки и работы с энергетическими меридианами. Идеален для повышения гибкости суставов, коррекции осанки и глубокой релаксации.","Japanese stretch massage combines shiatsu, assisted stretching and energy meridian work. Ideal for improving joint flexibility, correcting posture and deep relaxation.","Yapon cho'zish massaji shiatsu, yordamchi cho'zish va energiya meridianlar bilan ishlashni birlashtiradi. Buğum egiluvchanligini oshirish va chuqur relaksatsiya uchun ideal.",undefined,undefined,undefined,undefined,undefined,"日式拉伸按摩融合了指压、辅助拉伸和能量经络疏通。适合改善关节柔韧性、矫正姿势和深度放松。","El masaje de estiramiento japonés combina shiatsu, estiramientos asistidos y trabajo con meridianos energéticos. Ideal para mejorar la flexibilidad articular, corregir la postura y lograr relajación profunda.","Массажи тӯлоб-кашии Ҷопонӣ шиатсу, кашиши ёрирасон ва кори бо меридианҳои энергетикиро мепайвандад. Барои беҳтар кардани чандирии буғумҳо ва оромии чуқур мувофиқ аст."),
    price: 1000000,
    duration: r("90 мин","90 min","90 daq","90 мин","90 мүн","90 dak","90 dəq","90 хв"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Улучшение гибкости","Flexibility improvement","Egiluvchanlikni yaxshilash","Икемділікті жақсарту","Ийкемдүүлүктү жакшыртуу","Esnekliği artırma","Çevikliyin yaxşılaşdırılması","Покращення гнучкості","提高柔韧性","Mejora de la flexibilidad","Беҳтар кардани чандирӣ"),
      r("Коррекция осанки","Posture correction","Qad-qomatni tuzatish","Позаны түзету","Денени оңдоо","Duruş düzeltme","Duruşun korreksiyası","Корекція постави","矫正姿势","Corrección de la postura","Ислоҳи қомат"),
      r("Работа с меридианами","Meridian work","Meridianlar bilan ishlash","Меридиандармен жұмыс","Меридиандар менен иштөө","Meridyanlarla çalışma","Meridianlarla iş","Робота з меридіанами","经络疏通","Trabajo con meridianos","Кор бо меридианҳо"),
      r("Глубокая релаксация","Deep relaxation","Chuqur relaksatsiya","Терең релаксация","Терең релаксация","Derin relaksasyon","Dərin relaksasiya","Глибока релаксація","深度放松","Relajación profunda","Оромии чуқур"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("90 минут","90 min","90 daqiqa","90 минут","90 мүнөт","90 dakika","90 dəqiqə","90 хвилин"), price: 1000000 },
    ],
  },
  {
    slug: "pressotherapy",
    title: r("Прессотерапия","Pressotherapy","Pressoterapiya","Прессотерапия","Прессотерапия","Pressoterapı","Pressoterapiya","Пресотерапія"),
    category: r("Аппаратные процедуры","Device Procedures","Apparat protseduralari","Аппараттық процедуралар","Аппараттык процедуралар","Cihaz Prosedürleri","Cihaz Prosedurları","Апаратні процедури","仪器护理","Procedimientos con dispositivos","Расмиётҳои таҷҳизотӣ"),
    description: r(
      "Аппаратный лимфодренажный массаж. Выводит токсины, уменьшает отёки, улучшает контуры тела.",
      "Device lymphatic drainage massage. Removes toxins, reduces swelling, improves body contours.",
      "Apparat limfa drenaj massaji. Zaharli moddalarni chiqaradi, shishni kamaytiradi, tana konturlarini yaxshilaydi."
    ),
    longDescription: r("Прессотерапия — аппаратный метод воздействия на лимфатическую систему с помощью сжатого воздуха. Процедура эффективно выводит токсины, уменьшает отёки, борется с целлюлитом и улучшает кровообращение.","Pressotherapy is a hardware method of stimulating the lymphatic system using compressed air. The procedure effectively removes toxins, reduces swelling, combats cellulite and improves circulation.","Pressoterapiya siqilgan havo yordamida limfa tizimiga ta'sir qiluvchi apparat usulidir. Protsedura zaharli moddalarni samarali chiqaradi, shishni kamaytiradi va qon aylanishini yaxshilaydi.",undefined,undefined,undefined,undefined,undefined,"压力疗法是利用压缩空气刺激淋巴系统的仪器方法。该疗程有效排出毒素、减轻水肿、对抗橘皮组织并改善血液循环。","La presoterapia es un método instrumental de estimulación del sistema linfático mediante aire comprimido. El procedimiento elimina toxinas, reduce edemas, combate la celulitis y mejora la circulación.","Прессотерапия усули таҷҳизотии таъсир ба системаи лимфавӣ бо ёрии ҳавои фишурда мебошад. Расмиёт заҳрҳоро хориҷ мекунад, варамро кам мекунад ва гардиши хунро беҳтар мекунад."),
    price: 250000,
    duration: r("20 мин","20 min","20 daq","20 мин","20 мүн","20 dak","20 dəq","20 хв"),
    image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&q=80",
    benefits: [
      r("Лимфодренаж","Lymphatic drainage","Limfa drenaji","Лимфа дренажы","Лимфа дренажы","Lenf drenajı","Limfa drenajı","Лімфодренаж","淋巴引流","Drenaje linfático","Дренажи лимфа"),
      r("Борьба с отёками","Edema reduction","Shishni kamaytirish","Ісінуді азайту","Шишинди азайтуу","Ödem azaltma","Ödemin azaldılması","Зменшення набряків","消除水肿","Reducción de edemas","Мубориза бо варам"),
      r("Выведение токсинов","Toxin removal","Zaharli moddalarni chiqarish","Токсиндерді шығару","Токсиндерди чыгаруу","Toksin atma","Toksinlərin çıxarılması","Виведення токсинів","排毒","Eliminación de toxinas","Хориҷ кардани заҳрҳо"),
      r("Антицеллюлитный эффект","Anti-cellulite effect","Sellyulitga qarshi ta'sir","Целлюлитке қарсы әсер","Целлюлитке каршы таасир","Selülit karşıtı etki","Selülitə qarşı təsir","Антицелюлітний ефект","抗橘皮效果","Efecto anticelulítico","Таъсири зидди целлюлит"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
      r("Ноги","Legs","Oyoqlar","Аяқтар","Буттар","Bacaklar","Ayaqlar","Ноги","腿部","Piernas","Пойҳо"),
    ],
    pricing: [
      { label: r("20 минут","20 min","20 daqiqa","20 минут","20 мүнөт","20 dakika","20 dəqiqə","20 хвилин"), price: 250000 },
    ],
  },
  {
    slug: "foam-massage",
    title: r("Пенный массаж","Foam Massage","Ko'pikli massaj","Көпіршікті массаж","Көбүктүү массаж","Köpük Masajı","Köpük Masajı","Пінний масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    description: r(
      "Нежный расслабляющий массаж с ароматной пеной на основе натуральных масел. Очищает и питает кожу.",
      "Gentle relaxing massage with fragrant foam based on natural oils. Cleanses and nourishes the skin.",
      "Tabiiy moylar asosidagi xushbo'y ko'pikli yumshoq dam oldiradigan massaj. Terini tozalaydi va oziqlantiradi."
    ),
    longDescription: r("Пенный массаж — процедура, сочетающая мягкие массажные техники с богатой ароматной пеной на основе натуральных масел. Идеально подходит для тех, кто ищет мягкое, но эффективное расслабление.","Foam massage combines gentle massage techniques with rich fragrant foam based on natural oils. Perfect for those seeking gentle but effective relaxation.","Ko'pikli massaj tabiiy moylar asosidagi xushbo'y ko'pik bilan yumshoq massaj texnikalarini birlashtiradi. Yumshoq, ammo samarali dam olishni istaydiganlar uchun ideal.",undefined,undefined,undefined,undefined,undefined,"泡沫按摩将温和按摩技术与天然精油制成的丰富香味泡沫相结合。非常适合寻求温和而有效放松的人士。","El masaje de espuma combina técnicas de masaje suaves con espuma fragante a base de aceites naturales. Perfecto para quienes buscan una relajación suave pero efectiva.","Массажи кафкӣ усулҳои нарми массажро бо кафки хушбӯй дар асоси равғанҳои табиӣ мепайвандад. Барои онҳое, ки оромиши мулоим вале самаранок меҷӯянд, беҳтарин интихоб аст."),
    price: 650000,
    duration: r("40 мин","40 min","40 daq","40 мин","40 мүн","40 dak","40 dəq","40 хв"),
    image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80",
    benefits: [
      r("Нежное очищение","Gentle cleansing","Yumshoq tozalash","Нәзік тазалау","Жумшак тазалоо","Nazik temizleme","Nəzik təmizlənmə","Ніжне очищення","温和清洁","Limpieza suave","Тозакунии нарм"),
      r("Питание кожи","Skin nourishment","Terini oziqlantirish","Теріні қоректендіру","Терини оздуктуруу","Deri beslemesi","Dərinin qidalandırılması","Живлення шкіри","滋养肌肤","Nutrición de la piel","Ғизодиҳии пӯст"),
      r("Полное расслабление","Complete relaxation","To'liq bo'shashish","Толық релаксация","Толук релаксация","Tam rahatlama","Tam rahatlama","Повне розслаблення","完全放松","Relajación completa","Оромии пурра"),
      r("Ароматерапия","Aromatherapy","Aromaterapiya","Ароматерапия","Ароматерапия","Aromaterapi","Aromaterapi","Ароматерапія","芳香疗法","Aromaterapia","Ароматерапия"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa","40 минут","40 мүнөт","40 dakika","40 dəqiqə","40 хвилин"), price: 650000 },
    ],
  },
  {
    slug: "classic-massage",
    title: r("Классический массаж","Classic Massage","Klassik massaj"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Классический массаж всего тела: разминание, растирание и поглаживание снимают мышечное напряжение и усталость.","A classic full-body massage: kneading, rubbing and stroking relieve muscle tension and fatigue.","Butun tanaga klassik massaj: uqalash, ishqalash va silash mushak tarangligi va charchoqni yo'qotadi."),
    longDescription: r("Классический массаж — проверенная техника для всего тела. Мастер прорабатывает спину, шею, руки и ноги, снимает зажимы, улучшает кровообращение и возвращает телу лёгкость.","Classic massage is a time-tested full-body technique. The therapist works the back, neck, arms and legs to release tightness, improve circulation and bring lightness back to the body.","Klassik massaj — butun tana uchun sinalgan texnika. Usta bel, bo'yin, qo'l va oyoqlarni ishlab, tarangliklarni bo'shatadi, qon aylanishini yaxshilaydi va tanaga yengillik qaytaradi."),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    benefits: [
      r("Снятие мышечного напряжения","Muscle tension relief","Mushak tarangligini yo'qotish"),
      r("Улучшение кровообращения","Improved circulation","Qon aylanishini yaxshilash"),
      r("Восстановление после нагрузок","Recovery after exertion","Zo'riqishdan keyin tiklanish"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 750000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1000000 },
    ],
  },
  {
    slug: "aromatherapy-massage",
    title: r("Ароматерапия","Aromatherapy Massage","Aromaterapiya massaji"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Расслабляющий массаж с эфирными маслами, подобранными под ваше настроение и состояние.","A relaxing massage with essential oils chosen to suit your mood and needs.","Kayfiyatingiz va holatingizga mos tanlangan efir moylari bilan bo'shashtiruvchi massaj."),
    longDescription: r("Мягкий массаж всего тела с натуральными эфирными маслами. Ароматы помогают снять стресс, успокоить нервную систему и глубоко расслабиться, а масла питают кожу.","A gentle full-body massage with natural essential oils. The scents help relieve stress, calm the nervous system and relax deeply, while the oils nourish the skin.","Tabiiy efir moylari bilan butun tanaga yumshoq massaj. Xushbo'y hidlar stressni yo'qotishga, asab tizimini tinchlantirishga va chuqur dam olishga yordam beradi, moylar esa terini oziqlantiradi."),
    price: 800000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
    benefits: [
      r("Снятие стресса","Stress relief","Stressni yo'qotish"),
      r("Глубокое расслабление","Deep relaxation","Chuqur bo'shashish"),
      r("Питание кожи","Skin nourishment","Terini oziqlantirish"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 800000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1050000 },
    ],
  },
  {
    slug: "coconut-massage",
    title: r("Кокосовый массаж","Coconut Massage","Kokosli massaj"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Массаж с тёплым кокосовым маслом: расслабляет мышцы, увлажняет и смягчает кожу.","A massage with warm coconut oil that relaxes the muscles and moisturises and softens the skin.","Iliq kokos moyi bilan massaj: mushaklarni bo'shashtiradi, terini namlaydi va yumshatadi."),
    longDescription: r("Расслабляющий массаж всего тела с натуральным кокосовым маслом. Тёплое масло легко скользит, снимает напряжение и оставляет кожу мягкой, увлажнённой и шелковистой.","A relaxing full-body massage with natural coconut oil. The warm oil glides easily, releases tension and leaves the skin soft, moisturised and silky.","Tabiiy kokos moyi bilan butun tanaga bo'shashtiruvchi massaj. Iliq moy taranglikni yo'qotadi va terini yumshoq, namlangan va ipakdek qiladi."),
    price: 800000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
    benefits: [
      r("Увлажнение кожи","Skin hydration","Terini namlash"),
      r("Расслабление мышц","Muscle relaxation","Mushaklarni bo'shashtirish"),
      r("Мягкость и сияние кожи","Soft, glowing skin","Yumshoq va yorqin teri"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 800000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1050000 },
    ],
  },
  {
    slug: "authentic-massage",
    title: r("Аутентичный массаж","Authentic Massage","Autentik massaj"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Фирменный массаж Silver Rain по традиционным техникам для глубокого расслабления всего тела.","Silver Rain's signature massage based on traditional techniques for deep full-body relaxation.","Butun tanani chuqur bo'shashtirish uchun an'anaviy texnikalarga asoslangan Silver Rain firmaviy massaji."),
    longDescription: r("Аутентичный массаж — фирменная программа Silver Rain, построенная на традиционных техниках. Мастер работает со всем телом, снимает напряжение и возвращает ощущение покоя и баланса.","Authentic massage is Silver Rain's signature programme built on traditional techniques. The therapist works the whole body, releasing tension and restoring a sense of calm and balance.","Autentik massaj — an'anaviy texnikalarga asoslangan Silver Rain firmaviy dasturi. Usta butun tana bilan ishlaydi, taranglikni yo'qotadi va xotirjamlik hamda muvozanat hissini qaytaradi."),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    benefits: [
      r("Глубокое расслабление","Deep relaxation","Chuqur bo'shashish"),
      r("Снятие напряжения","Tension relief","Taranglikni yo'qotish"),
      r("Баланс тела и разума","Body and mind balance","Tana va ong muvozanati"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 750000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1000000 },
    ],
  },
  {
    slug: "shiatsu-massage",
    title: r("Шиацу","Shiatsu","Shiatsu"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Японский массаж с надавливанием пальцами на энергетические точки тела.","Japanese massage using finger pressure on the body's energy points.","Tananing energetik nuqtalariga barmoqlar bilan bosishga asoslangan yapon massaji."),
    longDescription: r("Шиацу — японская техника, в которой мастер ритмично надавливает пальцами и ладонями на точки вдоль энергетических линий тела. Массаж снимает зажимы, улучшает гибкость и помогает восстановить силы.","Shiatsu is a Japanese technique in which the therapist applies rhythmic finger and palm pressure to points along the body's energy lines. It releases tightness, improves flexibility and helps restore energy.","Shiatsu — yapon texnikasi: usta tananing energetik chiziqlari bo'ylab nuqtalarga barmoq va kaft bilan ritmik bosadi. Massaj tarangliklarni bo'shatadi, egiluvchanlikni oshiradi va kuchni tiklashga yordam beradi."),
    price: 800000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Снятие зажимов","Releases tightness","Tarangliklarni bo'shatish"),
      r("Гибкость тела","Flexibility","Egiluvchanlik"),
      r("Восстановление энергии","Energy restoration","Energiyani tiklash"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 800000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1050000 },
    ],
  },
  {
    slug: "thai-massage",
    title: r("Тайский массаж","Thai Massage","Tay massaji"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Традиционный тайский массаж: растяжки и надавливания возвращают телу гибкость и лёгкость.","Traditional Thai massage: stretches and pressure bring flexibility and lightness back to the body.","An'anaviy tay massaji: cho'zish va bosish harakatlari tanaga egiluvchanlik va yengillik qaytaradi."),
    longDescription: r("Тайский массаж сочетает мягкие растяжки, работу с суставами и надавливание на точки. Он снимает скованность, улучшает подвижность и бодрит.","Thai massage combines gentle stretches, joint mobilisation and point pressure. It relieves stiffness, improves mobility and energises.","Tay massaji yumshoq cho'zish, bo'g'imlar bilan ishlash va nuqtalarga bosishni birlashtiradi. U qotib qolishni yo'qotadi, harakatchanlikni yaxshilaydi va tetiklashtiradi."),
    price: 800000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
    benefits: [
      r("Гибкость и подвижность","Flexibility and mobility","Egiluvchanlik va harakatchanlik"),
      r("Снятие скованности","Relieves stiffness","Qotib qolishni yo'qotish"),
      r("Заряд бодрости","Energy boost","Tetiklik"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa"), price: 800000 },
      { label: r("90 минут","90 min","90 daqiqa"), price: 1050000 },
    ],
  },
  {
    slug: "shoulder-massage",
    title: r("Массаж плеч","Shoulder Massage","Yelka massaji"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Массаж шеи, плеч и верхней части спины — снимает напряжение от сидячей работы.","Massage of the neck, shoulders and upper back that relieves tension from desk work.","Bo'yin, yelka va belning yuqori qismi massaji — o'tirib ishlashdan kelgan taranglikni yo'qotadi."),
    longDescription: r("Локальный массаж для тех, кто много сидит за компьютером или за рулём. Мастер прорабатывает шею, плечи и верх спины, снимает зажимы и чувство тяжести.","A targeted massage for anyone who spends long hours at a computer or behind the wheel. The therapist works the neck, shoulders and upper back to release knots and heaviness.","Kompyuter yoki rul ortida ko'p o'tiradiganlar uchun mahalliy massaj. Usta bo'yin, yelka va belning yuqori qismini ishlab, tarangliklar va og'irlik hissini yo'qotadi."),
    price: 600000,
    duration: r("40 / 60 мин","40 / 60 min","40 / 60 daq"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
    benefits: [
      r("Снятие напряжения в шее и плечах","Neck and shoulder tension relief","Bo'yin va yelkadagi taranglikni yo'qotish"),
      r("Лёгкость в теле","Lightness in the body","Tanada yengillik"),
      r("Быстрый отдых","Quick recharge","Tez dam olish"),
    ],
    areas: [
      r("Шея","Neck","Bo'yin"),
      r("Плечи","Shoulders","Yelkalar"),
      r("Верх спины","Upper back","Belning yuqori qismi"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa"), price: 600000 },
      { label: r("60 минут","60 min","60 daqiqa"), price: 750000 },
    ],
  },
  {
    slug: "reflexing-massage",
    title: r("Рефлексинг массаж","Reflexing Massage","Refleksing massaji"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Массаж рефлекторных точек стоп, который расслабляет всё тело.","A massage of the reflex points of the feet that relaxes the whole body.","Oyoq kaftlaridagi refleks nuqtalar massaji — butun tanani bo'shashtiradi."),
    longDescription: r("Рефлексинг — массаж стоп с проработкой рефлекторных точек. Он снимает усталость ног, расслабляет и дарит ощущение лёгкости во всём теле.","Reflexing is a foot massage that works the reflex points. It relieves tired feet, relaxes and brings a feeling of lightness to the whole body.","Refleksing — refleks nuqtalarni ishlaydigan oyoq massaji. U oyoqlar charchog'ini yo'qotadi, bo'shashtiradi va butun tanaga yengillik bag'ishlaydi."),
    price: 600000,
    duration: r("40 / 60 мин","40 / 60 min","40 / 60 daq"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Снятие усталости ног","Relieves tired feet","Oyoqlar charchog'ini yo'qotish"),
      r("Расслабление","Relaxation","Bo'shashish"),
      r("Лёгкость во всём теле","Lightness throughout the body","Butun tanada yengillik"),
    ],
    areas: [
      r("Стопы","Feet","Oyoq kaftlari"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa"), price: 600000 },
      { label: r("60 минут","60 min","60 daqiqa"), price: 750000 },
    ],
  },
  {
    slug: "massage-course",
    title: r("Курсовые массажи","Massage Course","Kurs massajlari"),
    category: r("Массаж","Massage","Massaj"),
    description: r("Курс из 10 сеансов массажа по выгодной цене.","A course of 10 massage sessions at a special price.","Qulay narxdagi 10 seanslik massaj kursi."),
    longDescription: r("Регулярный массаж даёт более стойкий результат, чем разовый визит. Курс из 10 сеансов выгоднее, чем оплата каждого сеанса отдельно. Подробности и подходящий вид массажа уточните у администратора.","Regular massage gives longer-lasting results than a single visit. A course of 10 sessions costs less than paying for each session separately. Ask our administrator about the details and which massage suits you.","Muntazam massaj bir martalik tashrifdan ko'ra barqarorroq natija beradi. 10 seanslik kurs har bir seansni alohida to'lashdan arzonroq. Tafsilotlar va sizga mos massaj turini administratordan so'rang."),
    price: 6750000,
    duration: r("10 сеансов","10 sessions","10 seans"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    benefits: [
      r("Стойкий результат","Lasting results","Barqaror natija"),
      r("Выгоднее разовых сеансов","Cheaper than single sessions","Alohida seanslardan arzonroq"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("10 сеансов","10 sessions","10 seans"), price: 6750000 },
    ],
  },
  {
    slug: "thermo-scraping",
    title: r("Термо-скрапинг","Thermo Scraping","Termo-skraping","Термо-скрапинг","Термо-скрапинг","Termo Scraping","Termo Scraping","Термо-скрапінг"),
    category: r("Аппаратные процедуры","Device Procedures","Apparat protseduralari","Аппараттық процедуралар","Аппараттык процедуралар","Cihaz Prosedürleri","Cihaz Prosedurları","Апаратні процедури","仪器护理","Procedimientos con dispositivos","Расмиётҳои таҷҳизотӣ"),
    description: r(
      "Инновационная процедура с тепловым воздействием и скрапингом. Подтягивает кожу, уменьшает целлюлит.",
      "Innovative procedure with thermal and scraping effects. Tightens skin, reduces cellulite.",
      "Issiqlik ta'siri va skraping bilan innovatsion protsedura. Terini taranglashtiradi, sellyulitni kamaytiradi."
    ),
    longDescription: r("Термо-скрапинг — сочетание теплового воздействия и техники скрапинга для глубокой проработки тканей. Процедура стимулирует лимфоток, активизирует обменные процессы и подтягивает кожу.","Thermo scraping combines thermal effects and scraping techniques for deep tissue treatment. The procedure stimulates lymph flow, activates metabolic processes and tightens the skin.","Termo-skraping to'qimalarni chuqur ishlash uchun issiqlik ta'siri va skraping texnikasini birlashtiradi. Protsedura limfa oqimini rag'batlantiradi va terini taranglaydi.",undefined,undefined,undefined,undefined,undefined,"热刮痧结合热疗与刮痧技术进行深层组织护理。该疗程刺激淋巴流动、激活代谢过程并收紧皮肤。","El termo-scraping combina efectos térmicos y técnicas de raspado para el tratamiento profundo de los tejidos. El procedimiento estimula el flujo linfático y tensa la piel.","Термо-скрапинг омезиши таъсири ҳароратӣ ва техникаи скрапинг барои коркарди чуқури бофтаҳо мебошад. Расмиёт ҷараёни лимфаро ранг медиҳад ва пӯстро мустаҳкам мекунад."),
    price: 850000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daq","60 / 90 мин","60 / 90 мүн","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&q=80",
    benefits: [
      r("Подтяжка кожи","Skin tightening","Terini taranglash","Теріні тарту","Терини тартуу","Cilt sıkılaştırma","Dərinin möhkəmləndirilməsi","Підтяжка шкіри","收紧皮肤","Tonificación de la piel","Мустаҳкам кардани пӯст"),
      r("Улучшение микроциркуляции","Improved microcirculation","Mikrosirkulyatsiyani yaxshilash","Микроциркуляцияны жақсарту","Микроциркуляцияны жакшыртуу","Mikro dolaşımı iyileştirme","Mikrosirkulyasiyanın yaxşılaşdırılması","Покращення мікроциркуляції","改善微循环","Mejora de la microcirculación","Беҳтар кардани микроциркулятсия"),
      r("Антицеллюлитный эффект","Anti-cellulite effect","Sellyulitga qarshi ta'sir","Целлюлитке қарсы әсер","Целлюлитке каршы таасир","Selülit karşıtı etki","Selülitə qarşı təsir","Антицелюлітний ефект","抗橘皮效果","Efecto anticelulítico","Таъсири зидди целлюлит"),
      r("Детокс","Detox","Detoks","Детокс","Детокс","Detoks","Detoks","Детокс","排毒","Detox","Детокс"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
      r("Бёдра","Hips","Sonlar","Жамбастар","Сандар","Kalçalar","Bud","Стегна","臀腿","Caderas","Ронҳо"),
      r("Живот","Abdomen","Qorin","Іш","Курсак","Karın","Qarın","Живіт","腹部","Abdomen","Шикам"),
    ],
    pricing: [
      { label: r("60 минут","60 min","60 daqiqa","60 минут","60 мүнөт","60 dakika","60 dəqiqə","60 хвилин"), price: 850000 },
      { label: r("90 минут","90 min","90 daqiqa","90 минут","90 мүнөт","90 dakika","90 dəqiqə","90 хвилин"), price: 1100000 },
    ],
  },

  // ── Хаммам ──────────────────────────────────────────────
  {
    slug: "coffee-peeling",
    title: r("Кофейный пилинг","Coffee Peeling","Qahvali piling"),
    category: r("Хаммам","Hammam","Hammom"),
    description: r("Пилинг тела натуральным кофе: обновляет кожу и придаёт ей тонус.","A natural coffee body scrub that renews the skin and boosts its tone.","Tabiiy qahva bilan tana pilingi: terini yangilaydi va tonusini oshiradi."),
    longDescription: r("Процедура хаммама с натуральным молотым кофе. Скраб мягко удаляет ороговевшие клетки, улучшает микроциркуляцию и делает кожу гладкой и упругой.","A hammam treatment with natural ground coffee. The scrub gently removes dead skin cells, boosts microcirculation and leaves the skin smooth and firm.","Tabiiy maydalangan qahva bilan hammom muolajasi. Skrab o'lik hujayralarni yumshoq olib tashlaydi, mikrosirkulyatsiyani yaxshilaydi va terini silliq hamda tarang qiladi."),
    price: 650000,
    duration: r("40 мин","40 min","40 daq"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Обновление кожи","Skin renewal","Terini yangilash"),
      r("Тонус и упругость","Tone and firmness","Tonus va taranglik"),
      r("Гладкость кожи","Smooth skin","Silliq teri"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa"), price: 650000 },
    ],
  },
  {
    slug: "citrus-peeling",
    title: r("Цитрусовый пилинг","Citrus Peeling","Sitrusli piling"),
    category: r("Хаммам","Hammam","Hammom"),
    description: r("Освежающий пилинг тела с цитрусами: очищает кожу и бодрит.","A refreshing citrus body scrub that cleanses the skin and energises.","Sitrus mevalar bilan tetiklashtiruvchi tana pilingi: terini tozalaydi va tetiklashtiradi."),
    longDescription: r("Процедура хаммама со скрабом на основе цитрусовых. Свежий аромат бодрит, а скраб очищает кожу и возвращает ей сияние.","A hammam treatment with a citrus-based scrub. The fresh scent energises while the scrub cleanses the skin and restores its glow.","Sitrus asosidagi skrab bilan hammom muolajasi. Yangi xushbo'y hid tetiklashtiradi, skrab esa terini tozalab, unga yorqinlik qaytaradi."),
    price: 650000,
    duration: r("40 мин","40 min","40 daq"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Очищение кожи","Skin cleansing","Terini tozalash"),
      r("Сияние кожи","Radiant skin","Yorqin teri"),
      r("Бодрость","Energy boost","Tetiklik"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa"), price: 650000 },
    ],
  },
  {
    slug: "honey-peeling",
    title: r("Медовый пилинг","Honey Peeling","Asalli piling"),
    category: r("Хаммам","Hammam","Hammom"),
    description: r("Нежный пилинг тела с мёдом: питает и смягчает кожу.","A gentle honey body scrub that nourishes and softens the skin.","Asal bilan yumshoq tana pilingi: terini oziqlantiradi va yumshatadi."),
    longDescription: r("Процедура хаммама с натуральным мёдом. Скраб деликатно очищает, а мёд питает и увлажняет кожу, делая её мягкой и бархатистой.","A hammam treatment with natural honey. The scrub cleanses delicately while the honey nourishes and moisturises, leaving the skin soft and velvety.","Tabiiy asal bilan hammom muolajasi. Skrab nozik tozalaydi, asal esa terini oziqlantirib namlaydi va uni yumshoq hamda baxmaldek qiladi."),
    price: 650000,
    duration: r("40 мин","40 min","40 daq"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Питание кожи","Skin nourishment","Terini oziqlantirish"),
      r("Увлажнение","Hydration","Namlash"),
      r("Мягкость кожи","Soft skin","Yumshoq teri"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("40 минут","40 min","40 daqiqa"), price: 650000 },
    ],
  },
  // ── Ритуалы ──────────────────────────────────────────────
  {
    slug: "ritual-pomegranate",
    title: r("Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate","Rituals of Pomegranate"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Спа-ритуал на основе граната от Germaine de Capuccini. Акватермальная зона, гранатовый скраб, обёртывание и массаж.","Spa ritual based on pomegranate by Germaine de Capuccini. Aquathermal zone, pomegranate scrub, wrap and massage.","Germaine de Capuccini tomonidan granat asosidagi spa-rituali. Akvatermik zona, granat skribi, o'rash va massaj."),
    longDescription: r("Роскошный спа-ритуал от Germaine de Capuccini с экстрактом граната. В программу входит посещение акватермальной зоны, гранатовый скраб, обёртывание, расслабляющий массаж на креме и отдых в Lounge Zone с авторским чайным набором.","A luxurious spa ritual from Germaine de Capuccini with pomegranate extract. The programme includes the aquathermal zone, pomegranate scrub, wrap, relaxing cream massage and rest in the Lounge Zone with a signature tea set.","Germaine de Capuccini'dan granat ekstrakti bilan hashamatli spa-rituali. Dasturga akvatermik zona, granat skribi, o'rash, dam oldiradigan massaj va Lounge Zone'da choy to'plami bilan dam olish kiradi.",undefined,undefined,undefined,undefined,undefined,"Germaine de Capuccini推出的石榴精华豪华水疗仪式。项目包括水疗区、石榴磨砂、美体包裹、乳霜舒缓按摩及在休息区享用精品茶套餐。","Un lujoso ritual de spa de Germaine de Capuccini con extracto de granada. El programa incluye zona aquatermal, exfoliación de granada, envoltura, masaje relajante con crema y descanso en la Lounge Zone con set de té.","Ритуали фохиронаи спа аз Germaine de Capuccini бо иқтибоси анор. Барнома минтақаи акватермалӣ, скраби анор, печидан, массажи оромбахш ва истироҳат дар Lounge Zone бо маҷмӯаи чойро дар бар мегирад."),
    price: 4400000,
    duration: r("Для 2 чел","For 2 people","2 kishi uchun","2 адамға","2 адамга","2 kişi için","2 nəfər üçün","Для 2 осіб"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Гранатовый скраб","Pomegranate scrub","Granat skribi","Гранат скрабы","Гранат скрабы","Nar peelingi","Nar Skrab","Гранатовий скраб","石榴磨砂","Exfoliación de granada","Скраби анор"),
      r("Гранатовое обёртывание","Pomegranate wrap","Granat o'rash","Гранат орама","Гранат оромо","Nar sargısı","Nar Bükülmesi","Гранатове обгортання","石榴美体包裹","Envoltura de granada","Печидани анор"),
      r("Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 4400000 },
    ],
  },
  {
    slug: "ritual-amazonian-discovery",
    title: r("Amazonian Discovery","Amazonian Discovery","Amazonian Discovery","Amazonian Discovery","Amazonian Discovery","Amazonian Discovery","Amazonian Discovery","Amazonian Discovery"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Тропический ритуал от Germaine de Capuccini. Уход за лицом, скраб-суфле для тела и массаж на нектаре.","Tropical ritual by Germaine de Capuccini. Facial treatment, body soufflé scrub and nectar massage.","Germaine de Capuccini tomonidan tropik rituali. Yuz parvarishi, tana uchun sufle-skribi va nektar massaji."),
    longDescription: r("Amazonian Discovery — экзотический ритуал на основе амазонских растений от Germaine de Capuccini. Включает акватермальную зону, уход за лицом, скраб-суфле для тела, массаж на нектаре и Lounge Zone.","Amazonian Discovery is an exotic ritual based on Amazonian plants from Germaine de Capuccini. Includes the aquathermal zone, facial treatment, body soufflé scrub, nectar massage and Lounge Zone.","Amazonian Discovery — Germaine de Capuccini'dan amazon o'simliklari asosidagi ekzotik ritual. Akvatermik zona, yuz parvarishi, tana uchun sufle-skribi, nektar massaji va Lounge Zone kiradi.",undefined,undefined,undefined,undefined,undefined,"Amazonian Discovery是Germaine de Capuccini推出的亚马逊植物异域仪式。包括水疗区、面部护理、身体舒芙蕾磨砂、花蜜按摩和休息区。","Amazonian Discovery es un ritual exótico basado en plantas amazónicas de Germaine de Capuccini. Incluye zona aquatermal, tratamiento facial, exfoliante soufflé corporal, masaje con néctar y Lounge Zone.","Amazonian Discovery — ритуали экзотикие аз Germaine de Capuccini дар асоси растаниҳои Амазония. Минтақаи акватермалӣ, нигоҳубини рӯй, скраби суфлеи бадан, массажи нектар ва Lounge Zone дар бар мегирад."),
    price: 4300000,
    duration: r("Для 2 чел","For 2 people","2 kishi uchun","2 адамға","2 адамга","2 kişi için","2 nəfər üçün","Для 2 осіб"),
    image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Уход за лицом","Facial treatment","Yuz parvarishi","Беттің күтімі","Бет карашы","Yüz bakımı","Üz qulluğu","Догляд за обличчям","面部护理","Tratamiento facial","Нигоҳубини рӯй"),
      r("Скраб-суфле для тела","Body soufflé scrub","Tana uchun sufle-skribi","Дене үшін суфле-скраб","Дене үчүн суфле-скраб","Vücut sufle peelingi","Bədən Sufle Skrabı","Скраб-суфле для тіла","身体舒芙蕾磨砂","Exfoliante soufflé corporal","Скраби суфлеи бадан"),
      r("Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set"),
    ],
    areas: [
      r("Лицо","Face","Yuz","Бет","Бет","Yüz","Üz","Обличчя","面部","Rostro","Рӯй"),
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 4300000 },
    ],
  },
  {
    slug: "ritual-asian-journey",
    title: r("Asian Journey","Asian Journey","Asian Journey","Asian Journey","Asian Journey","Asian Journey","Asian Journey","Asian Journey"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Азиатский ритуал от Germaine de Capuccini. Гель-скраб на маслах и массаж на молочке.","Asian ritual by Germaine de Capuccini. Oil-based gel scrub and milk-based massage.","Germaine de Capuccini tomonidan osiyolik rituali. Moyli gel-skribi va sutli massaj."),
    longDescription: r("Asian Journey погружает в мир азиатских спа-традиций. Гель-скраб на основе масел бережно очищает кожу, массаж на молочке питает и увлажняет, а акватермальная зона снимает накопленное напряжение.","Asian Journey immerses you in the world of Asian spa traditions. The oil-based gel scrub gently cleanses the skin, the milk massage nourishes and hydrates, while the aquathermal zone relieves accumulated tension.","Asian Journey sizi osiyolik spa an'analari dunyosiga olib kiradi. Moyli gel-skribi terini ehtiyotkorlik bilan tozalaydi, sutli massaj oziqlantiradi va namlashtiradi.",undefined,undefined,undefined,undefined,undefined,"亚洲之旅将您带入亚洲水疗传统的世界。以油为基础的凝胶磨砂温和清洁皮肤，乳液按摩滋养补水，水疗区消除积累的紧张感。","Asian Journey te sumerge en el mundo de las tradiciones spa asiáticas. El gel exfoliante con aceites limpia suavemente la piel, el masaje con leche nutre e hidrata, y la zona aquatermal alivia la tensión acumulada.","Asian Journey шуморо ба дунёи анъанаҳои спаи Осиё ғарқ мекунад. Гели скраб пӯстро нармакак тоза мекунад, массажи шир ғизо медиҳад, дар ҳоле ки минтақаи акватермалӣ таангии ҷамъшударо пароканда мекунад."),
    price: 1850000,
    duration: r("Для 1–2 чел","For 1–2 people","1–2 kishi uchun","1–2 адамға","1–2 адамга","1–2 kişi için","1–2 nəfər üçün","Для 1–2 осіб"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Гель-скраб на маслах","Oil-based gel scrub","Moyli gel-skribi","Майлы гель-скраб","Майлуу гель-скраб","Yağlı jel peeling","Yağlı Gel Skrab","Гель-скраб на оліях","油基凝胶磨砂","Gel exfoliante con aceites","Гели скраб дар асоси равған"),
      r("Массаж на молочке","Milk-based massage","Sutli massaj","Сүт негізіндегі массаж","Сүт негизиндеги массаж","Sütlü masaj","Südlü masaj","Масаж на молочку","乳液按摩","Masaje con leche","Массажи шир"),
      r("Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("1 чел (VIP zone)","1 person (VIP zone)","1 kishi (VIP zona)","1 адам (VIP аймақ)","1 адам (VIP аймак)","1 kişi (VIP alan)","1 nəfər (VIP zona)","1 ос. (VIP зона)"), price: 1850000 },
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 3330000 },
    ],
  },
  {
    slug: "ritual-swiss-chocolate",
    title: r("Swiss Chocolate","Swiss Chocolate","Swiss Chocolate","Swiss Chocolate","Swiss Chocolate","Swiss Chocolate","Swiss Chocolate","Swiss Chocolate"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Шоколадный спа-ритуал. Шоколадный скраб, расслабляющий массаж и Lounge Zone с чайным набором.","Chocolate spa ritual. Chocolate scrub, relaxing massage and Lounge Zone with tea set.","Shokolad spa-rituali. Shokolad skribi, dam oldiradigan massaj va choy to'plami bilan Lounge Zone."),
    longDescription: r("Swiss Chocolate — ритуал для интенсивного питания кожи. Шоколадный скраб насыщает антиоксидантами, расслабляющий массаж закрепляет результат, а Lounge Zone с чаем завершает программу.","Swiss Chocolate is a ritual for intensive skin nourishment. The chocolate scrub enriches with antioxidants, the relaxing massage reinforces the result, and the Lounge Zone with tea completes the programme.","Swiss Chocolate terini intensiv oziqlantirish uchun ritual. Shokolad skribi antioksidantlar bilan boyitadi, dam oldiradigan massaj natijani mustahkamlaydi, choy bilan Lounge Zone dasturni yakunlaydi.",undefined,undefined,undefined,undefined,undefined,"瑞士巧克力是深度滋养肌肤的仪式。巧克力磨砂富含抗氧化剂，舒缓按摩巩固效果，最后在休息区享用茶点圆满结束。","Swiss Chocolate es un ritual para la nutrición intensiva de la piel. El exfoliante de chocolate enriquece con antioxidantes, el masaje relajante refuerza el resultado y la Lounge Zone con té completa el programa.","Swiss Chocolate — ритуале барои ғизодиҳии шадиди пӯст. Скраби шоколадӣ бо антиоксидантҳо сер мекунад, массажи оромбахш натиҷаро мустаҳкам мекунад ва Lounge Zone бо чой барномаро ба итмом мерасонад."),
    price: 4800000,
    duration: r("Для 2 чел","For 2 people","2 kishi uchun","2 адамға","2 адамга","2 kişi için","2 nəfər üçün","Для 2 осіб"),
    image: "https://images.unsplash.com/photo-1559181567-c3190ca9d5db?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Шоколадный скраб","Chocolate scrub","Shokolad skribi","Шоколад скрабы","Шоколад скрабы","Çikolata peelingi","Şokolad Skrabı","Шоколадний скраб","巧克力磨砂","Exfoliante de chocolate","Скраби шоколадӣ"),
      r("Расслабляющий массаж","Relaxing massage","Dam oldiradigan massaj","Демалдыратын массаж","Дем алдыруучу массаж","Rahatlatıcı masaj","Rahatladıcı masaj","Розслаблюючий масаж","舒缓按摩","Masaje relajante","Массажи оромбахш"),
      r("Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 4800000 },
    ],
  },
  {
    slug: "ritual-sacura",
    title: r("Rituals of Sacura","Rituals of Sacura","Rituals of Sacura","Rituals of Sacura","Rituals of Sacura","Rituals of Sacura","Rituals of Sacura","Rituals of Sacura"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Женский ритуал от Rituals Cosmetics. Пенный массаж, массаж тела и уход за лицом в атмосфере японской вишни.","Women's ritual by Rituals Cosmetics. Foam massage, body massage and facial treatment in a Japanese cherry blossom atmosphere.","Rituals Cosmetics tomonidan ayollar rituali. Ko'pikli massaj, tana massaji va yapon olcha atmosferasida yuz parvarishi."),
    longDescription: r("Rituals of Sacura создан специально для женщин. Акватермальная зона, пенный массаж, массаж тела и профессиональный уход за лицом обеспечивают полное восстановление.","Rituals of Sacura was created especially for women. The aquathermal zone, foam massage, body massage and professional facial treatment ensure complete restoration.","Rituals of Sacura ayollar uchun maxsus yaratilgan. Akvatermik zona, ko'pikli massaj, tana massaji va professional yuz parvarishi to'liq tiklanishni ta'minlaydi.",undefined,undefined,undefined,undefined,undefined,"Rituals of Sacura专为女性打造。水疗区、泡沫按摩、身体按摩和专业面部护理确保全面恢复。","Rituals of Sacura fue creado especialmente para mujeres. La zona aquatermal, el masaje de espuma, el masaje corporal y el tratamiento facial profesional garantizan una recuperación completa.","Rituals of Sacura махсус барои занон таҳия шудааст. Минтақаи акватермалӣ, массажи кафкӣ, массажи бадан ва нигоҳубини касбии рӯй барқарорсозии пурраро таъмин мекунанд."),
    price: 6950000,
    duration: r("Для 3 чел","For 3 people","3 kishi uchun","3 адамға","3 адамга","3 kişi için","3 nəfər üçün","Для 3 осіб"),
    image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Пенный массаж","Foam massage","Ko'pikli massaj","Көпіршікті массаж","Көбүктүү массаж","Köpük masajı","Köpük masajı","Пінний масаж","泡沫按摩","Masaje de espuma","Массажи кафкӣ"),
      r("Массаж тела","Body massage","Tana massaji","Дене массажы","Дене массажы","Vücut masajı","Bədən masajı","Масаж тіла","身体按摩","Masaje corporal","Массажи бадан"),
      r("Уход за лицом","Facial treatment","Yuz parvarishi","Беттің күтімі","Бет карашы","Yüz bakımı","Üz qulluğu","Догляд за обличчям","面部护理","Tratamiento facial","Нигоҳубини рӯй"),
    ],
    areas: [
      r("Лицо","Face","Yuz","Бет","Бет","Yüz","Üz","Обличчя","面部","Rostro","Рӯй"),
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("3 чел (VIP zone)","3 persons (VIP zone)","3 kishi (VIP zona)","3 адам (VIP аймақ)","3 адам (VIP аймак)","3 kişi (VIP alan)","3 nəfər (VIP zona)","3 ос. (VIP зона)"), price: 6950000 },
    ],
  },
  {
    slug: "ritual-bali",
    title: r("Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Балийский ритуал от Bali Tangi. Фруктовый пилинг, балийский массаж и акватермальная зона.","Balinese ritual by Bali Tangi. Fruit peeling, Balinese massage and aquathermal zone.","Bali Tangi tomonidan Balineziya rituali. Mevali peeling, Balineziya massaji va akvatermik zona."),
    longDescription: r("Rituals of Bali перенесёт вас на остров богов. Фруктовый пилинг обновляет кожу, традиционный балийский массаж снимает все зажимы, а акватермальная зона завершает ритуал полным расслаблением.","Rituals of Bali will transport you to the island of the gods. Fruit peeling renews the skin, traditional Balinese massage releases all tension, and the aquathermal zone completes the ritual with full relaxation.","Rituals of Bali sizni xudolar oroliga olib boradi. Mevali peeling terini yangilaydi, an'anaviy balineziya massaji barcha tarangliklarni bartaraf etadi.",undefined,undefined,undefined,undefined,undefined,"Rituals of Bali将带您前往众神之岛。水果焕肤更新肌肤，传统巴厘岛按摩释放所有紧张，水疗区以完全放松圆满结束仪式。","Rituals of Bali te transportará a la isla de los dioses. El peeling de frutas renueva la piel, el masaje balinés tradicional libera toda la tensión y la zona aquatermal completa el ritual con relajación total.","Rituals of Bali шуморо ба ҷазираи худоён мебарад. Пилинги меваҷот пӯстро навсозӣ мекунад, массажи анъанавии Балинезия ҳамаи таангиҳоро мерафъад ва минтақаи акватермалӣ ритуалро бо оромиши пурра ба итмом мерасонад."),
    price: 1600000,
    duration: r("Для 1 чел","For 1 person","1 kishi uchun","1 адамға","1 адамга","1 kişi için","1 nəfər üçün","Для 1 особи"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Фруктовый пилинг","Fruit peeling","Mevali peeling","Жемісті пилинг","Жемиш пилинги","Meyve peelingi","Meyvəli Peeling","Фруктовий пілінг","水果焕肤","Peeling de frutas","Пилинги меваҷот"),
      r("Балийский массаж","Balinese Massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili Masaj","Bali Masajı","Балійський масаж","巴厘岛按摩","Masaje balinés","Массажи Балинезия"),
      r("Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set","Lounge Zone & Tea Set"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("1 чел (общая зона)","1 person (shared zone)","1 kishi (umumiy zona)","1 адам (жалпы аймақ)","1 адам (жалпы аймак)","1 kişi (ortak alan)","1 nəfər (ümumi zona)","1 ос. (загальна зона)"), price: 1600000 },
    ],
  },
  {
    slug: "ritual-hamman",
    title: r("Rituals of Hamman","Rituals of Hamman","Rituals of Hamman","Rituals of Hamman","Rituals of Hamman","Rituals of Hamman","Rituals of Hamman","Rituals of Hamman"),
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    description: r("Мужской ритуал от Rituals Cosmetics. Традиционный хаммам, пенный массаж и уход за лицом.","Men's ritual by Rituals Cosmetics. Traditional hammam, foam massage and facial treatment.","Rituals Cosmetics tomonidan erkaklar rituali. An'anaviy hammom, ko'pikli massaj va yuz parvarishi."),
    longDescription: r("Rituals of Hamman — программа для мужчин. Традиционный хаммам в сочетании с пенным массажем и уходом за лицом обеспечивает полное восстановление и перезагрузку.","Rituals of Hamman is a programme for men. Traditional hammam combined with foam massage and facial treatment provides complete restoration and recharge.","Rituals of Hamman erkaklar uchun dastur. An'anaviy hammom ko'pikli massaj va yuz parvarishi bilan birgalikda to'liq tiklanish va qayta zaryadlanishni ta'minlaydi.",undefined,undefined,undefined,undefined,undefined,"Rituals of Hamman是专为男性设计的项目。传统土耳其浴配合泡沫按摩和面部护理，提供完整的修复和充电体验。","Rituals of Hamman es un programa para hombres. El hammam tradicional combinado con masaje de espuma y tratamiento facial proporciona una restauración completa y recarga.","Rituals of Hamman барнома барои мардон аст. Ҳаммоми анъанавӣ дар якҷоягӣ бо массажи кафкӣ ва нигоҳубини рӯй барқарорсозии пурра ва шарж кардани дубора медиҳад."),
    price: 6950000,
    duration: r("Для 3 чел","For 3 people","3 kishi uchun","3 адамға","3 адамга","3 kişi için","3 nəfər üçün","Для 3 осіб"),
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akatermal Alan","Akvatermal Zona","Акватермальна зона","水疗区","Zona aquatermal","Минтақаи акватермалӣ"),
      r("Пенный массаж","Foam massage","Ko'pikli massaj","Көпіршікті массаж","Көбүктүү массаж","Köpük masajı","Köpük masajı","Пінний масаж","泡沫按摩","Masaje de espuma","Массажи кафкӣ"),
      r("Массаж тела","Body massage","Tana massaji","Дене массажы","Дене массажы","Vücut masajı","Bədən masajı","Масаж тіла","身体按摩","Masaje corporal","Массажи бадан"),
      r("Уход за лицом","Facial treatment","Yuz parvarishi","Беттің күтімі","Бет карашы","Yüz bakımı","Üz qulluğu","Догляд за обличчям","面部护理","Tratamiento facial","Нигоҳубини рӯй"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло","全身","Cuerpo entero","Тамоми бадан"),
    ],
    pricing: [
      { label: r("3 чел (VIP zone)","3 persons (VIP zone)","3 kishi (VIP zona)","3 адам (VIP аймақ)","3 адам (VIP аймак)","3 kişi (VIP alan)","3 nəfər (VIP zona)","3 ос. (VIP зона)"), price: 6950000 },
    ],
  },

  {
    slug: "ritual-provence",
    title: r("Ritual Provence","Ritual Provence","Ritual Provence"),
    category: r("Ритуалы","Rituals","Rituallar"),
    description: r("Лавандовый спа-ритуал от Germaine de Capuccini. Акватермальная зона, лавандовый скраб, обёртывание и массаж.","A lavender spa ritual by Germaine de Capuccini. Aquathermal zone, lavender scrub, wrap and massage.","Germaine de Capuccini'ning lavandali spa-rituali. Akvatermal zona, lavanda skrabi, o'rash va massaj."),
    longDescription: r("Ритуал в духе Прованса от Germaine de Capuccini. Программа включает акватермальную зону, лавандовый скраб, лавандовое обёртывание, массаж с лавандой и отдых в зоне отдыха с чайным сетом.","A Provence-inspired ritual by Germaine de Capuccini. The programme includes the aquathermal zone, a lavender scrub, a lavender wrap, a lavender massage and time in the lounge zone with a tea set.","Germaine de Capuccini'ning Provans uslubidagi rituali. Dasturga akvatermal zona, lavanda skrabi, lavanda bilan o'rash, lavandali massaj va choy to'plami bilan dam olish zonasi kiradi."),
    price: 4300000,
    duration: r("Для 2 чел","For 2 people","2 kishi uchun"),
    image: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermal zona"),
      r("Лавандовый скраб","Lavender scrub","Lavanda skrabi"),
      r("Лавандовое обёртывание","Lavender wrap","Lavanda bilan o'rash"),
      r("Массаж с лавандой","Lavender massage","Lavandali massaj"),
      r("Зона отдыха и чайный сет","Lounge zone & tea set","Dam olish zonasi va choy to'plami"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)"), price: 4300000 },
    ],
  },
  {
    slug: "ritual-he-and-she",
    title: r("He & She","He & She","He & She"),
    category: r("Ритуалы","Rituals","Rituallar"),
    description: r("Ритуал для пары от Germaine de Capuccini: 3 часа ухода за телом и лицом для двоих.","A couples ritual by Germaine de Capuccini: 3 hours of body and face care for two.","Germaine de Capuccini'ning juftliklar uchun rituali: ikki kishi uchun 3 soatlik tana va yuz parvarishi."),
    longDescription: r("Программа для двоих от Germaine de Capuccini. Для мужчины — акватермальная зона и массаж, для женщины — золотое обёртывание. Вместе — приветственный ритуал, скраб-эксфолиант для тела, массаж на золотом нектаре, уход за лицом, зона отдыха и чайный сет.","A programme for two by Germaine de Capuccini. For him: the aquathermal zone and a massage. For her: a gold wrap. Together: a welcome ritual, an exfoliating body scrub, a golden nectar massage, a facial, and the lounge zone with a tea set.","Germaine de Capuccini'ning ikki kishilik dasturi. Erkak uchun — akvatermal zona va massaj, ayol uchun — oltin o'rash. Birgalikda — kutib olish rituali, tana uchun skrab-eksfoliant, oltin nektarda massaj, yuz parvarishi, dam olish zonasi va choy to'plami."),
    price: 5600000,
    duration: r("2 чел · 3 часа","2 people · 3 hours","2 kishi · 3 soat"),
    image: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=80",
    benefits: [
      r("Приветственный ритуал","Welcome ritual","Kutib olish rituali"),
      r("Скраб-эксфолиант для тела","Exfoliating body scrub","Tana uchun skrab-eksfoliant"),
      r("Массаж на золотом нектаре","Golden nectar massage","Oltin nektarda massaj"),
      r("Уход за лицом","Facial","Yuz parvarishi"),
      r("Зона отдыха и чайный сет","Lounge zone & tea set","Dam olish zonasi va choy to'plami"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana"),
    ],
    pricing: [
      { label: r("2 чел · 3 часа","2 persons · 3 hours","2 kishi · 3 soat"), price: 5600000 },
    ],
  },
  // ── Silver Rain Ayol ─────────────────────────────────────
  {
    slug: "ayol-algae-sculpt",
    branch: "Silver Rain Ayol",
    title: r("Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual","Algae Sculpt Ritual"),
    category: r("Премиум программы","Premium Programmes","Premium dasturlar","Премиум бағдарламалар","Премиум программалар","Premium Programlar","Premium Proqramlar","Преміум програми","高级项目","Programas Premium","Барномаҳои Премиум"),
    description: r(
      "Моделирующая программа на Germaine de Capuccini. Детоксикация кожи, стимуляция метаболизма, снижение объёмов тела.",
      "Sculpting programme by Germaine de Capuccini. Skin detox, metabolism stimulation, body volume reduction.",
      "Germaine de Capuccini'dan modellashtiruvchi dastur. Terini detoks qilish, moddalar almashinuvini rag'batlantirish, tana hajmini kamaytirish."
    ),
    longDescription: r(
      "Algae Sculpt Ritual — моделирующая программа на профессиональной косметике Germaine de Capuccini. Подходит для всех типов кожи. Проводит детоксикацию кожи, стимулирует метаболизм, улучшает кровообращение, снижает объёмы тела, предупреждает появление целлюлита, освежает, снимает стресс, питает и увлажняет кожу. Имеет противовоспалительное и антисептическое действие, ускоряет регенерацию клеток.",
      "Algae Sculpt Ritual is a sculpting programme using Germaine de Capuccini professional cosmetics. Suitable for all skin types. Detoxifies skin, stimulates metabolism, improves circulation, reduces body volume, prevents cellulite, refreshes, relieves stress, nourishes and hydrates skin. Has anti-inflammatory and antiseptic action, accelerates cell regeneration.",
      "Algae Sculpt Ritual — Germaine de Capuccini professional kosmetikasida modellashtiruvchi dastur. Barcha turdagi teri uchun mos. Terini detoks qiladi, moddalar almashinuvini rag'batlantiradi, qon aylanishini yaxshilaydi, tana hajmini kamaytiradi, sellyulitning oldini oladi, yangilaydi va namlashtiradi."
    ),
    price: 2420000,
    duration: r("Комплексная программа","Full programme","To'liq dastur","Кешенді бағдарлама","Комплекстик программа","Kapsamlı Program","Hərtərəfli Proqram","Комплексна програма"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Детоксикация кожи","Skin detox","Teri detoksi","Теріні детоксикациялау","Терини детоксикациялоо","Cilt detoksu","Dəri detoksu","Детоксикація шкіри"),
      r("Снижение объёмов тела","Body volume reduction","Tana hajmini kamaytirish","Дене көлемін азайту","Дене көлөмүн азайтуу","Hacim azaltma","Həcm azaldılması","Зменшення обсягів тіла"),
      r("Борьба с целлюлитом","Anti-cellulite","Sellyulitga qarshi","Целлюлитке қарсы","Целлюлитке каршы","Selülit karşıtı","Selülitə qarşı","Боротьба з целюлітом"),
      r("Питание и увлажнение","Nourishment & hydration","Oziqlantirish va namlashtirish","Қоректендіру мен ылғалдандыру","Тоюттандыруу жана нымдоо","Beslenme ve nemlendirme","Qidalanma və nəmlənmə","Живлення та зволоження"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 4400000 },
      { label: r("1 чел (общая зона)","1 person (shared zone)","1 kishi (umumiy zona)","1 адам (жалпы аймақ)","1 адам (жалпы аймак)","1 kişi (ortak alan)","1 nəfər (ümumi zona)","1 ос. (загальна зона)"), price: 2420000 },
    ],
  },
  {
    slug: "ayol-lavender-touch",
    branch: "Silver Rain Ayol",
    title: r("Lavender Touch","Lavender Touch","Lavender Touch","Lavender Touch","Lavender Touch","Lavender Touch","Lavender Touch","Lavender Touch"),
    category: r("Премиум программы","Premium Programmes","Premium dasturlar","Премиум бағдарламалар","Премиум программалар","Premium Programlar","Premium Proqramlar","Преміум програми","高级项目","Programas Premium","Барномаҳои Премиум"),
    description: r(
      "Комплексный релакс-уход. Глубоко успокаивает нервную систему, снимает стресс, бессонницу и мышечные спазмы.",
      "Comprehensive relaxation treatment. Deeply calms the nervous system, relieves stress, insomnia and muscle spasms.",
      "Keng qamrovli relaks-parvarish. Asab tizimini chuqur tinchlantiradi, stress, uyqusizlik va mushak spazmlarini bartaraf etadi."
    ),
    longDescription: r(
      "Lavender Touch — комплексный релакс-уход на профессиональной косметике Germaine de Capuccini. Глубоко успокаивает нервную систему, снимает стресс, бессонницу и мышечные спазмы, а также питает кожу, делая её мягкой и упругой. Идеально подходит для борьбы с переутомлением, тревожностью и для улучшения качества сна.",
      "Lavender Touch is a comprehensive relaxation treatment using Germaine de Capuccini professional cosmetics. It deeply calms the nervous system, relieves stress, insomnia and muscle spasms, nourishes the skin making it soft and supple. Ideal for fighting fatigue, anxiety and improving sleep quality.",
      "Lavender Touch — Germaine de Capuccini kosmetikasida keng qamrovli relaks-parvarish. Asab tizimini chuqur tinchlantiradi, stress, uyqusizlik va mushak spazmlarini bartaraf etadi, terini oziqlantiradi va uni yumshoq va elastik qiladi. Charchoq va xavotir bilan kurashish va uyqu sifatini yaxshilash uchun ideal."
    ),
    price: 2400000,
    duration: r("Комплексная программа","Full programme","To'liq dastur","Кешенді бағдарлама","Комплекстик программа","Kapsamlı Program","Hərtərəfli Proqram","Комплексна програма"),
    image: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=80",
    benefits: [
      r("Глубокое успокоение","Deep calming","Chuqur tinchlanish","Терең тыныштандыру","Терең тынчтандыруу","Derin sakinleştirme","Dərin sakitləşdirmə","Глибоке заспокоєння"),
      r("Снятие стресса и тревоги","Stress & anxiety relief","Stress va xavotirni bartaraf etish","Стресс пен мазасыздықты жою","Стресс жана коркунучту жоюу","Stres ve kaygı giderme","Stress və narahatlığın aradan qaldırılması","Зняття стресу та тривоги"),
      r("Улучшение качества сна","Sleep quality improvement","Uyqu sifatini yaxshilash","Ұйқы сапасын жақсарту","Уйку сапасын жакшыртуу","Uyku kalitesini iyileştirme","Yuxu keyfiyyətinin yaxşılaşdırılması","Покращення якості сну"),
      r("Питание и увлажнение кожи","Skin nourishment & hydration","Terini oziqlantirish va namlashtirish","Теріні қоректендіру мен ылғалдандыру","Терини тоюттандыруу жана нымдоо","Deri beslemesi ve nemlendirme","Dərinin qidalandırılması və nəmlənməsi","Живлення та зволоження шкіри"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 4300000 },
      { label: r("1 чел (общая зона)","1 person (shared zone)","1 kishi (umumiy zona)","1 адам (жалпы аймақ)","1 адам (жалпы аймак)","1 kişi (ortak alan)","1 nəfər (ümumi zona)","1 ос. (загальна зона)"), price: 2400000 },
    ],
  },
  {
    slug: "ayol-queens-gold-ritual",
    branch: "Silver Rain Ayol",
    title: r("Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual","Queen's Gold Ritual"),
    category: r("Премиум программы","Premium Programmes","Premium dasturlar","Премиум бағдарламалар","Премиум программалар","Premium Programlar","Premium Proqramlar","Преміум програми","高级项目","Programas Premium","Барномаҳои Премиум"),
    description: r(
      "Роскошная процедура с изысканным шармовым ароматом. Придаёт телу красивый мерцающий блеск и сияние.",
      "Luxurious treatment with exquisite charm fragrance. Gives the body a beautiful shimmering glow.",
      "Nafis xushbo'y hidli hashamatli protsedura. Tanaga chiroyli yaltiroq porloqlik beradi."
    ),
    longDescription: r(
      "Queen's Gold Ritual — роскошная процедура с изысканным шармовым ароматом от Germaine de Capuccini. Глубокое питание и увлажнение кожи, борьба с признаками старения, омолаживающий и лифтинг-эффект. Придаёт телу красивый мерцающий блеск и сияние.",
      "Queen's Gold Ritual is a luxurious treatment with an exquisite charm fragrance from Germaine de Capuccini. Deep nourishment and hydration, anti-ageing action, rejuvenating and lifting effect. Gives the body a beautiful shimmering glow.",
      "Queen's Gold Ritual — Germaine de Capuccini'dan nafis xushbo'y hidli hashamatli protsedura. Terini chuqur oziqlantirish va namlashtirish, qarish belgilariga qarshi kurash, yoshartiradigan va ko'taruvchi ta'sir. Tanaga chiroyli yaltiroq porloqlik beradi."
    ),
    price: 2970000,
    duration: r("Комплексная программа","Full programme","To'liq dastur","Кешенді бағдарлама","Комплекстик программа","Kapsamlı Program","Hərtərəfli Proqram","Комплексна програма"),
    image: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=80",
    benefits: [
      r("Золотое обёртывание","Gold wrap","Oltin o'rash","Алтын оранма","Алтын оромо","Altın sargısı","Qızıl bükülmə","Золоте обгортання"),
      r("Уход за лицом на 24K золоте","24K gold facial","24K oltinda yuz parvarishi","24K алтындағы беттің күтімі","24K алтындагы бет карашы","24K altın yüz bakımı","24K qızıl üz qulluğu","Догляд за обличчям 24K золотом"),
      r("Омолаживающий лифтинг","Rejuvenating lifting","Yoshartiradigan lifting","Омолаждыратын лифтинг","Жашаратуучу лифтинг","Gençleştirici lifting","Cavanlaşdırıcı lifting","Омолоджуючий ліфтинг"),
      r("Питание и увлажнение","Nourishment & hydration","Oziqlantirish va namlashtirish","Қоректендіру мен ылғалдандыру","Тоюттандыруу жана нымдоо","Beslenme ve nemlendirme","Qidalanma və nəmlənmə","Живлення та зволоження"),
    ],
    areas: [
      r("Лицо","Face","Yuz","Бет","Бет","Yüz","Üz","Обличчя"),
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("2 чел (VIP zone)","2 persons (VIP zone)","2 kishi (VIP zona)","2 адам (VIP аймақ)","2 адам (VIP аймак)","2 kişi (VIP alan)","2 nəfər (VIP zona)","2 ос. (VIP зона)"), price: 5400000 },
      { label: r("1 чел (общая зона)","1 person (shared zone)","1 kishi (umumiy zona)","1 адам (жалпы аймақ)","1 адам (жалпы аймак)","1 kişi (ortak alan)","1 nəfər (ümumi zona)","1 ос. (загальна зона)"), price: 2970000 },
    ],
  },
  {
    slug: "ayol-24k-gold-facial",
    branch: "Silver Rain Ayol",
    title: r("24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual","24K Gold Facial Ritual"),
    category: r("Премиум программы","Premium Programmes","Premium dasturlar","Премиум бағдарламалар","Премиум программалар","Premium Programlar","Premium Proqramlar","Преміум програми","高级项目","Programas Premium","Барномаҳои Премиум"),
    description: r(
      "Премиальный уход за лицом с 24K золотыми пластинами. Активирует микроциркуляцию и придаёт эффект мгновенного сияния.",
      "Premium facial with 24K gold leaf. Activates microcirculation and provides an instant glow effect.",
      "24K oltin plastinlar bilan premium yuz parvarishi. Mikrosirkulyatsiyani faollashtiradi va tezkor porlash effektini beradi."
    ),
    longDescription: r(
      "24K Gold Facial Ritual включает: деликатное чищение для всех типов кожи (Delicate Cleansing Ritual), тонизацию, восстанавливающую естественный баланс кожи (Balancing Gentle Toner), энзимное обновление кожи (Enzyme Renewal Peeling), нанесение драгоценных золотых пластин 24K, которые активизируют микроциркуляцию, стимулируют выработку коллагена и придают коже эффект мгновенного сияния изнутри (24K Gold Infusion), а также завершающий этап с использованием антивозрастного крема с 24K золотом и экстрактом чёрной икры для лифтинга и питания кожи (Caviar & Gold Regeneration Cream).",
      "24K Gold Facial Ritual includes: Delicate Cleansing Ritual for all skin types, Balancing Gentle Toner restoring natural skin balance, Enzyme Renewal Peeling, 24K Gold Infusion applying precious gold leaf that activates microcirculation, stimulates collagen production and gives an instant inner glow, and Caviar & Gold Regeneration Cream anti-ageing finish with 24K gold and black caviar extract for lifting and nourishment.",
      "24K Gold Facial Ritual o'z ichiga oladi: barcha turdagi teri uchun nozik tozalash, terining tabiiy balansini tiklaydigan tonizatsiya, fermentli yangilanish, 24K oltin plastinalar - mikrotsirkulyatsiyani faollashtiradi, kollagen ishlab chiqarishni rag'batlantiradi va terini ichkaridan tezkor porlatadi, hamda 24K oltin va qora ikra ekstrakti bilan tugallovchi anti-aging krem."
    ),
    price: 550000,
    duration: r("Уход за лицом","Facial treatment","Yuz parvarishi","Беттің күтімі","Бет карашы","Yüz bakımı","Üz qulluğu","Догляд за обличчям"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("24K Gold Infusion","24K Gold Infusion","24K Gold Infusion","24K Gold Infusion","24K Gold Infusion","24K Gold Infusion","24K Gold Infusion","24K Gold Infusion"),
      r("Стимуляция коллагена","Collagen stimulation","Kollagen ishlab chiqarishni rag'batlantirish","Коллаген өндіруді ынталандыру","Коллаген өндүрүүнү ынталандыруу","Kolajen uyarımı","Kollagenin stimullaşdırılması","Стимуляція колагену"),
      r("Эффект мгновенного сияния","Instant glow effect","Tezkor porlash effekti","Лезде жарқырау әсері","Тез парлоо эффекти","Anlık parıltı etkisi","Ani parıltı effekti","Ефект миттєвого сяяння"),
      r("Лифтинг и питание","Lifting & nourishment","Lifting va oziqlantirish","Лифтинг және қоректендіру","Лифтинг жана тоюттандыруу","Lifting ve beslenme","Lifting və qidalanma","Ліфтинг та живлення"),
    ],
    areas: [
      r("Лицо","Face","Yuz","Бет","Бет","Yüz","Üz","Обличчя"),
    ],
    pricing: [
      { label: r("1 чел (общая зона)","1 person (shared zone)","1 kishi (umumiy zona)","1 адам (жалпы аймақ)","1 адам (жалпы аймак)","1 kişi (ortak alan)","1 nəfər (ümumi zona)","1 ос. (загальна зона)"), price: 550000 },
    ],
  },
  {
    slug: "ayol-care",
    branch: "Silver Rain Ayol",
    title: r("AYOL Care","AYOL Care","AYOL Care","AYOL Care","AYOL Care","AYOL Care","AYOL Care","AYOL Care"),
    category: r("Эксклюзив программы","Exclusive Programmes","Eksklyuziv dasturlar","Эксклюзив бағдарламалар","Эксклюзив программалар","Özel Programlar","Eksklüziv Proqramlar","Ексклюзив програми","专属项目","Programas Exclusivos","Барномаҳои Эксклюзив"),
    description: r(
      "Экслюзивная программа для женщин. Акватермальная зона, балийский массаж, лаунж зона и чайный сет.",
      "Exclusive programme for women. Aquathermal zone, Balinese massage, lounge zone and tea set.",
      "Ayollar uchun eksklyuziv dastur. Akvatermik zona, Balineziya massaji, lounge zona va choy seti."
    ),
    longDescription: r(
      "AYOL Care — эксклюзивная программа Silver Rain Ayol для женщин, включающая акватермальную зону, балийский массаж, лаунж зону и чайный сет. Предложение действует до 15:00 в будние дни.",
      "AYOL Care is an exclusive Silver Rain Ayol programme for women, including the aquathermal zone, Balinese massage, lounge zone and tea set. Valid until 15:00 on weekdays.",
      "AYOL Care — Silver Rain Ayol'ning ayollar uchun eksklyuziv dasturi: akvatermik zona, Balineziya massaji, lounge zona va choy seti. Ish kunlari soat 15:00 gacha amal qiladi."
    ),
    price: 1200000,
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Лаунж зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("1 чел (общая зона) 2.5 ч","1 person (shared) 2.5h","1 kishi (umumiy zona) 2.5 soat","1 адам (жалпы аймақ) 2.5 сағат","1 адам (жалпы аймак) 2.5 саат","1 kişi (ortak) 2.5 saat","1 nəfər (ümumi) 2.5 saat","1 ос. (загальна) 2.5 год"), price: 1200000 },
      { label: r("2 чел (общая зона) 2.5 ч","2 persons (shared) 2.5h","2 kishi (umumiy zona) 2.5 soat","2 адам (жалпы аймақ) 2.5 сағат","2 адам (жалпы аймак) 2.5 саат","2 kişi (ortak) 2.5 saat","2 nəfər (ümumi) 2.5 saat","2 ос. (загальна) 2.5 год"), price: 2200000 },
    ],
  },
  {
    slug: "ayol-mama-and-me",
    branch: "Silver Rain Ayol",
    title: r("MAMA & Me","MAMA & Me","MAMA & Me","MAMA & Me","MAMA & Me","MAMA & Me","MAMA & Me","MAMA & Me"),
    category: r("Эксклюзив программы","Exclusive Programmes","Eksklyuziv dasturlar","Эксклюзив бағдарламалар","Эксклюзив программалар","Özel Programlar","Eksklüziv Proqramlar","Ексклюзив програми","专属项目","Programas Exclusivos","Барномаҳои Эксклюзив"),
    description: r(
      "Совместный уход для двух. Акватермальная зона, балийский массаж, пилинг кесе, скрабирование на натуральном кофе.",
      "Shared treatment for two. Aquathermal zone, Balinese massage, kese peeling, natural coffee scrub.",
      "Ikki kishi uchun birgalikdagi parvarish. Akvatermik zona, Balineziya massaji, piling kese, tabiiy qahva skribi."
    ),
    longDescription: r(
      "MAMA & Me — особая программа для двух, созданная для совместного отдыха и ухода. Включает акватермальную зону, балийский массаж, пилинг кесе, скрабирование на натуральном кофе, лаунж зону и чайный сет. 2.5 часа незабываемого удовольствия для двух человек.",
      "MAMA & Me is a special programme for two, designed for shared relaxation and care. Includes the aquathermal zone, Balinese massage, kese peeling, natural coffee scrub, lounge zone and tea set. 2.5 hours of unforgettable pleasure for two.",
      "MAMA & Me — ikki kishi uchun birgalikdagi dam olish va parvarishga mo'ljallangan maxsus dastur. Akvatermik zona, Balineziya massaji, piling kese, tabiiy qahva skribi, lounge zona va choy seti kiradi. Ikki kishi uchun 2.5 soat unutilmas zavq."
    ),
    price: 2600000,
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
    benefits: [
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Пилинг кесе","Kese peeling","Piling kese","Кесе пилинг","Кесе пилинг","Kese peelingi","Kese peelingi","Пілінг кесе"),
      r("Скрабирование на натуральном кофе","Natural coffee scrub","Tabiiy qahva skribi","Табиғи кофе скрабы","Табигый кофе скрабы","Doğal kahve peelingi","Təbii qəhvə skrabı","Скрабування з кавою"),
      r("Лаунж зона и чайный сет","Lounge zone & tea set","Lounge zona va choy seti","Лаунж аймақ пен шай жинағы","Лаунж аймак жана чай жыйнагы","Lounge alanı ve çay seti","Lounge zonanı və çay dəsti","Лаунж зона та чайний сет"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("2 чел (общая зона) 2.5 ч","2 persons (shared) 2.5h","2 kishi (umumiy zona) 2.5 soat","2 адам (жалпы аймақ) 2.5 сағат","2 адам (жалпы аймак) 2.5 саат","2 kişi (ortak) 2.5 saat","2 nəfər (ümumi) 2.5 saat","2 ос. (загальна) 2.5 год"), price: 2600000 },
    ],
  },

  // ── Silver Rain Ayol — Эксклюзив программы ───────────────
  {
    slug: "ayol-rituals-of-bali",
    branch: "Silver Rain Ayol",
    title: r("Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali","Rituals of Bali"),
    category: r("Эксклюзив программы","Exclusive Programmes","Eksklyuziv dasturlar","Эксклюзив бағдарламалар","Эксклюзив программалар","Özel Programlar","Eksklüziv Proqramlar","Ексклюзив програми","专属项目","Programas Exclusivos","Барномаҳои Эксклюзив"),
    description: r(
      "Балийский ритуал с акватермальной зоной, пилингом кесе, фруктовым скрабированием и балийским массажем.",
      "Balinese ritual with aquathermal zone, kese peeling, fruit scrub and Balinese massage.",
      "Akvatermik zona, piling kese, mevali skriblash va Balineziya massaji bilan baliylik ritual."
    ),
    longDescription: r(
      "Rituals of Bali — эксклюзивная программа Silver Rain Ayol, включающая: акватермальную зону, пилинг кесе, фруктовое скрабирование, балийский массаж, лаундж зону и чайный сет. 2.5 часа полного погружения в балийские спа-традиции.",
      "Rituals of Bali is an exclusive Silver Rain Ayol programme including: aquathermal zone, kese peeling, fruit scrub, Balinese massage, lounge zone and tea set. 2.5 hours of complete immersion in Balinese spa traditions.",
      "Rituals of Bali — Silver Rain Ayol'ning eksklyuziv dasturi: akvatermik zona, piling kese, mevali skriblash, Balineziya massaji, lounge zona va choy seti. 2.5 soat Balineziya spa an'analarida to'liq g'arq bo'lish."
    ),
    price: 1600000,
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Пилинг кесе","Kese peeling","Piling kese","Кесе пилинг","Кесе пилинг","Kese peelingi","Kese peelingi","Пілінг кесе"),
      r("Фруктовое скрабирование","Fruit scrub","Mevali skriblash","Жемісті скраб","Мөмөлүү скраб","Meyve peelingi","Meyvəli skrab","Фруктовий скраб"),
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Лаундж зона и чайный сет","Lounge zone & tea set","Lounge zona va choy seti","Лаунж аймақ пен шай жинағы","Лаунж аймак жана чай жыйнагы","Lounge alanı ve çay seti","Lounge zonanı və çay dəsti","Лаунж зона та чайний сет"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("1 чел (общая зона) 2.5 ч","1 person (shared zone) 2.5h","1 kishi (umumiy zona) 2.5 soat","1 адам (жалпы аймақ) 2.5 сағат","1 адам (жалпы аймак) 2.5 саат","1 kişi (ortak alan) 2.5 saat","1 nəfər (ümumi zona) 2.5 saat","1 ос. (загальна зона) 2.5 год"), price: 1600000 },
    ],
  },
  {
    slug: "ayol-sense-one",
    branch: "Silver Rain Ayol",
    title: r("Sense One","Sense One","Sense One","Sense One","Sense One","Sense One","Sense One","Sense One"),
    category: r("Эксклюзив программы","Exclusive Programmes","Eksklyuziv dasturlar","Эксклюзив бағдарламалар","Эксклюзив программалар","Özel Programlar","Eksklüziv Proqramlar","Ексклюзив програми","专属项目","Programas Exclusivos","Барномаҳои Эксклюзив"),
    description: r(
      "Изысканная программа с балийским массажем на креме, пилингом кесе и парфюмированным скрабированием.",
      "Refined programme with cream Balinese massage, kese peeling and perfumed scrub.",
      "Krem asosida Balineziya massaji, piling kese va xushbo'y skriblash bilan nafis dastur."
    ),
    longDescription: r(
      "Sense One — роскошная программа Silver Rain Ayol, включающая: акватермальную зону, балийский массаж на креме, пилинг кесе, парфюмированное скрабирование, лаундж зону и чайный сет. 2.5 часа глубокого восстановления и чувственного удовольствия.",
      "Sense One is a luxurious Silver Rain Ayol programme including: aquathermal zone, Balinese massage on cream, kese peeling, perfumed scrub, lounge zone and tea set. 2.5 hours of deep recovery and sensory pleasure.",
      "Sense One — Silver Rain Ayol'ning hashamatli dasturi: akvatermik zona, krem asosida Balineziya massaji, piling kese, xushbo'y skriblash, lounge zona va choy seti. 2.5 soat chuqur tiklanish va hissiy zavq."
    ),
    price: 1800000,
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
    benefits: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Балийский массаж на креме","Cream Balinese massage","Krem asosida Balineziya massaji","Кремдегі балийлік массаж","Кремдеги балийлик массаж","Kremli Bali masajı","Kremdə Bali masajı","Балійський масаж на кремі"),
      r("Пилинг кесе","Kese peeling","Piling kese","Кесе пилинг","Кесе пилинг","Kese peelingi","Kese peelingi","Пілінг кесе"),
      r("Парфюмированное скрабирование","Perfumed scrub","Xushbo'y skriblash","Парфюмді скраб","Парфюмдүү скраб","Parfümlü peeling","Ətirli skrab","Парфумований скраб"),
      r("Лаундж зона и чайный сет","Lounge zone & tea set","Lounge zona va choy seti","Лаунж аймақ пен шай жинағы","Лаунж аймак жана чай жыйнагы","Lounge alanı ve çay seti","Lounge zonanı və çay dəsti","Лаунж зона та чайний сет"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("1 чел (общая зона) 2.5 ч","1 person (shared zone) 2.5h","1 kishi (umumiy zona) 2.5 soat","1 адам (жалпы аймақ) 2.5 сағат","1 адам (жалпы аймак) 2.5 саат","1 kişi (ortak alan) 2.5 saat","1 nəfər (ümumi zona) 2.5 saat","1 ос. (загальна зона) 2.5 год"), price: 1800000 },
    ],
  },

  // ── Silver Rain Ayol — Массаж ─────────────────────────────
  {
    slug: "ayol-bali-massage",
    branch: "Silver Rain Ayol",
    title: r("Балийский массаж","Balinese Massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Традиционный балийский массаж для глубокого расслабления и восстановления.",
      "Traditional Balinese massage for deep relaxation and recovery.",
      "Chuqur dam olish va tiklanish uchun an'anaviy Balineziya massaji."
    ),
    longDescription: r(
      "Балийский массаж — традиционная техника из Индонезии, сочетающая глубокое разминание, акупрессуру и ароматерапию. Снимает мышечное напряжение, улучшает кровообращение и восстанавливает внутреннюю гармонию.",
      "Balinese massage is a traditional Indonesian technique combining deep kneading, acupressure and aromatherapy. Relieves muscle tension, improves circulation and restores inner harmony.",
      "Balineziya massaji — chuqur uqalash, akupressura va aromatarapiyani birlashtirgan an'anaviy indoneziya texnikasi. Mushak kuchlanishini kamaytiradi, qon aylanishini yaxshilaydi va ichki uyg'unlikni tiklaydi."
    ),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daqiqa","60 / 90 мин","60 / 90 мин","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
    benefits: [
      r("Глубокое расслабление","Deep relaxation","Chuqur dam olish","Терең релаксация","Терең эс алуу","Derin rahatlama","Dərin rahatlama","Глибоке розслаблення"),
      r("Снятие мышечного напряжения","Muscle tension relief","Mushak kuchlanishini kamaytirish","Бұлшықет кернеуін жеңілдету","Булчуң кернөөсүн алуу","Kas gerginliği giderme","Əzələ gərginliyinin aradan qaldırılması","Зняття м'язової напруги"),
      r("Улучшение кровообращения","Improved circulation","Qon aylanishini yaxshilash","Қан айналымын жақсарту","Кан айланымын жакшыртуу","Kan dolaşımı iyileştirme","Qan dövranının yaxşılaşdırılması","Покращення кровообігу"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("60 мин","60 min","60 daqiqa","60 мин","60 мин","60 dak","60 dəq","60 хв"), price: 750000 },
      { label: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"), price: 1000000 },
    ],
  },
  {
    slug: "ayol-deep-tissue",
    branch: "Silver Rain Ayol",
    title: r("Глубокотканный массаж","Deep Tissue Massage","Chuqur to'qima massaji","Терең тінді массаж","Терең тканды массаж","Derin Doku Masajı","Dərin Toxuma Masajı","Глибокотканний масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Интенсивная проработка глубоких мышечных слоёв для снятия хронического напряжения.",
      "Intensive work on deep muscle layers to relieve chronic tension.",
      "Surunkali kuchlanishni kamaytirish uchun chuqur mushak qatlamlarini intensiv ishlash."
    ),
    longDescription: r(
      "Глубокотканный массаж воздействует на глубокие слои мышц и соединительной ткани. Эффективен при хронических болях, ограниченной подвижности и мышечной скованности. Техника включает медленные, глубокие движения.",
      "Deep tissue massage targets deep layers of muscle and connective tissue. Effective for chronic pain, limited mobility and muscle stiffness. The technique involves slow, deep movements.",
      "Chuqur to'qima massaji mushaklar va biriktiruvchi to'qimaning chuqur qatlamlariga ta'sir qiladi. Surunkali og'riq, harakatchanlikning cheklanganligi va mushak qattiqligi uchun samarali."
    ),
    price: 750000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daqiqa","60 / 90 мин","60 / 90 мин","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
    benefits: [
      r("Снятие хронического напряжения","Chronic tension relief","Surunkali kuchlanishni kamaytirish","Созылмалы кернеуді жеңілдету","Созулмалуу кернөөнү алуу","Kronik gerginlik giderme","Xronik gərginliyin aradan qaldırılması","Зняття хронічної напруги"),
      r("Работа с глубокими мышцами","Deep muscle work","Chuqur mushaklar bilan ishlash","Терең бұлшықеттермен жұмыс","Терең булчуңдар менен иш","Derin kas çalışması","Dərin əzələ işi","Робота з глибокими м'язами"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("60 мин","60 min","60 daqiqa","60 мин","60 мин","60 dak","60 dəq","60 хв"), price: 750000 },
      { label: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"), price: 1000000 },
    ],
  },
  {
    slug: "ayol-hot-stone",
    branch: "Silver Rain Ayol",
    title: r("Массаж горячими камнями","Hot Stone Massage","Issiq toshlar bilan massaj","Ыстық тастармен массаж","Ысык таштар менен массаж","Sıcak Taş Masajı","İsti Daş Masajı","Масаж гарячими каменями"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Массаж с нагретыми базальтовыми камнями для глубокого прогревания мышц.",
      "Massage with heated basalt stones for deep muscle warming.",
      "Mushakni chuqur isitish uchun qizdirilgan bazalt toshlar bilan massaj."
    ),
    longDescription: r(
      "Массаж горячими камнями использует нагретые базальтовые камни, которые прикладываются к телу и используются для массажных движений. Тепло проникает глубоко в мышцы, снимая напряжение и улучшая кровообращение.",
      "Hot stone massage uses heated basalt stones that are placed on the body and used for massage movements. The heat penetrates deep into the muscles, relieving tension and improving circulation.",
      "Issiq tosh massaji qizdirilgan bazalt toshlardan foydalanadi, ular tanaga qo'yiladi va massaj harakatlari uchun ishlatiladi. Issiqlik mushaklarga chuqur kirib, kuchlanishni kamaytiradi va qon aylanishini yaxshilaydi."
    ),
    price: 850000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daqiqa","60 / 90 мин","60 / 90 мин","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80",
    benefits: [
      r("Глубокое прогревание","Deep warming","Chuqur isitish","Терең қыздыру","Терең жылытуу","Derin ısıtma","Dərin istilik","Глибоке прогрівання"),
      r("Расслабление мышц","Muscle relaxation","Mushakni bo'shashtirish","Бұлшықеттерді босаңсыту","Булчуңдарды эс алдыруу","Kas gevşemesi","Əzələ relaksasiyası","Розслаблення м'язів"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("60 мин","60 min","60 daqiqa","60 мин","60 мин","60 dak","60 dəq","60 хв"), price: 850000 },
      { label: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"), price: 1100000 },
    ],
  },
  {
    slug: "ayol-japanese-stretch",
    branch: "Silver Rain Ayol",
    title: r("Японский растяжечный массаж","Japanese Stretching Massage","Yapon cho'zilish massaji","Жапон созылым массажы","Жапон созулуу массажы","Japon Germe Masajı","Yapon Gərmə Masajı","Японський масаж-стретчинг"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Японская техника глубокого растяжения для восстановления гибкости и снятия напряжения.",
      "Japanese deep stretching technique to restore flexibility and relieve tension.",
      "Egiluvchanllikni tiklash va kuchlanishni kamaytirish uchun yapon chuqur cho'zilish texnikasi."
    ),
    longDescription: r(
      "Японский растяжечный массаж сочетает пассивное глубокое растяжение мышц с акупрессурой. Улучшает гибкость, восстанавливает подвижность суставов и снимает хроническое мышечное напряжение. Рекомендован при сидячей работе и активных занятиях спортом.",
      "Japanese stretching massage combines passive deep muscle stretching with acupressure. Improves flexibility, restores joint mobility and relieves chronic muscle tension. Recommended for sedentary work and active sports.",
      "Yapon cho'zilish massaji passiv chuqur mushak cho'zilishini akupressura bilan birlashtiradi. Egiluvchanllikni yaxshilaydi, bo'g'imlar harakatchanligini tiklaydi va surunkali mushak kuchlanishini kamaytiradi."
    ),
    price: 1000000,
    duration: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"),
    image: "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800&q=80",
    benefits: [
      r("Глубокое растяжение","Deep stretching","Chuqur cho'zilish","Терең созылу","Терең созулуу","Derin germe","Dərin gərmə","Глибоке розтягування"),
      r("Восстановление гибкости","Flexibility restoration","Egiluvchanllikni tiklash","Икемділікті қалпына келтіру","Ийкемдүүлүктү калыбына келтирүү","Esneklik restorasyonu","Çevikliyin bərpası","Відновлення гнучкості"),
      r("Снятие напряжения","Tension relief","Kuchlanishni kamaytirish","Кернеуді жеңілдету","Кернөөнү алуу","Gerginlik giderme","Gərginliyin aradan qaldırılması","Зняття напруги"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"), price: 1000000 },
    ],
  },
  {
    slug: "ayol-pressotherapy",
    branch: "Silver Rain Ayol",
    title: r("Прессотерапия","Pressotherapy","Pressoterapiya","Прессотерапия","Прессотерапия","Pressoterapi","Pressoterapi","Пресотерапія"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Аппаратная лимфодренажная процедура для выведения токсинов и улучшения контуров тела.",
      "Hardware lymphatic drainage procedure to eliminate toxins and improve body contours.",
      "Toksinlarni chiqarish va tana shaklini yaxshilash uchun apparat limfodrenaj protsedurasi."
    ),
    longDescription: r(
      "Прессотерапия — аппаратная процедура пневмокомпрессии, которая стимулирует лимфатическую систему. Помогает вывести токсины, уменьшить отёки, улучшить контуры тела и снять усталость в ногах.",
      "Pressotherapy is a hardware pneumocompression procedure that stimulates the lymphatic system. It helps to eliminate toxins, reduce swelling, improve body contours and relieve leg fatigue.",
      "Pressoterapiya — limfa tizimini rag'batlantiradigan apparat pnevmokompressiya protsedurasi. Toksinlarni chiqarishga, shishlarni kamaytirish, tana shaklini yaxshilash va oyoqlardagi charchoqni bartaraf etishga yordam beradi."
    ),
    price: 250000,
    duration: r("20 мин","20 min","20 daqiqa","20 мин","20 мин","20 dak","20 dəq","20 хв"),
    image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80",
    benefits: [
      r("Лимфодренаж","Lymphatic drainage","Limfodrenaj","Лимфа дренажы","Лимфа дренажы","Lenf drenajı","Limfa drenajı","Лімфодренаж"),
      r("Выведение токсинов","Toxin elimination","Toksinlarni chiqarish","Токсиндерді шығару","Токсиндерди чыгаруу","Toksin atılımı","Toksinlərin xaric edilməsi","Виведення токсинів"),
      r("Уменьшение отёков","Reducing swelling","Shishlarni kamaytirish","Ісінуді азайту","Шишинди азайтуу","Şişlik azaltma","Şişliyin azaldılması","Зменшення набряків"),
    ],
    areas: [
      r("Ноги и тело","Legs and body","Oyoqlar va tana","Аяқтар мен дене","Аяктар жана дене","Bacak ve vücut","Bacaqlar və bədən","Ноги та тіло"),
    ],
    pricing: [
      { label: r("20 мин","20 min","20 daqiqa","20 мин","20 мин","20 dak","20 dəq","20 хв"), price: 250000 },
    ],
  },
  {
    slug: "ayol-foam-massage",
    branch: "Silver Rain Ayol",
    title: r("Пенный массаж","Foam Massage","Ko'pikli massaj","Köпіршік массажы","Köpük массажы","Köpük Masajı","Köpük Masajı","Пінний масаж"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Нежный расслабляющий массаж с ароматной пеной для мягкого ухода за кожей.",
      "Gentle relaxing massage with aromatic foam for soft skin care.",
      "Teri parvarishi uchun xushbo'y ko'pik bilan yumshoq dam olish massaji."
    ),
    longDescription: r(
      "Пенный массаж проводится с использованием ароматной пены, которая мягко очищает и питает кожу. Расслабляющие массажные движения снимают усталость и дарят ощущение лёгкости.",
      "Foam massage is performed using aromatic foam that gently cleanses and nourishes the skin. Relaxing massage movements relieve fatigue and give a feeling of lightness.",
      "Ko'pikli massaj terini yumshoq tozalaydigan va oziqlantiradigan xushbo'y ko'pik bilan o'tkaziladi. Dam olishga undovchi massaj harakatlari charchoqni kamaytiradi va yengillik hissini beradi."
    ),
    price: 650000,
    duration: r("40 мин","40 min","40 daqiqa","40 мин","40 мин","40 dak","40 dəq","40 хв"),
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    benefits: [
      r("Мягкое очищение кожи","Gentle skin cleansing","Terini yumshoq tozalash","Терінің жұмсақ тазалануы","Терини жумшак тазалоо","Nazik cilt temizleme","Yumşaq dəri təmizliyi","М'яке очищення шкіри"),
      r("Питание и увлажнение","Nourishment & hydration","Oziqlantirish va namlanish","Қоректендіру және ылғалдандыру","Тоюттандыруу жана нымдоо","Beslenme ve nemlendirme","Qidalanma və nəmlənmə","Живлення та зволоження"),
      r("Снятие усталости","Fatigue relief","Charchoqni bartaraf etish","Шаршауды жеңілдету","Чарчоону алуу","Yorgunluk giderme","Yorğunluğun aradan qaldırılması","Зняття втоми"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("40 мин","40 min","40 daqiqa","40 мин","40 мин","40 dak","40 dəq","40 хв"), price: 650000 },
    ],
  },
  {
    slug: "ayol-thermo-scraping",
    branch: "Silver Rain Ayol",
    title: r("Термо-скрапинг","Thermo-Scraping","Termo-skraping","Термо-скрапинг","Термо-скрапинг","Termo-Scraping","Termo-Scraping","Термо-скрейпінг"),
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж"),
    description: r(
      "Традиционная техника скрапинга с термическим воздействием для детоксикации и тонуса кожи.",
      "Traditional scraping technique with thermal effect for detoxification and skin tone.",
      "Detoksikatsiya va teri tonusi uchun issiqlik ta'sirli an'anaviy skraping texnikasi."
    ),
    longDescription: r(
      "Термо-скрапинг — традиционная восточная техника с использованием нагретых инструментов для стимуляции лимфотока, детоксикации и улучшения тонуса кожи. Процедура улучшает кровообращение и придаёт коже упругость.",
      "Thermo-scraping is a traditional Eastern technique using heated instruments to stimulate lymph flow, detoxify and improve skin tone. The procedure improves circulation and gives skin elasticity.",
      "Termo-skraping — limfa oqimini rag'batlantirish, detoksikatsiya va teri tonusini yaxshilash uchun qizdirilgan asboblardan foydalanadigan an'anaviy sharqiy texnika."
    ),
    price: 850000,
    duration: r("60 / 90 мин","60 / 90 min","60 / 90 daqiqa","60 / 90 мин","60 / 90 мин","60 / 90 dak","60 / 90 dəq","60 / 90 хв"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
    benefits: [
      r("Детоксикация","Detoxification","Detoksikatsiya","Детоксикация","Детоксикация","Detoksifikasyon","Detoksifikasiya","Детоксикація"),
      r("Стимуляция лимфотока","Lymph flow stimulation","Limfa oqimini rag'batlantirish","Лимфа ағымын ынталандыру","Лимфа агымын ынталандыруу","Lenf akışı stimülasyonu","Limfa axınının stimullaşdırılması","Стимуляція лімфотоку"),
      r("Улучшение тонуса кожи","Improved skin tone","Teri tonusini yaxshilash","Тері тонусын жақсарту","Тери тонусун жакшыртуу","Cilt tonunu iyileştirme","Dəri tonunun yaxşılaşdırılması","Покращення тонусу шкіри"),
    ],
    areas: [
      r("Всё тело","Whole body","Butun tana","Бүкіл дене","Бүткүл дене","Tüm vücut","Bütün bədən","Все тіло"),
    ],
    pricing: [
      { label: r("60 мин","60 min","60 daqiqa","60 мин","60 мин","60 dak","60 dəq","60 хв"), price: 850000 },
      { label: r("90 мин","90 min","90 daqiqa","90 мин","90 мин","90 dak","90 dəq","90 хв"), price: 1100000 },
    ],
  },
];

export const PACKAGES = [
  // ── Silver Rain (asosiy filial) ──────────────────────────
  {
    id: "signature",
    name: "Signature Package",
    subtitle: "VIP Zone",
    branch: "Silver Rain",
    price: 2200000,
    popular: false,
    services: [
      r("Фирменный приветственный ритуал","Signature welcome ritual","Firmaviy kutib olish rituali","Фирмалық қарсы алу ритуалы","Фирмалык кутуп алуу ритуалы","İmza karşılama ritueli","Brend qarşılama ritualı","Фірмовий вітальний ритуал"),
      r("Приватная VIP-зона","Private VIP zone","Xususiy VIP-zona","Жеке VIP-аймақ","Жеке VIP-аймак","Özel VIP alan","Şəxsi VIP zona","Приватна VIP-зона"),
      r("Изысканный выбор чая и кофе","Exquisite tea and coffee selection","Nafis choy va qahva tanlovi","Нәзік шай мен кофе таңдауы","Назик чай жана кофе тандоосу","Seçkin çay ve kahve seçimi","Zərif çay və qəhvə seçimi","Вишуканий вибір чаю та кави"),
      r("Фирменные угощения","Signature treats","Firmaviy tortiqlar","Фирмалық тағамдар","Фирмалык тамактар","İmza ikramlar","Brend ikramları","Фірмові частування"),
    ],
    duration: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"),
    extra: r("Доп. гость: +650 000 сум","Extra guest: +650,000 sum","Qo'shimcha mehmon: +650 000 so'm","Қосымша қонақ: +650 000 сум","Кошумча конок: +650 000 сум","Ek misafir: +650.000 sum","Əlavə qonaq: +650.000 sum","Дод. гість: +650 000 сум"),
    options: [
      { label: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"), price: 2200000, extra: 650000 },
      { label: r("4 часа (3 гостя)","4 hours (3 guests)","4 soat (3 mehmon)","4 сағат (3 қонақ)","4 саат (3 конок)","4 saat (3 misafir)","4 saat (3 qonaq)","4 години (3 гостя)"), price: 2750000, extra: 850000 },
    ],
  },
  {
    id: "prestige",
    name: "Prestige Package",
    subtitle: "VIP Zone",
    branch: "Silver Rain",
    price: 4100000,
    popular: true,
    services: [
      r("Фирменный приветственный ритуал","Signature welcome ritual","Firmaviy kutib olish rituali","Фирмалық қарсы алу ритуалы","Фирмалык кутуп алуу ритуалы","İmza karşılama ritueli","Brend qarşılama ritualı","Фірмовий вітальний ритуал"),
      r("Приватная VIP-зона","Private VIP zone","Xususiy VIP-zona","Жеке VIP-аймақ","Жеке VIP-аймак","Özel VIP alan","Şəxsi VIP zona","Приватна VIP-зона"),
      r("Аутентичный массаж","Authentic massage","Autentik massaj","Аутентикалық массаж","Аутенттик массаж","Otantik masaj","Avtentik masaj","Автентичний масаж"),
      r("Изысканный выбор чая и кофе","Exquisite tea and coffee selection","Nafis choy va qahva tanlovi","Нәзік шай мен кофе таңдауы","Назик чай жана кофе тандоосу","Seçkin çay ve kahve seçimi","Zərif çay və qəhvə seçimi","Вишуканий вибір чаю та кави"),
      r("Фирменные угощения","Signature treats","Firmaviy tortiqlar","Фирмалық тағамдар","Фирмалык тамактар","İmza ikramlar","Brend ikramları","Фірмові частування"),
    ],
    duration: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"),
    extra: r("Доп. гость: +1 250 000 сум","Extra guest: +1,250,000 sum","Qo'shimcha mehmon: +1 250 000 so'm","Қосымша қонақ: +1 250 000 сум","Кошумча конок: +1 250 000 сум","Ek misafir: +1.250.000 sum","Əlavə qonaq: +1.250.000 sum","Дод. гість: +1 250 000 сум"),
    options: [
      { label: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"), price: 4100000, extra: 1250000 },
      { label: r("4 часа (3 гостя)","4 hours (3 guests)","4 soat (3 mehmon)","4 сағат (3 қонақ)","4 саат (3 конок)","4 saat (3 misafir)","4 saat (3 qonaq)","4 години (3 гостя)"), price: 5200000, extra: 1600000 },
    ],
  },
  {
    id: "imperial",
    name: "Imperial Package",
    subtitle: "All Inclusive VIP Zone",
    branch: "Silver Rain",
    price: 5700000,
    popular: false,
    services: [
      r("Фирменный приветственный ритуал","Signature welcome ritual","Firmaviy kutib olish rituali","Фирмалық қарсы алу ритуалы","Фирмалык кутуп алуу ритуалы","İmza karşılama ritueli","Brend qarşılama ritualı","Фірмовий вітальний ритуал"),
      r("Эксклюзивный выбор SPA-процедур","Exclusive selection of SPA treatments","SPA-protseduralarning eksklyuziv tanlovi","SPA-процедураларының эксклюзивті таңдауы","SPA-процедураларынын эксклюзивдүү тандоосу","SPA prosedürlerinin özel seçimi","SPA prosedurlarının eksklüziv seçimi","Ексклюзивний вибір SPA-процедур"),
      r("Изысканный выбор чая и кофе","Exquisite tea and coffee selection","Nafis choy va qahva tanlovi","Нәзік шай мен кофе таңдауы","Назик чай жана кофе тандоосу","Seçkin çay ve kahve seçimi","Zərif çay və qəhvə seçimi","Вишуканий вибір чаю та кави"),
      r("Фирменные угощения","Signature treats","Firmaviy tortiqlar","Фирмалық тағамдар","Фирмалык тамактар","İmza ikramlar","Brend ikramları","Фірмові частування"),
      r("Премиальный мини-бар","Premium mini-bar","Premium mini-bar","Премиум мини-бар","Премиум мини-бар","Premium mini bar","Premium mini-bar","Преміальний міні-бар"),
    ],
    duration: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"),
    extra: r("Доп. гость: +1 800 000 сум","Extra guest: +1,800,000 sum","Qo'shimcha mehmon: +1 800 000 so'm","Қосымша қонақ: +1 800 000 сум","Кошумча конок: +1 800 000 сум","Ek misafir: +1.800.000 sum","Əlavə qonaq: +1.800.000 sum","Дод. гість: +1 800 000 сум"),
    options: [
      { label: r("3 часа (3 гостя)","3 hours (3 guests)","3 soat (3 mehmon)","3 сағат (3 қонақ)","3 саат (3 конок)","3 saat (3 misafir)","3 saat (3 qonaq)","3 години (3 гостя)"), price: 5700000, extra: 1800000 },
      { label: r("4 часа (3 гостя)","4 hours (3 guests)","4 soat (3 mehmon)","4 сағат (3 қонақ)","4 саат (3 конок)","4 saat (3 misafir)","4 saat (3 qonaq)","4 години (3 гостя)"), price: 7200000, extra: 2200000 },
    ],
  },

  // ── Silver Rain Bali ─────────────────────────────────────
  {
    id: "calm-hour",
    name: "The Calm Hour Package",
    subtitle: "Relax Program",
    branch: "Silver Rain Bali",
    price: 1200000,
    popular: false,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Классический массаж","Classic massage","Klassik massaj","Классикалық массаж","Классикалык массаж","Klasik masaj","Klassik masaj","Класичний масаж"),
      r("Лаунж-зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж-зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("1 час","1 hour","1 soat","1 сағат","1 саат","1 saat","1 saat","1 година"),
    extra: r("1 час","1 hour","1 soat","1 сағат","1 саат","1 saat","1 saat","1 година"),
    options: [
      { label: r("1 человек","1 person","1 kishi","1 адам","1 адам","1 kişi","1 nəfər","1 особа"), price: 1200000, extra: 0 },
      { label: r("2 человека","2 persons","2 kishi","2 адам","2 адам","2 kişi","2 nəfər","2 особи"), price: 2200000, extra: 0 },
      { label: r("3 человека","3 persons","3 kishi","3 адам","3 адам","3 kişi","3 nəfər","3 особи"), price: 3000000, extra: 0 },
    ],
  },
  {
    id: "bali-traditional",
    name: "Bali Traditional Package",
    subtitle: "Bali Ritual",
    branch: "Silver Rain Bali",
    price: 1500000,
    popular: true,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Пенный пилинг","Foam peeling","Ko'pikli piling","Көбікті пилинг","Көбүктүү пилинг","Köpük peeling","Köpüklü peeling","Пінний пілінг"),
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Лаунж-зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж-зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("1.5 часа","1.5 hours","1.5 soat","1.5 сағат","1.5 саат","1.5 saat","1.5 saat","1.5 години"),
    extra: r("1.5 часа","1.5 hours","1.5 soat","1.5 сағат","1.5 саат","1.5 saat","1.5 saat","1.5 години"),
    options: [
      { label: r("1 человек","1 person","1 kishi","1 адам","1 адам","1 kişi","1 nəfər","1 особа"), price: 1500000, extra: 0 },
      { label: r("2 человека","2 persons","2 kishi","2 адам","2 адам","2 kişi","2 nəfər","2 особи"), price: 2800000, extra: 0 },
      { label: r("3 человека","3 persons","3 kishi","3 адам","3 адам","3 kişi","3 nəfər","3 особи"), price: 3900000, extra: 0 },
    ],
  },
  {
    id: "pure-relaxation",
    name: "Pure relaxation Package",
    subtitle: "Wellness Program",
    branch: "Silver Rain Bali",
    price: 1800000,
    popular: false,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Цитрусовый пилинг","Citrus body scrub","Sitrusli piling","Цитрусты пилинг","Цитрус пилинг","Narenciye peeling","Sitrus peeling","Цитрусовий пілінг"),
      r("Массаж на креме","Cream massage","Krem bilan massaj","Крем массаж","Крем менен массаж","Kremli masaj","Krem masajı","Масаж на кремі"),
      r("Лаунж-зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж-зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("1.5 часа","1.5 hours","1.5 soat","1.5 сағат","1.5 саат","1.5 saat","1.5 saat","1.5 години"),
    extra: r("1.5 часа","1.5 hours","1.5 soat","1.5 сағат","1.5 саат","1.5 saat","1.5 saat","1.5 години"),
    options: [
      { label: r("1 человек","1 person","1 kishi","1 адам","1 адам","1 kişi","1 nəfər","1 особа"), price: 1800000, extra: 0 },
      { label: r("2 человека","2 persons","2 kishi","2 адам","2 адам","2 kişi","2 nəfər","2 особи"), price: 3300000, extra: 0 },
      { label: r("3 человека","3 persons","3 kishi","3 адам","3 адам","3 kişi","3 nəfər","3 особи"), price: 4500000, extra: 0 },
    ],
  },
  {
    id: "royal-couple",
    name: "Royal couple retreat",
    subtitle: "Couple Program",
    branch: "Silver Rain Bali",
    price: 4200000,
    popular: false,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Кофейный пилинг","Coffee body scrub","Qahvali piling","Кофе пилинг","Кофе пилинг","Kahve peeling","Qəhvə peeling","Кавовий пілінг"),
      r("Аромаванна","Aroma bath","Aromavanna","Хош иісті ванна","Жыпар жыттуу ванна","Aromatik banyo","Aromatik hamam","Ароматична ванна"),
      r("Ароматерапия","Aromatherapy","Aromaterapiya","Хош иіс терапиясы","Жыпар жыт терапиясы","Aromaterapi","Aromaterapiya","Ароматерапія"),
      r("Маска для лица","Facial mask","Yuz niqobi","Бет маскасы","Бет маскасы","Yüz maskesi","Üz maskası","Маска для обличчя"),
      r("Лаунж-зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж-зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("3 часа (до 2 чел.)","3 hours (up to 2 people)","3 soat (2 kishigacha)","3 сағат (2 адамға дейін)","3 саат (2 адамга чейин)","3 saat (2 kişiye kadar)","3 saat (2 nəfərə qədər)","3 години (до 2 осіб)"),
    extra: r("3 часа (до 2 чел.)","3 hours (up to 2 people)","3 soat (2 kishigacha)","3 сағат (2 адамға дейін)","3 саат (2 адамга чейин)","3 saat (2 kişiye kadar)","3 saat (2 nəfərə qədər)","3 години (до 2 осіб)"),
    options: [
      { label: r("3 часа (до 2 чел.)","3 hours (up to 2 people)","3 soat (2 kishigacha)","3 сағат (2 адамға дейін)","3 саат (2 адамга чейин)","3 saat (2 kişiye kadar)","3 saat (2 nəfərə qədər)","3 години (до 2 осіб)"), price: 4200000, extra: 0 },
    ],
  },

  // ── Silver Rain Ayol ─────────────────────────────────────
  {
    id: "ayol-care",
    name: "AYOL Care",
    subtitle: "Eksklyuziv dastur",
    branch: "Silver Rain Ayol",
    price: 1200000,
    popular: false,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Лаунж зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    extra: r("Действует до 15:00 в будни","Valid until 15:00 on weekdays","Ish kunlari soat 15:00 gacha","Жұмыс күндері 15:00 дейін","Жумуш күндөрү 15:00 дейин","Hafta içi 15:00'a kadar geçerli","Həftə içi 15:00-a qədər keçərlidir","Діє до 15:00 у будні"),
    options: [
      { label: r("1 чел (общая зона) 2.5 ч","1 person (shared zone) 2.5h","1 kishi (umumiy zona) 2.5 soat","1 адам (жалпы аймақ) 2.5 сағат","1 адам (жалпы аймак) 2.5 саат","1 kişi (ortak alan) 2.5 saat","1 nəfər (ümumi zona) 2.5 saat","1 ос. (загальна зона) 2.5 год"), price: 1200000, extra: 0 },
      { label: r("2 чел (общая зона) 2.5 ч","2 persons (shared zone) 2.5h","2 kishi (umumiy zona) 2.5 soat","2 адам (жалпы аймақ) 2.5 сағат","2 адам (жалпы аймак) 2.5 саат","2 kişi (ortak alan) 2.5 saat","2 nəfər (ümumi zona) 2.5 saat","2 ос. (загальна зона) 2.5 год"), price: 2200000, extra: 0 },
    ],
  },
  {
    id: "mama-and-me",
    name: "MAMA & Me",
    subtitle: "Eksklyuziv dastur",
    branch: "Silver Rain Ayol",
    price: 2600000,
    popular: true,
    services: [
      r("Акватермальная зона","Aquathermal zone","Akvatermik zona","Акватермальды аймақ","Акватермалдык аймак","Akvatermal Alan","Akvatermal Zona","Акватермальна зона"),
      r("Балийский массаж","Balinese massage","Balineziya massaji","Балийлік массаж","Балийлик массаж","Balili masaj","Bali masajı","Балійський масаж"),
      r("Пилинг кесе","Kese peeling","Piling kese","Кесе пилинг","Кесе пилинг","Kese peelingi","Kese peelingi","Пілінг кесе"),
      r("Скрабирование на натуральном кофе","Natural coffee scrub","Tabiiy qahva asosida skriblash","Табиғи кофе скрабы","Табигый кофе скрабы","Doğal kahve peelingi","Təbii qəhvə ilə skrab","Скрабування з натуральною кавою"),
      r("Лаунж зона","Lounge zone","Lounge zona","Лаунж аймақ","Лаунж аймак","Lounge alanı","Lounge zonanı","Лаунж зона"),
      r("Чайный сет","Tea set","Choy seti","Шай жинағы","Чай жыйнагы","Çay seti","Çay dəsti","Чайний сет"),
    ],
    duration: r("2.5 часа","2.5 hours","2.5 soat","2.5 сағат","2.5 саат","2.5 saat","2.5 saat","2.5 години"),
    extra: r("Для 2 человек","For 2 persons","2 kishi uchun","2 адам үшін","2 адам үчүн","2 kişi için","2 nəfər üçün","Для 2 осіб"),
    options: [
      { label: r("2 чел (общая зона) 2.5 ч","2 persons (shared zone) 2.5h","2 kishi (umumiy zona) 2.5 soat","2 адам (жалпы аймақ) 2.5 сағат","2 адам (жалпы аймак) 2.5 саат","2 kişi (ortak alan) 2.5 saat","2 nəfər (ümumi zona) 2.5 saat","2 ос. (загальна зона) 2.5 год"), price: 2600000, extra: 0 },
    ],
  },

  // ── Silver Rain Ayol VIP Zone ─────────────────────────────
  {
    id: "ayol-silver-vip",
    name: "Silver Package",
    subtitle: "VIP Zone",
    branch: "Silver Rain Ayol",
    price: 2100000,
    popular: false,
    services: [
      r("Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual"),
      r("VIP акватермальная зона","VIP aquathermal zone","VIP akvatermik zona","VIP акватермалды аймақ","VIP акватермалдык аймак","VIP akvatermal Alan","VIP akvatermal Zona","VIP акватермальна зона"),
      r("Горячие напитки","Hot drinks","Issiq ichimliklar","Ыстық сусындар","Ысык суусундуктар","Sıcak içecekler","İsti içkilər","Гарячі напої"),
    ],
    duration: r("3 / 4 часа","3 / 4 hours","3 / 4 soat","3 / 4 сағат","3 / 4 саат","3 / 4 saat","3 / 4 saat","3 / 4 години"),
    extra: r("Доп. человек: от 600 000","Extra person: from 600 000","Qo'shimcha kishi: 600 000 dan","Қосымша адам: 600 000 бастап","Кошумча адам: 600 000 дан","Ek kişi: 600.000'den","Əlavə nəfər: 600.000-dən","Доп. особа: від 600 000"),
    options: [
      { label: r("3 ч","3h","3 soat","3 сағат","3 саат","3 saat","3 saat","3 год"), price: 2100000, extra: 600000 },
      { label: r("4 ч","4h","4 soat","4 сағат","4 саат","4 saat","4 saat","4 год"), price: 2700000, extra: 800000 },
    ],
  },
  {
    id: "ayol-gold-vip",
    name: "Gold Package",
    subtitle: "VIP Zone",
    branch: "Silver Rain Ayol",
    price: 4000000,
    popular: true,
    services: [
      r("Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual"),
      r("VIP акватермальная зона","VIP aquathermal zone","VIP akvatermik zona","VIP акватермалды аймақ","VIP акватермалдык аймак","VIP akvatermal Alan","VIP akvatermal Zona","VIP акватермальна зона"),
      r("Балийский массаж 60 мин","Balinese massage 60 min","Balineziya massaji 60 daqiqa","Балийлік массаж 60 мин","Балийлик массаж 60 мин","Bali masajı 60 dak","Bali masajı 60 dəq","Балійський масаж 60 хв"),
      r("Горячие напитки","Hot drinks","Issiq ichimliklar","Ыстық сусындар","Ысык суусундуктар","Sıcak içecekler","İsti içkilər","Гарячі напої"),
    ],
    duration: r("3 / 4 часа","3 / 4 hours","3 / 4 soat","3 / 4 сағат","3 / 4 саат","3 / 4 saat","3 / 4 saat","3 / 4 години"),
    extra: r("Доп. человек: от 1 200 000","Extra person: from 1 200 000","Qo'shimcha kishi: 1 200 000 dan","Қосымша адам: 1 200 000 бастап","Кошумча адам: 1 200 000 дан","Ek kişi: 1.200.000'den","Əlavə nəfər: 1.200.000-dən","Доп. особа: від 1 200 000"),
    options: [
      { label: r("3 ч","3h","3 soat","3 сағат","3 саат","3 saat","3 saat","3 год"), price: 4000000, extra: 1200000 },
      { label: r("4 ч","4h","4 soat","4 сағат","4 саат","4 saat","4 saat","4 год"), price: 5200000, extra: 1500000 },
    ],
  },
  {
    id: "ayol-platinum-vip",
    name: "Platinum Package",
    subtitle: "VIP Zone — All Inclusive",
    branch: "Silver Rain Ayol",
    price: 5600000,
    popular: false,
    services: [
      r("Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual","Welcome ritual"),
      r("VIP акватермальная зона","VIP aquathermal zone","VIP akvatermik zona","VIP акватермалды аймақ","VIP акватермалдык аймак","VIP akvatermal Alan","VIP akvatermal Zona","VIP акватермальна зона"),
      r("Процедуры на выбор","Procedures to choose","Tanlash uchun protseduralar","Таңдау бойынша процедуралар","Тандоо боюнча процедуралар","Seçime göre prosedürler","Seçim üçün prosedurlar","Процедури на вибір"),
      r("Мини-бар + горячие напитки","Minibar + hot drinks","Mini-bar + issiq ichimliklar","Мини-бар + ыстық сусындар","Мини-бар + ысык суусундуктар","Mini bar + sıcak içecekler","Mini-bar + isti içkilər","Міні-бар + гарячі напої"),
    ],
    duration: r("3 / 4 часа","3 / 4 hours","3 / 4 soat","3 / 4 сағат","3 / 4 саат","3 / 4 saat","3 / 4 saat","3 / 4 години"),
    extra: r("Доп. человек: от 1 600 000","Extra person: from 1 600 000","Qo'shimcha kishi: 1 600 000 dan","Қосымша адам: 1 600 000 бастап","Кошумча адам: 1 600 000 дан","Ek kişi: 1.600.000'den","Əlavə nəfər: 1.600.000-dən","Доп. особа: від 1 600 000"),
    options: [
      { label: r("3 ч","3h","3 soat","3 сағат","3 саат","3 saat","3 saat","3 год"), price: 5600000, extra: 1600000 },
      { label: r("4 ч","4h","4 soat","4 сағат","4 саат","4 saat","4 saat","4 год"), price: 7200000, extra: 2000000 },
    ],
  },
];

export const TEAM = [
  {
    name: "Нилуфар Каримова",
    role: r("Главный врач, дерматолог","Chief Doctor, Dermatologist","Bosh shifokor, dermatolog","Бас дәрігер, дерматолог","Башкы дарыгер, дерматолог","Baş Doktor, Dermatolog","Baş Həkim, Dermatoq","Головний лікар, дерматолог"),
    experience: r("12 лет опыта","12 years exp.","12 yil tajriba","12 жыл тәжірибе","12 жыл тажрыйба","12 yıl deneyim","12 il təcrübə","12 років досвіду"),
    bio: r(
      "Специалист по дерматокосметологии и эстетической медицине. Прошла стажировку в клиниках Германии и Франции. Разрабатывает индивидуальные программы ухода за кожей и курирует аппаратные процедуры Silver Rain.",
      "Specialist in dermatocosmetology and aesthetic medicine. Completed internships at clinics in Germany and France. Develops individual skincare programs and oversees device procedures at Silver Rain.",
      "Dermatokosmetologiya va estetik tibbiyot bo'yicha mutaxassis. Germaniya va Fransiya klinikalarida stajirovka o'tagan. Silver Rain'da individual teri parvarish dasturlarini ishlab chiqadi."
    ),
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80",
  },
  {
    name: "Алексей Смирнов",
    role: r("Массажный терапевт","Massage Therapist","Massaj terapevti","Массаж терапевті","Массаж терапевти","Masaj Terapisti","Masaj Terapevti","Масажист-терапевт"),
    experience: r("8 лет опыта","8 years exp.","8 yil tajriba","8 жыл тәжірибе","8 жыл тажрыйба","8 yıl deneyim","8 il təcrübə","8 років досвіду"),
    bio: r(
      "Сертифицированный специалист по балийскому, тайскому и глубокотканному массажу. Прошёл обучение на Бали и в Таиланде. Работает с клиентами со спортивными травмами и хроническими болями.",
      "Certified specialist in Balinese, Thai and deep tissue massage. Trained in Bali and Thailand. Works with clients experiencing sports injuries and chronic pain.",
      "Balineziya, Tailand va chuqur to'qima massaji bo'yicha sertifikatlangan mutaxassis. Bali va Tailandda o'qigan. Sport shikastlanishlari va surunkali og'riqli mijozlar bilan ishlaydi."
    ),
    image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80",
  },
  {
    name: "Зарина Юсупова",
    role: r("Спа-мастер, ритуалы","Spa Master, Rituals","Spa ustasi, rituallar","Спа-шебер, ритуалдар","Спа-устат, ритуалдар","Spa Ustası, Ritüeller","Spa Ustası, Ritualar","Спа-майстер, ритуали"),
    experience: r("10 лет опыта","10 years exp.","10 yil tajriba","10 жыл тәжірибе","10 жыл тажрыйба","10 yıl deneyim","10 il təcrübə","10 років досвіду"),
    bio: r(
      "Эксперт по спа-ритуалам с использованием профессиональной косметики Germaine de Capuccini. Специализируется на церемониях для пар и групповых VIP-ритуалах. Регулярно проходит обучение в Испании.",
      "Expert in spa rituals using professional Germaine de Capuccini cosmetics. Specialises in couples ceremonies and group VIP rituals. Regularly trains in Spain.",
      "Germaine de Capuccini professional kosmetikasidan foydalangan holda spa rituallari bo'yicha ekspert. Juftliklar marosimlari va guruh VIP rituallari bo'yicha mutaxassis. Ispaniyada muntazam o'qib keladi."
    ),
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80",
  },
  {
    name: "Дмитрий Волков",
    role: r("Аппаратные процедуры","Device Procedures","Apparat protseduralari","Аппараттық процедуралар","Аппараттык процедуралар","Cihaz Prosedürleri","Cihaz Prosedurları","Апаратні процедури"),
    experience: r("7 лет опыта","7 years exp.","7 yil tajriba","7 жыл тәжірибе","7 жыл тажрыйба","7 yıl deneyim","7 il təcrübə","7 років досвіду"),
    bio: r(
      "Специалист по прессотерапии, миостимуляции и аппаратным методам коррекции тела. Сертифицирован по работе с оборудованием ведущих европейских брендов. Проводит консультации по программам детокса и лимфодренажа.",
      "Specialist in pressotherapy, myostimulation and hardware body correction methods. Certified to work with equipment from leading European brands. Conducts consultations on detox and lymphatic drainage programmes.",
      "Pressoterapiya, miostimulatsiya va apparat tana korreksiyasi usullari bo'yicha mutaxassis. Yetakchi Yevropa brendlari uskunalari bilan ishlash bo'yicha sertifikatlangan. Detoks va limfodrenaj dasturlari bo'yicha konsultatsiyalar o'tkazadi."
    ),
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80",
  },
];

export const REVIEWS = [
  { name: "Малика Р.", city: "Ташкент", rating: 5, text: "Балийский массаж — это нечто невероятное. Ушла полностью другим человеком. Мастера настоящие профессионалы, атмосфера просто волшебная.", service: "Балийский массаж", avatar: "М" },
  { name: "Асель К.", city: "Алматы", rating: 5, text: "Приехала специально из Казахстана на Silver Package. VIP-зона и акватермальный бассейн превзошли все ожидания. Цены в разы ниже, чем у нас.", service: "Silver Package", avatar: "А" },
  { name: "Наталья В.", city: "Бишкек", rating: 5, text: "Rituals of Bali — три часа чистого блаженства. Фруктовый пилинг оставил кожу шелковистой. Обязательно вернусь на Amazonian Discovery!", service: "Rituals of Bali", avatar: "Н" },
  { name: "Гулнора Т.", city: "Ташкент", rating: 5, text: "Gold Package подарили на день рождения. Это был лучший подарок в моей жизни! Каждая деталь продумана до мелочей, персонал — высший класс.", service: "Gold Package", avatar: "Г" },
  { name: "Иван М.", city: "Душанбе", rating: 5, text: "Первый раз попробовал Rituals of Hamman — специально для мужчин. Прессотерапия после командировки буквально вернула к жизни. Рекомендую!", service: "Rituals of Hamman", avatar: "И" },
  { name: "Диана Ю.", city: "Баку", rating: 5, text: "Swiss Chocolate с подругой — незабываемо! Шоколадный скраб и массаж, а потом Lounge Zone с чаем. Уже планируем следующую поездку.", service: "Swiss Chocolate", avatar: "Д" },
];

export const BLOG_POSTS = [
  {
    slug: "aquathermal-zone-benefits",
    title: r("Акватермальная зона: что это и зачем вам нужно","Aquathermal Zone: What It Is and Why You Need It","Akvatermik zona: bu nima va nima uchun kerak","Акватермальды аймақ: бұл не және неге қажет","Акватермалдык аймак: бул эмне жана эмне үчүн керек","Akvatermal Alan: Nedir ve Neden İhtiyaç Duyarsınız","Akvatermal Zona: Nədir və Niyə Lazımdır","Акватермальна зона: що це і навіщо вам потрібно","水疗区：什么是水疗区及为什么需要它","Zona aquatermal: qué es y por qué la necesita","Минтақаи акватермалӣ: ин чист ва чаро ба он ниёз доред"),
    excerpt: r(
      "Рассказываем о преимуществах нашей VIP акватермальной зоны — от гидромассажа до флоатинга. Почему это must-have для вашего здоровья.",
      "We tell you about the benefits of our VIP aquathermal zone — from hydromassage to floating. Why it's a must-have for your health.",
      "VIP akvatermik zonamizning gidromassajdan flotingacha bo'lgan afzalliklari haqida aytamiz. Nima uchun bu sizning sog'lig'ingiz uchun majburiy.",
      undefined, undefined, undefined, undefined, undefined,
      "我们介绍VIP水疗区的优势——从水力按摩到漂浮疗法。为什么这是您健康的必选。",
      "Te contamos las ventajas de nuestra zona aquatermal VIP — desde el hidromasaje hasta el flotario. Por qué es imprescindible para tu salud.",
      "Мо дар бораи афзалиятҳои минтақаи VIP акватермалии мо — аз гидромассаж то флоатинг мегӯем."
    ),
    body: r(
      `Акватермальная зона Silver Rain — это комплекс водных и тепловых процедур, разработанный для глубокого восстановления организма. Она включает гидромассажный бассейн с форсунками, финскую сауну, паровую комнату, контрастный душ и зону флоатинга. Каждый элемент этого комплекса работает в синергии: тепло раскрывает поры и расслабляет мышцы, вода снимает нагрузку с суставов, а контраст температур активирует кровообращение.

Гидромассажный бассейн воздействует на активные точки тела с помощью направленных струй воды. Это не просто приятное купание — это полноценная терапия, которая снимает мышечные зажимы, улучшает работу лимфатической системы и нормализует давление. После 20–30 минут в бассейне тело ощущает лёгкость, как будто сбросило лишний груз.

Финская сауна при температуре 85–90°C запускает глубокое очищение организма через потоотделение. Мы рекомендуем чередовать сауну с кратким погружением в холодный бассейн — это закаляет сосуды и резко повышает иммунитет. Наши мастера обязательно проконсультируют вас по оптимальному времени пребывания в сауне в зависимости от вашего состояния здоровья.

Флоатинг — жемчужина нашей акватермальной зоны. Погружение в насыщенный солевой раствор создаёт эффект невесомости: позвоночник разгружается, мышцы полностью расслабляются, а разум переходит в медитативное состояние. Уже после первого сеанса клиенты отмечают снижение тревожности, улучшение сна и прилив творческой энергии. Акватермальная зона доступна как самостоятельная процедура, так и в составе всех наших спа-пакетов.`,
      `Silver Rain's aquathermal zone is a complex of water and thermal treatments designed for deep body restoration. It includes a hydromassage pool with jets, a Finnish sauna, a steam room, contrast showers and a floating zone. Each element works in synergy: heat opens pores and relaxes muscles, water relieves pressure on joints, and temperature contrasts activate circulation.

The hydromassage pool targets active body points with directed water jets. This is not just a pleasant swim — it is a full therapy that relieves muscle tension, improves the lymphatic system and normalises blood pressure. After 20–30 minutes in the pool, the body feels light, as if shedding excess weight.

The Finnish sauna at 85–90°C triggers deep cleansing through perspiration. We recommend alternating the sauna with a brief cold pool plunge — this strengthens blood vessels and significantly boosts immunity. Our specialists will advise you on the optimal time in the sauna based on your health condition.

Floating is the jewel of our aquathermal zone. Immersion in a concentrated salt solution creates a weightlessness effect: the spine decompresses, muscles fully relax and the mind enters a meditative state. After just the first session, clients report reduced anxiety, improved sleep and a surge of creative energy. The aquathermal zone is available as a standalone procedure and as part of all our spa packages.`,
      `Silver Rain akvatermik zonasi — organizmni chuqur tiklash uchun mo'ljallangan suv va issiqlik protseduralar majmuasi. U gidromassaj havzasi, fin saunasi, bug' xonasi, kontrast dush va flotatsiya zonasini o'z ichiga oladi. Har bir element sinergiyada ishlaydi: issiqlik teshiklarni ochadi va mushaklarni bo'shashtiradi, suv bo'g'imlardagi yukni kamaytiradi, harorat farqlari esa qon aylanishini faollashtiradi.

Gidromassaj havzasi yo'naltirilgan suv oqimlari orqali tananing aktiv nuqtalariga ta'sir qiladi. Bu shunchaki yoqimli suzish emas — bu mushak tarangligini bartaraf etadigan, limfa tizimini yaxshilaydigan va bosimni normallashtiradigna to'laqonli terapiya. Havzada 20–30 daqiqa o'tkazgandan so'ng, tana yengil his qiladi.

85–90°C haroratli fin saunasi ter orqali organizmni chuqur tozalaydi. Saunani sovuq havzaga qisqacha sho'ng'in bilan almashtirish tavsiya etiladi — bu tomir devorlarini mustahkamlaydi va immunitetni keskin oshiradi. Flotatsiya — akvatermik zonamizning durdonasi. Tuz eritmasiga sho'ng'ish og'irsizlik effektini yaratadi: umurtqa pog'onasi bo'shashadi, mushaklarni to'liq dam oladi va aql meditativ holatga kiradi.`
    ),
    author: "Нилуфар Каримова",
    date: "2024-12-15",
    category: r("Спа","Spa","Spa","Спа","Спа","Spa","Spa","Спа","水疗","Spa","Спа"),
    readTime: r("5 мин","5 min","5 daq","5 мин","5 мүн","5 dak","5 dəq","5 хв"),
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80",
  },
  {
    slug: "rituals-guide",
    title: r("Как выбрать ритуал: полный гид по Silver Rain","How to Choose a Ritual: Full Silver Rain Guide","Ritualni qanday tanlash: Silver Rain bo'yicha to'liq qo'llanma","Ритуал қалай таңдау керек: Silver Rain бойынша толық нұсқаулық","Ритуалды кантип тандоо керек: Silver Rain боюнча толук колдонмо","Ritüel Nasıl Seçilir: Silver Rain Tam Rehberi","Ritual Necə Seçmək Olar: Silver Rain Tam Bələdçisi","Як вибрати ритуал: повний гід по Silver Rain","如何选择仪式：Silver Rain完整指南","Cómo elegir un ritual: guía completa de Silver Rain","Чӣ тавр ритуал интихоб кунед: роҳнамои пурраи Silver Rain"),
    excerpt: r(
      "Asian Journey, Amazonian Discovery или Swiss Chocolate? Объясняем, чем отличаются ритуалы и какой подойдёт именно вам.",
      "Asian Journey, Amazonian Discovery or Swiss Chocolate? We explain the differences between rituals and which one suits you best.",
      "Asian Journey, Amazonian Discovery yoki Swiss Chocolate? Rituallar o'rtasidagi farqlarni tushuntiramiz va siz uchun qaysi biri mos kelishini aytamiz.",
      undefined, undefined, undefined, undefined, undefined,
      "Asian Journey、Amazonian Discovery还是Swiss Chocolate？我们解释仪式之间的区别及哪种最适合您。",
      "¿Asian Journey, Amazonian Discovery o Swiss Chocolate? Explicamos las diferencias entre rituales y cuál es el más adecuado para ti.",
      "Asian Journey, Amazonian Discovery ё Swiss Chocolate? Мо фарқи байни ритуалҳоро шарҳ медиҳем."
    ),
    body: r(
      `Спа-ритуал — это не просто набор процедур, а целостный опыт, где каждый элемент усиливает действие следующего. В Silver Rain мы работаем с линейкой профессиональной косметики Germaine de Capuccini, что позволяет нам предлагать ритуалы с клинически доказанной эффективностью. Но как понять, какой ритуал нужен именно вам?

Asian Journey создан для тех, кто хочет погрузиться в атмосферу восточных практик. В его основе — балийская техника массажа с ароматическими маслами, зелёный чайный скраб и маска с экстрактом лотоса. Этот ритуал идеален при стрессе, усталости и желании «перезагрузиться». Продолжительность — 3 часа в VIP-зоне.

Amazonian Discovery вдохновлён практиками амазонских племён. Процедура включает горячий шоколадный пилинг, массаж с маслом купуасу и обёртывание с глиной. Масло купуасу — мощный антиоксидант, который питает и разглаживает кожу. Ритуал подходит тем, кто хочет видимого результата для кожи: она становится бархатистой и сияющей уже после первого сеанса.

Swiss Chocolate — самый популярный выбор для пар и в качестве подарка. Шоколадный скраб, горячий кокосовый массаж и маска на основе какао-масла в сочетании с бокалом шампанского создают атмосферу настоящего праздника. Если вы выбираете ритуал для особого случая или хотите порадовать близкого человека — это именно то, что нужно. Наш совет: запишитесь на бесплатную консультацию, и Зарина Юсупова поможет выбрать ритуал под ваш тип кожи и задачи.`,
      `A spa ritual is not just a set of procedures but a holistic experience where each element enhances the next. At Silver Rain we work with Germaine de Capuccini professional cosmetics, allowing us to offer rituals with clinically proven efficacy. But how do you know which ritual is right for you?

Asian Journey is created for those who want to immerse themselves in the atmosphere of Eastern practices. It is based on Balinese massage technique with aromatic oils, green tea scrub and a lotus extract mask. This ritual is ideal for stress, fatigue and a desire to "reset." Duration: 3 hours in the VIP zone.

Amazonian Discovery is inspired by Amazonian tribal practices. The procedure includes a hot chocolate peeling, massage with cupuaçu butter and clay wrap. Cupuaçu butter is a powerful antioxidant that nourishes and smooths the skin. The ritual suits those who want a visible skin result: it becomes velvety and glowing after the very first session.

Swiss Chocolate is the most popular choice for couples and as a gift. Chocolate scrub, hot coconut massage and a cocoa butter mask combined with a glass of champagne create a true celebration atmosphere. If you are choosing a ritual for a special occasion or want to delight a loved one, this is exactly what you need.`,
      `Spa rituali — bu shunchaki protseduralar to'plami emas, balki har bir element keyingisining ta'sirini kuchaytiruvchi yaxlit tajriba. Silver Rain'da biz Germaine de Capuccini professional kosmetikasi bilan ishlaymiz, bu esa klinik jihatdan isbotlangan samaradorlikka ega rituallarni taklif etish imkonini beradi.

Asian Journey Sharq amaliyotlari muhitiga g'arq bo'lishni istaganlar uchun yaratilgan. Uning asosida aromatik moylar bilan Balineziya massaj texnikasi, yashil choy skrabi va lotus ekstrakti niqobi yotadi. Bu ritual stress, charchoq va "qayta yuklanish" istagi bo'lganda idealdir.

Amazonian Discovery Amazonka qabilalari amaliyotlaridan ilhom olgan. Protsedura issiq shokolad pilingi, kupuasu yog'i bilan massaj va gil o'rash jarayonlarini o'z ichiga oladi. Swiss Chocolate esa juftliklar va sovg'a uchun eng mashhur tanlov. Shokolad skrabi, issiq kokos massaji va kakao yog'i niqobi kombinatsiyasi haqiqiy bayram muhitini yaratadi.`
    ),
    author: "Зарина Юсупова",
    date: "2024-12-08",
    category: r("Ритуалы","Rituals","Rituallar","Ритуалдар","Ритуалдар","Ritüeller","Ritualar","Ритуали","仪式","Rituales","Ритуалҳо"),
    readTime: r("7 мин","7 min","7 daq","7 мин","7 мүн","7 dak","7 dəq","7 хв"),
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
  },
  {
    slug: "massage-types",
    title: r("Балийский vs. глубокотканный: какой массаж выбрать?","Balinese vs. Deep Tissue: Which Massage to Choose?","Balineziya vs. chuqur to'qima: qaysi massajni tanlash kerak?","Балийлік пен терең тіндік: қай массажды таңдау керек?","Балийлик жана терең тканьдык: кайсы массажды тандоо керек?","Bali vs. Derin Doku: Hangi Masajı Seçmeli?","Bali vs. Dərin Toxuma: Hansı Masajı Seçmək Lazımdır?","Балійський vs. глибоких тканин: який масаж обрати?","巴厘岛按摩vs.深层按摩：选哪种？","Balinés vs. tejido profundo: ¿qué masaje elegir?","Массажи Балӣ vs. чуқур бофта: кадомро интихоб кунед?"),
    excerpt: r(
      "Сравниваем два самых популярных вида массажа в Silver Rain. Что лучше для расслабления, а что — для снятия боли?",
      "We compare the two most popular types of massage at Silver Rain. Which is better for relaxation and which for pain relief?",
      "Silver Rain'dagi ikki eng mashhur massaj turini solishtiramiz. Qaysi biri bo'shashish uchun, qaysi biri og'riqni qoldirish uchun yaxshiroq?",
      undefined, undefined, undefined, undefined, undefined,
      "我们比较Silver Rain最受欢迎的两种按摩。哪种更适合放松，哪种更适合止痛？",
      "Comparamos los dos tipos de masaje más populares en Silver Rain. ¿Cuál es mejor para relajarse y cuál para aliviar el dolor?",
      "Мо ду навъи машҳуртарини массаж дар Silver Rain муқоиса мекунем. Кадом барои оромиш, кадом барои дард бехтар аст?"
    ),
    body: r(
      `Это два самых популярных запроса в Silver Rain, и каждый день наши администраторы отвечают на вопрос: «А какой массаж мне лучше взять?» Короткий ответ: балийский — для расслабления и восстановления, глубокотканный — для работы с болью и напряжением. Но давайте разберёмся подробнее.

Балийский массаж — это синтез акупрессуры, растяжки и ароматерапии. Мастер работает ритмичными скользящими движениями вдоль всего тела, используя ароматические масла. Давление — средней интенсивности, ощущения — приятные и расслабляющие. После сеанса вы буквально «плывёте»: тело тёплое, голова ясная, стресс отпустил. Идеально подходит как первое знакомство с массажем, а также тем, кто хочет снять эмоциональное напряжение или просто побаловать себя.

Глубокотканный массаж работает совсем иначе. Мастер воздействует на глубокие слои мышечной ткани с помощью медленных, целенаправленных движений с сильным давлением. Во время процедуры могут быть дискомфортные ощущения в зонах напряжения — это нормально. Зато после сеанса проходят хронические боли в спине и шее, снимаются «зажимы», которые накапливались месяцами. Этот вид массажа показан при сидячей работе, спортивных нагрузках и реабилитации после травм.

Наш мастер Алексей Смирнов рекомендует начать с балийского массажа, если вы ни разу не были на профессиональном сеансе. А если у вас есть конкретные болевые точки — записывайтесь на консультацию: мы подберём оптимальную технику и продолжительность именно под ваши задачи.`,
      `These are the two most popular requests at Silver Rain, and every day our administrators answer the question: "Which massage should I get?" The short answer: Balinese for relaxation and recovery, deep tissue for working with pain and tension. Let us explore in more detail.

Balinese massage is a synthesis of acupressure, stretching and aromatherapy. The therapist works with rhythmic gliding movements along the whole body using aromatic oils. Pressure is medium intensity and sensations are pleasant and relaxing. After the session you literally "float" — the body is warm, the mind is clear, stress has released. It is perfect as a first introduction to massage and for those wanting to relieve emotional tension or simply treat themselves.

Deep tissue massage works quite differently. The therapist targets deep layers of muscle tissue with slow, purposeful movements and firm pressure. During the procedure there may be some discomfort in tense areas — this is normal. Afterwards, chronic back and neck pain subsides and "knots" that had been building for months are released. This type of massage is indicated for sedentary work, sports activity and post-injury rehabilitation.

Our therapist Alexei Smirnov recommends starting with Balinese massage if you have never had a professional session before. If you have specific pain points, book a consultation — we will select the optimal technique and duration for your needs.`,
      `Bu Silver Rain'da eng mashhur ikkita so'rov bo'lib, har kuni administratorlarimiz "Qaysi massajni olsam yaxshi?" degan savolga javob beradi. Qisqa javob: Balineziya — bo'shashish va tiklash uchun, chuqur to'qima — og'riq va taranglik bilan ishlash uchun.

Balineziya massaji akupressura, cho'zish va aromaterapiyaning sintezi. Usta aromatik moylar yordamida butun tana bo'ylab ritmik siljish harakatlari bilan ishlaydi. Bosim o'rta intensivlikda, his-tuyg'ular esa yoqimli va bo'shashtiruvchi. Seansdan so'ng siz adoqsiz yengil his qilasiz: tana iliq, bosh esa tiniq.

Chuqur to'qima massaji butunlay boshqacha ishlaydi. Usta kuchli bosim bilan sekin, maqsadli harakatlar orqali mushak to'qimasining chuqur qatlamlariga ta'sir qiladi. Seans davomida taranglik zonalarida noqulay his bo'lishi mumkin — bu normal. Lekin seansdan so'ng orqa va bo'yindagi surunkali og'riqlar o'tadi, oylar davomida to'plangan "qisilib qolganlar" bartaraf etiladi.`
    ),
    author: "Алексей Смирнов",
    date: "2024-11-28",
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    readTime: r("6 мин","6 min","6 daq","6 мин","6 мүн","6 dak","6 dəq","6 хв"),
    image: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
  },
  {
    slug: "medical-tourism-tashkent",
    title: r("Спа-туризм в Ташкент: почему выгодно","Spa Tourism in Tashkent: Why It's Worth It","Toshkentga spa-turizm: nima uchun foydali","Ташкентке спа-туризм: неліктен тиімді","Ташкентке спа-туризм: эмне үчүн пайдалуу","Taşkent'e Spa Turizmi: Neden Avantajlı","Daşkənddə Spa Turizmi: Niyə Sərfəlidir","Спа-туризм до Ташкента: чому вигідно","塔什干水疗旅游：为什么值得","Turismo de spa en Tashkent: por qué vale la pena","Спа-туризм ба Тошканд: чаро фоидаовар аст"),
    excerpt: r(
      "Сравниваем стоимость спа-процедур в Ташкенте и соседних странах. Спойлер: разница до 3 раз при том же европейском качестве.",
      "We compare spa procedure costs in Tashkent and neighboring countries. Spoiler: up to 3x cheaper at the same European quality.",
      "Toshkent va qo'shni mamlakatlardagi spa protseduralar narxlarini taqqoslaymiz. Spoiler: xuddi shu evropa sifatida 3 marta arzonroq.",
      undefined, undefined, undefined, undefined, undefined,
      "我们比较塔什干和周边国家的水疗价格。剧透：同等欧洲品质下，价格低达3倍。",
      "Comparamos los costos de procedimientos spa en Tashkent y países vecinos. Spoiler: hasta 3 veces más barato con la misma calidad europea.",
      "Мо арзиши расмиётҳои спа дар Тошканд ва кишварҳои ҳамсоя мекунем. Спойлер: то 3 маротиба арзонтар бо ҳамон сифати аврупоӣ."
    ),
    body: r(
      `За последние три года Ташкент превратился в точку притяжения для спа-туристов из Казахстана, Кыргызстана, России и Азербайджана. Причина проста: здесь можно получить процедуры европейского качества — с профессиональной косметикой, обученными мастерами и современным оборудованием — за треть стоимости, которую вы заплатили бы дома.

Для сравнения: трёхчасовой ритуал в Silver Rain Gold Package стоит около $350. Аналогичная программа в спа-центре Алматы — от $600-700. В Баку — от $500. При этом мы используем ту же профессиональную линейку Germaine de Capuccini, что и ведущие спа-центры Европы, а наши мастера регулярно проходят сертификацию за рубежом.

Ташкент удобен логистически: прямые рейсы из Алматы занимают 1,5 часа, из Бишкека — 1 час 40 минут, из Баку — 3,5 часа. Авиабилеты туда-обратно в среднем обходятся в $60-150 в зависимости от сезона. Многие наши гости планируют поездку как «спа-уикенд»: прилетают в пятницу вечером, в субботу проводят полный день в Silver Rain, а воскресенье посвящают осмотру обновлённого Ташкента — ресторанам, базарам и архитектуре.

Мы предлагаем гостям из других стран специальный сервис: помогаем с рекомендацией отелей в шаговой доступности, отвечаем на вопросы в мессенджерах и по возможности организуем трансфер от аэропорта. Запишитесь заранее — особенно в выходные дни Silver Rain бывает полностью занят.`,
      `Over the past three years Tashkent has become a destination for spa tourists from Kazakhstan, Kyrgyzstan, Russia and Azerbaijan. The reason is simple: here you can receive European-quality procedures — with professional cosmetics, trained therapists and modern equipment — at a third of the price you would pay at home.

For comparison: a three-hour Silver Rain Gold Package ritual costs approximately $350. A similar programme at a spa centre in Almaty starts from $600-700. In Baku from $500. Yet we use the same professional Germaine de Capuccini line as leading European spa centres, and our therapists are regularly certified abroad.

Tashkent is logistically convenient: direct flights from Almaty take 1.5 hours, from Bishkek 1 hour 40 minutes, from Baku 3.5 hours. Return airfares average $60-150 depending on the season. Many of our guests plan the trip as a "spa weekend": arriving Friday evening, spending a full day at Silver Rain on Saturday, and dedicating Sunday to exploring renewed Tashkent — its restaurants, bazaars and architecture.

We offer guests from other countries a special service: we help with hotel recommendations within walking distance, answer questions via messengers and where possible arrange airport transfers. Book in advance — especially at weekends, Silver Rain is often fully booked.`,
      `So'nggi uch yil ichida Toshkent Qozog'iston, Qirg'iziston, Rossiya va Ozarbayjondagi spa-turistlar uchun attraksion nuqtaga aylandi. Sabab oddiy: bu yerda evropa sifatidagi protseduralar — professional kosmetika, o'qitilgan ustalar va zamonaviy uskunalar bilan — uyda to'laydigan narxning uchdan bir qismiga olish mumkin.

Taqqoslash uchun: Silver Rain Gold Package'dagi uch soatlik ritual taxminan $350 turadi. Olmatidagi spa-markazda o'xshash dastur $600-700 dan boshlanadi. Bakuda $500 dan. Biz Yevropaning yetakchi spa-markazlari bilan bir xil Germaine de Capuccini professional seriyasidan foydalanamiz.

Toshkent logistik jihatdan qulay: Olmatidan to'g'ridan-to'g'ri reyslar 1,5 soat, Bishkekdan 1 soat 40 daqiqa, Bakudan 3,5 soat davom etadi. Ko'plab mehmonlarimiz safarni "spa-weekend" sifatida rejalashtiradi: juma kuni kechqurun kelib, shanba kuni Silver Rain'da o'tkazadi va yakshanba kuni yangilangan Toshkentni — restoranlar, bozorlar va me'morchilikni — ko'rishga bag'ishlaydi.`
    ),
    author: "Нилуфар Каримова",
    date: "2024-11-20",
    category: r("Туризм","Tourism","Turizm","Туризм","Туризм","Turizm","Turizm","Туризм","旅游","Turismo","Туризм"),
    readTime: r("8 мин","8 min","8 daq","8 мин","8 мүн","8 dak","8 dəq","8 хв"),
    image: "https://images.unsplash.com/photo-1559181567-c3190ca9d5db?w=800&q=80",
  },
  {
    slug: "pressotherapy-benefits",
    title: r("Прессотерапия: как работает и кому показана","Pressotherapy: How It Works and Who Needs It","Pressoterapiya: qanday ishlaydi va kimga ko'rsatilgan","Прессотерапия: қалай жұмыс істейді және кімге қажет","Прессотерапия: кантип иштейт жана кимге керек","Pressoterapiye: Nasıl Çalışır ve Kime Uygundur","Pressoterapi: Necə İşləyir və Kimə Göstərilir","Пресотерапія: як працює і кому показана","气压治疗：工作原理及适用人群","Presoterapia: cómo funciona y para quién es","Прессотерапия: чӣ тавр кор мекунад ва барои кӣ аст"),
    excerpt: r(
      "Разбираем, как аппаратный лимфодренаж помогает при отёках, целлюлите и усталости ног. Один сеанс — и ощущение лёгкости на весь день.",
      "We break down how hardware lymphatic drainage helps with swelling, cellulite and tired legs. One session and you feel light all day.",
      "Apparat limfodrenaj shish, tsellyulit va charchagan oyoqlarda qanday yordam berishini ko'rib chiqamiz. Bir seans — va butun kun davomida engilllik hissi.",
      undefined, undefined, undefined, undefined, undefined,
      "我们解析仪器淋巴引流如何帮助消肿、改善橘皮组织和腿部疲劳。一次疗程让您轻盈一整天。",
      "Analizamos cómo el drenaje linfático con aparatología ayuda con el edema, la celulitis y el cansancio de piernas. Una sesión y te sientes ligero todo el día.",
      "Мо таҳлил мекунем, ки чӣ тавр дренажи лимфавии таҷҳизотӣ бо вараму целлюлит ва хастагии пойҳо кӯмак мекунад."
    ),
    body: r(
      `Прессотерапия — одна из самых недооценённых процедур в нашем меню. Многие думают, что это «просто надувной костюм», но за этой простотой стоит серьёзная клиническая технология. Специальный компрессионный костюм последовательно сдавливает и расслабляет ткани, точно имитируя движение лимфы по сосудам. В результате лимфатическая система «просыпается» и начинает активно выводить токсины, лишнюю жидкость и продукты метаболизма.

Эффект после первого сеанса — это лёгкость в ногах и ощущение, что вам сняли «тяжёлый груз». Это не метафора: объём голеней после одной процедуры может уменьшиться на 0,5–1 см за счёт вывода лимфатической жидкости. Особенно актуально для тех, кто много времени проводит стоя или за рулём, а также для людей с варикозной склонностью.

При регулярном курсе (6–10 сеансов) прессотерапия даёт выраженный антицеллюлитный эффект, улучшает тонус кожи и помогает организму справляться с хронической отёчностью. В Silver Rain процедура длится 40 минут, и за это время большинство гостей успевают хорошо вздремнуть — настолько она расслабляет.

Кому особенно рекомендуется: работникам, проводящим весь день на ногах; тем, кто часто летает (отёки после перелёта); при подготовке к важному событию (свадьба, вечеринка); после физических нагрузок. Противопоказания минимальны — их уточнит наш врач Нилуфар Каримова на первичной консультации.`,
      `Pressotherapy is one of the most underrated procedures on our menu. Many think it is "just an inflatable suit" but behind this simplicity lies serious clinical technology. A special compression suit sequentially compresses and relaxes tissues, precisely mimicking the movement of lymph through vessels. As a result the lymphatic system "wakes up" and begins actively removing toxins, excess fluid and metabolic waste.

The effect after the first session is lightness in the legs and a feeling that a "heavy burden" has been lifted. This is not a metaphor: the volume of the calves after one procedure can decrease by 0.5–1 cm as lymphatic fluid is removed. This is especially relevant for those who spend a lot of time standing or driving, and for people with a tendency towards varicose veins.

With a regular course of 6–10 sessions, pressotherapy gives a noticeable anti-cellulite effect, improves skin tone and helps the body deal with chronic swelling. At Silver Rain the procedure lasts 40 minutes, and during this time most guests manage to have a good nap — it is that relaxing.

Particularly recommended for: workers on their feet all day; frequent flyers (post-flight swelling); preparing for an important event (wedding, party); after physical activity. Contraindications are minimal — our doctor Nilufar Karimova will clarify these at the initial consultation.`,
      `Pressoterapiya menyumizdagi eng past baholanuvchi protseduralardan biri. Ko'pchilik bu shunchaki "shishiriladigan kostyum" deb o'ylaydi, lekin bu soddalik ortida jiddiy klinik texnologiya yotadi. Maxsus kompression kostyum to'qimalarni ketma-ket siqadi va bo'shashtiradi, limfaning tomirlar orqali harakatini aniq taqlid qiladi.

Birinchi seansdan keyingi ta'sir — oyoqlarda engilllik va "og'ir yuk" ko'tarilgandek his. Bu metafora emas: bir protseduradan so'ng boldir hajmi limfa suyuqligi chiqishi hisobiga 0,5–1 sm ga kamayishi mumkin. Bu, ayniqsa, ko'p vaqtini oyoqda yoki haydovchi sifatida o'tkazadigan kishilar uchun dolzarb.

Muntazam kurs (6–10 seans) bilan pressoterapiya yaqqol sellülit qarshi effekt beradi, teri tonusini yaxshilaydi va organizmning surunkali shish bilan kurashishiga yordam beradi. Silver Rain'da protsedura 40 daqiqa davom etadi va bu vaqt ichida ko'pchilik mehmonlar yaxshi uxlashga ulguradi.`
    ),
    author: "Дмитрий Волков",
    date: "2025-01-10",
    category: r("Спа","Spa","Spa","Спа","Спа","Spa","Spa","Спа","水疗","Spa","Спа"),
    readTime: r("5 мин","5 min","5 daq","5 мин","5 мүн","5 dak","5 dəq","5 хв"),
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
  },
  {
    slug: "spa-as-gift",
    title: r("Спа в подарок: как выбрать и не ошибиться","Spa as a Gift: How to Choose and Not Go Wrong","Sovg'a sifatida spa: qanday tanlash va xato qilmaslik","Спа сыйлық ретінде: қалай таңдау керек","Спа белек катары: кантип тандоо керек","Hediye Olarak Spa: Nasıl Seçilir","Hədiyyə Kimi Spa: Necə Seçmək Olar","Спа в подарунок: як вибрати і не помилитися","水疗作为礼物：如何选择不出错","Spa como regalo: cómo elegir y no equivocarse","Спа ҳамчун тӯҳфа: чӣ тавр интихоб кунед ва иштибоҳ накунед"),
    excerpt: r(
      "Сертификат в спа — беспроигрышный вариант. Рассказываем, какой формат подойдёт для разных случаев: день рождения, 8 марта, годовщина.",
      "A spa certificate is a failsafe gift. We explain which format suits different occasions: birthday, Women's Day, anniversary.",
      "Spa sertifikati — yutqazmaydigan variant. Qaysi format turli holatlar uchun mos kelishini tushuntiramiz: tug'ilgan kun, 8-mart, yillik.",
      undefined, undefined, undefined, undefined, undefined,
      "水疗证书是万无一失的礼物。我们解释哪种形式适合不同场合：生日、妇女节、周年纪念。",
      "Un certificado de spa es un regalo infalible. Explicamos qué formato se adapta a distintas ocasiones: cumpleaños, Día de la Mujer, aniversario.",
      "Сертификати спа — вариантест бехатар. Мо шарҳ медиҳем, ки кадом формат барои муносибатҳои гуногун мувофиқ аст."
    ),
    body: r(
      `Каждый месяц десятки наших гостей обращаются с одним и тем же запросом: «Хочу подарить что-то особенное, но не знаю что». Спа-сертификат — это ответ, который никогда не разочарует. Но чтобы подарок стал по-настоящему запоминающимся, важно выбрать правильный формат.

Для дня рождения лучше всего подходит Swiss Chocolate Ritual или Gold Package — программы, в которых есть всё: массаж, скраб, маска и время в акватермальной зоне. Это не просто процедура, а целый день впечатлений. Если виновница торжества приходит с подругой, спросите про ритуалы для двоих — мы оформляем VIP-зону для пар с шампанским и фруктами.

На 8 марта популярный выбор — Asian Journey или Amazonian Discovery. Это ритуалы с выраженным эффектом для кожи: после них хочется сразу фотографироваться. Продолжительность — 3 часа, и это именно тот случай, когда «подарить время» становится буквальным.

Для годовщины или как благодарность близкому человеку — Platinum Package. Он включает все ключевые процедуры, неограниченное время в акватермальной зоне и персонального мастера на весь день. Это самый полный и эмоциональный опыт из всего нашего меню.

Сертификаты Silver Rain не имеют срока действия и доступны в любом номинале. Мы оформляем их в фирменном конверте с персональным пожеланием. Чтобы заказать — напишите нам в WhatsApp или позвоните: мы доставим сертификат в день обращения.`,
      `Every month dozens of our guests come with the same request: "I want to give something special but don't know what." A spa certificate is the answer that will never disappoint. But to make the gift truly memorable, it is important to choose the right format.

For a birthday, Swiss Chocolate Ritual or Gold Package are the best choices — programmes that have everything: massage, scrub, mask and time in the aquathermal zone. This is not just a procedure but a whole day of impressions. If the birthday person is coming with a friend, ask about couple rituals — we set up the VIP zone for two with champagne and fruit.

For Women's Day, popular choices are Asian Journey or Amazonian Discovery. These are rituals with a noticeable skin effect: afterwards you want to be photographed immediately. Duration: 3 hours, and this is precisely the case where "gifting time" becomes literal.

For an anniversary or as a token of gratitude — Platinum Package. It includes all key procedures, unlimited time in the aquathermal zone and a personal therapist for the whole day. This is the most complete and emotional experience on our menu.

Silver Rain certificates have no expiry date and are available in any denomination. We present them in a branded envelope with a personal message. To order, message us on WhatsApp or call — we will deliver the certificate on the day of your enquiry.`,
      `Har oyda o'nlab mehmonlarimiz bir xil so'rov bilan murojaat qilishadi: "Biror maxsus narsa sovg'a qilmoqchiman, lekin nima ekanini bilmayapman." Spa sertifikati — hech qachon umidsizlantirmaydigan javob.

Tug'ilgan kun uchun Swiss Chocolate Ritual yoki Gold Package eng yaxshi tanlov — hamma narsani o'z ichiga olgan dasturlar: massaj, skrab, niqob va akvatermik zonada vaqt. Bu shunchaki protsedura emas, balki butun kun taassurotlari.

8-mart uchun mashhur tanlov — Asian Journey yoki Amazonian Discovery. Bular teri uchun aniq effektli rituallar. Yillik uchun yoki yaqin insonga minnatdorchilik sifatida — Platinum Package. U barcha asosiy protseduralar, akvatermik zonada cheksiz vaqt va kun bo'yi shaxsiy ustani o'z ichiga oladi.

Silver Rain sertifikatlari muddatsiz va istalgan nominaldagi qiymatda mavjud. Biz ularni shaxsiy tilak bilan brendlangan konvertda rasmiylashtiradi. Buyurtma berish uchun WhatsApp'da yozing yoki qo'ng'iroq qiling — murojaatchi kunida yetkazib beramiz.`
    ),
    author: "Зарина Юсупова",
    date: "2025-02-14",
    category: r("Спа","Spa","Spa","Спа","Спа","Spa","Spa","Спа","水疗","Spa","Спа"),
    readTime: r("5 мин","5 min","5 daq","5 мин","5 мүн","5 dak","5 dəq","5 хв"),
    image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80",
  },
  {
    slug: "thai-vs-sports-massage",
    title: r("Тайский массаж vs. спортивный: в чём разница?","Thai vs. Sports Massage: What's the Difference?","Tailand massaji vs. sport massaji: farqi nima?","Тай массажы мен спорттық: айырмашылығы неде?","Тай массажы жана спорттук: айырмасы эмнеде?","Tai Masajı vs. Spor Masajı: Fark Nedir?","Tailand Masajı vs. İdman Masajı: Fərq Nədir?","Тайський масаж vs. спортивний: у чому різниця?","泰式按摩vs.运动按摩：有什么区别？","Masaje tailandés vs. deportivo: ¿cuál es la diferencia?","Массажи Тайланд vs. варзишӣ: фарқ дар чист?"),
    excerpt: r(
      "Оба вида массажа работают с мышцами и суставами, но по-разному. Разбираем, когда нужен тайский, а когда — спортивный.",
      "Both types of massage work with muscles and joints but in different ways. We explain when you need Thai and when sports massage.",
      "Ikkala massaj turi ham mushaklar va bo'g'imlar bilan ishlaydi, lekin har xil tarzda. Tailand massaji qachon va sport massaji qachon kerakligini ko'rib chiqamiz.",
      undefined, undefined, undefined, undefined, undefined,
      "两种按摩都作用于肌肉和关节，但方式不同。我们解释什么时候需要泰式按摩，什么时候需要运动按摩。",
      "Ambos tipos de masaje trabajan músculos y articulaciones pero de manera diferente. Explicamos cuándo necesitas el tailandés y cuándo el deportivo.",
      "Ҳарду навъи массаж бо мушакҳо ва буғумҳо кор мекунанд, аммо ба тарзи гуногун. Мо шарҳ медиҳем, кай тайландӣ ва кай варзишӣ лозим аст."
    ),
    body: r(
      `Тайский массаж и спортивный — это две абсолютно разные философии работы с телом, которые часто путают. Оба воздействуют на мышцы и суставы, оба помогают при болях. Но цели, техники и ощущения принципиально отличаются.

Тайский массаж — это древняя практика, которой более 2500 лет. Он проводится на специальном матрасе без масел, в одежде. Мастер не просто разминает мышцы — он работает с энергетическими линиями тела (сен-линиями), применяет пассивные растяжки и давление акупрессурных точек. Результат: полное расслабление, улучшение гибкости и ощущение «обновлённости» всего тела. Идеально после стресса, долгой поездки или просто как профилактика.

Спортивный массаж — сугубо функциональная техника. Его задача — подготовить мышцы к нагрузке или ускорить восстановление после неё. Мастер работает с конкретными группами мышц, задействованными в вашем виде активности, снимает крепатуру и улучшает кровоснабжение в зонах микронадрывов. В Silver Rain спортивный массаж часто берут бегуны, велосипедисты и те, кто активно занимается в зале.

Наш совет: если вы пришли «просто расслабиться и восстановить гибкость» — берите тайский (60 или 90 минут). Если у вас болят конкретные мышцы после тренировки или вы готовитесь к соревнованиям — спортивный. Если не уверены — запишитесь на консультацию к Алексею, он поможет определиться за 5 минут.`,
      `Thai massage and sports massage are two completely different philosophies of working with the body that are often confused. Both affect muscles and joints, both help with pain. But the goals, techniques and sensations are fundamentally different.

Thai massage is an ancient practice over 2500 years old. It is performed on a special mat without oils, fully clothed. The therapist does not simply knead muscles — they work with the body's energy lines (sen lines), applying passive stretches and acupressure point pressure. The result: complete relaxation, improved flexibility and a feeling of "renewal" throughout the body. Ideal after stress, a long journey or simply as prevention.

Sports massage is a purely functional technique. Its purpose is to prepare muscles for exertion or accelerate recovery afterwards. The therapist works on specific muscle groups engaged in your type of activity, relieves soreness and improves blood supply to zones of micro-tears. At Silver Rain, sports massage is often chosen by runners, cyclists and active gym-goers.

Our advice: if you come to "simply relax and restore flexibility" — choose Thai (60 or 90 minutes). If specific muscles ache after training or you are preparing for competition — choose sports massage. If you are unsure — book a consultation with Alexei; he will help you decide in 5 minutes.`,
      `Tailand massaji va sport massaji — ko'pincha chalkashtirib yuboriluvchi tanani bilan ishlashning ikkita mutlaqo boshqa falsafasi. Ikkalasi ham mushaklar va bo'g'imlarga ta'sir qiladi, ikkalasi ham og'riqda yordam beradi. Lekin maqsadlar, texnikalar va his-tuyg'ular tubdan farq qiladi.

Tailand massaji — 2500 yildan ortiq tarixga ega qadimiy amaliyot. U yog'siz, kiyimda maxsus to'shak ustida o'tkaziladi. Usta nafaqat mushaklarni uqalaydi — u tananing energetik chiziqlari (sen-chiziqlar) bilan ishlaydi. Natija: to'liq bo'shashish, egiluvchanlikning yaxshilanishi va butun tananing "yangilanish" hissi.

Sport massaji — sof funktsional texnika. Uning vazifasi — mushaklarni yuklamaga tayyorlash yoki undan keyin tiklanishni tezlashtirish. Silver Rain'da sport massajini yuguruvchilar, velosipedchilar va sport zalida faol shug'ullanuvchilar ko'pincha qabul qilishadi.`
    ),
    author: "Алексей Смирнов",
    date: "2025-01-25",
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    readTime: r("6 мин","6 min","6 daq","6 мин","6 мүн","6 dak","6 dəq","6 хв"),
    image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80",
  },
  {
    slug: "germaine-de-capuccini",
    title: r("Почему мы выбрали Germaine de Capuccini","Why We Chose Germaine de Capuccini","Nima uchun biz Germaine de Capuccini ni tanladik","Неліктен біз Germaine de Capuccini таңдадық","Эмне үчүн биз Germaine de Capuccini тандадык","Neden Germaine de Capuccini'yi Seçtik","Niyə Germaine de Capuccini-ni Seçdik","Чому ми обрали Germaine de Capuccini","为什么我们选择了Germaine de Capuccini","Por qué elegimos Germaine de Capuccini","Чаро мо Germaine de Capuccini ро интихоб кардем"),
    excerpt: r(
      "За каждым нашим ритуалом стоит испанская косметика с 60-летней историей. Рассказываем, почему профессиональная косметика меняет результат процедуры в разы.",
      "Behind every ritual of ours stands Spanish cosmetics with a 60-year history. We explain why professional cosmetics multiplies procedure results.",
      "Har bir ritualimiz ortida 60 yillik tarixga ega ispan kosmetikasi turadi. Nima uchun professional kosmetika protsedura natijasini bir necha baravar oshirishini tushuntiramiz.",
      undefined, undefined, undefined, undefined, undefined,
      "我们每一个仪式背后都有拥有60年历史的西班牙化妆品。我们解释为什么专业化妆品能成倍提升疗程效果。",
      "Detrás de cada ritual nuestro hay cosmética española con 60 años de historia. Explicamos por qué la cosmética profesional multiplica los resultados del procedimiento.",
      "Дар паси ҳар як ритуали мо косметикаи испании бо таърихи 60-сола меистад. Мо шарҳ медиҳем, чаро косметикаи касбӣ натиҷаи расмиётро чандин маротиба зиёд мекунад."
    ),
    body: r(
      `Когда Silver Rain только открывался, мы стояли перед выбором: использовать локальные бюджетные масла и кремы или инвестировать в профессиональную линейку мирового уровня. Мы выбрали Germaine de Capuccini — и это решение определило всё, что мы делаем сегодня.

Germaine de Capuccini — испанский бренд с историей с 1964 года. Он создавался для профессионального спа-применения, а не для полок супермаркетов. Это значит, что концентрация активных ингредиентов в продуктах в разы выше, чем в косметике для домашнего использования. Масло купуасу, которое мы используем в ритуале Amazonian Discovery — содержит до 40% незаменимых жирных кислот и проникает в дерму на глубину, недоступную обычным маслам.

Другой пример — линейка TimExpert Rides C+ для антивозрастных процедур. Её активный комплекс включает витамин С в стабилизированной форме, который работает как антиоксидант и стимулирует выработку коллагена. Эффект виден уже после первого применения: кожа выглядит более светлой и упругой.

Выбор профессиональной косметики — это не статус. Это ответственность перед гостями. Мы не можем предлагать процедуры с клинически доказанным результатом, используя случайные ингредиенты. Каждый продукт Germaine de Capuccini прошёл дерматологическое тестирование и сертификацию в ЕС. Именно поэтому наши гости видят реальный, измеримый результат — а не просто приятные ощущения во время процедуры.`,
      `When Silver Rain was first opening, we faced a choice: use local budget oils and creams, or invest in a world-class professional line. We chose Germaine de Capuccini — and that decision defined everything we do today.

Germaine de Capuccini is a Spanish brand with a history dating to 1964. It was created for professional spa application, not supermarket shelves. This means the concentration of active ingredients in its products is many times higher than in home-use cosmetics. The cupuaçu butter we use in the Amazonian Discovery ritual contains up to 40% essential fatty acids and penetrates the dermis to a depth inaccessible to ordinary oils.

Another example is the TimExpert Rides C+ line for anti-ageing procedures. Its active complex includes vitamin C in stabilised form, which acts as an antioxidant and stimulates collagen production. The effect is visible after the first application: skin looks brighter and firmer.

Choosing professional cosmetics is not about status. It is a responsibility to our guests. We cannot offer procedures with clinically proven results using random ingredients. Every Germaine de Capuccini product has passed dermatological testing and EU certification. This is why our guests see real, measurable results — not just pleasant sensations during the procedure.`,
      `Silver Rain endigina ochilayotganda biz tanlov oldida turdik: mahalliy byudjet moylar va kremlardan foydalanish yoki jahon darajasidagi professional seriyaga investitsiya qilish. Biz Germaine de Capuccini ni tanladik — va bu qaror bugun qiladigan hamma narsani belgilab berdi.

Germaine de Capuccini — 1964 yildan beri tarixi bo'lgan ispan brendi. U supermarket javonlari uchun emas, professional spa qo'llanishi uchun yaratilgan. Bu mahsulotlardagi aktiv ingredientlar konsentratsiyasi uy kosmetikasiga qaraganda bir necha barobar yuqori ekanligini anglatadi.

Har bir Germaine de Capuccini mahsuloti dermatologik testdan o'tgan va ES sertifikatiga ega. Shuning uchun mehmonlarimiz protsedura davomida shunchaki yoqimli his-tuyg'u emas, balki haqiqiy, o'lchanadigan natijani ko'rishadi.`
    ),
    author: "Нилуфар Каримова",
    date: "2025-03-05",
    category: r("Спа","Spa","Spa","Спа","Спа","Spa","Spa","Спа","水疗","Spa","Спа"),
    readTime: r("6 мин","6 min","6 daq","6 мин","6 мүн","6 dak","6 dəq","6 хв"),
    image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=80",
  },
  {
    slug: "how-often-spa",
    title: r("Как часто ходить в спа: мнение врача","How Often to Visit the Spa: A Doctor's Opinion","Spaga qanchalik tez-tez borish kerak: shifokor fikri","Спаға қаншалықты жиі бару керек: дәрігер пікірі","Спага канчалык тез баруу керек: дарыгердин пикири","Spa'ya Ne Sıklıkta Gidilmeli: Bir Doktorun Görüşü","Spaya Nə Qədər Tez-tez Getmək Lazımdır: Həkimin Rəyi","Як часто відвідувати спа: думка лікаря","多久去一次水疗：医生的意见","¿Con qué frecuencia ir al spa? Opinión médica","Чанд маротиба ба спа рафтан лозим аст: назари духтур"),
    excerpt: r(
      "Один раз в месяц или каждую неделю? Нилуфар Каримова объясняет оптимальную частоту спа-процедур для разных целей.",
      "Once a month or every week? Nilufar Karimova explains the optimal frequency of spa treatments for different goals.",
      "Oyda bir marta yoki har hafta? Nilufar Karimova turli maqsadlar uchun spa protseduralarining optimal chastotasini tushuntiradi.",
      undefined, undefined, undefined, undefined, undefined,
      "每月一次还是每周一次？Nilufar Karimova解释不同目标下水疗程序的最佳频率。",
      "¿Una vez al mes o cada semana? Nilufar Karimova explica la frecuencia óptima de tratamientos spa para diferentes objetivos.",
      "Як дар як моҳ ё ҳар ҳафта? Нилуфар Каримова басомади оптималии расмиётҳои спаро барои мақсадҳои гуногун шарҳ медиҳад."
    ),
    body: r(
      `Меня часто спрашивают: «Нилуфар, как часто мне нужно приходить?» Честный ответ: это зависит от вашей цели. Спа — это не разовая процедура и не роскошь «по праздникам». Это инструмент, эффективность которого напрямую связана с регулярностью применения.

Если ваша цель — расслабление и профилактика стресса, оптимальная частота — 1–2 раза в месяц. Именно столько нужно, чтобы поддерживать нервную систему в тонусе и не допускать накопления хронического напряжения. Многие наши постоянные гости приходят строго раз в две недели — это их личная «перезагрузка».

Если цель — работа с конкретной проблемой (целлюлит, отёки, хронические боли), нужен курс: обычно 8–10 сеансов с интервалом раз в неделю или раз в 5 дней. Это стандартный протокол, которому следуют все профессиональные спа-центры. Разовые визиты в этом случае дадут временный эффект, но не устранят причину.

Если вы приходите впервые — начните с одной процедуры и посмотрите на реакцию тела. Некоторые люди после первого сеанса глубокого массажа или прессотерапии чувствуют лёгкую усталость: это нормальная детокс-реакция, которая проходит за 24 часа. После второго визита организм уже знает, чего ожидать, и реагирует иначе — появляется тот самый эффект «стала легче».

И последнее: нет «слишком часто» для спа-процедур при условии, что нет противопоказаний. Ежедневный сеанс прессотерапии или посещение акватермальной зоны абсолютно безопасны. Это не медицинское вмешательство — это уход за телом.`,
      `I am often asked: "Nilufar, how often do I need to come?" The honest answer: it depends on your goal. Spa is not a one-off procedure or a luxury "for holidays." It is a tool whose effectiveness is directly linked to regularity of use.

If your goal is relaxation and stress prevention, the optimal frequency is 1–2 times a month. That is enough to keep the nervous system toned and prevent the build-up of chronic tension. Many of our regular guests come precisely once a fortnight — it is their personal "reset."

If the goal is working on a specific problem (cellulite, swelling, chronic pain), you need a course: usually 8–10 sessions at weekly or 5-day intervals. This is the standard protocol followed by all professional spa centres. Single visits will give a temporary effect in this case but will not address the cause.

If you are coming for the first time — start with one procedure and observe your body's response. Some people after the first session of deep massage or pressotherapy feel mild fatigue: this is a normal detox response that passes within 24 hours. After the second visit the body already knows what to expect and responds differently — that "feeling lighter" effect appears.

And finally: there is no "too often" for spa procedures provided there are no contraindications. A daily pressotherapy session or aquathermal zone visit is completely safe. This is not a medical intervention — it is body care.`,
      `Meni ko'pincha so'rashadi: "Nilufar, qanchalik tez-tez kelishim kerak?" Halol javob: bu sizning maqsadingizga bog'liq. Spa — bu bir martalik protsedura yoki "bayramlar uchun" hashamat emas. Bu samaradorligi to'g'ridan-to'g'ri muntazam qo'llanish bilan bog'liq bo'lgan vosita.

Agar maqsadingiz bo'shashish va stress profilaktikasi bo'lsa, optimal chastota — oyda 1–2 marta. Ko'pgina doimiy mehmonlarimiz har ikki haftada bir marta kelishadi — bu ularning shaxsiy "qayta yuklanishi."

Agar maqsad muayyan muammo bilan ishlash bo'lsa (tsellyulit, shish, surunkali og'riqlar), kurs kerak: odatda haftalik yoki 5 kunlik oraliqda 8–10 seans. Birinchi marta kelayotgan bo'lsangiz — bir protseduradan boshlang va tanangizning reaktsiyasini kuzating. Har qanday maqsad uchun "juda tez-tez" degan narsa yo'q — bu tibbiy aralashuv emas, tana parvarishi.`
    ),
    author: "Нилуфар Каримова",
    date: "2025-03-20",
    category: r("Спа","Spa","Spa","Спа","Спа","Spa","Spa","Спа","水疗","Spa","Спа"),
    readTime: r("7 мин","7 min","7 daq","7 мин","7 мүн","7 dak","7 dəq","7 хв"),
    image: "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=80",
  },
  {
    slug: "mens-spa",
    title: r("Мужской спа: почему стереотипы пора отбросить","Men's Spa: Why It's Time to Drop the Stereotypes","Erkaklar spasi: nima uchun stereotiplarni tashlash vaqti keldi","Ерлер спасы: стереотиптерді тастау уақыты неліктен","Эркектер спасы: стереотиптерди таштоо убактысы келди","Erkek Spa'sı: Klişelerden Neden Vazgeçme Zamanı","Kişi Spası: Stereotipləri Atmağın Vaxtı Çatıb","Чоловічий спа: чому настав час відкинути стереотипи","男士水疗：是时候抛弃刻板印象了","Spa para hombres: por qué es hora de dejar los estereotipos","Спа барои мардон: вақти партофтани стереотипҳо расид"),
    excerpt: r(
      "30% наших гостей — мужчины. Рассказываем, какие процедуры особенно популярны и почему спа подходит не только для женщин.",
      "30% of our guests are men. We explain which procedures are especially popular and why spa is not just for women.",
      "Mehmonlarimizning 30 foizi erkaklar. Qaysi protseduralar ayniqsa mashhur ekanligini va nima uchun spa faqat ayollar uchun emas ekanligini tushuntiramiz.",
      undefined, undefined, undefined, undefined, undefined,
      "我们30%的客人是男性。我们解释哪些程序特别受欢迎，以及为什么水疗不只是为女性准备的。",
      "El 30% de nuestros huéspedes son hombres. Explicamos qué procedimientos son especialmente populares y por qué el spa no es solo para mujeres.",
      "30% аз меҳмонони мо мардон мебошанд. Мо шарҳ медиҳем, кадом расмиётҳо махсусан машҳур аст ва чаро спа танҳо барои занон нест."
    ),
    body: r(
      `Когда мы только открывались, мужчины составляли около 15% от нашей гостевой базы. Сегодня их доля — 30%, и она продолжает расти. Почему? Потому что мужчины начали воспринимать уход за телом не как слабость, а как инвестицию в продуктивность и здоровье.

Самые популярные процедуры у мужчин в Silver Rain: глубокотканный массаж (особенно для тех, кто занимается спортом или проводит много времени за рулём), прессотерапия после командировок и перелётов, и — неожиданно — Rituals of Hamman. Последний особенно востребован: это традиционный хаммам с пилингом и горячим массажем, который по ощущениям описывают как «сауна на максимуме».

Мы специально разрабатывали программы с учётом мужской физиологии: более глубокое давление при массаже, более высокая температура в термальных процедурах, более интенсивный скраб. Мастер Алексей Смирнов специализируется на работе с мужчинами-спортсменами и регулярно проходит сертификацию по спортивному восстановлению.

Частый вопрос: «А это не будет выглядеть странно?» Нет. В Silver Rain регулярно приходят пары, группы коллег и мужчины-одиночки. Атмосфера у нас деловая и уважительная. Мы не «розовый спа» — мы профессиональный центр здоровья, где результат важнее антуража. Запишитесь на пробный сеанс — первая консультация бесплатна.`,
      `When we first opened, men accounted for about 15% of our guest base. Today their share is 30% and continues to grow. Why? Because men have begun to perceive body care not as a weakness but as an investment in productivity and health.

The most popular procedures among men at Silver Rain: deep tissue massage (especially for those who play sport or spend a lot of time driving), pressotherapy after business trips and flights, and — unexpectedly — Rituals of Hamman. The latter is particularly in demand: it is a traditional hammam with peeling and hot massage, described in terms of sensation as "sauna at maximum."

We specifically developed programmes taking male physiology into account: deeper pressure during massage, higher temperature in thermal procedures, more intensive scrub. Therapist Alexei Smirnov specialises in working with male athletes and regularly undergoes sports recovery certification.

A common question: "Won't that look strange?" No. At Silver Rain couples, groups of colleagues and solo men regularly attend. The atmosphere is businesslike and respectful. We are not a "pink spa" — we are a professional health centre where results matter more than décor. Book a trial session — the first consultation is free.`,
      `Birinchi ochilganimizda erkaklar mehmon bazamizning taxminan 15 foizini tashkil etardi. Bugun ularning ulushi — 30 foiz va o'sishda davom etmoqda. Nima uchun? Chunki erkaklar tana parvarishini zaiflik sifatida emas, balki samaradorlik va sog'liqqa investitsiya sifatida idrok eta boshladi.

Silver Rain'da erkaklarda eng mashhur protseduralar: chuqur to'qima massaji, pressoterapiya va — kutilmaganda — Rituals of Hamman. Oxirgisi ayniqsa talab qilinadi: pilinglar va issiq massaj bilan an'anaviy hamom, his-tuyg'ular jihatidan "maksimal saunani" eslatadi.

Biz maxsus dasturlarni erkaklar fiziologiyasini hisobga olgan holda ishlab chiqdik: massajda chuqurroq bosim, issiqlik protseduralarida yuqoriroq harorat. Birinchi konsultatsiya bepul — sinov seansiga yoziling.`
    ),
    author: "Алексей Смирнов",
    date: "2025-04-02",
    category: r("Массаж","Massage","Massaj","Массаж","Массаж","Masaj","Masaj","Масаж","按摩","Masaje","Массаж"),
    readTime: r("5 мин","5 min","5 daq","5 мин","5 мүн","5 dak","5 dəq","5 хв"),
    image: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=80",
  },
];

export const STATS = [
  { value: "20 000+", label: r("довольных гостей","happy guests","mamnun mehmonlar","қанағаттанған қонақтар","канааттанган коноктор","memnun misafir","məmnun qonaq","задоволених гостей") },
  { value: "20+", label: r("видов процедур","procedure types","protsedura turlari","процедура түрлері","процедура түрлөрү","prosedür türü","prosedur növü","видів процедур") },
  { value: "15", label: r("лет на рынке","years on market","yil bozorda","жыл нарықта","жыл рынокта","yıldır piyasada","ildən bəri bazarda","роки на ринку") },
  { value: "30", label: r("мастеров","masters","mutaxassis","шебер","устат","uzman","usta","майстрів") },
];

export const BRANCHES = [
  {
    id: "silver-rain",
    name: "Silver Rain",
    address: r(
      "г. Ташкент, ул. Амира Темура, 107Б (Yunusabad Residence)",
      "Tashkent, Amir Temur str. 107B (Yunusabad Residence)",
      "Toshkent sh., Amir Temur ko'ch., 107B (Yunusabad Residence)"
    ),
    landmark: r("Ориентир: рядом с посольством США","Landmark: near US Embassy","Mo'ljal: Amerika elchixonasi yaqinida"),
    phone: "+998 55 518 00 77",
    hours: r("Ежедневно: 11:00–23:00","Daily: 11:00–23:00","Har kuni: 11:00–23:00"),
    lat: 41.369545,
    lng: 69.273415,
    telegram: "https://t.me/silverrain_uz",
    whatsapp: "https://wa.me/998555180077",
    photos: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80",
      "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80",
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80",
    ],
  },
  {
    id: "silver-rain-bali",
    name: "Silver Rain Bali",
    address: r(
      "г. Ташкент, Юнусабадский р-н, пр. Амира Темура, 95А",
      "Tashkent, Yunusabad district, Amir Temur Avenue, 95A",
      "Toshkent sh., Yunusobod tumani, Amir Temur shoh ko'ch., 95A"
    ),
    landmark: r("Ориентир: у моста рядом со зданием ЦА НБУ","Landmark: near the bridge by the Central NBU building","Mo'ljal: Markaziy NBU binosiga yaqin ko'prik yonida"),
    phone: "+998 99 789 49 99",
    hours: r("Ежедневно: 11:00–23:00","Daily: 11:00–23:00","Har kuni: 11:00–23:00"),
    lat: 41.332547,
    lng: 69.283693,
    telegram: "https://t.me/silverrain_bali",
    whatsapp: "https://wa.me/998997894999",
    photos: [
      "https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&q=80",
      "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
      "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&q=80",
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80",
    ],
  },
  {
    id: "silver-rain-ayol",
    name: "Silver Rain Ayol",
    address: r(
      "г. Ташкент, ул. Буюк Ипак Йули, 294",
      "Tashkent, Buyuk Ipak Yuli St., 294",
      "Toshkent sh., Buyuk Ipak Yo'li ko'ch., 294"
    ),
    landmark: r("Только для женщин","Women only","Faqat ayollar uchun"),
    phone: "+998 55 501 05 01",
    hours: r("Ежедневно: 11:00–23:00","Daily: 11:00–23:00","Har kuni: 11:00–23:00"),
    lat: 41.340939,
    lng: 69.359894,
    telegram: "https://t.me/silverrain_ayol",
    whatsapp: "https://wa.me/998555010501",
    photos: [
      "https://images.unsplash.com/photo-1559599101-f09722fb4948?w=800&q=80",
      "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
      "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80",
      "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80",
    ],
  },
];
