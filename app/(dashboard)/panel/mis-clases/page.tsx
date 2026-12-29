import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import { getArgentinaTodayIso } from '@/lib/utils';
import StudentClassesView from '@/components/panel/StudentClassesView';

export default async function MisClasesPage() {
  const actor = await requireActor(['student', 'admin', 'assistant']);
  const supabase = await createClient();
  const today = getArgentinaTodayIso();

  const studentId = actor.student?.id ?? null;

  const { data: reminderSetting } = await supabase
    .from('studio_settings')
    .select('value')
    .eq('key', 'absence_reminder')
    .maybeSingle();

  const reminderMessage =
    (reminderSetting?.value as { message?: string } | null)?.message ??
    'Por favor avisá con la mayor anticipación posible para que otro compañero pueda aprovechar tu lugar.';

  if (!studentId) {
    return (
      <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-6 text-sm text-amber-950">
        <h1 className="font-display text-xl font-extrabold">Mis clases</h1>
        <p className="mt-2">
          Tu usuario ({actor.email}) todavía no está vinculado a una ficha de alumno. Pedile a Flor o
          Ivana que registren tu email en tu ficha para ver tus horarios y recuperaciones.
        </p>
      </div>
    );
  }

  const [{ data: enrollments }, { data: credits }, { data: bookings }, { data: availableMakeups }] =
    await Promise.all([
      supabase
        .from('enrollments')
        .select(
          'id, recurring_class_id, recurring_classes(id, title, weekday, start_time, end_time, discipline, teachers(display_name))'
        )
        .eq('student_id', studentId)
        .eq('status', 'active'),
      supabase
        .from('makeup_credits')
        .select('id, teacher_id, discipline, status, notes, created_at, teachers(display_name)')
        .eq('student_id', studentId)
        .eq('status', 'available')
        .order('created_at'),
      supabase
        .from('session_bookings')
        .select(
          'id, booking_type, status, class_sessions(id, title, session_date, start_time, end_time, discipline, teachers(display_name))'
        )
        .eq('student_id', studentId)
        .eq('status', 'confirmed'),
      supabase.rpc('get_available_makeup_sessions'),
    ]);

  const recurringIds = (enrollments ?? []).map((e) => e.recurring_class_id);

  const { data: upcomingRegularSessions } =
    recurringIds.length > 0
      ? await supabase
          .from('class_sessions')
          .select(
            'id, title, discipline, session_date, start_time, end_time, status, teachers(display_name), session_attendance(student_id, status)'
          )
          .in('recurring_class_id', recurringIds)
          .gte('session_date', today)
          .eq('status', 'scheduled')
          .order('session_date')
          .order('start_time')
          .limit(12)
      : { data: [] };

  return (
    <StudentClassesView
      studentId={studentId}
      reminderMessage={reminderMessage}
      enrollments={(enrollments ?? []) as never}
      upcomingSessions={(upcomingRegularSessions ?? []) as never}
      credits={(credits ?? []) as never}
      bookings={(bookings ?? []) as never}
      availableMakeups={availableMakeups ?? []}
    />
  );
}
