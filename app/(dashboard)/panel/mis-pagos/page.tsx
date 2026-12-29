import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import StudentPaymentsView from '@/components/panel/StudentPaymentsView';

export default async function MisPagosPage() {
  const actor = await requireActor(['student', 'admin', 'assistant']);
  const supabase = await createClient();
  const studentId = actor.student?.id ?? null;

  const { data: aliasSetting } = await supabase
    .from('studio_settings')
    .select('value')
    .eq('key', 'transfer_alias')
    .maybeSingle();

  const transferInfo = (aliasSetting?.value as {
    alias?: string;
    holder?: string;
    instructions?: string;
  } | null) ?? {
    alias: 'florcantolp.mp',
    holder: 'Flor Rodríguez',
    instructions: 'Transferí al alias y subí el comprobante desde acá para que Ivana lo registre.',
  };

  if (!studentId) {
    return (
      <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-6 text-sm text-amber-950">
        <h1 className="font-display text-xl font-extrabold">Mis pagos</h1>
        <p className="mt-2">
          Tu cuenta ({actor.email}) todavía no está vinculada a una ficha de alumno. Pedile a Ivana o
          Flor que vinculen tu email para consultar tus cuotas y subir comprobantes.
        </p>
      </div>
    );
  }

  const { data: charges } = await supabase
    .from('billing_charges')
    .select('*')
    .eq('student_id', studentId)
    .order('due_date', { ascending: false });

  return (
    <StudentPaymentsView
      studentId={studentId}
      transferInfo={transferInfo}
      charges={charges ?? []}
    />
  );
}
