# Silver Rain OS

Ichki dastur (ERP) — bron, lidlar va kassa. Sayt bilan bitta Next.js ilovada,
lekin alohida manzilda: **/app**. Sayt sahifalariga tegmaydi: /app so'rovlari
proxy'da alohida yo'ldan o'tadi va qidiruv tizimlaridan yopiq (noindex).

Reja: Claude Doc "Silver Rain OS — reja".

## Holat

Bu branch (`claude/silver-rain-os`) main'ga qo'shilmagan. Migratsiyalar
`supabase/os-migrations/` papkasida (hech bir vosita ularni o'zi qo'llamasligi
uchun `supabase/migrations/` dan tashqarida).

14-dekabr: 00–05 migratsiyalar egasi roziligi bilan jonli Supabase'ga qo'llandi
(os_00 … os_05 nomlari bilan). Undan oldingi bronlar nusxasi `os_backup`
sxemasida turibdi (API orqali ko'rinmaydi).

## Ishga tushirish tartibi (egasi roziligidan keyin)

1. ~~Migratsiyalarni qo'llash~~ — 14-dekabrda qilingan.
2. Supabase → Authentication → Sign In / Providers: **Allow new users to sign up**
   ni o'chiring. Xodimlar faqat OS ichidagi "Xodimlar" sahifasidan qo'shiladi.
3. Birinchi egani yarating: Authentication → Users → Add user (email + parol),
   so'ng SQL Editor'da:

   ```sql
   insert into public.staff (id, full_name)
   select id, 'Ega ismi' from auth.users where email = 'ega@example.com';
   insert into public.staff_roles (staff_id, role, branch_id)
   select id, 'owner', null from auth.users where email = 'ega@example.com';
   ```

4. https://silverrain.asia/app ga kiring. Qolgan xodimlarni "Xodimlar" sahifasida qo'shing.

## Kerakli muhit o'zgaruvchilari

Saytdagilar yetadi: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
OS uchun qo'shimcha (Vercel → Settings → Environment Variables):

| O'zgaruvchi | Nima uchun |
| --- | --- |
| `CRON_SECRET` | Vercel Cron so'rovlarini tekshirish (kechki hisobot, javobsiz lid ogohlantirishi). Bo'lmasa ikkalasi ham o'chiq. |
| `OS_REPORT_CHAT_ID` | Egaga kechki hisobot boradigan Telegram chat (har kuni 23:30). |
| `OS_ALERT_CHAT_ID` | 15 daqiqa javobsiz qolgan lidlar haqida xabar boradigan chat. Bo'lmasa `TELEGRAM_CHAT_ID` ishlatiladi. |
| `OS_LEADS_WEBHOOK_SECRET` | `/api/os/leads` ga lid yuboradigan ilovalar (ChatPlace, bot) uchun maxfiy kalit. Bo'lmasa bu manzil o'chiq. |

## Vercel Cron (`vercel.json`)

- `/api/os/cron/leads` — har 5 daqiqada, bitta kichik SQL chaqiruvi.
- `/api/os/cron/nightly` — har kuni 18:30 UTC (Toshkentda 23:30).

Cron faqat production'da ishlaydi, ya'ni bu branch main'ga qo'shilgandan keyin.

## Lid webhook'i

```
POST https://silverrain.asia/api/os/leads
Authorization: Bearer <OS_LEADS_WEBHOOK_SECRET>
Content-Type: application/json

{"source": "instagram", "name": "Dilnoza", "phone": "+998901234567",
 "message": "VIP zona narxi?", "channel_ref": "ig-chat-123", "branch": "silver-rain-bali"}
```

## Sahifalar

| Manzil | Kim uchun | Nima |
| --- | --- | --- |
| /app | hamma | Bugungi tushum, bronlar, javobsiz lidlar, filiallar jadvali |
| /app/bronlar | admin, operator, menejer | Kun kalendari (xona ustunlari), yangi bron, holatlar |
| /app/lidlar | admin, operator, menejer | Hamma lidlar, javobsizlar, qo'ng'iroqni yozish |
| /app/kassa | admin, menejer, buxgalter | Smena, to'lov, xarajat, smenani yopish |
| /app/xodimlar | ega, HR | Login, rol va filial berish |
| /app/sozlamalar | ega, menejer | Filial xonalari |

## Rollar

| Rol | Ko'radi |
| --- | --- |
| owner (Ega) | Hamma filial, hamma bo'lim |
| manager | O'z filiali: bron, lid, mijoz, kassa, xarajat |
| admin (resepshn) | O'z filiali: bron, lid, mijoz, kassa smenasi |
| operator | Bron, lid, mijoz; pul yo'q |
| specialist | O'z grafigi (keyingi bosqich) |
| accountant | Kassa, moliya, hisobotlar; mijoz kontakti yo'q |
| hr | Xodimlar |
| storekeeper | Ombor (keyingi bosqich) |

Ruxsatlar bazadagi `role_permissions` jadvalida (rol × bo'lim × amal) va har
jadvalning Row Level Security qoidalari shu jadvalga tayanadi.
