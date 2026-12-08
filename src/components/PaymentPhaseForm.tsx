"use client";

import { useState } from "react";
import { formatNumber, formatDecimal } from "@/lib/format";
import { computeDepositPhases } from "@/lib/paymentPlan";
import { Field, inputClass } from "./ui";

interface Props {
  dealAmount: number;
  commissionPct: number;
  /** % ของงวดแรกตามแผนของดีล — ใช้เติมช่องมัดจำให้ก่อน จนกว่าผู้ใช้จะแก้เอง */
  defaultDepositPct?: number;
  onCalculate: (phases: Array<{ index: number; amount: number; commission: number }>) => void;
}

export function PaymentPhaseForm({ dealAmount, commissionPct, defaultDepositPct, onCalculate }: Props) {
  const [totalAmount, setTotalAmount] = useState(String(dealAmount));
  const [depositInput, setDepositAmount] = useState<string | null>(null);
  const [remainingMode, setRemainingMode] = useState<"full" | "split">("full");
  const [splitCount, setSplitCount] = useState(2);

  const total = parseFloat(totalAmount) || 0;
  const suggestedDeposit = defaultDepositPct && total > 0 ? String(Math.round(total * defaultDepositPct) / 100) : "";
  const depositAmount = depositInput ?? suggestedDeposit;
  const depositRaw = parseFloat(depositAmount) || 0;
  const deposit = Math.min(Math.max(depositRaw, 0), total);
  const remaining = Math.max(0, Math.round((total - deposit) * 100) / 100);
  const hasCommission = commissionPct > 0;

  const phases = computeDepositPhases({
    total,
    deposit,
    commissionPct,
    remainingSplit: remainingMode === "split" ? splitCount - 1 : 1,
  });

  const depositValid = total > 0 && deposit > 0;

  const handleCalculate = () => {
    if (!depositValid) return;
    onCalculate(phases);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface border border-border rounded-xl p-5">
        <h3 className="font-semibold text-slate-800 mb-4">วางแผนการรับเงิน</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <Field label="ราคาเต็ม (บาท)">
            <input
              className={inputClass}
              type="number"
              min="0.01"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
            />
          </Field>

          <Field label="เงินมัดจำ / งวดแรก (บาท)" required>
            <input
              className={inputClass}
              type="number"
              min="0.01"
              max={total || undefined}
              step="0.01"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.00"
            />
          </Field>
        </div>

        {/* ยอดที่เหลือ */}
        {total > 0 && deposit > 0 && (
          <div className="mb-4">
            {remaining > 0 ? (
              <>
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">
                  ยอดที่เหลือ ฿{formatNumber(remaining)} — จะจ่ายอย่างไร
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="remainingMode"
                      checked={remainingMode === "full"}
                      onChange={() => setRemainingMode("full")}
                    />
                    จ่ายเต็มจำนวน (1 งวด)
                  </label>
                  <label className="flex items-center gap-1.5 text-sm cursor-pointer">
                    <input
                      type="radio"
                      name="remainingMode"
                      checked={remainingMode === "split"}
                      onChange={() => setRemainingMode("split")}
                    />
                    แบ่งจ่าย
                  </label>
                  {remainingMode === "split" && (
                    <select
                      value={splitCount}
                      onChange={(e) => setSplitCount(Number(e.target.value))}
                      className={`${inputClass} w-auto`}
                    >
                      <option value={2}>2 งวด</option>
                      <option value={3}>3 งวด</option>
                      <option value={4}>4 งวด</option>
                    </select>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-green-700 font-medium">✓ มัดจำเท่ากับราคาเต็ม — จ่ายครบในงวดเดียว</p>
            )}
          </div>
        )}

        {/* Phase breakdown */}
        {deposit > 0 && (
          <div className="space-y-2 mb-4">
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">รายละเอียดแต่ละงวด</p>

            {phases.map((phase) => (
              <div
                key={phase.index}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  phase.index === 1
                    ? "border-indigo-200 bg-indigo-50"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-200 font-semibold text-sm text-slate-700">
                  {phase.index}
                </div>

                <div className="flex-1 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-600">
                      {phase.index === 1 ? "งวดแรก (มัดจำ)" : `งวดที่ ${phase.index}`}
                    </p>
                    <p className="text-lg font-semibold text-slate-900">
                      ฿{formatNumber(phase.amount)}
                    </p>
                  </div>

                  {phase.commission > 0 && (
                    <div className="text-right">
                      <p className="text-xs text-indigo-600 font-medium">ค่าคอม {commissionPct}%</p>
                      <p className="text-sm font-bold text-indigo-700">
                        +฿{formatDecimal(phase.commission)}
                      </p>
                    </div>
                  )}

                  {hasCommission && phase.commission === 0 && phase.index > 1 && (
                    <div className="text-right text-xs text-slate-500">
                      ไม่มีค่าคอม
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary */}
        {deposit > 0 && (
          <div className="space-y-2 p-3 bg-slate-50 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">รับทั้งสิ้น</span>
              <span className="font-semibold text-slate-900">฿{formatNumber(total)}</span>
            </div>
            {hasCommission && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-indigo-600">ค่าคอมทั้งสิ้น (งวดแรกเท่านั้น)</span>
                  <span className="font-semibold text-indigo-700">
                    +฿{formatDecimal(phases[0]?.commission || 0)}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm">
                  <span className="text-slate-600">บริษัทได้สุทธิ</span>
                  <span className="font-bold text-green-700">
                    ฿{formatNumber(total - (phases[0]?.commission || 0))}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleCalculate}
          disabled={!depositValid}
          className="w-full mt-4 px-4 py-2.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          ถัดไป: บันทึกการรับเงิน →
        </button>
      </div>

      {hasCommission && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-700">
            <strong>💡 หมายเหตุ:</strong> ค่าคอมนายหน้า ({commissionPct}%) คำนวนจากงวดแรก (มัดจำ) เท่านั้น งวดถัดไปจะไม่มีค่าคอม
          </p>
        </div>
      )}
    </div>
  );
}
