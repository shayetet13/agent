import { describe, it, expect } from "vitest";
import { PAYMENT_PHASE_PLANS, PAYMENT_PLAN_40_60 } from "../constants";
import { computeDepositPhases, planPhaseCount, resolvePlanPhaseCount } from "../paymentPlan";
import { dealSchema } from "../schemas";

describe("แผน 2 งวด 40/60", () => {
  it("งวดแรก 40% งวดสอง 60%", () => {
    expect(PAYMENT_PHASE_PLANS[PAYMENT_PLAN_40_60]?.map((p) => p.pct)).toEqual([40, 60]);
  });

  it("นับเป็น 2 งวด ไม่ใช่ตามเลขรหัสแผน", () => {
    expect(planPhaseCount(PAYMENT_PLAN_40_60)).toBe(2);
    expect(resolvePlanPhaseCount([], PAYMENT_PLAN_40_60)).toBe(2);
  });

  it("รับมัดจำ 40% แล้วยอดที่เหลือเป็น 60% ในงวดเดียว", () => {
    const phases = computeDepositPhases({ total: 50000, deposit: 20000, commissionPct: 10, remainingSplit: 1 });
    expect(phases.map((p) => p.amount)).toEqual([20000, 30000]);
  });

  it("ฟอร์มดีลบันทึกรหัสแผนนี้ได้", () => {
    const base = { customerId: "c1", title: "t", projectType: "web", quotedAmount: "100" };
    expect(dealSchema.safeParse({ ...base, paymentPhases: String(PAYMENT_PLAN_40_60) }).success).toBe(true);
    expect(dealSchema.safeParse({ ...base, paymentPhases: "5" }).success).toBe(false);
  });
});

describe("แผนเดิมไม่เปลี่ยน", () => {
  it.each([1, 2, 3, 4])("แผน %i มีจำนวนงวดเท่าเดิม", (n) => {
    expect(planPhaseCount(n)).toBe(n);
  });

  it("2 งวดเดิมยังเป็น 50/50", () => {
    expect(PAYMENT_PHASE_PLANS[2]?.map((p) => p.pct)).toEqual([50, 50]);
  });

  it("รหัสแผนที่ไม่รู้จักถือว่าจ่ายงวดเดียว", () => {
    expect(planPhaseCount(99)).toBe(1);
  });
});
