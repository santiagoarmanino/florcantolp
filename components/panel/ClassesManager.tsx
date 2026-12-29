'use client';

import { useState, useTransition } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import {
  createOneOffSessionAction,
  createRecurringClassAction,
  generateSessionsAction,
  recordAttendanceAction,
  updateSessionStatusAction,
} from '@/app/(dashboard)/panel/actions';
import {
  DISCIPLINE_LABELS,
  formatDateAr,
  formatTimeShort,
  MODALITY_LABELS,
  WEEKDAY_NAMES,
} from '@/lib/utils';

type TeacherOption = { id: string; display_name: string; disciplines: string[] };

type RecurringClassRow = {
  id: string;
  teacher_id: string;
  discipline: string;
  modality: string;
  title: string;
  weekday: number;
  start_time: string;
  end_time: string;
  capacity: number;
  is_virtual: boolean;
  teachers: { id: string; display_name: string } | null;
  enrollments: Array<{
    id: string;
    status: string;
    student_id: string;
    students: { id: string; full_name: string } | null;
  }>;
};

type SessionRow = {
  id: string;
  recurring_class_id: string | null;
  teacher_id: string;
  discipline: string;
  modality: string;
  title: string;
  session_date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  is_virtual: boolean;
  status: 'scheduled' | 'cancelled' | 'holiday';
  teachers: { id: string; display_name: string } | null;
  session_attendance: Array<{ id: string; student_id: string; status: string }>;
  session_bookings: Array<{
    id: string;
    student_id: string;
    booking_type: string;
    status: string;
    students: { id: string; full_name: string } | null;
  }>;
};

export default function ClassesManager({
  isStaff,
  currentTeacherId,
  teachers,
  recurringClasses,
  sessions,
}: {
  isStaff: boolean;
  currentTeacherId: string | null;
  teachers: TeacherOption[];
  recurringClasses: RecurringClassRow[];
  sessions: SessionRow[];
}) {
  const [tab, setTab] = useState<'sessions' | 'recurring'>('sessions');
  const [teacherFilter, setTeacherFilter] = useState<string>('all');
  const [showNewRecurring, setShowNewRecurring] = useState(false);
  const [showNewOneOff, setShowNewOneOff] = useState(false);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const recurringById = new Map(recurringClasses.map((rc) => [rc.id, rc]));

  const filteredSessions = sessions.filter(
    (s) => teacherFilter === 'all' || s.teacher_id === teacherFilter
  );
  const filteredRecurring = recurringClasses.filter(
    (rc) => teacherFilter === 'all' || rc.teacher_id === teacherFilter
  );

  function handleGenerate() {
    startTransition(async () => {
      const res = await generateSessionsAction();
      setFeedback(res);
    });
  }

  function handleCreateRecurring(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const form = e.currentTarget;
    startTransition(async () => {
      const res = await createRecurringClassAction(formData);
      setFeedback(res);
      if (res.ok) {
        form.reset();
        setShowNewRecurring(false);
      }
    });
  }

  function handleCreateOneOff(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const form = e.currentTarget;
    startTransition(async () => {
      const res = await createOneOffSessionAction(formData);
      setFeedback(res);
      if (res.ok) {
        form.reset();
        setShowNewOneOff(false);
      }
    });
  }

  function handleStatus(sessionId: string, status: 'scheduled' | 'cancelled' | 'holiday') {
    startTransition(async () => {
      const res = await updateSessionStatusAction(sessionId, status);
      setFeedback(res);
    });
  }

  function handleAttendance(
    sessionId: string,
    studentId: string,
    status: 'expected' | 'present' | 'absent_notified' | 'absent_unnotified'
  ) {
    startTransition(async () => {
      const res = await recordAttendanceAction(sessionId, studentId, status);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
            Agenda y Clases
          </h1>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            Gestioná horarios semanales, sesiones puntuales (Coaching / Talleres) y asistencia.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white px-3.5 py-2 text-xs font-bold hover:bg-[#f6f2ec] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPending ? 'animate-spin' : ''}`} />
            Generar 6 semanas
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNewOneOff((v) => !v);
              setShowNewRecurring(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1a181f] bg-[#f4d068] px-3.5 py-2 text-xs font-extrabold text-[#1a181f]"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Sesión puntual
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNewRecurring((v) => !v);
              setShowNewOneOff(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1a181f] bg-[#1a181f] px-3.5 py-2 text-xs font-extrabold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Nueva clase semanal
          </button>
        </div>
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

      {/* New Recurring Class Form */}
      {showNewRecurring && (
        <form
          onSubmit={handleCreateRecurring}
          className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#1a181f]"
        >
          <h2 className="font-display text-base font-extrabold">Nueva clase semanal fija</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              name="title"
              required
              placeholder="Título (ej. Canto Grupo Inicial)"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium sm:col-span-2"
            />
            {isStaff ? (
              <select
                name="teacher_id"
                required
                defaultValue={currentTeacherId ?? teachers[0]?.id ?? ''}
                className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.display_name}
                  </option>
                ))}
              </select>
            ) : (
              <input type="hidden" name="teacher_id" value={currentTeacherId ?? ''} />
            )}
            <select
              name="discipline"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="canto">Canto</option>
              <option value="coaching">Vocal Coaching</option>
              <option value="piano">Piano</option>
              <option value="guitarra">Guitarra</option>
              <option value="talleres">Talleres & Coros</option>
            </select>
            <select
              name="modality"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="individual">Individual</option>
              <option value="duo">Dúo</option>
              <option value="group">Grupal</option>
              <option value="workshop">Taller / Coro</option>
            </select>
            <select
              name="weekday"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            >
              {[1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {WEEKDAY_NAMES[d]}
                </option>
              ))}
            </select>
            <input
              name="start_time"
              type="time"
              required
              defaultValue="18:00"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="end_time"
              type="time"
              required
              defaultValue="19:30"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <input
              name="capacity"
              type="number"
              min={1}
              defaultValue={4}
              required
              placeholder="Cupo máx"
              className="rounded-xl border border-black/20 px-3 py-2 text-sm font-medium"
            />
            <label className="flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" name="is_virtual" className="h-4 w-4" />
              Modalidad virtual (no ocupa Sala Principal)
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewRecurring(false)}
              className="rounded-xl border border-black/15 px-4 py-2 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
            >
              Guardar clase semanal
            </button>
          </div>
        </form>
      )}

      {/* New One-off Session Form (Vocal Coaching / Special Workshop) */}
      {showNewOneOff && (
        <form
          onSubmit={handleCreateOneOff}
          className="rounded-2xl border-2 border-[#1a181f] bg-[#fffdf9] p-5 shadow-[4px_4px_0px_#f4d068]"
        >
          <h2 className="font-display text-base font-extrabold">
            Agendar sesión puntual (Vocal Coaching 1:1 / Taller especial)
          </h2>
          <p className="mt-0.5 text-xs text-[#1a181f]/60">
            El sistema verifica automáticamente que no choque con otra clase presencial en Sala Principal.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              name="title"
              required
              placeholder="Ej. Vocal Coaching 1:1 — Preparación show"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium sm:col-span-2"
            />
            {isStaff ? (
              <select
                name="teacher_id"
                required
                defaultValue={currentTeacherId ?? teachers[0]?.id ?? ''}
                className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.display_name}
                  </option>
                ))}
              </select>
            ) : (
              <input type="hidden" name="teacher_id" value={currentTeacherId ?? ''} />
            )}
            <select
              name="discipline"
              defaultValue="coaching"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="coaching">Vocal Coaching</option>
              <option value="canto">Canto</option>
              <option value="piano">Piano</option>
              <option value="guitarra">Guitarra</option>
              <option value="talleres">Talleres & Coros</option>
            </select>
            <input
              name="session_date"
              type="date"
              required
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            />
            <input
              name="start_time"
              type="time"
              required
              defaultValue="16:00"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            />
            <input
              name="end_time"
              type="time"
              required
              defaultValue="17:00"
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            />
            <input
              name="capacity"
              type="number"
              min={1}
              defaultValue={1}
              required
              className="rounded-xl border border-black/20 bg-white px-3 py-2 text-sm font-medium"
            />
            <input type="hidden" name="modality" value="individual" />
            <label className="flex items-center gap-2 text-xs font-bold sm:col-span-2">
              <input type="checkbox" name="is_virtual" className="h-4 w-4" />
              Sesión virtual (no bloquea Sala Principal)
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewOneOff(false)}
              className="rounded-xl border border-black/15 px-4 py-2 text-xs font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
            >
              Agendar sesión puntual
            </button>
          </div>
        </form>
      )}

      {/* Tabs & Teacher Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-black/15 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('sessions')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
              tab === 'sessions' ? 'bg-[#1a181f] text-white' : 'text-[#1a181f]/70'
            }`}
          >
            Próximas fechas ({filteredSessions.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recurring')}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
              tab === 'recurring' ? 'bg-[#1a181f] text-white' : 'text-[#1a181f]/70'
            }`}
          >
            Grilla semanal base ({filteredRecurring.length})
          </button>
        </div>

        {isStaff && (
          <select
            value={teacherFilter}
            onChange={(e) => setTeacherFilter(e.target.value)}
            className="rounded-xl border border-black/15 bg-white px-3 py-2 text-xs font-bold"
          >
            <option value="all">Todos los docentes</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.display_name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tab 1: Concrete Sessions */}
      {tab === 'sessions' && (
        <div className="space-y-3">
          {filteredSessions.map((s) => {
            const parentClass = s.recurring_class_id
              ? recurringById.get(s.recurring_class_id)
              : undefined;
            const activeEnrolled = (parentClass?.enrollments ?? []).filter(
              (e) => e.status === 'active' && e.students
            );
            const confirmedBookings = (s.session_bookings ?? []).filter(
              (b) => b.status === 'confirmed'
            );
            const attendanceMap = new Map(
              (s.session_attendance ?? []).map((a) => [a.student_id, a.status])
            );
            const absentCount = activeEnrolled.filter(
              (e) => attendanceMap.get(e.student_id) === 'absent_notified'
            ).length;
            const occupied = activeEnrolled.length - absentCount + confirmedBookings.length;
            const spotsLeft = Math.max(0, s.capacity - occupied);
            const isExpanded = expandedSessionId === s.id;

            return (
              <div
                key={s.id}
                className={`rounded-2xl border-2 bg-white p-4 transition ${
                  s.status === 'scheduled'
                    ? 'border-[#1a181f]/15 hover:border-[#1a181f]/40'
                    : 'border-red-200 bg-red-50/40 opacity-80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#1a181f] px-2 py-0.5 font-bold text-white">
                        <Clock className="h-3 w-3" />
                        {formatDateAr(s.session_date)} · {formatTimeShort(s.start_time)}–{formatTimeShort(s.end_time)}
                      </span>
                      <span className="rounded-full bg-[#4b69f0]/10 px-2.5 py-0.5 font-bold text-[#4b69f0]">
                        {DISCIPLINE_LABELS[s.discipline] ?? s.discipline}
                      </span>
                      {!s.recurring_class_id && (
                        <span className="rounded-full bg-[#f4d068]/50 px-2 py-0.5 font-bold text-[#1a181f]">
                          Puntual
                        </span>
                      )}
                      {s.status !== 'scheduled' && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold uppercase text-red-800">
                          {s.status === 'holiday' ? 'Feriado' : 'Cancelada'}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-extrabold">{s.title}</h3>
                    <p className="text-xs text-[#1a181f]/65">
                      {s.teachers?.display_name} · Ocupación: <strong>{occupied}/{s.capacity}</strong>{' '}
                      ({spotsLeft} {spotsLeft === 1 ? 'lugar libre' : 'lugares libres'})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedSessionId(isExpanded ? null : s.id)}
                      className="rounded-xl border border-black/15 bg-[#f6f2ec] px-3 py-1.5 text-xs font-bold hover:bg-[#e8e1d8]"
                    >
                      {isExpanded ? 'Ocultar lista' : `Asistencia (${activeEnrolled.length + confirmedBookings.length})`}
                    </button>
                    {s.status === 'scheduled' ? (
                      <button
                        type="button"
                        onClick={() => handleStatus(s.id, 'cancelled')}
                        disabled={isPending}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancelar fecha
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStatus(s.id, 'scheduled')}
                        disabled={isPending}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Reactivar
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-black/10 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">
                      Alumnos fijos inscriptos
                    </p>
                    {activeEnrolled.length === 0 ? (
                      <p className="text-xs text-[#1a181f]/55">
                        Aún no hay alumnos fijos asignados a este horario. Asignálos desde la pestaña Alumnos.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {activeEnrolled.map((enr) => {
                          const currentStatus = attendanceMap.get(enr.student_id) ?? 'expected';
                          return (
                            <div
                              key={enr.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f6f2ec] px-3 py-2"
                            >
                              <span className="text-sm font-bold">{enr.students?.full_name}</span>
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() => handleAttendance(s.id, enr.student_id, 'present')}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                                    currentStatus === 'present'
                                      ? 'bg-emerald-600 text-white'
                                      : 'border border-black/15 bg-white text-[#1a181f]'
                                  }`}
                                >
                                  <UserCheck className="h-3.5 w-3.5" />
                                  Presente
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    handleAttendance(s.id, enr.student_id, 'absent_notified')
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                                    currentStatus === 'absent_notified'
                                      ? 'bg-purple-700 text-white'
                                      : 'border border-black/15 bg-white text-[#1a181f]'
                                  }`}
                                  title="Libera el cupo y suma 1 clase por recuperar con este profe"
                                >
                                  <UserX className="h-3.5 w-3.5" />
                                  Avisó ausencia (libera cupo)
                                </button>
                                <button
                                  type="button"
                                  disabled={isPending}
                                  onClick={() =>
                                    handleAttendance(s.id, enr.student_id, 'absent_unnotified')
                                  }
                                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                                    currentStatus === 'absent_unnotified'
                                      ? 'bg-red-600 text-white'
                                      : 'border border-black/15 bg-white text-[#1a181f]'
                                  }`}
                                >
                                  Faltó s/aviso
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {confirmedBookings.length > 0 && (
                      <div className="pt-2">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-purple-700">
                          Recuperaciones / Clases de prueba confirmadas
                        </p>
                        <div className="space-y-1.5">
                          {confirmedBookings.map((b) => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between rounded-xl border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-bold text-purple-950"
                            >
                              <span>{b.students?.full_name ?? 'Alumno'}</span>
                              <span className="uppercase">{b.booking_type}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Weekly Recurring Template */}
      {tab === 'recurring' && (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredRecurring.map((rc) => {
            const activeCount = (rc.enrollments ?? []).filter((e) => e.status === 'active').length;
            const fixedLeft = Math.max(0, rc.capacity - activeCount);
            return (
              <div
                key={rc.id}
                className="rounded-2xl border-2 border-[#1a181f]/15 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#1a181f] px-2 py-0.5 font-bold text-white">
                    {WEEKDAY_NAMES[rc.weekday]} · {formatTimeShort(rc.start_time)}–{formatTimeShort(rc.end_time)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      fixedLeft > 0
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {activeCount}/{rc.capacity} fijos
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold">{rc.title}</h3>
                <p className="text-xs text-[#1a181f]/65">
                  {rc.teachers?.display_name} · {DISCIPLINE_LABELS[rc.discipline]} ·{' '}
                  {MODALITY_LABELS[rc.modality]}
                  {rc.is_virtual ? ' · Virtual' : ' · Sala Principal'}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
