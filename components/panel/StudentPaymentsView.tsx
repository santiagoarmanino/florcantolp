'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Check, CheckCircle2, Copy, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Tables } from '@/lib/supabase/database.types';
import { computeChargeTotals, formatDateAr, formatMoneyAr } from '@/lib/utils';

export default function StudentPaymentsView({
  studentId,
  transferInfo,
  charges,
}: {
  studentId: string;
  transferInfo: { alias?: string; holder?: string; instructions?: string };
  charges: Tables<'billing_charges'>[];
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  async function handleCopyAlias() {
    if (!transferInfo.alias) return;
    await navigator.clipboard.writeText(transferInfo.alias);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleUploadReceipt(chargeId: string, file: File | null) {
    if (!file) return;
    setUploadingId(chargeId);
    setFeedback(null);

    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `${studentId}/${chargeId}_${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(path, file, { upsert: true });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { error: rpcError } = await supabase.rpc('submit_payment_receipt', {
        p_charge_id: chargeId,
        p_receipt_path: path,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      setFeedback({
        ok: true,
        message: '¡Comprobante enviado! Ivana lo va a revisar y marcar como aprobado.',
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'No se pudo subir el comprobante.',
      });
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
          Mis pagos y comprobantes
        </h1>
        <p className="mt-1 text-sm text-[#1a181f]/65">
          Consultá tus cuotas, vencimientos y subí tu comprobante de transferencia sin perderlo en chats.
        </p>
      </div>

      {/* Transfer Alias Card */}
      <div className="rounded-2xl border-2 border-[#1a181f] bg-[#4b69f0] p-5 text-white shadow-[4px_4px_0px_#1a181f]">
        <p className="text-xs font-bold uppercase tracking-wider text-white/75">
          Datos para transferencia
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-display text-2xl font-black tracking-tight">
              {transferInfo.alias ?? 'florcantolp.mp'}
            </p>
            <p className="text-xs text-white/85">Titular: {transferInfo.holder ?? 'Flor Rodríguez'}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyAlias}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-[#1a181f] transition hover:bg-[#f4d068]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '¡Alias copiado!' : 'Copiar alias'}
          </button>
        </div>
        {transferInfo.instructions && (
          <p className="mt-3 text-xs text-white/85">{transferInfo.instructions}</p>
        )}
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

      {/* Charges */}
      <div className="space-y-3">
        {charges.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-black/15 bg-white p-8 text-center text-sm text-[#1a181f]/60">
            No tenés cuotas cargadas en el sistema todavía.
          </div>
        ) : (
          charges.map((charge) => {
            const totals = computeChargeTotals(charge);
            const canUpload = charge.status !== 'paid' && charge.status !== 'waived';

            return (
              <div
                key={charge.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#1a181f]/12 bg-white p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-extrabold">{charge.concept}</h3>
                    {charge.status === 'paid' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                        <CheckCircle2 className="h-3 w-3" /> Al día
                      </span>
                    )}
                    {charge.status === 'receipt_uploaded' && (
                      <span className="rounded-full bg-[#4b69f0]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#4b69f0]">
                        Comprobante en revisión
                      </span>
                    )}
                    {totals.isPastDue && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-800">
                        <AlertTriangle className="h-3 w-3" /> Vencida
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-[#1a181f]/65">
                    Vencimiento sin recargo: <strong>{formatDateAr(charge.due_date)}</strong> · Monto
                    base: <strong>{formatMoneyAr(charge.base_amount)}</strong>
                  </p>
                  {totals.lateFeeApplies && (
                    <p className="mt-1 text-xs font-bold text-red-700">
                      Recargo por atraso ({charge.late_fee_percent}%): +{formatMoneyAr(totals.lateFeeAmount)} ·
                      Total a abonar: {formatMoneyAr(totals.totalAmount)}
                    </p>
                  )}
                  {charge.late_fee_waived_by && (
                    <p className="mt-1 text-xs font-semibold text-amber-800">
                      Recargo bonificado por el estudio.
                    </p>
                  )}
                </div>

                {canUpload && (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1a181f] bg-[#f4d068] px-4 py-2 text-xs font-extrabold text-[#1a181f] transition hover:bg-[#f7dc84]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingId === charge.id
                      ? 'Subiendo...'
                      : charge.status === 'receipt_uploaded'
                      ? 'Reemplazar comprobante'
                      : 'Subir comprobante'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      className="hidden"
                      disabled={uploadingId === charge.id}
                      onChange={(e) => handleUploadReceipt(charge.id, e.target.files?.[0] ?? null)}
                    />
                  </label>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
