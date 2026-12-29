'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const DAY_NAMES = [
    { weekday: 1, label: 'Lunes' },
    { weekday: 2, label: 'Martes' },
    { weekday: 3, label: 'Miércoles' },
    { weekday: 4, label: 'Jueves' },
    { weekday: 5, label: 'Viernes' },
    { weekday: 6, label: 'Sábado' },
];

const FALLBACK_SCHEDULE = [
    {
        weekday: 1,
        day: 'Lunes',
        slots: [
            { slot_key: 'fb-1', time: '10:00 - 12:00', type: 'canto', title: 'Canto Individual', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-2', time: '15:00 - 16:30', type: 'talleres', title: 'Taller de Armonía Vocal', teacher: 'Valeria Arce', status: 'cupos', badgeText: 'cupos' },
            { slot_key: 'fb-3', time: '17:00 - 18:30', type: 'canto', title: 'Canto Dúo / Individual', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-4', time: '19:00 - 20:30', type: 'talleres', title: 'Ensamble Vocal / Coros', teacher: 'Claudia Vera', status: 'cupos', badgeText: 'cupos' },
        ],
    },
    {
        weekday: 2,
        day: 'Martes',
        slots: [
            { slot_key: 'fb-5', time: '11:00 - 12:30', type: 'canto', title: 'Canto Individual', teacher: 'Flor Rodríguez', status: 'libre', badgeText: 'libre' },
            { slot_key: 'fb-6', time: '15:00 - 16:30', type: 'piano', title: 'Piano & Acompañamiento', teacher: 'Agustín Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-7', time: '16:30 - 18:00', type: 'canto', title: 'Canto Grupo Inicial', teacher: 'Flor Rodríguez', status: 'cupos', badgeText: 'cupos' },
            { slot_key: 'fb-8', time: '19:00 - 20:30', type: 'talleres', title: 'Canto Colectivo', teacher: 'Claudia Vera', status: 'ocupado', badgeText: 'lleno' },
        ],
    },
    {
        weekday: 3,
        day: 'Miércoles',
        slots: [
            { slot_key: 'fb-9', time: '10:00 - 12:00', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'libre', badgeText: 'libre' },
            { slot_key: 'fb-10', time: '15:00 - 16:30', type: 'guitarra', title: 'Guitarra Individual', teacher: 'Manuel Sánchez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-11', time: '17:00 - 18:30', type: 'piano', title: 'Piano a tu ritmo', teacher: 'Iván Scarsella', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-12', time: '19:00 - 20:30', type: 'guitarra', title: 'Taller Acompañamiento', teacher: 'Manuel Sánchez', status: 'cupos', badgeText: 'cupos' },
        ],
    },
    {
        weekday: 4,
        day: 'Jueves',
        slots: [
            { slot_key: 'fb-13', time: '10:00 - 11:30', type: 'canto', title: 'Canto Grupal Intermedio', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-14', time: '15:00 - 16:00', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'libre', badgeText: 'libre' },
            { slot_key: 'fb-15', time: '16:30 - 18:00', type: 'canto', title: 'Canto Inicial (Grupo A)', teacher: 'Flor Rodríguez', status: 'cupos', badgeText: 'cupos' },
            { slot_key: 'fb-16', time: '18:00 - 19:30', type: 'canto', title: 'Canto Inicial (Grupo B)', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
        ],
    },
    {
        weekday: 5,
        day: 'Viernes',
        slots: [
            { slot_key: 'fb-17', time: '11:00 - 12:30', type: 'canto', title: 'Canto Individual', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-18', time: '15:00 - 16:30', type: 'piano', title: 'Piano Complemento Canto', teacher: 'Valeria Arce', status: 'libre', badgeText: 'libre' },
            { slot_key: 'fb-19', time: '17:00 - 18:30', type: 'guitarra', title: 'Taller Guitarra Inicial', teacher: 'Manuel Sánchez', status: 'cupos', badgeText: 'cupos' },
            { slot_key: 'fb-20', time: '19:00 - 20:30', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
        ],
    },
    {
        weekday: 6,
        day: 'Sábado',
        slots: [
            { slot_key: 'fb-21', time: '10:00 - 11:30', type: 'canto', title: 'Canto Mañanas', teacher: 'Flor Rodríguez', status: 'ocupado', badgeText: 'lleno' },
            { slot_key: 'fb-22', time: '11:30 - 13:00', type: 'piano', title: 'Piano Todas las Edades', teacher: 'Iván Scarsella', status: 'cupos', badgeText: 'cupos' },
            { slot_key: 'fb-23', time: '14:00 - 15:30', type: 'guitarra', title: 'Guitarra Individual/Dúo', teacher: 'Manuel Sánchez', status: 'libre', badgeText: 'libre' },
            { slot_key: 'fb-24', time: '16:00 - 18:00', type: 'talleres', title: 'Talleres Especiales / Muestras', teacher: 'Claudia Vera', status: 'cupos', badgeText: 'cupos' },
        ],
    },
];

function getWeekMondayIso(weekOffset) {
    const now = new Date();
    const arStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Argentina/Buenos_Aires',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(now);
    const [y, m, d] = arStr.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    const dayOfWeek = date.getUTCDay(); // 0=Sun..6=Sat
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    date.setUTCDate(date.getUTCDate() + diffToMonday + weekOffset * 7);
    return date.toISOString().slice(0, 10);
}

function formatShortDayDate(mondayIso, weekday) {
    const [y, m, d] = mondayIso.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + (weekday - 1)));
    const dd = String(date.getUTCDate()).padStart(2, '0');
    const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}`;
}

function formatSlotBadge(row) {
    if (row.availability_badge === 'cancelada') return 'pausa';
    if (row.availability_badge === 'libre') {
        return row.fixed_spots_left > 1 ? `${row.fixed_spots_left} lugares` : 'libre';
    }
    if (row.availability_badge === 'cupos') {
        return row.fixed_spots_left === 1 ? '1 cupo fijo' : `${row.fixed_spots_left} cupos`;
    }
    if (row.availability_badge === 'excepcion') {
        return row.punctual_spots_left === 1 ? '1 recup.' : `${row.punctual_spots_left} recup.`;
    }
    return 'lleno';
}

export default function CalendarSection() {
    const [filter, setFilter] = useState('todos');
    const [weekOffset, setWeekOffset] = useState(0);
    const [liveRows, setLiveRows] = useState(null);
    const [isLive, setIsLive] = useState(false);

    const weekStartIso = useMemo(() => getWeekMondayIso(weekOffset), [weekOffset]);

    useEffect(() => {
        let cancelled = false;

        async function loadSchedule() {
            try {
                if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
                    return;
                }
                const supabase = createClient();
                const { data, error } = await supabase.rpc('get_public_schedule', {
                    p_week_start: weekStartIso,
                });

                if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
                    setLiveRows(data);
                    setIsLive(true);
                }
            } catch {
                // Keep graceful fallback
            }
        }

        loadSchedule();
        return () => {
            cancelled = true;
        };
    }, [weekStartIso]);

    const columns = useMemo(() => {
        if (!liveRows) return FALLBACK_SCHEDULE;

        return DAY_NAMES.map(({ weekday, label }) => {
            const daySlots = liveRows
                .filter((row) => row.weekday === weekday)
                .map((row) => ({
                    slot_key: row.slot_key,
                    time: `${String(row.start_time).slice(0, 5)} - ${String(row.end_time).slice(0, 5)}`,
                    type: row.discipline,
                    title: row.title,
                    teacher: row.teacher_name,
                    status: row.availability_badge,
                    badgeText: formatSlotBadge(row),
                    punctualSpots: row.punctual_spots_left,
                    fixedSpots: row.fixed_spots_left,
                    isVirtual: row.is_virtual,
                }));

            return {
                weekday,
                day: label,
                dateLabel: formatShortDayDate(weekStartIso, weekday),
                slots: daySlots,
            };
        });
    }, [liveRows, weekStartIso]);

    return (
        <section className="calendar-section content-section" id="horarios">
            {/* ─── Heading ─── */}
            <div className="title-container">
                <h2 className="main-title">
                    grilla de <span className="italic-text">horarios:</span>
                </h2>
                <svg xmlns="http://www.w3.org/2000/svg" width="160" viewBox="0 0 159 17" fill="none" className="title-underline-svg">
                    <path d="M1 12.1515C53.0771 5.7187 105.529 2.30552 158 1.93652" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path d="M30.2672 15.9461C64.1899 12.8158 98.2663 11.3583 132.33 11.5735" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                </svg>
            </div>

            <p className="calendar-subtitle">
                {isLive
                    ? 'Disponibilidad actualizada en vivo · Diferenciamos vacantes fijas para alumnos nuevos y cupos puntuales para recuperaciones.'
                    : 'Snapshot semanal de referencia · Las clases se coordinan según disponibilidad y modalidad.'}
            </p>

            {/* ─── Contenedor Principal del Calendario ─── */}
            <div className="calendar-card-container">
                {/* Sticker Flotante */}
                <div className="calendar-sticker-badge">
                    {isLive ? '● GRILLA EN VIVO ✦ 2026' : '¡INSCRIPCIONES ABIERTAS! ✦ 2026'}
                </div>

                {/* Barra de Filtros, Semana y Referencias */}
                <div className="calendar-controls">
                    <div className="calendar-filters">
                        {[
                            { id: 'todos', label: 'Todos los horarios' },
                            { id: 'canto', label: 'Canto' },
                            { id: 'coaching', label: 'Coaching' },
                            { id: 'piano', label: 'Piano' },
                            { id: 'guitarra', label: 'Guitarra' },
                            { id: 'talleres', label: 'Talleres' },
                        ].map((btn) => (
                            <button
                                key={btn.id}
                                onClick={() => setFilter(btn.id)}
                                className={`calendar-filter-btn ${filter === btn.id ? 'is-active' : ''}`}
                            >
                                {btn.label}
                            </button>
                        ))}
                    </div>

                    <div className="calendar-week-switch">
                        <button
                            type="button"
                            onClick={() => setWeekOffset(0)}
                            className={`calendar-week-btn ${weekOffset === 0 ? 'is-active' : ''}`}
                        >
                            Esta semana
                        </button>
                        <button
                            type="button"
                            onClick={() => setWeekOffset(1)}
                            className={`calendar-week-btn ${weekOffset === 1 ? 'is-active' : ''}`}
                        >
                            Próxima semana
                        </button>
                    </div>
                </div>

                <div className="calendar-legend calendar-legend--bar">
                    <span className="legend-item"><span className="legend-dot dot-libre"></span> Vacante fija libre</span>
                    <span className="legend-item"><span className="legend-dot dot-cupos"></span> Últimos cupos fijos</span>
                    <span className="legend-item"><span className="legend-dot dot-excepcion"></span> Cupo puntual (recuperación)</span>
                    <span className="legend-item"><span className="legend-dot dot-ocupado"></span> Completo</span>
                </div>

                {/* Grilla Semanal */}
                <div className="calendar-grid">
                    {columns.map((col) => {
                        return (
                            <div key={col.day} className="calendar-col">
                                <div className="calendar-col-header">
                                    <span className="calendar-day-name">
                                        {col.day}
                                        {col.dateLabel ? <small className="calendar-day-date"> {col.dateLabel}</small> : null}
                                    </span>
                                </div>
                                <div className="calendar-col-slots">
                                    {col.slots.length === 0 ? (
                                        <div className="calendar-slot calendar-slot--empty">
                                            <span>Sin clases cargadas</span>
                                        </div>
                                    ) : (
                                        col.slots.map((slot) => {
                                            const matchesFilter = filter === 'todos' || slot.type === filter;
                                            return (
                                                <div
                                                    key={slot.slot_key}
                                                    className={`calendar-slot slot-${slot.type} status-${slot.status} ${!matchesFilter ? 'is-dimmed' : ''}`}
                                                >
                                                    <div className="slot-top">
                                                        <span className="slot-time">{slot.time}</span>
                                                        <span className={`slot-badge badge-${slot.status}`}>
                                                            {slot.badgeText}
                                                        </span>
                                                    </div>
                                                    <h4 className="slot-title">{slot.title}</h4>
                                                    <p className="slot-teacher">
                                                        {slot.teacher}
                                                        {slot.isVirtual ? ' · Virtual' : ''}
                                                    </p>
                                                    {slot.status === 'excepcion' && (
                                                        <p className="slot-exception-note">Solo esta fecha (ausencia avisada)</p>
                                                    )}
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer del Calendario con CTA a WhatsApp y acceso a recuperaciones */}
                <div className="calendar-footer-bar">
                    <div className="calendar-footer-info">
                        <span className="footer-pin">📍</span>
                        <span><strong>Estudio de Canto Flor Rodríguez:</strong> Calle 11 e/ 54 y 55 (Zona Plaza Moreno, La Plata)</span>
                    </div>
                    <div className="calendar-footer-actions">
                        <a href="/login" className="calendar-portal-btn">
                            ¿Sos alumno? Ingresá para recuperar ✦
                        </a>
                        <a
                            href="https://wa.me/5492215714403?text=Hola!%20Vi%20la%20grilla%20de%20horarios%20en%20la%20web%20y%20quería%20consultar%20por%20disponibilidad"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="calendar-cta-btn"
                        >
                            <span>Consultar por WhatsApp</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                                <polyline points="12 5 19 12 12 19"></polyline>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
