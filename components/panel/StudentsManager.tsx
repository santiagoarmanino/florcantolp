'use client';

import { useState, useTransition } from 'react';
import { Link2, MessageCircle, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import {
  createStudentAction,
  endEnrollmentAction,
  enrollStudentAction,
} from '@/app/(dashboard)/panel/actions';
import { formatTimeShort, WEEKDAY_NAMES } from '@/lib/utils';

type StudentRow = {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  status: string;
  enrollments: Array<{
    id: string;
    status: string;
    recurring_class_id: string;
    recurring_classes: {
      id: string;
      title: string;
      weekday: number;
      start_time: string;
      discipline: string;
      teachers: { display_name: string } | null;
    } | null;
  }>;
  makeup_credits: Array<{
    id: string;
    status: string;
    discipline: string;
    teachers: { display_name: string } | null;
  }>;
};

type ClassOption = {
  id: string;
  title: string;
  weekday: number;
  start_time: string;
  discipline: string;
  capacity: number;
  teachers: { display_name: string } | null;
};

export default function StudentsManager({
  isStaff,
  students,
  recurringClasses,
}: {
  isStaff: boolean;
  students: StudentRow[];
  recurringClasses: ClassOption[];
}) {
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name.toLowerCase().includes(q) ||
      (s.email ?? '').toLowerCase().includes(q) ||
      (s.phone ?? '').toLowerCase().includes(q)
    );
  });

  function handleCreateStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const form = e.currentTarget;
    startTransition(async () => {
      const res = await createStudentAction(formData);
      setFeedback(res);
      if (res.ok) {
        form.reset();
        setShowNew(false);
      }
    });
  }

  function handleEnroll(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await enrollStudentAction(formData);
      setFeedback(res);
      if (res.ok) setEnrollingId(null);
    });
  }

  function handleEndEnrollment(enrollmentId: string) {
    startTransition(async () => {
      const res = await endEnrollmentAction(enrollmentId);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Alumnos</h1>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            Cargá alumnos aunque todavía no tengan cuenta y asignales sus horarios fijos semanales.
          </p>
        </div>

        {isStaff && (
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1a181f] bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
          >
            <UserPlus className="h-4 w-4" />
            Nuevo alumno/a
          </button>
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

      {showNew && isStaff && (
        <form
          onSubmit={handleCreateStudent}
          className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#1a181f]"
        >
          <h2 className="font-display text-base font-extrabold">Agregar alumno/a</h2>
          <p className="mt-0.5 text-xs text-[#1a181f]/60">
            Si ponés su email, cuando se cree cuenta en el portal se vinculará automáticamente a esta ficha.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              name="full_name"
              required
              placeholder="Nombre y apellido"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="phone"
              placeholder="WhatsApp (ej. 5492215551234)"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="email"
              type="email"
              placeholder="Email (opcional)"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="notes"
              placeholder="Notas internas (nivel, repertorio, etc.)"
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
              Guardar alumno/a
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1a181f]/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, email o teléfono..."
          className="w-full rounded-xl border border-black/15 bg-white py-2.5 pl-10 pr-3 text-sm font-medium outline-none focus:border-[#4b69f0]"
        />
      </div>

      {/* Students List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-black/15 bg-white/70 p-8 text-center text-sm text-[#1a181f]/60">
            No hay alumnos registrados todavía. Tocá <strong>&quot;Nuevo alumno/a&quot;</strong> para cargar el primero.
          </div>
        ) : (
          filtered.map((student) => {
            const activeEnr = (student.enrollments ?? []).filter((e) => e.status === 'active');
            const availCredits = (student.makeup_credits ?? []).filter(
              (c) => c.status === 'available'
            );
            const cleanPhone = (student.phone ?? '').replace(/\D/g, '');

            return (
              <div
                key={student.id}
                className="rounded-2xl border-2 border-[#1a181f]/12 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-extrabold">{student.full_name}</h3>
                      {student.user_id ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                          <Link2 className="h-3 w-3" /> Con cuenta
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-bold text-gray-600">
                          Sin cuenta aún
                        </span>
                      )}
                      {availCredits.length > 0 && (
                        <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                          {availCredits.length} recup. disponible{availCredits.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#1a181f]/60">
                      {student.email || 'Sin email'} · {student.phone || 'Sin teléfono'}
                    </p>
                    {student.notes && (
                      <p className="mt-1 text-xs italic text-[#1a181f]/70">{student.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {cleanPhone && (
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setEnrollingId(enrollingId === student.id ? null : student.id)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-black/15 bg-[#f6f2ec] px-3 py-1.5 text-xs font-bold hover:bg-[#eae3d9]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Asignar horario
                    </button>
                  </div>
                </div>

                {/* Active Fixed Enrollments */}
                {activeEnr.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeEnr.map((enr) => (
                      <span
                        key={enr.id}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#4b69f0]/25 bg-[#4b69f0]/5 px-3 py-1.5 text-xs font-bold text-[#1a181f]"
                      >
                        {enr.recurring_classes
                          ? `${WEEKDAY_NAMES[enr.recurring_classes.weekday]} ${formatTimeShort(
                              enr.recurring_classes.start_time
                            )} · ${enr.recurring_classes.title} (${
                              enr.recurring_classes.teachers?.display_name ?? ''
                            })`
                          : 'Horario asignado'}
                        <button
                          type="button"
                          onClick={() => handleEndEnrollment(enr.id)}
                          disabled={isPending}
                          className="text-red-600 hover:text-red-800"
                          title="Finalizar inscripción y liberar lugar fijo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Inline Enroll Form */}
                {enrollingId === student.id && (
                  <form
                    onSubmit={handleEnroll}
                    className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-black/15 bg-[#f6f2ec] p-3"
                  >
                    <input type="hidden" name="student_id" value={student.id} />
                    <select
                      name="recurring_class_id"
                      required
                      className="min-w-[260px] flex-1 rounded-lg border border-black/15 bg-white px-3 py-1.5 text-xs font-bold"
                    >
                      <option value="">Elegir horario semanal...</option>
                      {recurringClasses.map((rc) => (
                        <option key={rc.id} value={rc.id}>
                          {WEEKDAY_NAMES[rc.weekday]} {formatTimeShort(rc.start_time)} — {rc.title} (
                          {rc.teachers?.display_name})
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="rounded-lg bg-[#1a181f] px-3.5 py-1.5 text-xs font-extrabold text-white"
                    >
                      Inscribir
                    </button>
                  </form>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
