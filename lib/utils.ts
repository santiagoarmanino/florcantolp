import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const WEEKDAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

export const DISCIPLINE_LABELS: Record<string, string> = {
  canto: 'Canto',
  coaching: 'Vocal Coaching',
  piano: 'Piano',
  guitarra: 'Guitarra',
  talleres: 'Talleres & Coros',
};

export const MODALITY_LABELS: Record<string, string> = {
  individual: 'Individual',
  duo: 'Dúo',
  group: 'Grupal',
  workshop: 'Taller / Coro',
};

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Directora (Admin)',
  assistant: 'Administración',
  teacher: 'Docente',
  student: 'Alumno/a',
};

export function formatTimeShort(t: string | null | undefined): string {
  if (!t) return '';
  return t.slice(0, 5);
}

export function formatDateAr(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatMoneyAr(amount: number | null | undefined): string {
  const num = Number(amount ?? 0);
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(num);
}

export function getArgentinaTodayIso(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

export function getCurrentPeriodMonth(): string {
  return getArgentinaTodayIso().slice(0, 7);
}

export function computeChargeTotals(charge: {
  base_amount: number;
  due_date: string;
  late_fee_percent: number;
  late_fee_waived_by: string | null;
  status: string;
}) {
  const today = getArgentinaTodayIso();
  const isPastDue =
    charge.status !== 'paid' &&
    charge.status !== 'waived' &&
    today > charge.due_date;
  const lateFeeApplies = isPastDue && !charge.late_fee_waived_by && charge.late_fee_percent > 0;
  const lateFeeAmount = lateFeeApplies
    ? Math.round((Number(charge.base_amount) * Number(charge.late_fee_percent)) / 100)
    : 0;
  const totalAmount = Number(charge.base_amount) + lateFeeAmount;

  return {
    isPastDue,
    lateFeeApplies,
    lateFeeAmount,
    totalAmount,
  };
}
