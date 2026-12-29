'use client';

import { useState, useTransition } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  MessageCircle,
  Percent,
  Plus,
  Receipt,
  X,
} from 'lucide-react';
import {
  createBillingChargeAction,
  getReceiptSignedUrlAction,
  verifyPaymentAction,
  waiveLateFeeAction,
} from '@/app/(dashboard)/panel/actions';
import { computeChargeTotals, formatDateAr, formatMoneyAr } from '@/lib/utils';

type ChargeRow = {
  id: string;
  student_id: string;
  period_month: string | null;
  concept: string;
  base_amount: number;
  due_date: string;
  late_fee_percent: number;
  late_fee_waived_by: string | null;
  waive_reason: string | null;
  status: string;
  receipt_path: string | null;
  uploaded_at: string | null;
  verified_at: string | null;
  payment_method: string | null;
  notes: string | null;
  students: { id: string; full_name: string; phone: string | null; email: string | null } | null;
};

type StudentOption = { id: string; full_name: string; status: string };

export default function PaymentsManager({
  charges,
  students,
  defaultPeriod,
  defaultDueDay,
  defaultLateFee,
}: {
  charges: ChargeRow[];
  students: StudentOption[];
  defaultPeriod: string;
  defaultDueDay: number;
  defaultLateFee: number;
}) {
  const [tab, setTab] = useState<'review' | 'pending' | 'paid' | 'all'>('review');
  const [showNew, setShowNew] = useState(false);
  const [waiveTargetId, setWaiveTargetId] = useState<string | null>(null);
  const [waiveReason, setWaiveReason] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const reviewCount = charges.filter((c) => c.status === 'receipt_uploaded').length;
  const overdueCount = charges.filter((c) => computeChargeTotals(c).isPastDue).length;

  const filtered = charges.filter((c) => {
    if (tab === 'review') return c.status === 'receipt_uploaded';
    if (tab === 'pending') return c.status === 'pending' || c.status === 'overdue' || c.status === 'receipt_uploaded';
    if (tab === 'paid') return c.status === 'paid' || c.status === 'waived';
    return true;
  });

  const defaultDueDate = `${defaultPeriod}-${String(defaultDueDay).padStart(2, '0')}`;

  function handleCreateCharge(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const form = e.currentTarget;
    startTransition(async () => {
      const res = await createBillingChargeAction(formData);
      setFeedback(res);
      if (res.ok) {
        form.reset();
        setShowNew(false);
      }
    });
  }

  function handleVerify(chargeId: string, decision: 'paid' | 'pending', method: 'transfer' | 'cash' = 'transfer') {
    startTransition(async () => {
      const res = await verifyPaymentAction(chargeId, decision, method);
      setFeedback(res);
    });
  }

  async function handleOpenReceipt(receiptPath: string) {
    const res = await getReceiptSignedUrlAction(receiptPath);
    if (res.url) {
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } else {
      setFeedback({ ok: false, message: res.error ?? 'No se pudo abrir el comprobante.' });
    }
  }

  function handleWaiveSubmit(chargeId: string) {
    startTransition(async () => {
      const res = await waiveLateFeeAction(chargeId, waiveReason);
      setFeedback(res);
      if (res.ok) {
        setWaiveTargetId(null);
        setWaiveReason('');
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
            Pagos, Cuotas y Comprobantes
          </h1>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            Espacio de Ivana y Flor · Revisá comprobantes subidos, controlá atrasos y auditá recargos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1a181f] bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
        >
          <Plus className="h-4 w-4" />
          Cargar cuota / cargo
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {showNew && (
        <form
          onSubmit={handleCreateCharge}
          className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#1a181f]"
        >
          <h2 className="font-display text-base font-extrabold">Nueva cuota o cargo suelto</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <select
              name="student_id"
              required
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="">Elegir alumno/a...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>
            <input
              name="concept"
              required
              defaultValue={`Cuota mensual ${defaultPeriod}`}
              placeholder="Concepto (ej. Cuota Canto Individual)"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="period_month"
              defaultValue={defaultPeriod}
              placeholder="Período YYYY-MM"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="base_amount"
              type="number"
              min={0}
              step="100"
              required
              placeholder="Monto base ($ ARS)"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="due_date"
              type="date"
              required
              defaultValue={defaultDueDate}
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="late_fee_percent"
              type="number"
              min={0}
              max={100}
              defaultValue={defaultLateFee}
              placeholder="% recargo por atraso"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="notes"
              placeholder="Notas opcionales"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium sm:col-span-2 lg:col-span-3"
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="rounded-xl border border-black/15 px-4 py-2 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
            >
              Crear cargo
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'review', label: `Comprobantes por revisar (${reviewCount})` },
          { id: 'pending', label: `Pendientes y atrasados (${overdueCount} atras.)` },
          { id: 'paid', label: 'Aprobados' },
          { id: 'all', label: `Todos (${charges.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              tab === t.id
                ? 'bg-[#1a181f] text-white'
                : 'border border-black/15 bg-white text-[#1a181f]/75 hover:bg-[#f6f2ec]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Charges List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-black/15 bg-white/70 p-8 text-center text-sm text-[#1a181f]/60">
            <Receipt className="mx-auto mb-2 h-6 w-6 opacity-40" />
            No hay movimientos en esta pestaña.
          </div>
        ) : (
          filtered.map((charge) => {
            const totals = computeChargeTotals(charge);
            const cleanPhone = (charge.students?.phone ?? '').replace(/\D/g, '');
            const reminderMsg = encodeURIComponent(
              `Hola ${charge.students?.full_name ?? ''}! Te escribimos desde el Estudio de Canto Flor Rodríguez para recordarte que tenés pendiente "${charge.concept}" (${formatMoneyAr(totals.totalAmount)}, vencía el ${formatDateAr(charge.due_date)}). Podés subir tu comprobante directo desde tu panel.`
            );

            return (
              <div
                key={charge.id}
                className={`rounded-2xl border-2 bg-white p-4 sm:p-5 ${
                  charge.status === 'receipt_uploaded'
                    ? 'border-[#4b69f0]'
                    : totals.isPastDue
                    ? 'border-red-300'
                    : 'border-[#1a181f]/12'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-extrabold">
                        {charge.students?.full_name ?? 'Alumno'}
                      </h3>
                      {charge.status === 'receipt_uploaded' && (
                        <span className="rounded-full bg-[#4b69f0] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          Comprobante subido
                        </span>
                      )}
                      {charge.status === 'paid' && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                          Pagado
                        </span>
                      )}
                      {totals.isPastDue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-800">
                          <AlertTriangle className="h-3 w-3" /> Atrasado
                        </span>
                      )}
                      {charge.late_fee_waived_by && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          Recargo bonificado
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm font-semibold text-[#1a181f]/80">{charge.concept}</p>
                    <p className="mt-0.5 text-xs text-[#1a181f]/60">
                      Vence: <strong>{formatDateAr(charge.due_date)}</strong> · Base:{' '}
                      <strong>{formatMoneyAr(charge.base_amount)}</strong>
                      {totals.lateFeeApplies && (
                        <>
                          {' '}
                          · Recargo ({charge.late_fee_percent}%):{' '}
                          <strong className="text-red-700">+{formatMoneyAr(totals.lateFeeAmount)}</strong>{' '}
                          → Total: <strong className="text-red-800">{formatMoneyAr(totals.totalAmount)}</strong>
                        </>
                      )}
                    </p>
                    {charge.waive_reason && (
                      <p className="mt-1 text-xs text-amber-900">
                        Motivo bonificación: {charge.waive_reason}
                      </p>
                    )}
                    {charge.notes && (
                      <p className="mt-1 text-xs italic text-[#1a181f]/65">{charge.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {charge.receipt_path && (
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(charge.receipt_path!)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#4b69f0]/40 bg-[#4b69f0]/10 px-3 py-1.5 text-xs font-bold text-[#4b69f0] hover:bg-[#4b69f0]/20"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Ver comprobante
                      </button>
                    )}

                    {charge.status !== 'paid' && (
                      <>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleVerify(charge.id, 'paid', 'transfer')}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Aprobar pago
                        </button>
                        {charge.status === 'receipt_uploaded' && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleVerify(charge.id, 'pending')}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                          >
                            <X className="h-3.5 w-3.5" />
                            Rechazar
                          </button>
                        )}
                      </>
                    )}

                    {totals.lateFeeApplies && !charge.late_fee_waived_by && (
                      <button
                        type="button"
                        onClick={() =>
                          setWaiveTargetId(waiveTargetId === charge.id ? null : charge.id)
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900"
                      >
                        <Percent className="h-3.5 w-3.5" />
                        Bonificar recargo
                      </button>
                    )}

                    {cleanPhone && charge.status !== 'paid' && (
                      <a
                        href={`https://wa.me/${cleanPhone}?text=${reminderMsg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Recordar
                      </a>
                    )}
                  </div>
                </div>

                {waiveTargetId === charge.id && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3">
                    <input
                      value={waiveReason}
                      onChange={(e) => setWaiveReason(e.target.value)}
                      placeholder="Motivo auditado (ej. Acordado con Flor por viaje)"
                      className="min-w-[240px] flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium"
                    />
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleWaiveSubmit(charge.id)}
                      className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-extrabold text-white"
                    >
                      Confirmar bonificación
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
