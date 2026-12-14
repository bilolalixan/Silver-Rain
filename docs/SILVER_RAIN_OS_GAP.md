# Silver Rain OS — hozirgi tizim bilan farqlar (14-dekabr)

Asos: Silver Rain hozir ishlatayotgan bron tizimining 7 ta skrinshoti (egasida qisman ruxsat bor).

## 1. Hozirgi tizimda bor, bizda hali yo'q

| Nima | Hozirgi tizimda | Bizda | Qaror |
|---|---|---|---|
| Kalendar | Kun / hafta, xonalar ustun, 30 daq. to'r, 24 soat, chapda oy kalendari | Faqat kun, 10:00–24:00, 1 soatlik to'r | Qayta quriladi (2-qadam) |
| Bo'sh joyga bosib bron | Bor | Yo'q | Sudrab yoki bosib yangi bron (2-qadam) |
| Bron paneli | O'ng tomonda: holat tugmalari, admin, sana/vaqt/davomiylik, resurs, izoh, xizmatlar × narx, to'lov holati, tarix | Kartochkada tugmalar | Yon panel (3-qadam) |
| Xizmat qatorlari | Paket + qo'shimcha mehmon ×2 + tungi to'lov + jarima, har biri narx bilan | Bitta "xizmat" matni va umumiy summa | `booking_items` jadvali kerak (baza o'zgarishi, ruxsat bilan) |
| Bronni ko'chirish | Vaqt/xonani o'zgartirish | Faqat holat | `os_update_booking` funksiyasi kerak (baza o'zgarishi) |
| Mijoz kartasi | WhatsApp/Telegram, tashriflar tarixi, "yangi mijoz", izoh, qo'shimcha telefon, tarmoq bo'yicha statistika (oxirgi tashrif, tashriflar, sotilgan, to'langan, balans), sodiqlik | Yo'q | Mijoz kartasi (4-qadam); izoh va qo'shimcha telefon uchun baza o'zgarishi |
| Mijozlar bazasi | Qidiruv (ism, telefon, email, karta), segmentlar (yangi, qayta keluvchi, yo'qolgan, abonement tugayapti), filtrlar, 25 tadan sahifalar, Excel | Yo'q | Mijozlar sahifasi (4-qadam), Excel eksport keyin |
| Bildirishnomalar | "Yangi yozuv" ro'yxati, soni, "hammasini o'qish" | Yo'q | Qo'ng'iroqcha paneli (5-qadam), o'qilganlik cookie'da |
| Filial tanlash | Yuqori chapda tarmoq nomi | Menyu o'rtasida | Sarlavhada almashtirgich, "Barcha filiallar", "Filial qo'shish" (1-qadam) |
| Zichlik | Ixcham, kichik shrift | O'rtacha, katta | Ixcham standart o'lcham (1-qadam) |
| Ombor, tex. kartalar, sarf | Bor | Yo'q | Keyingi bosqich (rejadagi Ombor moduli) |
| Sodiqlik, abonement | Bor | Yo'q | Keyingi bosqich |
| Onlayn yozuv havolalari | Bor | Sayt formasi bor | Sayt formasi qoladi |

## 2. Bizda bor, hozirgi tizimda yo'q (yoki ko'rinmadi)

- Lidlar: sayt, Telegram, Instagram, qo'ng'iroq bitta ro'yxatda; 15 daqiqa javobsiz ogohlantirish.
- Kassa smenasi: ochish/yopish, kutilgan va sanalgan naqd farqi, xarajatlar.
- Kunlik hisobot Telegramga, filiallar bo'yicha bosh sahifa.
- Rollar: har bir xodim faqat o'z filiali va o'z bo'limlarini ko'radi.
- Xona va mutaxassis band bo'lsa, tizim ikkinchi bronni saqlamaydi (15 daq. tozalash vaqti bilan).

## 3. Yaxshilangan UX oqimlari

1. **Qo'ng'iroq keldi → bron:** kalendarda bo'sh katakni bosish/sudrash → o'ng panel ochiladi, telefon yozilganda mijoz topiladi (yangi/qayta keluvchi belgisi, oxirgi tashrif), xizmat tanlanadi, narx o'zi qo'shiladi, saqlash.
2. **Mijoz keldi:** blokni bosish → panelda "Keldi" → xizmat tugadi → "To'lov" (qoldiq summa o'zi yoziladi) → yakunlandi.
3. **Saytdan so'rov:** qo'ng'iroqcha soni oshadi → bosish → bron paneli → xona berish va tasdiqlash.
4. **Filial:** sarlavhadagi nomni bosish → filial yoki "Barcha filiallar"; ega "Filial qo'shish" orqali yangi filial ochadi (saytda yashirin holda).

## 4. Qadamlar

1. Ixcham o'lcham, sarlavhadagi filial almashtirgich, bildirishnomalar.
2. Kalendar: kun/hafta, oy kalendari, 30 daq. to'r, xonalar ustun, bosib/sudrab yangi bron.
3. Bron paneli: holatlar, ma'lumotlar, to'lovlar, mijoz kartasi.
4. Mijozlar bazasi va mijoz kartasi.
5. Baza o'zgarishi 06 (egasining roziligi bilan): xizmat qatorlari, bronni ko'chirish/tahrirlash, filial qo'shish, mijoz izohi va qo'shimcha telefon.
