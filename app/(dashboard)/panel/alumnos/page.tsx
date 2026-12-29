import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import StudentsManager from '@/components/panel/StudentsManager';

export default async function AlumnosPage() {
  const actor = await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const [{ data: students }, { data: recurringClasses }] = await Promise.all([
    supabase
      .from('students')
      .select(
        '*, enrollments(id, status, recurring_class_id, recurring_classes(id, title, weekday, start_time, discipline, teachers(display_name))), makeup_credits(id, status, discipline, teachers(display_name))'
      )
      .order('full_name'),
    supabase
      .from('recurring_classes')
      .select('id, title, weekday, start_time, discipline, capacity, teachers(display_name)')
      .eq('is_active', true)
      .order('weekday')
      .order('start_time'),
  ]);

  return (
    <StudentsManager
      isStaff={actor.isStaff}
      students={(students ?? []) as never}
      recurringClasses={(recurringClasses ?? []) as never}
    />
  );
}
