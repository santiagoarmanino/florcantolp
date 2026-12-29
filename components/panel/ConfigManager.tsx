'use client';

import { useState, useTransition } from 'react';
import { Save, Shield, Users } from 'lucide-react';
import {
  linkTeacherProfileAction,
  updateStudioSettingAction,
  updateUserRoleAction,
} from '@/app/(dashboard)/panel/actions';
import type { Tables } from '@/lib/supabase/database.types';

export default function ConfigManager({
  isAdmin,
  transferAlias,
  billingDefaults,
  absenceReminder,
  profiles,
  teachers,
}: {
  isAdmin: boolean;
  transferAlias: { alias?: string; holder?: string; instructions?: string };
  billingDefaults: { due_day?: number; late_fee_percent?: number };
  absenceReminder: { message?: string };
  profiles: Tables<'profiles'>[];
  teachers: Tables<'teachers'>[];
}) {
  const [alias, setAlias] = useState(transferAlias.alias ?? 'florcantolp.mp');
  const [holder, setHolder] = useState(transferAlias.holder ?? 'Flor Rodríguez');
  const [instructions, setInstructions] = useState(transferAlias.instructions ?? '');
  const [dueDay, setDueDay] = useState(String(billingDefaults.due_day ?? 10));
  const [lateFee, setLateFee] = useState(String(billingDefaults.late_fee_percent ?? 10));
  const [reminder, setReminder] = useState(absenceReminder.message ?? '');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function saveTransfer() {
    startTransition(async () => {
      const res = await updateStudioSettingAction('transfer_alias', {
        alias,
        holder,
        instructions,
      });
      setFeedback(res);
    });
  }

  function saveBilling() {
    startTransition(async () => {
      const res = await updateStudioSettingAction('billing_defaults', {
        due_day: Number(dueDay) || 10,
        late_fee_percent: Number(lateFee) || 10,
      });
      setFeedback(res);
    });
  }

  function saveReminder() {
    startTransition(async () => {
      const res = await updateStudioSettingAction('absence_reminder', {
        message: reminder,
      });
      setFeedback(res);
    });
  }

  function handleRoleChange(profileId: string, role: 'admin' | 'assistant' | 'teacher' | 'student') {
    startTransition(async () => {
      const res = await updateUserRoleAction(profileId, role);
      setFeedback(res);
    });
  }

  function handleLinkTeacher(teacherId: string, userId: string) {
    startTransition(async () => {
      const res = await linkTeacherProfileAction(teacherId, userId || null);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
          Configuración del Estudio
        </h1>
        <p className="mt-1 text-sm text-[#1a181f]/65">
          Ajustá alias bancario, reglas de cuotas, recordatorios y permisos del equipo.
        </p>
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

      {/* Studio Settings Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">Alias de transferencia</h2>
          <input
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            placeholder="Alias (ej. florcantolp.mp)"
            className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
          />
          <input
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder="Titular"
            className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
          />
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            rows={2}
            placeholder="Instrucciones para el alumno"
            className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
          />
          <button
            type="button"
            disabled={isPending}
            onClick={saveTransfer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
          >
            <Save className="h-3.5 w-3.5" />
            Guardar alias
          </button>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold">Reglas por defecto de cuotas</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1a181f]/65">Día vencimiento</label>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1a181f]/65">% recargo atraso</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={lateFee}
                  onChange={(e) => setLateFee(e.target.value)}
                  className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={isPending}
              onClick={saveBilling}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar reglas
            </button>
          </div>

          <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold">Recordatorio al avisar ausencia</h2>
            <textarea
              value={reminder}
              onChange={(e) => setReminder(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <button
              type="button"
              disabled={isPending}
              onClick={saveReminder}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar texto
            </button>
          </div>
        </div>
      </div>

      {/* Team Roles */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#4b69f0]" />
          <h2 className="font-display text-base font-extrabold">Usuarios registrados y roles</h2>
        </div>
        <div className="mt-4 divide-y divide-black/10">
          {profiles.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-bold">{p.full_name || '(Sin nombre)'}</p>
                <p className="text-xs text-[#1a181f]/60">{p.email}</p>
              </div>
              <select
                value={p.role}
                disabled={isPending || (!isAdmin && p.role === 'admin')}
                onChange={(e) =>
                  handleRoleChange(
                    p.id,
                    e.target.value as 'admin' | 'assistant' | 'teacher' | 'student'
                  )
                }
                className="rounded-xl border border-black/20 bg-[#f6f2ec] px-3 py-1.5 text-xs font-bold"
              >
                {isAdmin && <option value="admin">Admin (Flor)</option>}
                <option value="assistant">Asistente / Pagos (Ivana)</option>
                <option value="teacher">Docente</option>
                <option value="student">Alumno/a</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      {/* Link Teachers to Auth Profiles */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#29725f]" />
          <h2 className="font-display text-base font-extrabold">Vincular docentes con su cuenta</h2>
        </div>
        <p className="mt-1 text-xs text-[#1a181f]/60">
          Cuando un profe (o Flor) se cree cuenta, vinculalo acá para que vea sus clases asignadas.
        </p>
        <div className="mt-4 divide-y divide-black/10">
          {teachers.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-bold">{t.display_name}</p>
                <p className="text-xs text-[#1a181f]/60">{t.disciplines.join(', ')}</p>
              </div>
              <select
                value={t.user_id ?? ''}
                disabled={isPending}
                onChange={(e) => handleLinkTeacher(t.id, e.target.value)}
                className="rounded-xl border border-black/20 bg-white px-3 py-1.5 text-xs font-bold"
              >
                <option value="">Sin cuenta vinculada</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name || p.email} ({p.role})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
