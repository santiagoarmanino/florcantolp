import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import ConfigManager from '@/components/panel/ConfigManager';

export default async function ConfigPage() {
  const actor = await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const [{ data: settings }, { data: profiles }, { data: teachers }] = await Promise.all([
    supabase.from('studio_settings').select('*'),
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('teachers').select('*').order('display_name'),
  ]);

  const settingsMap = Object.fromEntries((settings ?? []).map((s) => [s.key, s.value]));

  return (
    <ConfigManager
      isAdmin={actor.isAdmin}
      transferAlias={
        (settingsMap.transfer_alias as { alias?: string; holder?: string; instructions?: string }) ?? {}
      }
      billingDefaults={
        (settingsMap.billing_defaults as { due_day?: number; late_fee_percent?: number }) ?? {}
      }
      absenceReminder={(settingsMap.absence_reminder as { message?: string }) ?? {}}
      profiles={profiles ?? []}
      teachers={teachers ?? []}
    />
  );
}
