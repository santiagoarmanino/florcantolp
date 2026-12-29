'use client';

import { useState, useTransition } from 'react';
import { AlertCircle, Calendar, CheckCircle2, Clock, Sparkles, UserX, X } from 'lucide-react';
import {
  studentBookMakeupAction,
  studentCancelMakeupAction,
  studentNotifyAbsenceAction,
} from '@/app/(dashboard)/panel/actions';
import {
  DISCIPLINE_LABELS,
  formatDateAr,
  formatTimeShort,
  WEEKDAY_NAMES,
} from '@/lib/utils';

type EnrollmentRow = {
  id: string;
  recurring_class_id: string;
  recurring_classes: {
    id: string;
    title: string;
    weekday: number;
    start_time: string;
    end_time: string;
    discipline: string;
    teachers: { display_name: string } | null;
  } | null;
};

type UpcomingSessionRow = {
  id: string;
  title: string;
  discipline: string;
  session_date: string;
  start_time: string;
  end_time: string;
  status: string;
  teachers: { display_name: string } | null;
  session_attendance: Array<{ student_id: string; status: string }>;
};

type CreditRow = {
  id: string;
  teacher_id: string;
  discipline: string;
  status: string;
  notes: string | null;
  teachers: { display_name: string } | null;
};

type BookingRow = {
  id: string;
  booking_type: string;
  status: string;
  class_sessions: {
    id: string;
    title: string;
    session_date: string;
    start_time: string;
    end_time: string;
    discipline: string;
    teachers: { display_name: string } | null;
  } | null;
};

type MakeupOption = {
  session_id: string;
  session_date: string;
  start_time: string;
  end_time: string;
  discipline: string;
  modality: string;
  title: string;
  teacher_id: string;
  teacher_name: string;
  is_virtual: boolean;
  capacity: number;
  spots_left: number;
};

export default function StudentClassesView({
  studentId,
  reminderMessage,
  enrollments,
  upcomingSessions,
  credits,
  bookings,
  availableMakeups,
}: {
  studentId: string;
  reminderMessage: string;
  enrollments: EnrollmentRow[];
  upcomingSessions: UpcomingSessionRow[];
  credits: CreditRow[];
  bookings: BookingRow[];
  availableMakeups: MakeupOption[];
}) {
  const [absenceModalSession, setAbsenceModalSession] = useState<UpcomingSessionRow | null>(null);
  const [absenceNote, setAbsenceNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirmAbsence() {
    if (!absenceModalSession) return;
    startTransition(async () => {
      const res = await studentNotifyAbsenceAction(absenceModalSession.id, absenceNote);
      setFeedback(res);
      setAbsenceModalSession(null);
      setAbsenceNote('');
    });
  }

  function handleBookMakeup(session: MakeupOption) {
    const matchingCredit = credits.find(
      (c) => c.teacher_id === session.teacher_id && c.discipline === session.discipline
    );
    if (!matchingCredit) {
      setFeedback({ ok: false, message: 'No tenés una clase por recuperar disponible con ese profe y disciplina.' });
      return;
    }

    startTransition(async () => {
      const res = await studentBookMakeupAction(session.session_id, matchingCredit.id);
      setFeedback(res);
    });
  }

  function handleCancelBooking(bookingId: string) {
    startTransition(async () => {
      const res = await studentCancelMakeupAction(bookingId);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
          Mis clases y recuperaciones
        </h1>
        <p className="mt-1 text-sm text-[#1a181f]/65">
          Avisá si no podés venir para liberar tu lugar al instante y recuperar con tu mismo profe.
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

      {/* Fixed Enrollments */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5">
        <h2 className="font-display text-base font-extrabold">Tu horario semanal</h2>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {enrollments.length === 0 ? (
            <p className="text-sm text-[#1a181f]/60">
              Todavía no tenés un horario semanal fijo asignado.
            </p>
          ) : (
            enrollments.map((enr) => (
              <div
                key={enr.id}
                className="rounded-xl border border-[#4b69f0]/30 bg-[#4b69f0]/8 px-4 py-2.5 text-sm"
              >
                <p className="font-display font-extrabold text-[#1a181f]">
                  {enr.recurring_classes?.title}
                </p>
                <p className="text-xs font-semibold text-[#1a181f]/70">
                  {enr.recurring_classes
                    ? `${WEEKDAY_NAMES[enr.recurring_classes.weekday]} · ${formatTimeShort(
                        enr.recurring_classes.start_time
                      )}–${formatTimeShort(enr.recurring_classes.end_time)} · ${
                        enr.recurring_classes.teachers?.display_name ?? ''
                      }`
                    : ''}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Upcoming Regular Sessions + Absence Button */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5">
        <h2 className="font-display text-base font-extrabold">Próximas fechas de tus clases</h2>
        <div className="mt-4 space-y-2.5">
          {upcomingSessions.length === 0 ? (
            <p className="text-sm text-[#1a181f]/60">No hay próximas fechas programadas todavía.</p>
          ) : (
            upcomingSessions.map((s) => {
              const myAtt = (s.session_attendance ?? []).find((a) => a.student_id === studentId);
              const alreadyAbsent = myAtt?.status === 'absent_notified';

              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 bg-[#f6f2ec] px-4 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#1a181f] px-2 py-0.5 text-white">
                        <Calendar className="h-3 w-3" />
                        {formatDateAr(s.session_date)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#1a181f]/75">
                        <Clock className="h-3 w-3" />
                        {formatTimeShort(s.start_time)}–{formatTimeShort(s.end_time)}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-sm font-extrabold">{s.title}</p>
                    <p className="text-xs text-[#1a181f]/65">{s.teachers?.display_name}</p>
                  </div>

                  {alreadyAbsent ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-900">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ausencia avisada · Clase para recuperar sumada
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setAbsenceModalSession(s)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      No puedo asistir
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Makeup Credits & Available Same-Teacher Sessions */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#4b69f0]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-extrabold">
              Clases por recuperar ({credits.length} disponible{credits.length === 1 ? '' : 's'})
            </h2>
            <p className="text-xs text-[#1a181f]/65">
              Solo se muestran horarios con cupo libre dictados por <strong>tu mismo profe</strong> y disciplina.
            </p>
          </div>
          <Sparkles className="h-5 w-5 text-[#4b69f0]" />
        </div>

        {credits.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {credits.map((c) => (
              <span
                key={c.id}
                className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-900"
              >
                1 clase por recuperar · {DISCIPLINE_LABELS[c.discipline]} ({c.teachers?.display_name})
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          {credits.length === 0 ? (
            <p className="rounded-xl bg-[#f6f2ec] p-4 text-xs font-medium text-[#1a181f]/65">
              No tenés clases por recuperar pendientes. Si avisás una ausencia arriba, se suma
              automáticamente acá.
            </p>
          ) : availableMakeups.length === 0 ? (
            <p className="rounded-xl bg-[#f6f2ec] p-4 text-xs font-medium text-[#1a181f]/65">
              Por el momento no hay cupos libres con tu profe en las próximas fechas. Apenas otro
              alumno libere un lugar, aparecerá acá al instante.
            </p>
          ) : (
            availableMakeups.map((opt) => (
              <div
                key={opt.session_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-200 bg-purple-50/50 px-4 py-3"
              >
                <div>
                  <p className="text-xs font-bold text-purple-900">
                    {formatDateAr(opt.session_date)} · {formatTimeShort(opt.start_time)}–
                    {formatTimeShort(opt.end_time)} · {opt.spots_left}{' '}
                    {opt.spots_left === 1 ? 'lugar libre' : 'lugares libres'}
                  </p>
                  <p className="font-display text-sm font-extrabold">{opt.title}</p>
                  <p className="text-xs text-[#1a181f]/70">
                    {opt.teacher_name} · {DISCIPLINE_LABELS[opt.discipline]}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleBookMakeup(opt)}
                  className="rounded-xl bg-[#4b69f0] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#3a57db]"
                >
                  Reservar recuperación
                </button>
              </div>
            ))
          )}
        </div>

        {/* Confirmed Makeup Bookings */}
        {bookings.length > 0 && (
          <div className="mt-5 border-t border-black/10 pt-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-800">
              Tus recuperaciones confirmadas
            </p>
            <div className="space-y-2">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-emerald-950">
                      {b.class_sessions?.title} · {formatDateAr(b.class_sessions?.session_date)}{' '}
                      {formatTimeShort(b.class_sessions?.start_time)}
                    </p>
                    <p className="text-emerald-900/75">
                      {b.class_sessions?.teachers?.display_name}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleCancelBooking(b.id)}
                    className="rounded-lg border border-red-200 bg-white px-2.5 py-1 font-bold text-red-700 hover:bg-red-50"
                  >
                    Cancelar reserva
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Friendly Anticipation Reminder Modal */}
      {absenceModalSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#1a181f] bg-white p-6 shadow-[6px_6px_0px_#1a181f]">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-lg font-extrabold">Confirmar ausencia</h3>
              <button
                type="button"
                onClick={() => setAbsenceModalSession(null)}
                className="rounded-lg p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-sm text-[#1a181f]/80">
              Vas a liberar tu lugar de <strong>{absenceModalSession.title}</strong> el{' '}
              <strong>{formatDateAr(absenceModalSession.session_date)}</strong> a las{' '}
              <strong>{formatTimeShort(absenceModalSession.start_time)}</strong>.
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{reminderMessage}</span>
            </div>

            <input
              value={absenceNote}
              onChange={(e) => setAbsenceNote(e.target.value)}
              placeholder="Nota opcional para tu profe (ej. turno médico)"
              className="mt-4 w-full rounded-xl border border-black/20 px-3 py-2 text-sm"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAbsenceModalSession(null)}
                className="rounded-xl border border-black/15 px-4 py-2 text-xs font-bold"
              >
                Volver
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmAbsence}
                className="rounded-xl bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white"
              >
                {isPending ? 'Registrando...' : 'Sí, avisar ausencia'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
