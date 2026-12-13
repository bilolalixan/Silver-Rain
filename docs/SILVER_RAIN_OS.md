# Silver Rain OS

Ichki dastur (ERP) — bron, lidlar va kassa. Sayt bilan bitta Next.js ilovada,
lekin alohida manzilda: **/app**. Sayt sahifalariga tegmaydi: /app so'rovlari
proxy'da alohida yo'ldan o'tadi va qidiruv tizimlaridan yopiq (noindex).

Reja: Claude Doc "Silver Rain OS — reja".

## Holat

Bu branch (`claude/silver-rain-os`) main'ga qo'shilmagan. Bazaga migratsiyalar
hali qo'llanmagan — ular `supabase/os-migrations/` papkasida, hech bir vosita
ularni o'zi qo'llamasligi uchun `supabase/migrations/` dan tashqarida.

## Ishga tushirish tartibi (egasi roziligidan keyin)

1. Supabase SQL Editor'da `supabase/os-migrations/` fayllarini tartib bilan
   (01, 02, ...) ishga tushiring. Hammasi qayta ishga tushirilsa ham xavfsiz.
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
Keyingi qadamlarda qo'shiladiganlar shu yerda yoziladi.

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
