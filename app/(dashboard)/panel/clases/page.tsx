import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import { getArgentinaTodayIso } from '@/lib/utils';
import ClassesManager from '@/components/panel/ClassesManager';

export default async function ClasesPage() {
  const actor = await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();
  const today = getArgentinaTodayIso();

  const teacherFilterId = !actor.isStaff ? actor.teacher?.id ?? null : null;

  let recurringQuery = supabase
    .from('recurring_classes')
    .select('*, teachers(id, display_name), enrollments(id, status, student_id, students(id, full_name))')
    .eq('is_active', true)
    .order('weekday')
    .order('start_time');

  let sessionsQuery = supabase
    .from('class_sessions')
    .select(
      '*, teachers(id, display_name), session_attendance(id, student_id, status), session_bookings(id, student_id, booking_type, status, students(id, full_name))'
    )
    .gte('session_date', today)
    .order('session_date')
    .order('start_time')
    .limit(60);

  if (teacherFilterId) {
    recurringQuery = recurringQuery.eq('teacher_id', teacherFilterId);
    sessionsQuery = sessionsQuery.eq('teacher_id', teacherFilterId);
  }

  const [{ data: teachers }, { data: recurringClasses }, { data: sessions }] = await Promise.all([
    supabase.from('teachers').select('id, display_name, disciplines').eq('is_active', true).order('display_name'),
    recurringQuery,
    sessionsQuery,
  ]);

  return (
    <ClassesManager
      isStaff={actor.isStaff}
      currentTeacherId={actor.teacher?.id ?? null}
      teachers={teachers ?? []}
      recurringClasses={(recurringClasses ?? []) as never}
      sessions={(sessions ?? []) as never}
    />
  );
}
