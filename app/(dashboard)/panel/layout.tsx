import { requireActor } from '@/lib/supabase/auth';
import PanelShell from '@/components/panel/PanelShell';

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await requireActor();

  return (
    <PanelShell
      userName={actor.profile.full_name || actor.email || 'Usuario'}
      role={actor.role}
    >
      {children}
    </PanelShell>
  );
}
