// Single source of truth สำหรับข้อมูลบริษัทและสีของเอกสาร (ใบเสร็จ/ใบแจ้งหนี้/ใบเสนอราคา)
// อย่า hardcode ข้อมูลเหล่านี้ซ้ำในแต่ละหน้า — import จากที่นี่เสมอ

/** ข้อมูลผู้ออกเอกสาร (บริษัท) */
export const COMPANY = {
  name: "STACKA7",
  subname: "สแตคก้าเซเว่น",
  tagline: "รับออกแบบและพัฒนาเว็บไซต์ · เว็บแอปพลิเคชัน · ระบบซอฟต์แวร์",
  dev: "เก๊า",
  role: "Developer",
  email: "support@stacka7.com",
  website: "stacka7.com",
} as const;

// ── สีแบรนด์สำหรับเอกสารตระกูลใบเสร็จ (ส้ม → ชมพู ตามโลโก้) ──
export const DOC_INK = "#16181d";
export const DOC_ORANGE = "#ff6a1a";
export const DOC_MAGENTA = "#ff2e63";
export const DOC_GRADIENT = `linear-gradient(90deg, ${DOC_ORANGE} 0%, ${DOC_MAGENTA} 100%)`;

/** className ของ label เล็กตัวพิมพ์ใหญ่ในเอกสาร */
export const DOC_LABEL_CLS = "text-[12px] font-semibold uppercase tracking-[0.18em] text-zinc-400";

/** รหัสแผน 2 งวด 40/60 — เป็นรหัส ไม่ใช่จำนวนงวด (จำนวนงวดใช้ planPhaseCount) */
export const PAYMENT_PLAN_40_60 = 240;

/** แผนการชำระเงินตามรหัสแผน (ค่าใน paymentPhases) — ใช้แสดงในเงื่อนไขใบเสนอราคา/ใบแจ้งหนี้ ก่อนมีการรับเงินจริง */
export const PAYMENT_PHASE_PLANS: Record<number, Array<{ pct: number; sub: string }>> = {
  1: [{ pct: 100, sub: "ก่อนเริ่มงาน" }],
  2: [{ pct: 50, sub: "ก่อนเริ่มงาน" }, { pct: 50, sub: "ปิดโครงการ" }],
  [PAYMENT_PLAN_40_60]: [{ pct: 40, sub: "ก่อนเริ่มงาน" }, { pct: 60, sub: "ปิดโครงการ" }],
  3: [{ pct: 40, sub: "ก่อนเริ่มงาน" }, { pct: 30, sub: "ตามความคืบหน้า" }, { pct: 30, sub: "ปิดโครงการ" }],
  4: [{ pct: 40, sub: "ก่อนเริ่มงาน" }, { pct: 30, sub: "ตามความคืบหน้า" }, { pct: 20, sub: "ส่งมอบทดสอบ" }, { pct: 10, sub: "ปิดโครงการ" }],
};
