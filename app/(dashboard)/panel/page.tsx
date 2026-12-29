import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CreditCard,
  Music,
  Receipt,
  Sparkles,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import {
  computeChargeTotals,
  DISCIPLINE_LABELS,
  formatDateAr,
  formatMoneyAr,
  formatTimeShort,
  getArgentinaTodayIso,
} from '@/lib/utils';

export default async function PanelHomePage() {
  const actor = await requireActor();
  const supabase = await createClient();
  const today = getArgentinaTodayIso();

  if (actor.role === 'student') {
    const studentId = actor.student?.id ?? null;

    const [{ data: credits }, { data: charges }, { data: enrollments }, { data: bookings }] = studentId
      ? await Promise.all([
          supabase
            .from('makeup_credits')
            .select('id, discipline, status, teachers(display_name)')
            .eq('student_id', studentId)
            .eq('status', 'available'),
          supabase
            .from('billing_charges')
            .select('*')
            .eq('student_id', studentId)
            .order('due_date', { ascending: false })
            .limit(5),
          supabase
            .from('enrollments')
            .select('id, recurring_class_id')
            .eq('student_id', studentId)
            .eq('status', 'active'),
          supabase
            .from('session_bookings')
            .select('id, class_sessions(id, title, session_date, start_time, status, teachers(display_name))')
            .eq('student_id', studentId)
            .eq('status', 'confirmed'),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

    const recurringIds = (enrollments ?? []).map((e) => e.recurring_class_id);

    const { data: upcomingRegularSessions } =
      studentId && recurringIds.length > 0
        ? await supabase
            .from('class_sessions')
            .select('id, title, session_date, start_time, status, teachers(display_name), session_attendance(student_id, status)')
            .in('recurring_class_id', recurringIds)
            .gte('session_date', today)
            .eq('status', 'scheduled')
            .order('session_date')
            .order('start_time')
            .limit(6)
        : { data: [] };

    type NextClassCandidate = {
      title: string;
      session_date: string;
      start_time: string;
      teacherName: string | null;
      isMakeup: boolean;
    };

    const nextCandidates: NextClassCandidate[] = [];

    for (const s of upcomingRegularSessions ?? []) {
      const att = (s.session_attendance ?? []).find((a) => a.student_id === studentId);
      if (att?.status === 'absent_notified') continue;
      const teacherObj = Array.isArray(s.teachers) ? s.teachers[0] : s.teachers;
      nextCandidates.push({
        title: s.title,
        session_date: s.session_date,
        start_time: s.start_time,
        teacherName: teacherObj?.display_name ?? null,
        isMakeup: false,
      });
    }

    for (const b of bookings ?? []) {
      const cs = Array.isArray(b.class_sessions) ? b.class_sessions[0] : b.class_sessions;
      if (!cs || cs.status !== 'scheduled' || cs.session_date < today) continue;
      const teacherObj = Array.isArray(cs.teachers) ? cs.teachers[0] : cs.teachers;
      nextCandidates.push({
        title: cs.title,
        session_date: cs.session_date,
        start_time: cs.start_time,
        teacherName: teacherObj?.display_name ?? null,
        isMakeup: true,
      });
    }

    nextCandidates.sort((a, b) =>
      `${a.session_date}T${a.start_time}`.localeCompare(`${b.session_date}T${b.start_time}`)
    );
    const nextClass = nextCandidates[0] ?? null;

    const pendingCharges = (charges ?? []).filter(
      (c) => c.status === 'pending' || c.status === 'overdue'
    );

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">
            Hola, {actor.profile.full_name || 'estudiante'}
          </h1>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            Desde acá podés avisar ausencias, recuperar con tu profe y subir tus comprobantes.
          </p>
        </div>

        {!studentId && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-sm text-amber-950">
            <p className="font-bold">Tu cuenta todavía no está vinculada a una ficha de alumno.</p>
            <p className="mt-1 text-amber-900/80">
              Avisale a Flor o a Ivana tu email ({actor.email}) para que te vinculen tus clases y cuotas.
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#1a181f]">
            <p className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">Próxima clase</p>
            {nextClass ? (
              <>
                <p className="mt-2 font-display text-xl font-black leading-snug">
                  {formatDateAr(nextClass.session_date)} · {formatTimeShort(nextClass.start_time)} hs
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-[#1a181f]/65">
                  {nextClass.title}
                  {nextClass.isMakeup ? ' (Recuperación)' : ''}
                </p>
              </>
            ) : (
              <p className="mt-2 font-display text-lg font-extrabold text-[#1a181f]/55">
                Sin clases próximas
              </p>
            )}
            <Link
              href="/panel/mis-clases"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#4b69f0] hover:underline"
            >
              Ver mis clases <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#4b69f0]">
            <p className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">
              Clases por recuperar
            </p>
            <p className="mt-2 font-display text-3xl font-black text-[#4b69f0]">
              {credits?.length ?? 0}
            </p>
            <Link
              href="/panel/mis-clases"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#4b69f0] hover:underline"
            >
              Reservar recuperación <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#f5693c]">
            <p className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">
              Cuotas pendientes
            </p>
            <p className="mt-2 font-display text-3xl font-black text-[#f5693c]">
              {pendingCharges.length}
            </p>
            <Link
              href="/panel/mis-pagos"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#a0325a] hover:underline"
            >
              Ir a mis pagos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/panel/mis-clases"
            className="group flex items-center justify-between rounded-2xl border-2 border-[#1a181f] bg-[#4b69f0] p-6 text-white transition hover:-translate-y-0.5"
          >
            <div>
              <Music className="h-6 w-6 text-[#f4d068]" />
              <h2 className="mt-3 font-display text-xl font-extrabold">Mis clases y recuperaciones</h2>
              <p className="mt-1 text-sm text-white/80">
                Avisá una ausencia o reservá un lugar libre con tu mismo profe.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </Link>

          <Link
            href="/panel/mis-pagos"
            className="group flex items-center justify-between rounded-2xl border-2 border-[#1a181f] bg-[#fffdf9] p-6 transition hover:-translate-y-0.5"
          >
            <div>
              <CreditCard className="h-6 w-6 text-[#a0325a]" />
              <h2 className="mt-3 font-display text-xl font-extrabold">Mis pagos y comprobantes</h2>
              <p className="mt-1 text-sm text-[#1a181f]/65">
                Consultá el alias de transferencia, vencimientos y subí tu comprobante.
              </p>
            </div>
            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    );
  }

  // Staff (Flor / Ivana) & Teacher Overview
  const teacherFilterId = !actor.isStaff ? actor.teacher?.id ?? null : null;

  let sessionsQuery = supabase
    .from('class_sessions')
    .select('id, title, discipline, session_date, start_time, end_time, capacity, status, is_virtual, teachers(display_name)')
    .gte('session_date', today)
    .eq('status', 'scheduled')
    .order('session_date')
    .order('start_time')
    .limit(8);

  if (teacherFilterId) {
    sessionsQuery = sessionsQuery.eq('teacher_id', teacherFilterId);
  }

  const [
    { data: upcomingSessions },
    { count: activeStudentsCount },
    { count: recurringClassesCount },
    { data: pendingReviewCharges },
    { data: unpaidCharges },
  ] = await Promise.all([
    sessionsQuery,
    supabase.from('students').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('recurring_classes').select('*', { count: 'exact', head: true }).eq('is_active', true),
    actor.isStaff
      ? supabase.from('billing_charges').select('id, base_amount').eq('status', 'receipt_uploaded')
      : Promise.resolve({ data: [] }),
    actor.isStaff
      ? supabase.from('billing_charges').select('*').in('status', ['pending', 'overdue'])
      : Promise.resolve({ data: [] }),
  ]);

  const overdueCount = (unpaidCharges ?? []).filter((c) => computeChargeTotals(c).isPastDue).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6fab9] px-3 py-1 text-xs font-bold text-[#1a181f]">
            <Sparkles className="h-3.5 w-3.5" />
            Estudio de Canto Flor Rodríguez
          </span>
          <h1 className="mt-2 font-display text-2xl font-black tracking-tight sm:text-3xl">
            Hola, {actor.profile.full_name || 'equipo'}
          </h1>
          <p className="mt-1 text-sm text-[#1a181f]/65">
            Resumen operativo del estudio · Sala Principal y agenda en vivo.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/panel/clases"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1a181f] bg-[#1a181f] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#2d2936]"
          >
            <CalendarDays className="h-4 w-4" />
            Gestionar agenda
          </Link>
          {actor.isStaff && (
            <Link
              href="/panel/pagos"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#1a181f] bg-[#f4d068] px-4 py-2 text-xs font-extrabold text-[#1a181f] transition hover:bg-[#f7dc84]"
            >
              <Receipt className="h-4 w-4" />
              Revisar pagos
            </Link>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#1a181f]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">Alumnos activos</span>
            <Users className="h-4 w-4 text-[#4b69f0]" />
          </div>
          <p className="mt-2 font-display text-3xl font-black">{activeStudentsCount ?? 0}</p>
          <Link href="/panel/alumnos" className="mt-2 inline-block text-xs font-bold text-[#4b69f0] hover:underline">
            Ver nómina →
          </Link>
        </div>

        <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#29725f]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">Bloques semanales</span>
            <CalendarDays className="h-4 w-4 text-[#29725f]" />
          </div>
          <p className="mt-2 font-display text-3xl font-black">{recurringClassesCount ?? 0}</p>
          <Link href="/panel/clases" className="mt-2 inline-block text-xs font-bold text-[#29725f] hover:underline">
            Ver grilla →
          </Link>
        </div>

        {actor.isStaff && (
          <>
            <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#4b69f0]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">
                  Comprobantes por revisar
                </span>
                <Receipt className="h-4 w-4 text-[#4b69f0]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#4b69f0]">
                {pendingReviewCharges?.length ?? 0}
              </p>
              <Link href="/panel/pagos" className="mt-2 inline-block text-xs font-bold text-[#4b69f0] hover:underline">
                Abrir cola de Ivana →
              </Link>
            </div>

            <div className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 shadow-[4px_4px_0px_#a0325a]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-[#1a181f]/55">
                  Cuotas atrasadas
                </span>
                <AlertCircle className="h-4 w-4 text-[#a0325a]" />
              </div>
              <p className="mt-2 font-display text-3xl font-black text-[#a0325a]">{overdueCount}</p>
              <Link href="/panel/pagos" className="mt-2 inline-block text-xs font-bold text-[#a0325a] hover:underline">
                Ver atrasos ({formatMoneyAr((unpaidCharges ?? []).reduce((acc, c) => acc + computeChargeTotals(c).totalAmount, 0))}) →
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Upcoming Sessions */}
      <section className="rounded-2xl border-2 border-[#1a181f] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold">Próximas clases programadas</h2>
            <p className="text-xs text-[#1a181f]/60">
              {teacherFilterId ? 'Filtrado a tus horarios asignados' : 'Agenda general de Sala Principal y virtual'}
            </p>
          </div>
          <Link href="/panel/clases" className="text-xs font-bold text-[#4b69f0] hover:underline">
            Ver todas →
          </Link>
        </div>

        <div className="mt-4 divide-y divide-black/10">
          {!upcomingSessions || upcomingSessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#1a181f]/55">
              No hay sesiones próximas cargadas todavía.
            </p>
          ) : (
            upcomingSessions.map((s) => {
              const teacherObj = Array.isArray(s.teachers) ? s.teachers[0] : s.teachers;
              return (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#f6f2ec] px-2 py-0.5 text-xs font-bold">
                        {formatDateAr(s.session_date)} · {formatTimeShort(s.start_time)}–{formatTimeShort(s.end_time)}
                      </span>
                      <span className="rounded-full bg-[#4b69f0]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#4b69f0]">
                        {DISCIPLINE_LABELS[s.discipline] ?? s.discipline}
                      </span>
                      {s.is_virtual && (
                        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-800">
                          Virtual
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-display text-sm font-bold text-[#1a181f]">{s.title}</p>
                    <p className="text-xs text-[#1a181f]/60">
                      Docente: {teacherObj?.display_name ?? 'Sin asignar'} · Cupo máx: {s.capacity}
                    </p>
                  </div>
                  <Link
                    href="/panel/clases"
                    className="rounded-lg border border-black/15 px-3 py-1.5 text-xs font-bold hover:bg-[#f6f2ec]"
                  >
                    Tomar lista
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
