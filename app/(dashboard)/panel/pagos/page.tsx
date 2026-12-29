import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import { getCurrentPeriodMonth } from '@/lib/utils';
import PaymentsManager from '@/components/panel/PaymentsManager';

export default async function PagosPage() {
  await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const [{ data: charges }, { data: students }, { data: billingSetting }] = await Promise.all([
    supabase
      .from('billing_charges')
      .select('*, students(id, full_name, phone, email)')
      .order('created_at', { ascending: false })
      .limit(120),
    supabase.from('students').select('id, full_name, status').eq('status', 'active').order('full_name'),
    supabase.from('studio_settings').select('value').eq('key', 'billing_defaults').maybeSingle(),
  ]);

  const defaults = (billingSetting?.value as { due_day?: number; late_fee_percent?: number } | null) ?? {};

  return (
    <PaymentsManager
      charges={(charges ?? []) as never}
      students={students ?? []}
      defaultPeriod={getCurrentPeriodMonth()}
      defaultDueDay={defaults.due_day ?? 10}
      defaultLateFee={defaults.late_fee_percent ?? 10}
    />
  );
}
