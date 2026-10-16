'use client';

import { useState } from 'react';

const SCHEDULE_DATA = [
    {
        day: 'Lunes',
        slots: [
            { time: '10:00 - 12:00', type: 'canto', title: 'Canto Individual', teacher: 'Flor Rodríguez', status: 'ocupado' },
            { time: '15:00 - 16:30', type: 'talleres', title: 'Taller de Armonía Vocal', teacher: 'Vale Arce', status: 'cupos' },
            { time: '17:00 - 18:30', type: 'canto', title: 'Canto Dúo / Individual', teacher: 'Flor Rodríguez', status: 'ocupado' },
            { time: '19:00 - 20:30', type: 'talleres', title: 'Ensamble Vocal / Coros', teacher: 'Clau Vera & Vale Arce', status: 'cupos' }
        ]
    },
    {
        day: 'Martes',
        slots: [
            { time: '11:00 - 12:30', type: 'canto', title: 'Canto Individual', teacher: 'Equipo Canto', status: 'libre' },
            { time: '15:00 - 16:30', type: 'piano', title: 'Piano & Acompañamiento', teacher: 'Agustín Rodríguez', status: 'ocupado' },
            { time: '16:30 - 18:00', type: 'canto', title: 'Canto Grupo Inicial', teacher: 'Flor Rodríguez', status: 'cupos' },
            { time: '19:00 - 20:30', type: 'talleres', title: 'Canto Colectivo', teacher: 'Claudia Vera', status: 'ocupado' }
        ]
    },
    {
        day: 'Miércoles',
        slots: [
            { time: '10:00 - 12:00', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'libre' },
            { time: '15:00 - 16:30', type: 'guitarra', title: 'Guitarra Individual', teacher: 'Manuel Sánchez', status: 'ocupado' },
            { time: '17:00 - 18:30', type: 'piano', title: 'Piano a tu ritmo', teacher: 'Iván Scarsella', status: 'ocupado' },
            { time: '19:00 - 20:30', type: 'guitarra', title: 'Taller Acompañamiento', teacher: 'Manuel Sánchez', status: 'cupos' }
        ]
    },
    {
        day: 'Jueves',
        slots: [
            { time: '10:00 - 11:30', type: 'canto', title: 'Canto Grupal Intermedio', teacher: 'Flor Rodríguez', status: 'ocupado' },
            { time: '15:00 - 16:00', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'libre' },
            { time: '16:30 - 18:00', type: 'canto', title: 'Canto Inicial (Grupo A)', teacher: 'Equipo Docente', status: 'cupos' },
            { time: '18:00 - 19:30', type: 'canto', title: 'Canto Inicial (Grupo B)', teacher: 'Equipo Docente', status: 'ocupado' }
        ]
    },
    {
        day: 'Viernes',
        slots: [
            { time: '11:00 - 12:30', type: 'canto', title: 'Canto Individual', teacher: 'Flor Rodríguez', status: 'ocupado' },
            { time: '15:00 - 16:30', type: 'piano', title: 'Piano Complemento Canto', teacher: 'Valeria Arce', status: 'libre' },
            { time: '17:00 - 18:30', type: 'guitarra', title: 'Taller Guitarra Inicial', teacher: 'Manuel Sánchez', status: 'cupos' },
            { time: '19:00 - 20:30', type: 'coaching', title: 'Vocal Coaching 1:1', teacher: 'Flor Rodríguez', status: 'ocupado' }
        ]
    },
    {
        day: 'Sábado',
        slots: [
            { time: '10:00 - 11:30', type: 'canto', title: 'Canto Mañanas', teacher: 'Equipo Docente', status: 'ocupado' },
            { time: '11:30 - 13:00', type: 'piano', title: 'Piano Todas las Edades', teacher: 'Iván & Agustín', status: 'cupos' },
            { time: '14:00 - 15:30', type: 'guitarra', title: 'Guitarra Individual/Dúo', teacher: 'Manuel Sánchez', status: 'libre' },
            { time: '16:00 - 18:00', type: 'talleres', title: 'Talleres Especiales / Muestras', teacher: 'Equipo Estudio', status: 'cupos' }
        ]
    }
];

export default function CalendarSection() {
    const [filter, setFilter] = useState('todos');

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
                Snapshot semanal de referencia · Las clases se coordinan según disponibilidad y modalidad.
            </p>

            {/* ─── Contenedor Principal del Calendario ─── */}
            <div className="calendar-card-container">
                {/* Sticker Flotante */}
                <div className="calendar-sticker-badge">
                    ¡INSCRIPCIONES ABIERTAS! ✦ 2026
                </div>

                {/* Barra de Filtros y Referencias */}
                <div className="calendar-controls">
                    <div className="calendar-filters">
                        {[
                            { id: 'todos', label: 'Todos los horarios' },
                            { id: 'canto', label: 'Canto' },
                            { id: 'coaching', label: 'Coaching' },
                            { id: 'piano', label: 'Piano' },
                            { id: 'guitarra', label: 'Guitarra' },
                            { id: 'talleres', label: 'Talleres' }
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

                    <div className="calendar-legend">
                        <span className="legend-item"><span className="legend-dot dot-libre"></span> Disponible</span>
                        <span className="legend-item"><span className="legend-dot dot-cupos"></span> Últimos cupos</span>
                        <span className="legend-item"><span className="legend-dot dot-ocupado"></span> Completo</span>
                    </div>
                </div>

                {/* Grilla Semanal */}
                <div className="calendar-grid">
                    {SCHEDULE_DATA.map((col) => {
                        return (
                            <div key={col.day} className="calendar-col">
                                <div className="calendar-col-header">
                                    <span className="calendar-day-name">{col.day}</span>
                                </div>
                                <div className="calendar-col-slots">
                                    {col.slots.map((slot, i) => {
                                        const matchesFilter = filter === 'todos' || slot.type === filter;
                                        return (
                                            <div
                                                key={i}
                                                className={`calendar-slot slot-${slot.type} status-${slot.status} ${!matchesFilter ? 'is-dimmed' : ''}`}
                                            >
                                                <div className="slot-top">
                                                    <span className="slot-time">{slot.time}</span>
                                                    <span className={`slot-badge badge-${slot.status}`}>
                                                        {slot.status === 'libre' ? 'libre' : slot.status === 'cupos' ? 'cupos' : 'lleno'}
                                                    </span>
                                                </div>
                                                <h4 className="slot-title">{slot.title}</h4>
                                                <p className="slot-teacher">{slot.teacher}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer del Calendario con CTA a WhatsApp */}
                <div className="calendar-footer-bar">
                    <div className="calendar-footer-info">
                        <span className="footer-pin">📍</span>
                        <span><strong>Estudio de Canto Flor Rodríguez:</strong> Calle 11 e/ 54 y 55 (Zona Plaza Moreno, La Plata)</span>
                    </div>
                    <a
                        href="https://wa.me/5492215714403?text=Hola!%20Vi%20la%20grilla%20de%20horarios%20en%20la%20web%20y%20quería%20consultar%20por%20disponibilidad"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="calendar-cta-btn"
                    >
                        <span>Consultar horario por WhatsApp</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
