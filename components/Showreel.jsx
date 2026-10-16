'use client';

export default function Showreel() {
    return (
        <section className="showreel-section" id="showreel-section">
            <div className="showreel__ambient-glow" aria-hidden="true" />
            <div className="showreel__content">
                <span className="showreel__badge">✦ filosofía de nuestro estudio</span>
                <blockquote className="showreel__quote">
                    “Cantar no es solo afinar: es animarse a <em>habitar el propio cuerpo</em> y compartir lo que sentimos.”
                </blockquote>
                <p className="showreel__author">Flor Rodríguez · Directora & Vocal Coach</p>
                <div className="showreel__actions">
                    <a
                        href="https://wa.me/5492215714403?text=Hola%20Flor!%20Quiero%20conocer%20el%20estudio%20y%20consultar%20por%20clases"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="showreel__cta-btn"
                    >
                        <span>Escribinos para empezar</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
