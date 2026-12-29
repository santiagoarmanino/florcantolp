'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireActor } from '@/lib/supabase/auth';
import type { Json } from '@/lib/supabase/database.types';

export type ActionResult = {
  ok: boolean;
  message: string;
};

// ─── Clases Recurrentes & Sesiones ───────────────────────────────────────────

export async function createRecurringClassAction(formData: FormData): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const teacherId = actor.isStaff
    ? String(formData.get('teacher_id') ?? '')
    : actor.teacher?.id ?? '';

  if (!teacherId) {
    return { ok: false, message: 'No se encontró el docente asignado.' };
  }

  const title = String(formData.get('title') ?? '').trim();
  const discipline = String(formData.get('discipline') ?? 'canto');
  const modality = String(formData.get('modality') ?? 'group');
  const weekday = Number(formData.get('weekday') ?? 1);
  const startTime = String(formData.get('start_time') ?? '');
  const endTime = String(formData.get('end_time') ?? '');
  const capacity = Math.max(1, Number(formData.get('capacity') ?? 1));
  const isVirtual = formData.get('is_virtual') === 'on';
  const showInPublic = formData.get('show_in_public_grid') !== 'off';

  if (!title || !startTime || !endTime || endTime <= startTime) {
    return { ok: false, message: 'Revisá título y horario (la hora de fin debe ser posterior).' };
  }

  const { data: room } = await supabase
    .from('rooms')
    .select('id')
    .eq('is_active', true)
    .order('created_at')
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from('recurring_classes').insert({
    teacher_id: teacherId,
    room_id: isVirtual ? null : room?.id ?? null,
    discipline,
    modality,
    title,
    weekday,
    start_time: startTime,
    end_time: endTime,
    capacity,
    is_virtual: isVirtual,
    show_in_public_grid: showInPublic,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  await supabase.rpc('generate_upcoming_sessions', { p_weeks: 6 });

  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: 'Clase semanal creada y sesiones generadas por 6 semanas.' };
}

export async function createOneOffSessionAction(formData: FormData): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const teacherId = actor.isStaff
    ? String(formData.get('teacher_id') ?? '')
    : actor.teacher?.id ?? '';

  const title = String(formData.get('title') ?? '').trim();
  const discipline = String(formData.get('discipline') ?? 'coaching');
  const modality = String(formData.get('modality') ?? 'individual');
  const sessionDate = String(formData.get('session_date') ?? '');
  const startTime = String(formData.get('start_time') ?? '');
  const endTime = String(formData.get('end_time') ?? '');
  const capacity = Math.max(1, Number(formData.get('capacity') ?? 1));
  const isVirtual = formData.get('is_virtual') === 'on';
  const forceConflict = formData.get('force_conflict') === 'true';

  if (!teacherId || !title || !sessionDate || !startTime || !endTime || endTime <= startTime) {
    return { ok: false, message: 'Completá docente, título, fecha y horarios válidos.' };
  }

  const { data: room } = await supabase
    .from('rooms')
    .select('id')
    .eq('is_active', true)
    .order('created_at')
    .limit(1)
    .maybeSingle();

  if (!isVirtual && room?.id && !forceConflict) {
    const { data: conflicts } = await supabase.rpc('check_room_conflict', {
      p_room_id: room.id,
      p_session_date: sessionDate,
      p_start_time: startTime,
      p_end_time: endTime,
    });

    if (conflicts && conflicts.length > 0) {
      const c = conflicts[0];
      return {
        ok: false,
        message: `Conflicto en Sala Principal: ya hay "${c.title}" (${c.teacher_name}) de ${c.start_time.slice(0, 5)} a ${c.end_time.slice(0, 5)}. Marcá Virtual o elegí otro horario.`,
      };
    }
  }

  const { error } = await supabase.from('class_sessions').insert({
    recurring_class_id: null,
    teacher_id: teacherId,
    room_id: isVirtual ? null : room?.id ?? null,
    discipline,
    modality,
    title,
    session_date: sessionDate,
    start_time: startTime,
    end_time: endTime,
    capacity,
    is_virtual: isVirtual,
    show_in_public_grid: true,
    status: 'scheduled',
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: 'Sesión puntual agendada en la grilla.' };
}

export async function updateSessionStatusAction(
  sessionId: string,
  status: 'scheduled' | 'cancelled' | 'holiday'
): Promise<ActionResult> {
  await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('class_sessions')
    .update({ status })
    .eq('id', sessionId);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/clases');
  revalidatePath('/panel');
  revalidatePath('/');
  return { ok: true, message: 'Estado de la sesión actualizado.' };
}

export async function generateSessionsAction(): Promise<ActionResult> {
  await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('generate_upcoming_sessions', { p_weeks: 6 });
  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: `Se generaron ${data ?? 0} sesiones nuevas para las próximas 6 semanas.` };
}

export async function recordAttendanceAction(
  sessionId: string,
  studentId: string,
  status: 'expected' | 'present' | 'absent_notified' | 'absent_unnotified'
): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  if (status === 'absent_notified') {
    const { error } = await supabase.rpc('notify_student_absence', {
      p_session_id: sessionId,
      p_student_id: studentId,
      p_notes: `Registrado por ${actor.profile.full_name || actor.role}`,
    });
    if (error) return { ok: false, message: error.message };
  } else {
    const { error } = await supabase.from('session_attendance').upsert(
      {
        session_id: sessionId,
        student_id: studentId,
        status,
        recorded_by: actor.userId,
      },
      { onConflict: 'session_id,student_id' }
    );
    if (error) return { ok: false, message: error.message };
  }

  revalidatePath('/panel/clases');
  revalidatePath('/panel');
  revalidatePath('/');
  return { ok: true, message: 'Asistencia actualizada.' };
}

// ─── Alumnos e Inscripciones Fijas ───────────────────────────────────────────

export async function createStudentAction(formData: FormData): Promise<ActionResult> {
  await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const fullName = String(formData.get('full_name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim() || null;
  const email = String(formData.get('email') ?? '').trim().toLowerCase() || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!fullName) {
    return { ok: false, message: 'Ingresá el nombre completo del alumno/a.' };
  }

  // If a profile with this email already exists, link it automatically
  let linkedUserId: string | null = null;
  if (email) {
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .ilike('email', email)
      .maybeSingle();
    linkedUserId = existingProfile?.id ?? null;
  }

  const { error } = await supabase.from('students').insert({
    full_name: fullName,
    phone,
    email,
    notes,
    user_id: linkedUserId,
    status: 'active',
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/alumnos');
  revalidatePath('/panel');
  return { ok: true, message: `Alumno/a "${fullName}" agregado/a al estudio.` };
}

export async function enrollStudentAction(formData: FormData): Promise<ActionResult> {
  await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const studentId = String(formData.get('student_id') ?? '');
  const recurringClassId = String(formData.get('recurring_class_id') ?? '');

  if (!studentId || !recurringClassId) {
    return { ok: false, message: 'Seleccioná alumno y horario semanal.' };
  }

  const { error } = await supabase.from('enrollments').insert({
    student_id: studentId,
    recurring_class_id: recurringClassId,
    status: 'active',
  });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, message: 'Este alumno/a ya está inscripto/a en ese horario.' };
    }
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/alumnos');
  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: 'Inscripción fija guardada.' };
}

export async function endEnrollmentAction(enrollmentId: string): Promise<ActionResult> {
  await requireActor(['admin', 'assistant', 'teacher']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('enrollments')
    .update({ status: 'ended', ends_on: new Date().toISOString().slice(0, 10) })
    .eq('id', enrollmentId);

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/alumnos');
  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: 'Inscripción finalizada (lugar fijo liberado).' };
}

// ─── Portal Alumnos: Ausencias y Recuperaciones Atómicas ─────────────────────

export async function studentNotifyAbsenceAction(
  sessionId: string,
  notes?: string
): Promise<ActionResult> {
  await requireActor(['student', 'admin', 'assistant']);
  const supabase = await createClient();

  const { error } = await supabase.rpc('notify_student_absence', {
    p_session_id: sessionId,
    p_notes: notes?.trim() || undefined,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath('/panel/mis-clases');
  revalidatePath('/panel');
  revalidatePath('/');
  return {
    ok: true,
    message: '¡Ausencia registrada! Tu lugar quedó liberado y ya tenés 1 clase por recuperar con tu profe.',
  };
}

export async function studentBookMakeupAction(
  sessionId: string,
  creditId: string
): Promise<ActionResult> {
  await requireActor(['student', 'admin', 'assistant']);
  const supabase = await createClient();

  const { error } = await supabase.rpc('book_makeup_session', {
    p_session_id: sessionId,
    p_makeup_credit_id: creditId,
  });

  if (error) {
    const map: Record<string, string> = {
      NO_SPOTS_AVAILABLE: 'Ese lugar acaba de ocuparse. Elegí otro horario disponible.',
      TEACHER_OR_DISCIPLINE_MISMATCH: 'Solo podés recuperar con tu mismo profe y disciplina.',
      ALREADY_BOOKED: 'Ya tenés una reserva confirmada en esa clase.',
      CREDIT_NOT_AVAILABLE: 'Esa clase por recuperar ya fue utilizada.',
    };
    const friendly = Object.entries(map).find(([k]) => error.message.includes(k))?.[1];
    return { ok: false, message: friendly ?? error.message };
  }

  revalidatePath('/panel/mis-clases');
  revalidatePath('/panel/clases');
  revalidatePath('/panel');
  revalidatePath('/');
  return { ok: true, message: '¡Recuperación reservada con éxito!' };
}

export async function studentCancelMakeupAction(bookingId: string): Promise<ActionResult> {
  await requireActor(['student', 'admin', 'assistant']);
  const supabase = await createClient();

  const { error } = await supabase.rpc('cancel_makeup_booking', {
    p_booking_id: bookingId,
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/mis-clases');
  revalidatePath('/panel/clases');
  revalidatePath('/');
  return { ok: true, message: 'Reserva cancelada y clase por recuperar devuelta.' };
}

// ─── Pagos, Cuotas y Comprobantes (Ivana & Flor) ─────────────────────────────

export async function createBillingChargeAction(formData: FormData): Promise<ActionResult> {
  await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const studentId = String(formData.get('student_id') ?? '');
  const periodMonth = String(formData.get('period_month') ?? '').trim() || null;
  const concept = String(formData.get('concept') ?? '').trim();
  const baseAmount = Number(formData.get('base_amount') ?? 0);
  const dueDate = String(formData.get('due_date') ?? '');
  const lateFeePercent = Number(formData.get('late_fee_percent') ?? 10);
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!studentId || !concept || !dueDate || baseAmount < 0) {
    return { ok: false, message: 'Completá alumno, concepto, monto y fecha de vencimiento.' };
  }

  const { error } = await supabase.from('billing_charges').insert({
    student_id: studentId,
    period_month: periodMonth,
    concept,
    base_amount: baseAmount,
    due_date: dueDate,
    late_fee_percent: lateFeePercent,
    notes,
    status: 'pending',
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/pagos');
  revalidatePath('/panel/mis-pagos');
  revalidatePath('/panel');
  return { ok: true, message: 'Cuota / cargo creado.' };
}

export async function verifyPaymentAction(
  chargeId: string,
  decision: 'paid' | 'pending',
  paymentMethod: 'transfer' | 'cash' | 'other' = 'transfer',
  notes?: string
): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const updatePayload =
    decision === 'paid'
      ? {
          status: 'paid',
          verified_by: actor.userId,
          verified_at: new Date().toISOString(),
          payment_method: paymentMethod,
          ...(notes ? { notes } : {}),
        }
      : {
          status: 'pending',
          receipt_path: null,
          uploaded_at: null,
          notes: notes || 'Comprobante rechazado — volver a subir.',
        };

  const { error } = await supabase
    .from('billing_charges')
    .update(updatePayload)
    .eq('id', chargeId);

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/pagos');
  revalidatePath('/panel/mis-pagos');
  revalidatePath('/panel');
  return {
    ok: true,
    message: decision === 'paid' ? 'Pago aprobado y registrado.' : 'Comprobante devuelto a pendiente.',
  };
}

export async function waiveLateFeeAction(
  chargeId: string,
  reason: string
): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  if (!reason.trim()) {
    return { ok: false, message: 'Ingresá un motivo para dejar registro de la bonificación.' };
  }

  const { error } = await supabase
    .from('billing_charges')
    .update({
      late_fee_waived_by: actor.userId,
      waive_reason: reason.trim(),
    })
    .eq('id', chargeId);

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/pagos');
  revalidatePath('/panel/mis-pagos');
  return { ok: true, message: 'Recargo bonificado con registro auditado.' };
}

export async function getReceiptSignedUrlAction(
  receiptPath: string
): Promise<{ url?: string; error?: string }> {
  await requireActor(['admin', 'assistant', 'student']);
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from('payment-receipts')
    .createSignedUrl(receiptPath, 300);

  if (error || !data?.signedUrl) {
    return { error: error?.message ?? 'No se pudo generar el enlace del comprobante.' };
  }

  return { url: data.signedUrl };
}

// ─── Configuración y Roles ───────────────────────────────────────────────────

export async function updateStudioSettingAction(
  key: string,
  value: Exclude<Json, null>
): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const { error } = await supabase.from('studio_settings').upsert({
    key,
    value,
    updated_by: actor.userId,
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/config');
  revalidatePath('/panel/mis-pagos');
  revalidatePath('/panel/mis-clases');
  return { ok: true, message: 'Configuración guardada.' };
}

export async function updateUserRoleAction(
  profileId: string,
  role: 'admin' | 'assistant' | 'teacher' | 'student'
): Promise<ActionResult> {
  const actor = await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  if (role === 'admin' && !actor.isAdmin) {
    return { ok: false, message: 'Solo Flor (Admin) puede asignar el rol Admin.' };
  }

  const { error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', profileId);

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/config');
  return { ok: true, message: 'Rol de usuario actualizado.' };
}

export async function linkTeacherProfileAction(
  teacherId: string,
  userId: string | null
): Promise<ActionResult> {
  await requireActor(['admin', 'assistant']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('teachers')
    .update({ user_id: userId || null })
    .eq('id', teacherId);

  if (error) return { ok: false, message: error.message };

  revalidatePath('/panel/config');
  return { ok: true, message: 'Vínculo de docente actualizado.' };
}
