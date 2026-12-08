// คำนวณแผนการรับเงิน: มัดจำ (กรอกเอง) + ยอดที่เหลือ (จ่ายเต็ม หรือ แบ่งจ่าย)
import { PAYMENT_PHASE_PLANS } from "./constants";

export interface PlannedPhase {
  index: number;
  amount: number;
  commission: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** จำนวนงวดของรหัสแผน — รหัสที่ไม่รู้จักถือว่าจ่ายงวดเดียว */
export function planPhaseCount(planId: number): number {
  return PAYMENT_PHASE_PLANS[planId]?.length ?? 1;
}

/**
 * @param total ราคาเต็มของดีล
 * @param deposit เงินมัดจำ/งวดแรกที่กรอกเอง (clamp ให้อยู่ระหว่าง 0–total)
 * @param commissionPct ค่าคอมนายหน้า (%) คิดจาก total เฉพาะงวดแรก
 * @param remainingSplit จำนวนงวดที่จะแบ่งจ่ายส่วนที่เหลือ (1 = จ่ายเต็มจำนวนในงวดเดียว)
 */
export function computeDepositPhases({
  total,
  deposit,
  commissionPct,
  remainingSplit,
}: {
  total: number;
  deposit: number;
  commissionPct: number;
  remainingSplit: number;
}): PlannedPhase[] {
  const depositAmount = round2(Math.min(Math.max(deposit, 0), total));
  const remaining = round2(Math.max(0, total - depositAmount));
  const commission = round2((total * commissionPct) / 100);

  const phases: PlannedPhase[] = [{ index: 1, amount: depositAmount, commission }];

  if (remaining > 0) {
    const n = Math.max(1, Math.round(remainingSplit));
    const each = round2(remaining / n);
    for (let i = 0; i < n; i++) {
      phases.push({ index: phases.length + 1, amount: each, commission: 0 });
    }
  }

  return phases;
}

/**
 * จำนวนงวดของแผนการชำระเงิน ใช้ลำดับความน่าเชื่อถือเดียวกับหน้าใบแจ้งหนี้:
 *  1) เคยรับเงินงวดแรกจริงแล้ว → ใช้ plannedPhases ที่บันทึกไว้ตอนนั้น
 *  2) ยังไม่เคยรับเงินเลย → ใช้จำนวนงวดของ deal.paymentPhases (รหัสแผนเสนอตอนสร้างดีล)
 *  3) ไม่มีข้อมูลแผนเลย → ถือว่าจ่ายเต็มจำนวนในงวดเดียว (1)
 */
export function resolvePlanPhaseCount(
  payments: Array<{ isFirstPayment: boolean; plannedPhases?: number }>,
  dealPaymentPhases: number,
): number {
  const actualPlannedPhases = payments.find((p) => p.isFirstPayment)?.plannedPhases ?? 0;
  if (actualPlannedPhases > 1) return actualPlannedPhases;
  if (payments.length === 0) return planPhaseCount(dealPaymentPhases);
  return 1;
}
