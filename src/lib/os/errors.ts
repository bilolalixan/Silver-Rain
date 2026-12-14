// Database error codes raised by the OS functions → words for staff.
const MESSAGES: Record<string, string> = {
  forbidden: "Bu amal uchun ruxsatingiz yo'q.",
  slot_taken: "Bu vaqtda xona yoki mutaxassis band. Boshqa vaqt yoki xonani tanlang.",
  bad_phone: "Telefon raqami noto'g'ri.",
  bad_duration: "Davomiylikni kiriting.",
  reason_required: "Sababini yozing.",
  note_required: "Kassada farq bor: izohga sababini yozing.",
  not_found: "Yozuv topilmadi.",
  no_open_shift: "Avval kassa smenasini oching.",
  shift_already_open: "Bu filialda smena allaqachon ochiq.",
  shift_not_open: "Smena ochiq emas.",
  refund_needs_manager: "Pulni qaytarishni faqat menejer yoki ega qila oladi.",
  bad_amount: "Summani to'g'ri kiriting.",
  already_exists: "Bunday nom bilan yozuv allaqachon bor.",
  booking_not_in_branch: "Tanlangan zona bu filialga tegishli emas.",
  bad_kind: "Turini tanlang.",
  sessions_required: "Bu abonementga seanslar soni yozilmagan. Mahsulotlar bo'limida kiriting.",
  subscription_not_active: "Abonement faol emas: muddati o'tgan, seanslar tugagan yoki to'xtatilgan.",
  already_used: "Bu bron uchun shu abonementdan seans allaqachon yechilgan.",
  booking_closed: "Bekor qilingan yoki kelmagan bronga seans yechib bo'lmaydi.",
};

export function osError(err: { message?: string } | null | undefined): string {
  const msg = err?.message ?? "";
  for (const [code, text] of Object.entries(MESSAGES)) if (msg.includes(code)) return text;
  return "Saqlanmadi. Qayta urinib ko'ring.";
}

/** "1 250 000" or "1250000" → 1250000 */
export function parseSom(v: FormDataEntryValue | null): number {
  return Number(String(v ?? "").replace(/[^\d]/g, "")) || 0;
}
